import type { Components } from "react-markdown";
import ReactMarkdown from "react-markdown";

const markdownComponents: Components = {
  h2: ({ children }) => (
    <h2 className="border-b border-slate-200 pb-2 text-xl font-semibold text-slate-900 first:mt-0 [&:not(:first-child)]:mt-8">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-6 text-lg font-semibold text-slate-900">{children}</h3>
  ),
  p: ({ children }) => <p className="mt-3 leading-relaxed text-slate-600">{children}</p>,
  ul: ({ children }) => (
    <ul className="mt-3 list-disc space-y-2 pl-5 text-slate-600">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="mt-3 list-decimal space-y-2 pl-5 text-slate-600">{children}</ol>
  ),
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  strong: ({ children }) => (
    <strong className="font-semibold text-slate-800">{children}</strong>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      className="font-medium text-brand-600 underline decoration-brand-200 underline-offset-2 hover:text-brand-700"
      target="_blank"
      rel="noopener noreferrer"
    >
      {children}
    </a>
  ),
  blockquote: ({ children }) => (
    <blockquote className="mt-4 border-l-4 border-brand-200 bg-brand-50/50 py-2 pl-4 text-slate-600 italic">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-8 border-slate-200" />,
};

type JobDescriptionProps = {
  markdown: string;
};

export function JobDescription({ markdown }: JobDescriptionProps) {
  return (
    <div className="mt-8 rounded-lg border border-slate-200 bg-white px-6 py-6 shadow-sm sm:px-8">
      <ReactMarkdown components={markdownComponents}>{markdown}</ReactMarkdown>
    </div>
  );
}
