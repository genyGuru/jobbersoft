import Image from "next/image";
import Link from "next/link";
import { signOutAction } from "@/lib/actions/auth";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/home-page", label: "Home page" },
  { href: "/about-us", label: "About us" },
  { href: "/jobs", label: "Jobs" },
  { href: "/applications", label: "Applications" },
];

export function AdminNav() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-6">
          <span className="font-semibold text-brand-700">Jobbersoft Admin</span>
          <nav className="flex gap-4 text-sm">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-slate-600 hover:text-brand-700"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <form action={signOutAction}>
          <button
            type="submit"
            className="text-sm text-slate-500 hover:text-slate-800"
          >
            Sign out
          </button>
        </form>
      </div>
    </header>
  );
}
