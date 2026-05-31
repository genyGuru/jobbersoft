"use client";

import { useActionState, useState } from "react";
import type { AboutPageContent, AboutPageHelpItem } from "@jobbersoft/shared/about-page";
import {
  updateAboutPageContent,
  type AboutPageActionState,
} from "@/lib/actions/about-page";

type AboutPageFormProps = {
  defaultContent: AboutPageContent;
};

function Field({
  label,
  name,
  defaultValue,
  error,
  multiline,
  rows = 4,
}: {
  label: string;
  name: string;
  defaultValue: string;
  error?: string;
  multiline?: boolean;
  rows?: number;
}) {
  const className = "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm";

  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      {multiline ? (
        <textarea
          id={name}
          name={name}
          rows={rows}
          defaultValue={defaultValue}
          className={className}
        />
      ) : (
        <input id={name} name={name} type="text" defaultValue={defaultValue} className={className} />
      )}
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}

export function AboutPageForm({ defaultContent }: AboutPageFormProps) {
  const [state, formAction, pending] = useActionState(updateAboutPageContent, {});
  const [helpItems, setHelpItems] = useState<AboutPageHelpItem[]>(defaultContent.helpItems);

  function updateHelpItem(index: number, patch: Partial<AboutPageHelpItem>) {
    setHelpItems((items) =>
      items.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    );
  }

  function addHelpItem() {
    setHelpItems((items) => [...items, { title: "", body: "" }]);
  }

  function removeHelpItem(index: number) {
    setHelpItems((items) => items.filter((_, i) => i !== index));
  }

  return (
    <form action={formAction} className="space-y-8">
      <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Main content</h2>
        <Field
          label="Page title"
          name="pageTitle"
          defaultValue={defaultContent.pageTitle}
          error={state.errors?.pageTitle}
        />
        <Field
          label="Introduction"
          name="introMarkdown"
          defaultValue={defaultContent.introMarkdown}
          error={state.errors?.introMarkdown}
          multiline
          rows={14}
        />
        <p className="text-xs text-slate-500">
          Separate paragraphs with a blank line. Markdown is supported for bold and links.
        </p>
      </section>

      <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Overview</h2>
        <Field
          label="Section title"
          name="overviewTitle"
          defaultValue={defaultContent.overviewTitle}
          error={state.errors?.overviewTitle}
        />
        <Field
          label="Overview text"
          name="overviewBody"
          defaultValue={defaultContent.overviewBody}
          error={state.errors?.overviewBody}
          multiline
          rows={4}
        />
      </section>

      <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">How we help</h2>
          <button
            type="button"
            onClick={addHelpItem}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
          >
            + Add item
          </button>
        </div>
        <Field
          label="Section title"
          name="helpTitle"
          defaultValue={defaultContent.helpTitle}
          error={state.errors?.helpTitle}
        />
        <ul className="space-y-4">
          {helpItems.map((item, index) => (
            <li key={index} className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">Item {index + 1}</span>
                {helpItems.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeHelpItem(index)}
                    className="text-sm text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>
              <input
                type="text"
                value={item.title}
                onChange={(e) => updateHelpItem(index, { title: e.target.value })}
                placeholder="Title"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                value={item.body}
                onChange={(e) => updateHelpItem(index, { body: e.target.value })}
                rows={3}
                placeholder="Description"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </li>
          ))}
        </ul>
        <input type="hidden" name="helpItemsJson" value={JSON.stringify(helpItems)} readOnly />
        {state.errors?.helpItems && (
          <p className="text-sm text-red-600">{state.errors.helpItems}</p>
        )}
      </section>

      <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-slate-900">Trusted clients section</h2>
        <Field
          label="Banner headline"
          name="clientsEyebrow"
          defaultValue={defaultContent.clientsEyebrow}
          error={state.errors?.clientsEyebrow}
        />
        <Field
          label="Section title"
          name="clientsTitle"
          defaultValue={defaultContent.clientsTitle}
          error={state.errors?.clientsTitle}
        />
        <Field
          label="Section subtitle"
          name="clientsSubtitle"
          defaultValue={defaultContent.clientsSubtitle}
          error={state.errors?.clientsSubtitle}
          multiline
          rows={2}
        />
        <p className="text-xs text-slate-500">
          Client logos are loaded from the public site assets and are not edited here.
        </p>
      </section>

      {state.message && (
        <p className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-800">{state.message}</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save about page"}
      </button>
    </form>
  );
}
