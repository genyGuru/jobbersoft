import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { createApplication, listJobQuestions, prisma, updateApplicationStoragePaths } from "@jobbersoft/database";
import {
  applicationFormSchema,
} from "@jobbersoft/shared/schemas/application";
import {
  ALLOWED_RESUME_MIME,
  MAX_RESUME_BYTES,
} from "@jobbersoft/shared/constants";
import {
  getUploadDir,
  resumeStorageKey,
  audioStorageKey,
} from "@jobbersoft/shared/upload";
import {
  parseApplicationAnswers,
  parseQuestionOptions,
  type ApplicationQuestion,
} from "@jobbersoft/shared/job-question";
import { validateLoomVideoUrl } from "@jobbersoft/shared/loom";
import { validateAudioRecording } from "@jobbersoft/shared/audio";
import {
  loadStoredJobLanguages,
  parseApplicationLanguageLevelsInput,
} from "@jobbersoft/shared/job-languages";

const applyJobSelect = {
  id: true,
  languagesJson: true,
  loomVideoRequired: true,
  audioRecordingRequired: true,
  audioRecordingMaxMinutes: true,
} as const;

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const jobSlug = formData.get("jobSlug");

    if (typeof jobSlug !== "string" || !jobSlug) {
      return NextResponse.json({ error: "Invalid job" }, { status: 400 });
    }

    const job = await prisma.job.findFirst({
      where: { slug: jobSlug, status: "OPEN" },
      select: applyJobSelect,
    });

    if (!job) {
      return NextResponse.json(
        { error: "This job is not accepting applications" },
        { status: 400 },
      );
    }

    const questions = await listJobQuestions(job.id);

    const applicationQuestions: ApplicationQuestion[] = questions.map((q) => ({
      id: q.id,
      label: q.label,
      type: q.type,
      required: q.required,
      options: parseQuestionOptions(q.options),
    }));

    const data = applicationFormSchema.safeParse({
      firstName: formData.get("firstName"),
      lastName: formData.get("lastName"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      country: formData.get("country"),
      city: formData.get("city"),
      linkedinUrl: formData.get("linkedinUrl") || undefined,
      coverLetter: formData.get("coverLetter") || undefined,
      loomVideoUrl: formData.get("loomVideoUrl") || undefined,
    });

    if (!data.success) {
      const fieldErrors: Record<string, string> = {};
      for (const issue of data.error.issues) {
        const key = issue.path[0];
        if (typeof key === "string") fieldErrors[key] = issue.message;
      }
      return NextResponse.json({ fieldErrors }, { status: 400 });
    }

    const { answers, fieldErrors: questionErrors } = parseApplicationAnswers(
      applicationQuestions,
      formData,
    );
    if (Object.keys(questionErrors).length > 0) {
      return NextResponse.json({ fieldErrors: questionErrors }, { status: 400 });
    }

    const requiredLanguages = loadStoredJobLanguages(job.languagesJson);
    const { levels: languageLevels, fieldErrors: languageErrors } =
      parseApplicationLanguageLevelsInput(formData.get("languageLevelsJson"), requiredLanguages);
    if (Object.keys(languageErrors).length > 0) {
      return NextResponse.json({ fieldErrors: languageErrors }, { status: 400 });
    }

    const loomRaw = formData.get("loomVideoUrl");
    const loomResult = validateLoomVideoUrl(
      typeof loomRaw === "string" ? loomRaw : undefined,
      job.loomVideoRequired,
    );
    if (!loomResult.ok) {
      return NextResponse.json(
        { fieldErrors: { loomVideoUrl: loomResult.message } },
        { status: 400 },
      );
    }

    const audioRaw = formData.get("audioRecording");
    const audioFile = audioRaw instanceof File && audioRaw.size > 0 ? audioRaw : null;
    const audioResult = validateAudioRecording(
      audioFile,
      job.audioRecordingRequired,
      job.audioRecordingMaxMinutes,
    );
    if (!audioResult.ok) {
      return NextResponse.json(
        { fieldErrors: { audioRecording: audioResult.message } },
        { status: 400 },
      );
    }

    if (job.loomVideoRequired && job.audioRecordingRequired) {
      return NextResponse.json({ error: "Invalid job configuration" }, { status: 500 });
    }

    const resume = formData.get("resume");
    if (!(resume instanceof File) || resume.size === 0) {
      return NextResponse.json(
        { fieldErrors: { resume: "Resume (PDF) is required" } },
        { status: 400 },
      );
    }

    if (resume.type !== ALLOWED_RESUME_MIME && !resume.name.toLowerCase().endsWith(".pdf")) {
      return NextResponse.json(
        { fieldErrors: { resume: "Only PDF files are allowed" } },
        { status: 400 },
      );
    }

    if (resume.size > MAX_RESUME_BYTES) {
      return NextResponse.json(
        { fieldErrors: { resume: "Resume must be 5 MB or smaller" } },
        { status: 400 },
      );
    }

    const application = await createApplication({
      jobId: job.id,
      firstName: data.data.firstName,
      lastName: data.data.lastName,
      email: data.data.email,
      phone: data.data.phone.trim(),
      country: data.data.country,
      city: data.data.city.trim(),
      linkedinUrl: data.data.linkedinUrl || null,
      coverLetter: data.data.coverLetter || null,
      loomVideoUrl: loomResult.value,
      audioRecordingPath: "",
      answers: JSON.stringify(answers),
      languageLevelsJson:
        languageLevels.length > 0 ? JSON.stringify(languageLevels) : null,
      resumePath: "",
    });

    const key = resumeStorageKey(application.id);
    const uploadRoot = getUploadDir();
    const fullPath = path.join(uploadRoot, key);
    await mkdir(path.dirname(fullPath), { recursive: true });
    const buffer = Buffer.from(await resume.arrayBuffer());
    await writeFile(fullPath, buffer);

    await updateApplicationStoragePaths(application.id, { resumePath: key });

    if (audioResult.value) {
      const ext = audioResult.value.name.split(".").pop() ?? "webm";
      const audioKey = audioStorageKey(application.id, ext);
      const audioFullPath = path.join(uploadRoot, audioKey);
      await mkdir(path.dirname(audioFullPath), { recursive: true });
      const audioBuffer = Buffer.from(await audioResult.value.arrayBuffer());
      await writeFile(audioFullPath, audioBuffer);
      await updateApplicationStoragePaths(application.id, { audioRecordingPath: audioKey });
    }

    return NextResponse.json({ ok: true, id: application.id });
  } catch (err) {
    console.error("Application submit error:", err);
    return NextResponse.json({ error: "Failed to submit application" }, { status: 500 });
  }
}
