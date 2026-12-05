"use client";

import { useState, useRef, useEffect } from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { Check, Pencil, Plus, X } from "lucide-react";
import { type Column, type ColumnAccent } from "@/lib/kanban";
import { SortableKanbanCard } from "./KanbanCard";

const ACCENT_MAP: Record<
  ColumnAccent,
  { bar: string; badge: string; dot: string }
> = {
  indigo: {
    bar: "bg-indigo-600 dark:bg-indigo-500",
    badge:
      "bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300",
    dot: "bg-indigo-600 dark:bg-indigo-400",
  },
  cobalt: {
    bar: "bg-blue-600 dark:bg-blue-500",
    badge: "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300",
    dot: "bg-blue-600 dark:bg-blue-400",
  },
  amber: {
    bar: "bg-orange-500 dark:bg-amber-500",
    badge:
      "bg-orange-100 text-orange-700 dark:bg-amber-500/20 dark:text-amber-300",
    dot: "bg-orange-500 dark:bg-amber-400",
  },
  teal: {
    bar: "bg-teal-600 dark:bg-teal-500",
    badge: "bg-teal-100 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300",
    dot: "bg-teal-600 dark:bg-teal-400",
  },
  emerald: {
    bar: "bg-emerald-600 dark:bg-emerald-500",
    badge:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
    dot: "bg-emerald-600 dark:bg-emerald-400",
  },
};

interface KanbanColumnProps {
  column: Column;
  onRenameColumn: (columnId: string, title: string) => void;
  onOpenAddCard: (columnId: string) => void;
  onDeleteCard: (columnId: string, cardId: string) => void;
}

export function KanbanColumn({
  column,
  onRenameColumn,
  onOpenAddCard,
  onDeleteCard,
}: KanbanColumnProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(column.title);
  const inputRef = useRef<HTMLInputElement>(null);

  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { type: "column", columnId: column.id },
  });

  function startEditing() {
    setDraftTitle(column.title);
    setIsEditing(true);
  }

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  function commitRename() {
    const trimmed = draftTitle.trim();
    if (trimmed && trimmed !== column.title) {
      onRenameColumn(column.id, trimmed);
    } else {
      setDraftTitle(column.title);
    }
    setIsEditing(false);
  }

  function cancelRename() {
    setDraftTitle(column.title);
    setIsEditing(false);
  }

  const accent = ACCENT_MAP[column.accent];

  return (
    <section
      data-testid={`column-${column.id}`}
      aria-label={column.title}
      className={`flex min-h-[460px] flex-col overflow-hidden rounded-2xl border transition-colors ${
        isOver
          ? "border-indigo-400 bg-indigo-50/60 dark:border-indigo-500 dark:bg-indigo-950/30"
          : "border-slate-200/90 bg-slate-100/80 dark:border-slate-800 dark:bg-slate-900/75"
      }`}
    >
      <div className={`h-1.5 w-full ${accent.bar}`} />

      <div className="flex items-center justify-between gap-2 px-3.5 pt-3 pb-2">
        {isEditing ? (
          <div className="flex flex-1 items-center gap-1">
            <input
              ref={inputRef}
              type="text"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              onBlur={commitRename}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  commitRename();
                } else if (e.key === "Escape") {
                  e.preventDefault();
                  cancelRename();
                }
              }}
              aria-label={`Rename column ${column.title}`}
              maxLength={40}
              className="w-full rounded-md border border-indigo-400 bg-white px-2 py-1 text-sm font-semibold text-slate-900 focus:outline-none dark:border-indigo-500 dark:bg-slate-950 dark:text-slate-50"
            />
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={commitRename}
              aria-label="Save column name"
              className="rounded-md p-1 text-teal-600 hover:bg-teal-50 dark:text-teal-400 dark:hover:bg-teal-500/15"
            >
              <Check className="h-4 w-4" />
            </button>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={cancelRename}
              aria-label="Cancel rename"
              className="rounded-md p-1 text-slate-500 hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${accent.dot}`}
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={startEditing}
              title="Click to rename column"
              className="group/title flex min-w-0 items-center gap-1.5 rounded px-1 py-0.5 text-left transition hover:bg-white/70 dark:hover:bg-slate-800/80"
            >
              <h2 className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                {column.title}
              </h2>
              <Pencil className="h-3 w-3 shrink-0 text-slate-400 opacity-0 transition group-hover/title:opacity-100" />
            </button>
            <span
              data-testid={`column-count-${column.id}`}
              className={`ml-auto shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums ${accent.badge}`}
            >
              {column.cards.length}
            </span>
          </div>
        )}

        {!isEditing ? (
          <button
            type="button"
            onClick={() => onOpenAddCard(column.id)}
            aria-label={`Add card to ${column.title}`}
            className="rounded-lg p-1 text-slate-500 transition hover:bg-white hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-indigo-400"
          >
            <Plus className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      <div
        ref={setNodeRef}
        data-testid={`column-dropzone-${column.id}`}
        className="flex flex-1 flex-col gap-2.5 px-3 py-2"
      >
        <SortableContext
          items={column.cards.map((c) => c.id)}
          strategy={verticalListSortingStrategy}
        >
          {column.cards.length === 0 ? (
            <div className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300/90 p-4 text-center text-xs text-slate-400 dark:border-slate-700 dark:text-slate-500">
              Drop a card here
            </div>
          ) : (
            column.cards.map((card) => (
              <SortableKanbanCard
                key={card.id}
                card={card}
                columnId={column.id}
                onDelete={onDeleteCard}
              />
            ))
          )}
        </SortableContext>
      </div>

      <div className="p-3 pt-1">
        <button
          type="button"
          onClick={() => onOpenAddCard(column.id)}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-white/60 py-2 text-xs font-medium text-slate-600 transition hover:border-indigo-400 hover:bg-white hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-indigo-600 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-300 dark:hover:border-indigo-500 dark:hover:bg-slate-800 dark:hover:text-indigo-300"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add card</span>
        </button>
      </div>
    </section>
  );
}
