"use client";

import { Moon, Sun } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface BoardHeaderProps {
  totalCards: number;
  isDark: boolean;
  onToggleTheme: () => void;
  userEmail?: string;
}

export function BoardHeader({
  totalCards,
  isDark,
  onToggleTheme,
  userEmail,
}: BoardHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/90 bg-white/90 backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3.5">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 via-blue-600 to-teal-500 shadow-sm shadow-indigo-500/25"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="4" width="5" height="16" rx="1.5" />
              <rect x="10" y="4" width="5" height="11" rx="1.5" />
              <rect x="17" y="4" width="4" height="14" rx="1.5" />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-50">
                Cadence
              </h1>
              <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 dark:border-indigo-500/30 dark:bg-indigo-500/15 dark:text-indigo-300">
                {totalCards} {totalCards === 1 ? "task" : "tasks"}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Product Delivery Board
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
        {userEmail ? <><span className="hidden text-xs text-slate-500 sm:inline">{userEmail}</span><button type="button" onClick={async () => { await createClient().auth.signOut(); window.location.reload(); }} className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">Sign out</button></> : null}
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? "Switch to day mode" : "Switch to night mode"}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 shadow-xs transition hover:border-indigo-300 hover:bg-indigo-50/70 hover:text-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-teal-500/50 dark:hover:bg-slate-800 dark:hover:text-teal-300"
        >
          {isDark ? (
            <>
              <Sun className="h-4 w-4 text-amber-400" />
              <span>Day Mode</span>
            </>
          ) : (
            <>
              <Moon className="h-4 w-4 text-indigo-600" />
              <span>Night Mode</span>
            </>
          )}
        </button>
        </div>
      </div>
    </header>
  );
}
