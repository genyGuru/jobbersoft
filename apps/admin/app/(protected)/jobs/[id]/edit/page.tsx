import { notFound } from "next/navigation";
import { prisma } from "@jobbersoft/database";
import { parseQuestionOptions, parseStoredJobLocations, loadStoredJobLanguages, type QuestionType } from "@jobbersoft/shared";
import { updateJob, deleteJob } from "@/lib/actions/jobs";
import { JobForm } from "@/components/job-form";
import { DeleteJobButton } from "@/components/delete-job-button";

type Props = { params: Promise<{ id: string }> };

export default async function EditJobPage({ params }: Props) {
  const { id } = await params;
  const job = await prisma.job.findUnique({
    where: { id },
    include: { questions: { orderBy: { sortOrder: "asc" } } },
  });

  if (!job) notFound();

  const boundUpdate = updateJob.bind(null, id);

  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold">Edit job</h1>
      <div className="mt-6 rounded-lg border border-slate-200 bg-white p-6">
        <JobForm
          action={boundUpdate}
          defaultValues={{
            title: job.title,
            slug: job.slug,
            department: job.department,
            locations: parseStoredJobLocations(job.location, job.locationsJson),
            languages: loadStoredJobLanguages(job.languagesJson),
            workMode: job.workMode ?? "",
            employmentType: job.employmentType ?? "",
            salaryMin: job.salaryMin,
            salaryMax: job.salaryMax,
            salaryCurrency: job.salaryCurrency,
            descriptionMd: job.descriptionMd,
            status: job.status,
            closesAt: job.closesAt,
            loomVideoRequired: job.loomVideoRequired,
            loomVideoInstructions: job.loomVideoInstructions,
            audioRecordingRequired: job.audioRecordingRequired,
            audioRecordingMaxMinutes: job.audioRecordingMaxMinutes,
            audioRecordingInstructions: job.audioRecordingInstructions,
            questions: job.questions.map((q) => ({
              label: q.label,
              type: q.type as QuestionType,
              required: q.required,
              options: parseQuestionOptions(q.options),
            })),
          }}
          submitLabel="Save changes"
        />
      </div>
      <form action={deleteJob.bind(null, id)} className="mt-6">
        <DeleteJobButton />
      </form>
    </div>
  );
}
