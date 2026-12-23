// A small QR code encoder for the QRCode component: byte mode, versions 1 to 20
// (up to 858 bytes at level L), all four error correction levels, automatic mask.
// Follows ISO/IEC 18004; the two tables below are the standard's.
const EC_PER_BLOCK = {
  L: [7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28],
  M: [10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26],
  Q: [13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30],
  H: [17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28],
};
const BLOCKS = {
  L: [1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8],
  M: [1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16],
  Q: [1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20],
  H: [1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25],
};
const LEVEL_BITS = { L: 1, M: 0, Q: 3, H: 2 };
const MASKS = [
  (r, c) => (r + c) % 2 === 0, (r) => r % 2 === 0, (r, c) => c % 3 === 0, (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0, (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0, (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

// GF(256) with the QR polynomial 0x11D.
const EXP = new Array(510), LOG = new Array(256).fill(0);
for (let i = 0, x = 1; i < 255; i++) { EXP[i] = EXP[i + 255] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);

function ecBytes(data, count) {
  let gen = [1];
  for (let i = 0; i < count; i++) {
    const next = new Array(gen.length + 1).fill(0);
    gen.forEach((g, j) => { next[j] ^= g; next[j + 1] ^= mul(g, EXP[i]); });
    gen = next;
  }
  const rem = data.concat(new Array(count).fill(0));
  for (let i = 0; i < data.length; i++) {
    const f = rem[i];
    if (f) for (let j = 0; j < gen.length; j++) rem[i + j] ^= mul(gen[j], f);
  }
  return rem.slice(data.length);
}

const alignments = (version) => {
  if (version === 1) return [];
  const n = Math.floor(version / 7) + 2, last = version * 4 + 10;
  const step = Math.ceil((last - 6) / (n - 1) / 2) * 2;
  const out = [6];
  for (let p = last - step * (n - 2); out.length < n; p += step) out.push(p);
  return out;
};

/** Data modules in a version, before splitting into data and error correction. */
function rawModules(v) {
  let n = (16 * v + 128) * v + 64;
  if (v >= 2) { const a = Math.floor(v / 7) + 2; n -= (25 * a - 10) * a - 55; if (v >= 7) n -= 36; }
  return n;
}
const totalBytes = (v) => Math.floor(rawModules(v) / 8);
const dataBytes = (v, level) => totalBytes(v) - EC_PER_BLOCK[level][v - 1] * BLOCKS[level][v - 1];

const utf8 = (text) => Array.from(new TextEncoder().encode(text));

function bch(value, poly, bits) {
  let r = value;
  const top = Math.floor(Math.log2(poly));
  for (let i = 0; i < bits; i++) r = (r << 1) ^ (((r >> (top - 1)) & 1) * poly);
  return r;
}

/** Returns a square matrix of booleans (true is dark), or null when the text is too long. */
export function encodeQR(text, level = "M") {
  const lv = EC_PER_BLOCK[level] ? level : "M";
  const bytes = utf8(String(text));
  let v = 1;
  while (v <= 20 && 4 + (v < 10 ? 8 : 16) + bytes.length * 8 > dataBytes(v, lv) * 8) v++;
  if (v > 20) return null;

  // Mode, length, data, terminator, padding.
  const bits = [];
  const put = (val, n) => { for (let i = n - 1; i >= 0; i--) bits.push((val >> i) & 1); };
  put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach((b) => put(b, 8));
  const cap = dataBytes(v, lv) * 8;
  put(0, Math.min(4, cap - bits.length));
  while (bits.length % 8) bits.push(0);
  for (let pad = 0xec; bits.length < cap; pad ^= 0xec ^ 0x11) put(pad, 8);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) data.push(bits.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));

  // Split into blocks, add error correction, interleave.
  const nb = BLOCKS[lv][v - 1], ec = EC_PER_BLOCK[lv][v - 1], total = totalBytes(v);
  const shortLen = Math.floor(total / nb) - ec, shorts = nb - (total % nb);
  const blocks = [];
  for (let i = 0, k = 0; i < nb; i++) {
    const len = shortLen + (i < shorts ? 0 : 1), d = data.slice(k, k + len);
    k += len;
    blocks.push({ d, e: ecBytes(d, ec) });
  }
  const stream = [];
  for (let i = 0; i <= shortLen; i++) blocks.forEach((b) => { if (i < b.d.length) stream.push(b.d[i]); });
  for (let i = 0; i < ec; i++) blocks.forEach((b) => stream.push(b.e[i]));

  // Function patterns.
  const n = v * 4 + 17;
  const m = Array.from({ length: n }, () => new Array(n).fill(false));
  const fixed = Array.from({ length: n }, () => new Array(n).fill(false));
  const set = (r, c, on) => { if (r >= 0 && c >= 0 && r < n && c < n) { m[r][c] = !!on; fixed[r][c] = true; } };
  for (let i = 0; i < n; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  [[3, 3], [3, n - 4], [n - 4, 3]].forEach(([r, c]) => {
    for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); set(r + y, c + x, d !== 2 && d !== 4); }
  });
  const al = alignments(v);
  al.forEach((r, i) => al.forEach((c, j) => {
    if ((i === 0 && j === 0) || (i === 0 && j === al.length - 1) || (i === al.length - 1 && j === 0)) return;
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) set(r + y, c + x, Math.max(Math.abs(x), Math.abs(y)) !== 1);
  }));
  const format = (mask) => {
    const val = (LEVEL_BITS[lv] << 3) | mask;
    const f = ((val << 10) | bch(val, 0x537, 10)) ^ 0x5412;
    const bit = (i) => (f >> i) & 1;
    for (let i = 0; i <= 5; i++) set(i, 8, bit(i));
    set(7, 8, bit(6)); set(8, 8, bit(7)); set(8, 7, bit(8));
    for (let i = 9; i < 15; i++) set(8, 14 - i, bit(i));
    for (let i = 0; i < 8; i++) set(8, n - 1 - i, bit(i));
    for (let i = 8; i < 15; i++) set(n - 15 + i, 8, bit(i));
    set(n - 8, 8, true);
  };
  format(0);
  if (v >= 7) {
    const info = (v << 12) | bch(v, 0x1f25, 12);
    for (let i = 0; i < 18; i++) { const on = (info >> i) & 1, a = n - 11 + (i % 3), b = Math.floor(i / 3); set(a, b, on); set(b, a, on); }
  }

  // Data in the zigzag.
  let k = 0;
  for (let right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let s = 0; s < n; s++) for (let j = 0; j < 2; j++) {
      const c = right - j, up = ((right + 1) & 2) === 0, r = up ? n - 1 - s : s;
      if (!fixed[r][c] && k < stream.length * 8) { m[r][c] = ((stream[k >> 3] >> (7 - (k & 7))) & 1) === 1; k++; }
    }
  }

  // Keep the mask with the lowest penalty.
  const flip = (mask) => { for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (!fixed[r][c] && MASKS[mask](r, c)) m[r][c] = !m[r][c]; };
  let best = 0, low = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    flip(mask); format(mask);
    const p = penalty(m, n);
    if (p < low) { low = p; best = mask; }
    flip(mask);
  }
  flip(best); format(best);
  return m;
}

function penalty(m, n) {
  let p = 0, dark = 0;
  const at = [(i, j) => m[i][j], (i, j) => m[j][i]];
  at.forEach((get) => {
    for (let i = 0; i < n; i++) {
      let run = 1, line = "";
      for (let j = 0; j < n; j++) {
        line += get(i, j) ? "1" : "0";
        if (j && get(i, j) === get(i, j - 1)) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1;
      }
      for (let j = 0; j + 11 <= n; j++) { const s = line.substr(j, 11); if (s === "10111010000" || s === "00001011101") p += 40; }
    }
  });
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (m[r][c]) dark++;
    if (r && c && m[r][c] === m[r - 1][c] && m[r][c] === m[r][c - 1] && m[r][c] === m[r - 1][c - 1]) p += 3;
  }
  return p + Math.floor(Math.abs((dark * 20) / (n * n) - 10)) * 10;
}
