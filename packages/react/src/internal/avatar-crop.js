// Fits a person's own picture into an avatar: how far it can zoom, where it sits, and the finished file.
// No React here, so other frameworks can use it. Lengths are shares of the square view, points are pixels of the picture.
const SIDE = 512;
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

/** Scales from the whole picture in view (inside the circle when `round`), through filling the view, to four times that. */
export function zoomLimits(w, h, round) {
  const cover = 1 / Math.min(w, h);
  return { min: Math.min(cover, 1 / (round ? Math.hypot(w, h) : Math.max(w, h))), cover, max: cover * 4 };
}
/** A 0 to 100 slider that feels even: equal steps multiply. */
export const scaleAt = (t, { min, max }) => min * (max / min) ** (clamp(t, 0, 100) / 100);
export const zoomAt = (scale, { min, max }) => (Math.log(scale / min) / Math.log(max / min)) * 100;

/** Where the picture sits. (x, y) is the point in the middle; it moves only as far as the picture still fills the view, and stays centered along a side that doesn't. */
export function placePicture({ w, h, scale, x, y }) {
  const half = 0.5 / scale, hold = (at, side) => (side * scale <= 1 ? side / 2 : clamp(at, half, side - half));
  const cx = hold(x, w), cy = hold(y, h);
  return { x: cx, y: cy, left: 0.5 - cx * scale, top: 0.5 - cy * scale, width: w * scale, height: h * scale };
}

/** Opens a picture file. Rejects when the browser can't read it. `clear` is true when an edge is see-through, as on most logos. */
export async function openPicture(file) {
  const url = URL.createObjectURL(file), image = new Image();
  try { image.src = url; await image.decode(); } catch (e) { URL.revokeObjectURL(url); throw e; }
  const w = image.naturalWidth || SIDE, h = image.naturalHeight || SIDE;
  const c = document.createElement("canvas"), n = 16;
  c.width = c.height = n;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, n, n);
  const px = ctx.getImageData(0, 0, n, n).data;
  let clear = false;
  for (let i = 0; i < n * n; i++) { const col = i % n, row = (i / n) | 0; if ((!col || !row || col === n - 1 || row === n - 1) && px[i * 4 + 3] < 200) clear = true; }
  return { image, url, w, h, clear, photo: file.type === "image/jpeg", name: file.name };
}

/** Draws the avatar at 512 by 512: a JPEG from a photo, a PNG from anything else. An SVG becomes a PNG too, so no script in it is ever stored. */
export async function drawAvatar(picture, spot, background) {
  const c = document.createElement("canvas");
  c.width = c.height = SIDE;
  const ctx = c.getContext("2d");
  ctx.fillStyle = background || "#ffffff";
  ctx.fillRect(0, 0, SIDE, SIDE);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(picture.image, spot.left * SIDE, spot.top * SIDE, spot.width * SIDE, spot.height * SIDE);
  const type = picture.photo ? "image/jpeg" : "image/png";
  const blob = await new Promise((done, fail) => c.toBlob((b) => (b ? done(b) : fail(new Error("no picture"))), type, 0.9));
  return { blob, src: c.toDataURL(type, 0.9) };
}
