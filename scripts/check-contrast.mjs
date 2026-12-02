// Checks (and with --fix, darkens) world and game colours so white text on them
// reaches WCAG AA contrast (4.5:1). Run: node scripts/check-contrast.mjs [--fix]
import fs from "node:fs";

const MIN = 4.5;
const lum = (h) => {
  const c = [1, 3, 5]
    .map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
export const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const hex = (rgb) => "#" + rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");
export function darken(h) {
  let rgb = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  let out = h;
  while (contrast(out, "#ffffff") < MIN) {
    rgb = rgb.map((v) => v * 0.96);
    out = hex(rgb);
  }
  return out;
}

const fix = process.argv.includes("--fix");
const files = [
  ...fs.readdirSync("src/content/levels").map((f) => "src/content/levels/" + f),
  ...fs.readdirSync("src/content/tracks").map((f) => "src/content/tracks/" + f),
];
let bad = 0;
for (const f of files) {
  const d = JSON.parse(fs.readFileSync(f, "utf8"));
  for (const w of d.worlds) {
    const r = contrast(w.color, "#ffffff");
    if (r < MIN) {
      bad++;
      const nc = darken(w.color);
      console.log(`${w.id}: ${w.color} ${r.toFixed(2)} → ${nc} ${contrast(nc, "#ffffff").toFixed(2)}`);
      if (fix) w.color = nc;
    }
  }
  if (fix) fs.writeFileSync(f, JSON.stringify(d, null, 2) + "\n");
}
for (const c of ["#ff5a36", "#3a86ff", "#2a9d8f", "#8e5bd9", "#f08c00", "#1fa463", "#e0342b"])
  console.log("ui", c, contrast(c, "#ffffff").toFixed(2), "→", darken(c));
if (!fix && bad) process.exitCode = 1;
