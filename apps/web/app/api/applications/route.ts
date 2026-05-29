import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { createApplication, listJobQuestions, prisma } from "@jobbersoft/database";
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
} from "@jobbersoft/shared/upload";
import {
  parseApplicationAnswers,
  parseQuestionOptions,
  type ApplicationQuestion,
} from "@jobbersoft/shared/job-question";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const jobSlug = formData.get("jobSlug");

    if (typeof jobSlug !== "string" || !jobSlug) {
      return NextResponse.json({ error: "Invalid job" }, { status: 400 });
    }

    const job = await prisma.job.findFirst({
      where: { slug: jobSlug, status: "OPEN" },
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
      phone: formData.get("phone") || undefined,
      linkedinUrl: formData.get("linkedinUrl") || undefined,
      coverLetter: formData.get("coverLetter") || undefined,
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
      phone: data.data.phone || null,
      linkedinUrl: data.data.linkedinUrl || null,
      coverLetter: data.data.coverLetter || null,
      answers: JSON.stringify(answers),
      resumePath: "",
    });

    const key = resumeStorageKey(application.id);
    const uploadRoot = getUploadDir();
    const fullPath = path.join(uploadRoot, key);
    await mkdir(path.dirname(fullPath), { recursive: true });
    const buffer = Buffer.from(await resume.arrayBuffer());
    await writeFile(fullPath, buffer);

    await prisma.application.update({
      where: { id: application.id },
      data: { resumePath: key },
    });

    return NextResponse.json({ ok: true, id: application.id });
  } catch (err) {
    console.error("Application submit error:", err);
    return NextResponse.json({ error: "Failed to submit application" }, { status: 500 });
  }
}
