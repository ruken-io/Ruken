// Opening one story of the built catalogue the way the catalogue test needs it: the story alone in its frame, its
// fonts in, and its root's `data-state` written. Tests wait on that, never on a clock (spec sections 8 and 11).
import { expect, type Page } from "@playwright/test";

export interface StoryEntry {
  id: string;
  title: string;
  name: string;
  type: string;
  tags?: string[];
}

/** The address of one story on its own, without Storybook's frame round it. */
export function storyPath(id: string): string {
  return `/iframe.html?id=${encodeURIComponent(id)}&viewMode=story`;
}

/** Waits until the story has drawn its state and its fonts are in. */
export async function storyHasSettled(page: Page): Promise<void> {
  await expect(page.locator("#storybook-root [data-state]").first()).toBeAttached();
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
}

/**
 * The key that moves the focus to the next control. WebKit on a Mac follows Safari: Tab alone stops only at fields
 * unless the person has turned on keyboard navigation, and Option-Tab reaches every control.
 */
export function tabKey(page: Page): string {
  return page.context().browser()?.browserType().name() === "webkit" && process.platform === "darwin" ? "Alt+Tab" : "Tab";
}
