import { test, expect, type Locator, type Page } from "@playwright/test";

async function dragElementToTarget(
  page: Page,
  source: Locator,
  target: Locator
) {
  const sourceBox = await source.boundingBox();
  const targetBox = await target.boundingBox();
  if (!sourceBox || !targetBox) {
    throw new Error("Could not resolve bounding boxes for drag-and-drop");
  }

  await source.scrollIntoViewIfNeeded();
  const updatedSourceBox = await source.boundingBox();
  const updatedTargetBox = await target.boundingBox();
  if (!updatedSourceBox || !updatedTargetBox) {
    throw new Error("Could not resolve bounding boxes after scroll");
  }

  const sX = updatedSourceBox.x + updatedSourceBox.width / 2;
  const sY = updatedSourceBox.y + updatedSourceBox.height / 2;
  const eX = updatedTargetBox.x + updatedTargetBox.width / 2;
  const eY = updatedTargetBox.y + Math.min(updatedTargetBox.height / 2, 120);

  await page.mouse.move(sX, sY);
  await page.mouse.down();
  // Exceed dnd-kit PointerSensor 6px activation constraint smoothly
  await page.mouse.move(sX + 12, sY + 12, { steps: 6 });
  await expect(source).toHaveClass(/opacity-35/);
  await page.mouse.move(eX, eY, { steps: 15 });
  await page.waitForTimeout(100);
  await page.mouse.up();
}

