import Link from "next/link";
import { redirectIfAuthenticated } from "@/lib/candidate-session";
import { LoginForm } from "@/components/login-form";

export default async function LoginPage() {
  await redirectIfAuthenticated();

  return (
    <main className="mx-auto max-w-md px-4 pb-16 pt-24">
      <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
        <p className="mt-1 text-sm text-slate-600">Sign in to your Jobbersoft account</p>
        <div className="mt-6">
          <LoginForm />
        </div>
      </div>
      <p className="mt-6 text-center text-sm text-slate-600">
        <Link href="/" className="text-brand-600 hover:underline">
          ← Back to home
        </Link>
      </p>
    </main>
  );
}
