import { createJob } from "@/lib/actions/jobs";
import { JobForm } from "@/components/job-form";

export default function NewJobPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-2xl font-bold">New job</h1>
      <div className="mt-6 rounded-lg border border-slate-200 bg-white p-6">
        <JobForm action={createJob} submitLabel="Create job" />
      </div>
    </div>
  );
}
