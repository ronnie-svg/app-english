// The player's personal look: app colours (skin) and bigger text.

import { SKINS } from "../core/catalog.js";

/** Apply a player's colours and text size to the whole app (no player = default look). */
export function applySkin(p) {
  const root = document.documentElement;
  const s = SKINS.find((x) => x.id === (p && p.skin)) || SKINS[0];
  root.dataset.skin = s.id;
  root.dataset.tone = s.tone || "dark";
  root.style.setProperty("--band", s.band);
  root.style.setProperty("--tom", s.accent);
  root.style.setProperty("--sand", s.glow);
  if (p && p.bigText) root.dataset.text = "big";
  else delete root.dataset.text;
}

/**
 * Turn an image file into a small square JPEG (160×160, centre cropped) as a data URL.
 * Only these pixels are kept: never the original file, its name or its metadata (like GPS).
 */
export function pictureFromFile(file) {
  return new Promise((resolve, reject) => {
    if (!file || !/^image\//.test(file.type)) return reject(new Error("not an image"));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const size = 160;
      const c = document.createElement("canvas");
      c.width = c.height = size;
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      const g = c.getContext("2d");
      g.fillStyle = "#fff";
      g.fillRect(0, 0, size, size);
      g.drawImage(
        img,
        (img.naturalWidth - side) / 2,
        (img.naturalHeight - side) / 2,
        side,
        side,
        0,
        0,
        size,
        size,
      );
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("could not read the image"));
    };
    img.src = url;
  });
}
