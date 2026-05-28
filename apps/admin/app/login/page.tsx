import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/login-form";

export default async function LoginPage() {
  const session = await auth();
  if (session) redirect("/");

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-lg border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-xl font-bold text-brand-700">Jobbersoft Admin</h1>
        <p className="mt-1 text-sm text-slate-500">Sign in to manage careers</p>
        <div className="mt-6">
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
