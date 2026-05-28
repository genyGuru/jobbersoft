"use client";

export function DeleteJobButton() {
  return (
    <button
      type="submit"
      className="text-sm text-red-600 hover:underline"
      onClick={(e) => {
        if (!confirm("Delete this job and all applications?")) {
          e.preventDefault();
        }
      }}
    >
      Delete job
    </button>
  );
}
