// The gamepad's own jobs on the blocks that carry them (spec 2026-12-12, criterion 5): Back closes a Card and a card
// holding typed words asks first; the shoulders step Tabs; the back triggers step the MenuBar and View jumps the ring
// to its lit place; the right stick scrolls; the middle button and GamepadHelpButton open GamepadHelpCard; the help
// button shows only while a pad is in use. Each waits on `data-state` or the focus, never on a clock.
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PAD, plugInPad, pressPad } from "./support/pad.ts";
import { storyHasSettled, storyPath, type StoryEntry } from "./support/story.ts";

const entries = Object.values(
  (JSON.parse(readFileSync(join(process.cwd(), "storybook-static/index.json"), "utf8")) as { entries: Record<string, StoryEntry> })
    .entries,
);

async function open(page: Page, name: string): Promise<void> {
  const story = entries.find((entry) => entry.type === "story" && entry.name === name);
  if (story === undefined) throw new Error(`No story named "${name}"`);
  await plugInPad(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(storyPath(story.id));
  await storyHasSettled(page);
}

const focusedName = (page: Page) =>
  page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent?.trim());

test("Back closes a card", async ({ page }) => {
  await open(page, "Card, open");
  const card = page.locator("dialog");
  await expect(card).toHaveAttribute("data-state", "open");
  await pressPad(page, PAD.b);
  await expect(card).toHaveAttribute("data-state", "closed");
  await expect(card).not.toHaveAttribute("open");
});

test("a card holding typed words asks Leave without saving? first, and Back keeps editing", async ({ page }) => {
  await open(page, "Card, holds typed words");
  const card = page.locator("dialog");
  await pressPad(page, PAD.b);
  await expect(card).toHaveAttribute("data-state", "asking");
  await expect(card).toHaveAttribute("aria-label", "Leave without saving?");
  await pressPad(page, PAD.b);
  await expect(card).toHaveAttribute("data-state", "open");
  await pressPad(page, PAD.b);
  await page.getByRole("button", { name: "Leave", exact: true }).click();
  await expect(card).toHaveAttribute("data-state", "closed");
});

test("a card with a step before it is stacked, and shows Back", async ({ page }) => {
  await open(page, "Card, stacked by Back");
  await expect(page.locator("dialog")).toHaveAttribute("data-state", "stacked");
  await expect(page.getByRole("button", { name: "Back" })).toBeVisible();
});

test("the shoulders step through tabs", async ({ page }) => {
  await open(page, "Tabs, five");
  const tabs = page.locator("[data-pad-tabs]");
  await expect(tabs).toHaveAttribute("data-state", "talk");
  await pressPad(page, PAD.rb);
  await expect(tabs).toHaveAttribute("data-state", "reviews");
  await pressPad(page, PAD.lb);
  await pressPad(page, PAD.lb);
  await expect(tabs).toHaveAttribute("data-state", "clips");
});

test("the back triggers step the menu bar, and View jumps the ring to its lit place", async ({ page }) => {
  await open(page, "MenuBar, feed lit");
  await pressPad(page, PAD.rt);
  expect(await focusedName(page)).toBe("Search");
  await pressPad(page, PAD.rt);
  expect(await focusedName(page)).toBe("Studio");
  await pressPad(page, PAD.lt);
  await pressPad(page, PAD.lt);
  expect(await focusedName(page)).toBe("Feed");
  await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await pressPad(page, PAD.view);
  expect(await focusedName(page)).toBe("Feed");
});

test("the right stick scrolls", async ({ page }) => {
  await open(page, "Card, long");
  await pressPad(page, PAD.down);
  const card = page.locator("dialog");
  const before = await card.evaluate((el) => el.scrollTop);
  await page.evaluate(async () => {
    const pad = (window as unknown as { standInPad: { stick(y: number): void; frames(n: number): Promise<void> } }).standInPad;
    pad.stick(1);
    await pad.frames(3);
    pad.stick(0);
    await pad.frames(2);
  });
  expect(await card.evaluate((el) => el.scrollTop)).toBeGreaterThan(before);
});

test("the middle button opens the gamepad help card", async ({ page }) => {
  await open(page, "GamepadHelpCard, closed");
  const card = page.locator("dialog");
  await expect(card).toHaveAttribute("data-state", "closed");
  await pressPad(page, PAD.home);
  await expect(card).toHaveAttribute("data-state", "open");
  await expect(card.locator(".label")).toHaveCount(8);
});

test("the gamepad help button shows only while a pad is in use, and asks for help", async ({ page }) => {
  await open(page, "GamepadHelpButton");
  const button = page.getByRole("button", { name: "Gamepad help" });
  await page.keyboard.press("Shift");
  await expect(button).toBeHidden();
  await pressPad(page, PAD.down);
  await expect(button).toBeVisible();
  await page.evaluate(() => addEventListener("rk-pad-help", () => (document.body.dataset.asked = "yes")));
  await pressPad(page, PAD.a);
  await expect(page.locator("body")).toHaveAttribute("data-asked", "yes");
});

test("the gamepad keyboard types with A, deletes with X, and Menu puts it away", async ({ page }) => {
  await open(page, "GamepadKeyboard, letters");
  const field = page.getByRole("textbox", { name: "Name your game" });
  const keys = page.getByRole("group", { name: "Keyboard" });
  await expect(keys).toHaveAttribute("data-state", "letters");
  // The ring starts on "e", in the middle of the top row, as the mockup lights it; right moves it to "r".
  await expect.poll(() => focusedName(page)).toBe("e");
  await pressPad(page, PAD.right);
  await expect.poll(() => focusedName(page)).toBe("r");
  await pressPad(page, PAD.a);
  await expect(field).toHaveValue("Frogr");
  await pressPad(page, PAD.x);
  await expect(field).toHaveValue("Frog");
  await pressPad(page, PAD.menu);
  await expect(keys).toHaveCount(0);
});

test("the numbers keyboard has only numbers, Delete and Done", async ({ page }) => {
  await open(page, "GamepadKeyboard, numbers");
  const keys = page.getByRole("group", { name: "Keyboard" });
  await expect(keys).toHaveAttribute("data-state", "numbers");
  await expect(keys.getByRole("button")).toHaveText(["1", "2", "3", "4", "5", "6", "7", "8", "9", "0", "Delete", "Done"]);
});
