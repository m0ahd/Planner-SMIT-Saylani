"use client";

import { useState, useReducer, useEffect } from "react";
import {
  DndContext,
  DragOverlay,
  MeasuringStrategy,
  PointerSensor,
  KeyboardSensor,
  closestCorners,
  pointerWithin,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import {
  boardReducer,
  createInitialBoardState,
  findCardLocation,
  type Card,
} from "@/lib/kanban";
import { BoardHeader } from "./BoardHeader";
import { KanbanColumn } from "./KanbanColumn";
import { KanbanCardView } from "./KanbanCard";
import { AddCardModal } from "./AddCardModal";
import { createClient } from "@/lib/supabase/client";

interface KanbanBoardProps {
  userId?: string;
  userEmail?: string;
}

const kanbanCollisionDetection: CollisionDetection = (args) => {
  const pointerCollisions = pointerWithin(args);
  if (pointerCollisions.length > 0) {
    const cardCollision = pointerCollisions.find((collision) => {
      const container = args.droppableContainers.find(
        (dc) => dc.id === collision.id
      );
      return container?.data.current?.type === "card";
    });
    return cardCollision ? [cardCollision] : [pointerCollisions[0]];
  }
  return closestCorners(args);
};

export function KanbanBoard({ userId, userEmail }: KanbanBoardProps) {
  const [board, dispatch] = useReducer(
    boardReducer,
    undefined,
    createInitialBoardState
  );
  const [isDark, setIsDark] = useState(false);
  const [activeCard, setActiveCard] = useState<Card | null>(null);
  const [addModalColumnId, setAddModalColumnId] = useState<string | null>(null);
  const [boardLoaded, setBoardLoaded] = useState(!userId);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    async function loadBoard() {
      const supabase = createClient();
      const { data } = await supabase.from("user_boards").select("board").eq("user_id", userId).maybeSingle();
      if (cancelled) return;
      if (data?.board) {
        dispatch({ type: "HYDRATE", board: data.board as typeof board });
      } else {
        const initial = createInitialBoardState();
        const { error } = await supabase.from("user_boards").insert({ user_id: userId, board: initial });
        if (error?.code === "23505") {
          const { data: existing } = await supabase.from("user_boards").select("board").eq("user_id", userId).single();
          if (existing?.board) dispatch({ type: "HYDRATE", board: existing.board as typeof board });
        }
      }
      if (!cancelled) setBoardLoaded(true);
    }
    void loadBoard();
    return () => { cancelled = true; };
  }, [userId]);

  useEffect(() => {
    if (!userId || !boardLoaded) return;
    const timeout = window.setTimeout(() => {
      void createClient().from("user_boards").update({ board, updated_at: new Date().toISOString() }).eq("user_id", userId);
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [board, boardLoaded, userId]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 6 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  function resolveTarget(overId: string) {
    const columnMatch = board.columns.find((col) => col.id === overId);
    if (columnMatch) {
      return {
        targetColumnId: columnMatch.id,
        targetIndex: columnMatch.cards.length,
      };
    }

    const cardMatch = findCardLocation(board.columns, overId);
    if (cardMatch) {
      return {
        targetColumnId: cardMatch.columnId,
        targetIndex: cardMatch.index,
      };
    }

    return null;
  }

  function handleDragStart(event: DragStartEvent) {
    const loc = findCardLocation(board.columns, String(event.active.id));
    setActiveCard(loc ? loc.card : null);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveCard(null);
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId === overId) return;

    const activeLoc = findCardLocation(board.columns, activeId);
    const target = resolveTarget(overId);
    if (!activeLoc || !target) return;

    if (
      activeLoc.columnId !== target.targetColumnId ||
      activeLoc.index !== target.targetIndex
    ) {
      dispatch({
        type: "MOVE_CARD",
        cardId: activeId,
        targetColumnId: target.targetColumnId,
        targetIndex: target.targetIndex,
      });
    }
  }

  const totalCards = board.columns.reduce(
    (sum, col) => sum + col.cards.length,
    0
  );

  const modalColumn = addModalColumnId
    ? board.columns.find((col) => col.id === addModalColumnId) ?? null
    : null;

  return (
    <div
      data-theme={isDark ? "night" : "day"}
      className="flex min-h-screen flex-col bg-gradient-to-br from-slate-50 via-slate-100/70 to-indigo-50/40 text-slate-900 transition-colors dark:from-slate-950 dark:via-slate-950 dark:to-indigo-950/30 dark:text-slate-50"
    >
      {userId && !boardLoaded ? <div className="flex flex-1 items-center justify-center text-sm text-slate-500">Loading your board…</div> : null}
      <BoardHeader
        totalCards={totalCards}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
        userEmail={userEmail}
      />

      <main className={`mx-auto w-full max-w-[1600px] flex-1 px-4 py-6 sm:px-6 lg:px-8 ${userId && !boardLoaded ? "hidden" : ""}`}>
        <DndContext
          id="cadence-dnd-context"
          sensors={sensors}
          collisionDetection={kanbanCollisionDetection}
          measuring={{ droppable: { strategy: MeasuringStrategy.Always } }}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveCard(null)}
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {board.columns.map((column) => (
              <KanbanColumn
                key={column.id}
                column={column}
                onRenameColumn={(columnId, title) =>
                  dispatch({ type: "RENAME_COLUMN", columnId, title })
                }
                onOpenAddCard={(columnId) => setAddModalColumnId(columnId)}
                onDeleteCard={(columnId, cardId) =>
                  dispatch({ type: "DELETE_CARD", columnId, cardId })
                }
              />
            ))}
          </div>

          <DragOverlay dropAnimation={null} className="pointer-events-none">
            {activeCard ? <KanbanCardView card={activeCard} isOverlay /> : null}
          </DragOverlay>
        </DndContext>
      </main>

      {modalColumn ? (
        <AddCardModal
          columnTitle={modalColumn.title}
          onClose={() => setAddModalColumnId(null)}
          onSubmit={({ title, details, assignee }) => {
            dispatch({
              type: "ADD_CARD",
              columnId: modalColumn.id,
              title,
              details,
              assignee,
            });
            setAddModalColumnId(null);
          }}
        />
      ) : null}
    </div>
  );
}
