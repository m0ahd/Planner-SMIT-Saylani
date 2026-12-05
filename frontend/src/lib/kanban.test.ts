import { describe, it, expect } from "vitest";
import {
  boardReducer,
  createInitialBoardState,
  findCardLocation,
  getInitials,
} from "./kanban";

describe("kanban pure state logic", () => {
  it("initializes with exactly 5 columns and dummy cards with assignees", () => {
    const state = createInitialBoardState();
    expect(state.columns).toHaveLength(5);

    const totalCards = state.columns.reduce(
      (count, col) => count + col.cards.length,
      0
    );
    expect(totalCards).toBeGreaterThanOrEqual(5);

    for (const column of state.columns) {
      expect(column.title.trim().length).toBeGreaterThan(0);
      for (const card of column.cards) {
        expect(card.title.trim().length).toBeGreaterThan(0);
        expect(card.details.trim().length).toBeGreaterThan(0);
        expect(card.assignee.trim().length).toBeGreaterThan(0);
      }
    }
  });

  it("extracts initials cleanly for various name formats", () => {
    expect(getInitials("Maya Lin")).toBe("ML");
    expect(getInitials("Devon Brooks")).toBe("DB");
    expect(getInitials("Alex")).toBe("AL");
    expect(getInitials("Mary Jane Watson")).toBe("MW");
    expect(getInitials("   ")).toBe("?");
  });

  it("renames a column and ignores blank names", () => {
    const initial = createInitialBoardState();
    const renamed = boardReducer(initial, {
      type: "RENAME_COLUMN",
      columnId: "col-backlog",
      title: "  Up Next  ",
    });

    expect(renamed.columns[0].title).toBe("Up Next");
    expect(renamed.columns[1].title).toBe(initial.columns[1].title);

    const unchanged = boardReducer(renamed, {
      type: "RENAME_COLUMN",
      columnId: "col-backlog",
      title: "   ",
    });
    expect(unchanged).toBe(renamed);
  });

  it("adds a card with trimmed fields and rejects missing title or assignee", () => {
    const initial = createInitialBoardState();
    const targetCol = initial.columns[1];

    const updated = boardReducer(initial, {
      type: "ADD_CARD",
      columnId: targetCol.id,
      title: "  Ship telemetry hooks  ",
      details: "  Track board interaction timing  ",
      assignee: "  Priya Nair  ",
      id: "card-custom-1",
    });

    const updatedCol = updated.columns[1];
    expect(updatedCol.cards).toHaveLength(targetCol.cards.length + 1);
    expect(updatedCol.cards.at(-1)).toEqual({
      id: "card-custom-1",
      title: "Ship telemetry hooks",
      details: "Track board interaction timing",
      assignee: "Priya Nair",
    });

    const rejectedMissingTitle = boardReducer(initial, {
      type: "ADD_CARD",
      columnId: targetCol.id,
      title: "   ",
      details: "Details",
      assignee: "Priya Nair",
    });
    expect(rejectedMissingTitle).toBe(initial);

    const rejectedMissingAssignee = boardReducer(initial, {
      type: "ADD_CARD",
      columnId: targetCol.id,
      title: "Valid title",
      details: "Details",
      assignee: "  ",
    });
    expect(rejectedMissingAssignee).toBe(initial);
  });

  it("deletes a card from the specified column", () => {
    const initial = createInitialBoardState();
    const firstCol = initial.columns[0];
    const targetCard = firstCol.cards[0];

    const afterDelete = boardReducer(initial, {
      type: "DELETE_CARD",
      columnId: firstCol.id,
      cardId: targetCard.id,
    });

    expect(afterDelete.columns[0].cards).toHaveLength(
      firstCol.cards.length - 1
    );
    expect(
      findCardLocation(afterDelete.columns, targetCard.id)
    ).toBeNull();
  });

  it("moves a card across columns and reorders within the same column", () => {
    const initial = createInitialBoardState();
    const movedCardId = initial.columns[0].cards[0].id;

    const movedAcross = boardReducer(initial, {
      type: "MOVE_CARD",
      cardId: movedCardId,
      targetColumnId: "col-done",
      targetIndex: 0,
    });

    expect(movedAcross.columns[0].cards).toHaveLength(
      initial.columns[0].cards.length - 1
    );
    expect(movedAcross.columns[4].cards[0].id).toBe(movedCardId);

    // Reorder inside col-done: move index 0 down to index 2
    const movedDown = boardReducer(movedAcross, {
      type: "MOVE_CARD",
      cardId: movedCardId,
      targetColumnId: "col-done",
      targetIndex: 2,
    });
    expect(movedDown.columns[4].cards[2].id).toBe(movedCardId);

    // Reorder back up to index 0
    const movedUp = boardReducer(movedDown, {
      type: "MOVE_CARD",
      cardId: movedCardId,
      targetColumnId: "col-done",
      targetIndex: 0,
    });
    expect(movedUp.columns[4].cards[0].id).toBe(movedCardId);
  });

  it("ignores moves with unknown card or column IDs", () => {
    const initial = createInitialBoardState();

    expect(
      boardReducer(initial, {
        type: "MOVE_CARD",
        cardId: "nonexistent-card",
        targetColumnId: "col-done",
      })
    ).toBe(initial);

    expect(
      boardReducer(initial, {
        type: "MOVE_CARD",
        cardId: initial.columns[0].cards[0].id,
        targetColumnId: "nonexistent-col",
      })
    ).toBe(initial);
  });
});
