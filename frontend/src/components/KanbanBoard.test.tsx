import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { KanbanBoard } from "./KanbanBoard";

describe("KanbanBoard UI", () => {
  beforeEach(() => {
    document.documentElement.classList.remove("dark");
  });

  it("renders the five columns with dummy data and no extra MVP features", () => {
    render(<KanbanBoard />);

    expect(screen.getByText("Cadence")).toBeInTheDocument();
    expect(screen.getAllByRole("region")).toHaveLength(5);
    expect(screen.getByText("Backlog")).toBeInTheDocument();
    expect(screen.getByText("Ready")).toBeInTheDocument();
    expect(screen.getByText("In Progress")).toBeInTheDocument();
    expect(screen.getByText("In Review")).toBeInTheDocument();
    expect(screen.getByText("Done")).toBeInTheDocument();

    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
    expect(screen.queryByText(/archive/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/sign in|log in/i)).not.toBeInTheDocument();
  });

  it("toggles between Day mode and Night mode", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    const toggleButton = screen.getByRole("button", {
      name: /switch to night mode/i,
    });
    expect(document.documentElement).not.toHaveClass("dark");

    await user.click(toggleButton);

    expect(document.documentElement).toHaveClass("dark");
    expect(
      screen.getByRole("button", { name: /switch to day mode/i })
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: /switch to day mode/i })
    );
    expect(document.documentElement).not.toHaveClass("dark");
  });

  it("renames a column inline and supports Escape to cancel", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    await user.click(screen.getByRole("button", { name: "Backlog" }));
    const input = screen.getByLabelText("Rename column Backlog");
    await user.clear(input);
    await user.type(input, "Triage{Enter}");

    expect(screen.getByText("Triage")).toBeInTheDocument();

    // Cancel rename with Escape
    await user.click(screen.getByRole("button", { name: "Triage" }));
    const secondInput = screen.getByLabelText("Rename column Triage");
    await user.clear(secondInput);
    await user.type(secondInput, "Discarded{Escape}");

    expect(screen.getByText("Triage")).toBeInTheDocument();
    expect(screen.queryByText("Discarded")).not.toBeInTheDocument();
  });

  it("adds a new card with title, details, and responsible person, then deletes it", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    const readyColumn = screen.getByTestId("column-col-ready");
    expect(within(readyColumn).getByTestId("column-count-col-ready")).toHaveTextContent(
      "2"
    );

    await user.click(
      screen.getByRole("button", { name: "Add card to Ready" })
    );

    await user.type(screen.getByLabelText("Title"), "Deploy edge cache");
    await user.type(
      screen.getByLabelText("Details"),
      "Configure regional cache headers for static assets."
    );
    await user.type(
      screen.getByLabelText("Responsible Person"),
      "Nadia Patel"
    );
    await user.click(screen.getByRole("button", { name: "Create Card" }));

    expect(within(readyColumn).getByText("Deploy edge cache")).toBeInTheDocument();
    expect(
      within(readyColumn).getByText(
        "Configure regional cache headers for static assets."
      )
    ).toBeInTheDocument();
    expect(within(readyColumn).getByText("Nadia Patel")).toBeInTheDocument();
    expect(within(readyColumn).getByTestId("column-count-col-ready")).toHaveTextContent(
      "3"
    );

    await user.click(
      screen.getByRole("button", { name: "Delete card Deploy edge cache" })
    );

    expect(
      within(readyColumn).queryByText("Deploy edge cache")
    ).not.toBeInTheDocument();
    expect(within(readyColumn).getByTestId("column-count-col-ready")).toHaveTextContent(
      "2"
    );
  });
});
