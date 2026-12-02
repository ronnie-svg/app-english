import { test, expect } from "@playwright/test";
import { createPlayer, gotIt, watchErrors, axe } from "./helpers.js";

test("create a player and see home with missions and worlds", async ({ page }) => {
  const errors = watchErrors(page);
  await createPlayer(page);
  await expect(page.locator(".mi")).toHaveCount(3);
  await expect(page.locator(".unit")).toHaveCount(4);
  await page.reload();
  await expect(page.locator("[data-p]")).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("every game opens in a picture world and a words-only world", async ({ page }) => {
  const errors = watchErrors(page);
  await createPlayer(page);
  for (const [tab, index] of [
    ["school", 0],
    ["deep", 5],
  ]) {
    await page.click(`[data-t="${tab}"]`);
    await page.click(`[data-u="${index}"]`);
    for (const g of ["maze", "mem", "spell", "sent", "rush"]) {
      await page.click(`[data-g="${g}"]`);
      await gotIt(page);
      await expect(page.locator("#quit")).toBeVisible();
      await page.click("#quit");
    }
    await page.click("#back");
  }
  expect(errors).toEqual([]);
});

test("finishing a game shows the result and words to practise", async ({ page }) => {
  const errors = watchErrors(page);
  await createPlayer(page);
  await page.click('[data-u="2"]');
  await page.click('[data-g="spell"]');
  await gotIt(page);
  for (let i = 0; i < 8; i++) {
    await page.fill("#in", "zzz");
    await page.click("#f button.tom");
    await page.fill("#in", "zzz");
    await page.click("#f button.tom");
    await page.waitForTimeout(2300);
  }
  await expect(page.locator(".bigstars")).toBeVisible();
  await expect(page.locator(".practise li")).toHaveCount(8);
  expect(errors).toEqual([]);
});

test("sentences: words can be dragged into a new order", async ({ page }) => {
  await createPlayer(page);
  await page.click('[data-u="0"]');
  await page.click('[data-g="sent"]');
  await gotIt(page);
  const pool = page.locator("[data-t]");
  const n = await pool.count();
  for (let i = 0; i < n; i++) await pool.nth(i).click();
  const placed = page.locator("#bt [data-b]");
  const before = await placed.allInnerTexts();
  const from = await placed.last().boundingBox();
  const to = await placed.first().boundingBox();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(to.x + 4, to.y + to.height / 2, { steps: 8 });
  await page.mouse.up();
  const after = await placed.allInnerTexts();
  expect(after[0]).toBe(before[before.length - 1]);
});

test("a malicious profile code cannot run code", async ({ page }) => {
  const evil = { nick: "Hacker", ava: "🦊", level: "p5", xp: "<img src=x onerror=\"document.title='XSS'\">" };
  const code = "TX1-" + Buffer.from(JSON.stringify(evil)).toString("base64");
  await page.goto("/");
  await page.click("summary");
  await page.fill("#code", code);
  await page.click("#imp");
  await expect(page.locator("h1")).toContainText("Hi, Hacker");
  await page.waitForTimeout(300);
  expect(await page.title()).toBe("Txinparta English");
});

test("broken saved data does not break the app", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/");
  await page.evaluate(() =>
    localStorage.setItem(
      "txinparta-v2",
      JSON.stringify({ profiles: { a: { nick: "X", ava: "🦊", level: "zz" } } }),
    ),
  );
  await page.reload();
  await page.click("[data-p]");
  await expect(page.locator("h1")).toContainText("Hi, X");
  expect(errors).toEqual([]);
});

test("main screens have no accessibility violations", async ({ page }) => {
  await createPlayer(page);
  expect(await axe(page)).toEqual([]);
  await page.click('[data-u="0"]');
  expect(await axe(page)).toEqual([]);
  await page.click('[data-g="spell"]');
  await gotIt(page);
  expect(await axe(page)).toEqual([]);
});