test.describe("Cadence Kanban Board E2E", () => {
  test("loads dummy data cleanly without console errors or extra features", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: "Cadence", exact: true })
    ).toBeVisible();
    await expect(page.getByText("10 tasks")).toBeVisible();

    const regions = page.locator("main section");
    await expect(regions).toHaveCount(5);

    await expect(page.getByText("Audit onboarding checklist copy")).toBeVisible();
    await expect(page.getByText("Maya Lin").first()).toBeVisible();

    await expect(page.getByRole("searchbox")).toHaveCount(0);
    await expect(page.getByText(/archive/i)).toHaveCount(0);
    await expect(page.getByText(/log in|sign in/i)).toHaveCount(0);

    // Ensure zero emojis appear anywhere in rendered text
    const bodyText = await page.locator("body").innerText();
    expect(/\p{Extended_Pictographic}/u.test(bodyText)).toBe(false);

    expect(errors).toEqual([]);
  });

  test("toggles Day and Night modes with distinct visual surfaces", async ({
    page,
  }) => {
    await page.goto("/");

    const dayBg = await page.evaluate(() =>
      getComputedStyle(document.querySelector("header")!).backgroundColor
    );

    await page.getByRole("button", { name: /switch to night mode/i }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect(
      page.getByRole("button", { name: /switch to day mode/i })
    ).toBeVisible();

    await expect(page.locator("header")).not.toHaveCSS(
      "background-color",
      dayBg
    );

    await page.getByRole("button", { name: /switch to day mode/i }).click();
    await expect(page.locator("html")).not.toHaveClass(/dark/);
  });

  test("renames all five columns inline and handles cancel/blank", async ({
    page,
  }) => {
    await page.goto("/");

    const renames: Array<[string, string]> = [
      ["Backlog", "Ideas"],
      ["Ready", "Queued"],
      ["In Progress", "Active"],
      ["In Review", "QA"],
      ["Done", "Shipped"],
    ];

    for (const [oldName, newName] of renames) {
      await page.getByRole("button", { name: oldName, exact: true }).click();
      const input = page.getByLabel(`Rename column ${oldName}`);
      await input.fill(newName);
      await input.press("Enter");
      await expect(page.getByRole("heading", { name: newName })).toBeVisible();
    }

    // Blank rename reverts cleanly
    await page.getByRole("button", { name: "Ideas", exact: true }).click();
    const blankInput = page.getByLabel("Rename column Ideas");
    await blankInput.fill("   ");
    await blankInput.press("Enter");
    await expect(page.getByRole("heading", { name: "Ideas" })).toBeVisible();

    // Escape cancels rename
    await page.getByRole("button", { name: "Queued", exact: true }).click();
    const escInput = page.getByLabel("Rename column Queued");
    await escInput.fill("Temporary");
    await escInput.press("Escape");
    await expect(page.getByRole("heading", { name: "Queued" })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Temporary" })
    ).toHaveCount(0);
  });

  test("adds a card with title, details, and assignee and deletes cards", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Add card to Backlog" }).click();
    await page.getByLabel("Title").fill("Write release changelog");
    await page
      .getByLabel("Details")
      .fill("Summarize sprint highlights for stakeholders.");
    await page.getByRole("button", { name: "Priya Nair", exact: true }).click();
    await page.getByRole("button", { name: "Create Card" }).click();

    const backlog = page.getByTestId("column-col-backlog");
    await expect(backlog.getByText("Write release changelog")).toBeVisible();
    await expect(
      backlog.getByText("Summarize sprint highlights for stakeholders.")
    ).toBeVisible();
    await expect(backlog.getByTestId("column-count-col-backlog")).toHaveText(
      "3"
    );
    await expect(page.getByText("11 tasks")).toBeVisible();

    await page
      .getByRole("button", { name: "Delete card Write release changelog" })
      .click();
    await expect(backlog.getByText("Write release changelog")).toHaveCount(0);
    await expect(backlog.getByTestId("column-count-col-backlog")).toHaveText(
      "2"
    );
    await expect(page.getByText("10 tasks")).toBeVisible();
  });

  test("drags a card across columns and into an emptied column", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const backlog = page.getByTestId("column-col-backlog");
    const inProgress = page.getByTestId("column-col-progress");
    const done = page.getByTestId("column-col-done");

    const card1 = page.getByTestId("card-card-1");
    await dragElementToTarget(page, card1, inProgress);

    await expect(backlog.getByTestId("column-count-col-backlog")).toHaveText(
      "1"
    );
    await expect(
      inProgress.getByTestId("column-count-col-progress")
    ).toHaveText("3");
    await expect(
      inProgress.getByText("Audit onboarding checklist copy")
    ).toBeVisible();

    // Empty the Done column by deleting its 2 initial cards
    await page
      .getByRole("button", { name: "Delete card Establish Cadence visual palette" })
      .click();
    await page
      .getByRole("button", {
        name: "Delete card Configure Playwright end-to-end suite",
      })
      .click();
    await expect(done.getByText("Drop a card here")).toBeVisible();
    await expect(done.getByTestId("column-count-col-done")).toHaveText("0");

    // Drag card-1 from In Progress into the now-empty Done dropzone
    const movedCard = inProgress.getByTestId("card-card-1");
    const doneDropzone = page.getByTestId("column-dropzone-col-done");
    await dragElementToTarget(page, movedCard, doneDropzone);

    await expect(done.getByTestId("column-count-col-done")).toHaveText("1");
    await expect(
      done.getByText("Audit onboarding checklist copy")
    ).toBeVisible();
  });

  test("reorders cards within the same column", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const ready = page.getByTestId("column-col-ready");
    const firstBefore = ready.locator("article").nth(0);
    await expect(firstBefore).toContainText("Finalize Q4 release milestone scope");

    const card3 = ready.getByTestId("card-card-3");
    const card4 = ready.getByTestId("card-card-4");
    await dragElementToTarget(page, card3, card4);

    const firstAfter = ready.locator("article").nth(0);
    await expect(firstAfter).toContainText("Prepare customer feedback synthesis");
  });

  test("does not persist state across reloads", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Backlog", exact: true }).click();
    const input = page.getByLabel("Rename column Backlog");
    await input.fill("Ephemeral");
    await input.press("Enter");
    await expect(page.getByRole("heading", { name: "Ephemeral" })).toBeVisible();

    await page.reload();
    await expect(page.getByRole("heading", { name: "Backlog" })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Ephemeral" })
    ).toHaveCount(0);
  });
});
