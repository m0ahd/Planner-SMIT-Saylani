"use client";

import type { HTMLAttributes, PointerEventHandler } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Trash2 } from "lucide-react";
import { type Card, getInitials } from "@/lib/kanban";

const AVATAR_STYLES = [
  "bg-indigo-600 text-white dark:bg-indigo-500",
  "bg-teal-600 text-white dark:bg-teal-500",
  "bg-amber-600 text-white dark:bg-amber-500",
];

function getAvatarTone(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  }
  return AVATAR_STYLES[hash % AVATAR_STYLES.length];
}

interface KanbanCardViewProps {
  card: Card;
  onDelete?: () => void;
  isOverlay?: boolean;
  dragHandleProps?: HTMLAttributes<HTMLSpanElement>;
}

export function KanbanCardView({
  card,
  onDelete,
  isOverlay = false,
  dragHandleProps,
}: KanbanCardViewProps) {
  return (
    <div
      className={`group relative rounded-xl border bg-white p-3.5 transition-all dark:bg-slate-900 ${
        isOverlay
          ? "rotate-1 border-indigo-500 shadow-xl ring-2 ring-indigo-500/20 dark:border-indigo-400"
          : "border-slate-200/90 shadow-xs hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:hover:border-indigo-500/60"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2">
          <span
            {...dragHandleProps}
            aria-label={`Reorder ${card.title}`}
            className="mt-0.5 shrink-0 cursor-grab rounded text-slate-300 transition-colors group-hover:text-slate-400 focus-visible:outline-2 focus-visible:outline-indigo-600 active:cursor-grabbing dark:text-slate-600 dark:group-hover:text-slate-400"
          >
            <GripVertical className="h-4 w-4" />
          </span>
          <h3 className="text-sm font-semibold leading-snug text-slate-900 dark:text-slate-50">
            {card.title}
          </h3>
        </div>

        {onDelete ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onDelete();
            }}
            onPointerDown={(e) => e.stopPropagation()}
            aria-label={`Delete card ${card.title}`}
            className="shrink-0 rounded-md p-1 text-slate-400 opacity-75 transition hover:bg-orange-50 hover:text-orange-600 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-orange-600 group-hover:opacity-100 dark:text-slate-500 dark:hover:bg-orange-500/15 dark:hover:text-amber-400"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>

      {card.details ? (
        <p className="mt-2 pl-6 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {card.details}
        </p>
      ) : null}

      <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-2.5 pl-6 dark:border-slate-800/90">
        <span
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold tracking-tight ${getAvatarTone(
            card.assignee
          )}`}
          aria-hidden="true"
        >
          {getInitials(card.assignee)}
        </span>
        <span className="truncate text-xs font-medium text-slate-700 dark:text-slate-200">
          {card.assignee}
        </span>
      </div>
    </div>
  );
}

interface SortableKanbanCardProps {
  card: Card;
  columnId: string;
  onDelete: (columnId: string, cardId: string) => void;
}

export function SortableKanbanCard({
  card,
  columnId,
  onDelete,
}: SortableKanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: { type: "card", columnId },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const { onPointerDown, ...keyboardListeners } = listeners ?? {};

  return (
    <article
      ref={setNodeRef}
      style={style}
      data-testid={`card-${card.id}`}
      onPointerDown={onPointerDown as PointerEventHandler<HTMLElement> | undefined}
      className={`touch-none cursor-grab active:cursor-grabbing ${
        isDragging ? "opacity-35" : "opacity-100"
      }`}
    >
      <KanbanCardView
        card={card}
        onDelete={() => onDelete(columnId, card.id)}
        dragHandleProps={{
          ...attributes,
          ...(keyboardListeners as HTMLAttributes<HTMLSpanElement>),
        }}
      />
    </article>
  );
}
