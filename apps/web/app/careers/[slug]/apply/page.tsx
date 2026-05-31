import Link from "next/link";
import { notFound } from "next/navigation";
import { parseQuestionOptions } from "@jobbersoft/shared/job-question";
import { loadStoredJobLanguages } from "@jobbersoft/shared/job-languages";
import { getOpenJobBySlug } from "@/lib/jobs";
import { ApplyForm } from "@/components/apply-form";

type Props = { params: Promise<{ slug: string }> };

export default async function ApplyPage({ params }: Props) {
  const { slug } = await params;
  const job = await getOpenJobBySlug(slug);

  if (!job) {
    notFound();
  }

  const questions = job.questions.map((q) => ({
    id: q.id,
    label: q.label,
    type: q.type,
    required: q.required,
    options: parseQuestionOptions(q.options),
  }));
  const requiredLanguages = loadStoredJobLanguages(job.languagesJson);

  return (
    <div className="max-w-xl">
      <Link href={`/careers/${slug}`} className="text-sm text-brand-600 hover:underline">
        ← Back to job
      </Link>
      <h1 className="mt-4 text-2xl font-bold">Apply</h1>
      <div className="mt-8 rounded-lg border border-slate-200 bg-white p-6">
        <ApplyForm
          jobSlug={job.slug}
          jobTitle={job.title}
          questions={questions}
          loomVideoRequired={job.loomVideoRequired}
          loomVideoInstructions={job.loomVideoInstructions}
          audioRecordingRequired={job.audioRecordingRequired}
          audioRecordingMaxMinutes={job.audioRecordingMaxMinutes}
          audioRecordingInstructions={job.audioRecordingInstructions}
          requiredLanguages={requiredLanguages}
        />
      </div>
    </div>
  );
}
