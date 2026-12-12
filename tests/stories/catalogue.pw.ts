// The catalogue test (spec 2026-12-12, criteria 3 to 5): every story of the built catalogue, at the four layouts plus
// the smallest phone, waits on its `data-state`, then checks that nothing spills past the screen and no two controls
// overlap (measured from boxes), that Tab reaches a control with the ring showing, and that the gamepad reaches every
// control Tab reaches.
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { storyHasSettled, storyPath, tabKey, type StoryEntry } from "./support/story.ts";
import { padReachesEverything, plugInPad } from "./support/pad.ts";

const LAYOUTS = [
  { name: "small phone", width: 360, height: 640 },
  { name: "tablet upright", width: 820, height: 1180 },
  { name: "phone sideways", width: 844, height: 390 },
  { name: "computer", width: 1440, height: 900 },
] as const;

const index = JSON.parse(readFileSync(join(process.cwd(), "storybook-static/index.json"), "utf8")) as {
  entries: Record<string, StoryEntry>;
};
const stories = Object.values(index.entries).filter((entry) => entry.type === "story");

/** What a person can press, shown on screen. */
const CONTROLS = "button:not([disabled]), a[href], input:not([type=hidden]), textarea, select, [role=switch]:not([disabled]), [role=tab]:not([disabled]), [role=radio]:not([disabled]), [tabindex='0']";

async function problems(page: Page): Promise<string[]> {
  return page.evaluate((selector) => {
    const found: string[] = [];
    const root = document.documentElement;
    if (root.scrollWidth > innerWidth + 1) found.push(`the page is ${root.scrollWidth}px wide on a ${innerWidth}px screen`);
    const name = (el: Element) => (el.getAttribute("aria-label") ?? el.textContent ?? el.tagName).trim().slice(0, 40);
    const scrollsAcross = (el: Element) => {
      for (let at = el.parentElement; at; at = at.parentElement) {
        const look = getComputedStyle(at);
        if (/auto|scroll/.test(look.overflowX) && at.scrollWidth > at.clientWidth) return true;
      }
      return false;
    };
    const shown = [...document.querySelectorAll(selector)].filter(
      (el) => (el as HTMLElement).checkVisibility({ visibilityProperty: true, opacityProperty: true }) && el.closest("[inert]") === null,
    );
    const boxes = shown.map((el) => ({ el, box: el.getBoundingClientRect() }));
    for (const { el, box } of boxes)
      if (!scrollsAcross(el) && (box.left < -1 || box.right > innerWidth + 1)) found.push(`"${name(el)}" spills past the screen edge`);
    for (let i = 0; i < boxes.length; i++)
      for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i]!;
        const b = boxes[j]!;
        if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
        const across = Math.min(a.box.right, b.box.right) - Math.max(a.box.left, b.box.left);
        const down = Math.min(a.box.bottom, b.box.bottom) - Math.max(a.box.top, b.box.top);
        if (across > 1 && down > 1) found.push(`"${name(a.el)}" and "${name(b.el)}" overlap`);
      }
    return found;
  }, CONTROLS);
}

for (const story of stories) {
  test.describe(`${story.title} / ${story.name}`, () => {
    test("fits every layout, with nothing spilling or overlapping", async ({ page }) => {
      for (const layout of LAYOUTS) {
        await page.setViewportSize(layout);
        await page.goto(storyPath(story.id));
        await storyHasSettled(page);
        expect(await problems(page), layout.name).toEqual([]);
      }
    });

    // A story tagged "display" shows something with nothing to press (a pill, a spinner); the test holds it to that.
    if (story.tags?.includes("display")) {
      test("has nothing to press, as its tag says", async ({ page }) => {
        await page.goto(storyPath(story.id));
        await storyHasSettled(page);
        await expect(page.locator(`#storybook-root :is(${CONTROLS})`)).toHaveCount(0);
      });
      return;
    }

    // A story tagged "pad-only" shows a control that exists only while a gamepad is in use (GamepadHelpButton): a key
    // press hides it, as it should, so pad.pw.ts drives it with the stand-in pad alone.
    if (story.tags?.includes("pad-only")) return;

    test("keys and the gamepad reach every control, with the ring showing", async ({ page }) => {
      await plugInPad(page);
      await page.setViewportSize(LAYOUTS[3]);
      await page.goto(storyPath(story.id));
      await storyHasSettled(page);
      await page.keyboard.press(tabKey(page));
      const ring = await page.evaluate(() => {
        const focused = document.activeElement;
        if (!(focused instanceof HTMLElement) || focused === document.body) return null;
        return { visible: focused.matches(":focus-visible"), outline: getComputedStyle(focused).outlineWidth };
      });
      expect(ring, "Tab reached nothing").not.toBeNull();
      expect(ring?.visible).toBe(true);
      expect(ring?.outline).not.toBe("0px");
      await padReachesEverything(page);
    });
  });
}
