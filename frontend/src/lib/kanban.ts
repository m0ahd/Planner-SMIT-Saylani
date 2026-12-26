export type ColumnAccent = "cobalt" | "indigo" | "amber" | "teal" | "emerald";

export interface Card {
  id: string;
  title: string;
  details: string;
  assignee: string;
}

export interface Column {
  id: string;
  title: string;
  accent: ColumnAccent;
  cards: Card[];
}

export interface BoardState {
  columns: Column[];
}

export type BoardAction =
  | { type: "HYDRATE"; board: BoardState }
  | { type: "RENAME_COLUMN"; columnId: string; title: string }
  | {
      type: "ADD_CARD";
      columnId: string;
      title: string;
      details: string;
      assignee: string;
      id?: string;
    }
  | { type: "DELETE_CARD"; columnId: string; cardId: string }
  | {
      type: "MOVE_CARD";
      cardId: string;
      targetColumnId: string;
      targetIndex?: number;
    };

export const SUGGESTED_ASSIGNEES = [
  "Maya Lin",
  "Devon Brooks",
  "Priya Nair",
  "Lucas Meyer",
  "Hannah Ortiz",
];

export function createInitialBoardState(): BoardState {
  return {
    columns: [
      {
        id: "col-backlog",
        title: "Backlog",
        accent: "indigo",
        cards: [
          {
            id: "card-1",
            title: "Audit onboarding checklist copy",
            details: "Trim setup copy to three concise steps for first-time workspace visitors.",
            assignee: "Maya Lin",
          },
          {
            id: "card-2",
            title: "Define keyboard navigation shortcuts",
            details: "Document accessible focus order and arrow key support across columns.",
            assignee: "Lucas Meyer",
          },
        ],
      },
      {
        id: "col-ready",
        title: "Ready",
        accent: "cobalt",
        cards: [
          {
            id: "card-3",
            title: "Finalize Q4 release milestone scope",
            details: "Confirm deliverables with product and engineering leads ahead of freeze.",
            assignee: "Devon Brooks",
          },
          {
            id: "card-4",
            title: "Prepare customer feedback synthesis",
            details: "Consolidate interview takeaways from twelve enterprise pilot teams.",
            assignee: "Priya Nair",
          },
        ],
      },
      {
        id: "col-progress",
        title: "In Progress",
        accent: "amber",
        cards: [
          {
            id: "card-5",
            title: "Refine responsive card spacing",
            details: "Ensure comfortable reading width and crisp alignment on 1440px and laptop screens.",
            assignee: "Hannah Ortiz",
          },
          {
            id: "card-6",
            title: "Standardize contrast tokens for Night mode",
            details: "Verify WCAG AA text legibility across slate surfaces and status bars.",
            assignee: "Maya Lin",
          },
        ],
      },
      {
        id: "col-review",
        title: "In Review",
        accent: "teal",
        cards: [
          {
            id: "card-7",
            title: "Validate column rename edge cases",
            details: "Confirm blank titles revert cleanly and Escape restores prior labels.",
            assignee: "Lucas Meyer",
          },
          {
            id: "card-8",
            title: "Cross-browser drag physics verification",
            details: "Test pointer activation thresholds and drop target highlight timing.",
            assignee: "Devon Brooks",
          },
        ],
      },
      {
        id: "col-done",
        title: "Done",
        accent: "emerald",
        cards: [
          {
            id: "card-9",
            title: "Establish Cadence visual palette",
            details: "Select cobalt, teal, and amber contrast accents paired with neutral slate.",
            assignee: "Priya Nair",
          },
          {
            id: "card-10",
            title: "Configure Playwright end-to-end suite",
            details: "Wire headless Chromium verification for core Kanban workflows.",
            assignee: "Hannah Ortiz",
          },
        ],
      },
    ],
  };
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function findCardLocation(
  columns: Column[],
  cardId: string
): { columnId: string; index: number; card: Card } | null {
  for (const column of columns) {
    const index = column.cards.findIndex((card) => card.id === cardId);
    if (index !== -1) {
      return { columnId: column.id, index, card: column.cards[index] };
    }
  }
  return null;
}

function generateCardId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `card-${crypto.randomUUID()}`;
  }
  return `card-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function boardReducer(state: BoardState, action: BoardAction): BoardState {
  switch (action.type) {
    case "HYDRATE":
      return action.board;
    case "RENAME_COLUMN": {
      const nextTitle = action.title.trim();
      if (!nextTitle) return state;
      return {
        columns: state.columns.map((col) =>
          col.id === action.columnId ? { ...col, title: nextTitle } : col
        ),
      };
    }

    case "ADD_CARD": {
      const title = action.title.trim();
      const details = action.details.trim();
      const assignee = action.assignee.trim();
      if (!title || !assignee) return state;

      const newCard: Card = {
        id: action.id ?? generateCardId(),
        title,
        details,
        assignee,
      };

      return {
        columns: state.columns.map((col) =>
          col.id === action.columnId
            ? { ...col, cards: [...col.cards, newCard] }
            : col
        ),
      };
    }

    case "DELETE_CARD": {
      return {
        columns: state.columns.map((col) =>
          col.id === action.columnId
            ? { ...col, cards: col.cards.filter((c) => c.id !== action.cardId) }
            : col
        ),
      };
    }

    case "MOVE_CARD": {
      const source = findCardLocation(state.columns, action.cardId);
      if (!source) return state;

      const targetColumn = state.columns.find((c) => c.id === action.targetColumnId);
      if (!targetColumn) return state;

      const columnsWithoutCard = state.columns.map((col) =>
        col.id === source.columnId
          ? { ...col, cards: col.cards.filter((c) => c.id !== action.cardId) }
          : col
      );

      return {
        columns: columnsWithoutCard.map((col) => {
          if (col.id !== action.targetColumnId) return col;
          const insertIndex =
            action.targetIndex === undefined
              ? col.cards.length
              : Math.max(0, Math.min(action.targetIndex, col.cards.length));
          const updatedCards = [...col.cards];
          updatedCards.splice(insertIndex, 0, source.card);
          return { ...col, cards: updatedCards };
        }),
      };
    }
  }
}
