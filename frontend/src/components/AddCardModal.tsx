"use client";

import { useState, useEffect, useRef } from "react";
import { X } from "lucide-react";
import { SUGGESTED_ASSIGNEES } from "@/lib/kanban";

interface AddCardModalProps {
  columnTitle: string;
  onClose: () => void;
  onSubmit: (data: { title: string; details: string; assignee: string }) => void;
}

export function AddCardModal({
  columnTitle,
  onClose,
  onSubmit,
}: AddCardModalProps) {
  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [assignee, setAssignee] = useState("");
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleInputRef.current?.focus();

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const canSubmit = title.trim().length > 0 && assignee.trim().length > 0;

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    onSubmit({
      title: title.trim(),
      details: details.trim(),
      assignee: assignee.trim(),
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-card-heading"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="add-card-heading"
              className="text-base font-semibold text-slate-900 dark:text-slate-50"
            >
              New Card
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Adding to{" "}
              <span className="font-medium text-indigo-600 dark:text-indigo-400">
                {columnTitle}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleFormSubmit} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="card-title-input"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Title
            </label>
            <input
              ref={titleInputRef}
              id="card-title-input"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Implement API rate limiting"
              maxLength={80}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50 dark:placeholder:text-slate-500"
            />
          </div>

          <div>
            <label
              htmlFor="card-details-input"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Details
            </label>
            <textarea
              id="card-details-input"
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Brief summary of the task deliverables..."
              maxLength={240}
              className="mt-1.5 w-full resize-none rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50 dark:placeholder:text-slate-500"
            />
          </div>

          <div>
            <label
              htmlFor="card-assignee-input"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Responsible Person
            </label>
            <input
              id="card-assignee-input"
              type="text"
              required
              value={assignee}
              onChange={(e) => setAssignee(e.target.value)}
              placeholder="e.g., Maya Lin"
              maxLength={40}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-50 dark:placeholder:text-slate-500"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SUGGESTED_ASSIGNEES.map((person) => (
                <button
                  key={person}
                  type="button"
                  onClick={() => setAssignee(person)}
                  className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition ${
                    assignee === person
                      ? "border-teal-500 bg-teal-50 text-teal-700 dark:border-teal-400 dark:bg-teal-500/20 dark:text-teal-300"
                      : "border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  }`}
                >
                  {person}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-indigo-500 dark:hover:bg-indigo-400"
            >
              Create Card
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
