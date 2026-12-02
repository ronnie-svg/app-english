import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { expect } from "@playwright/test";

const require = createRequire(import.meta.url);
const AXE = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

/** Collect page errors so every test can assert there were none. */
export function watchErrors(page) {
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  return errors;
}

export async function createPlayer(page, { nick = "Rayo", level = "p5" } = {}) {
  await page.goto("/");
  await page.click("#new");
  await page.fill("#nick", nick);
  await page.click(`[data-l="${level}"]`);
  await page.click("#go");
  await expect(page.locator("h1")).toContainText(`Hi, ${nick}`);
}

/** Close the first-time "How to play" card if it appears. */
export async function gotIt(page) {
  const b = page.locator("#gotit");
  if (await b.isVisible().catch(() => false)) await b.click();
}

/** Run axe-core and return WCAG A/AA violations. */
export async function axe(page) {
  await page.addScriptTag({ content: AXE });
  return page.evaluate(async () => {
    const r = await axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "best-practice"] });
    return r.violations.map((v) => `${v.id} (${v.nodes.length}): ${v.help}`);
  });
}
