// PIX avatars: original flat pictures for a person's photo or a brand's logo, drawn in code.
// The one source for the SVG files, the data URIs and the React picker. No dependencies.
//
// Every picture is 96 by 96 with a full background, and keeps its subject inside the circle, so the
// same drawing works round (people) and as a rounded square (brands, teams, agents).
//
// Colors in a drawing are roles, filled in when it is rendered:
//   $b background   $d deep   $l light   $p pop   (from a scheme)
//   $s skin   $k skin in shade                      (from a skin tone)

/** Color sets: background, deep, light, pop. */
export const AVATAR_COLORS = {
  violet: { label: "Violet", b: "#8f73f7", d: "#35198f", l: "#f0eaff", p: "#ffcc4d" },
  blue: { label: "Blue", b: "#4a8cff", d: "#0d2c80", l: "#e6f0ff", p: "#ffd24a" },
  sky: { label: "Sky", b: "#62c9f5", d: "#0b4672", l: "#eefaff", p: "#ff7452" },
  teal: { label: "Teal", b: "#22b8a7", d: "#04433e", l: "#e0fbf5", p: "#ffd65c" },
  green: { label: "Green", b: "#5bbf69", d: "#0f4727", l: "#ebfbe6", p: "#ffe169" },
  lime: { label: "Lime", b: "#b7da4e", d: "#354807", l: "#fbffe9", p: "#f2558a" },
  yellow: { label: "Yellow", b: "#ffc93f", d: "#653500", l: "#fff8de", p: "#ee4f86" },
  orange: { label: "Orange", b: "#ff934d", d: "#6f2300", l: "#fff0e3", p: "#6a3ddb" },
  coral: { label: "Coral", b: "#fb7171", d: "#740d2b", l: "#ffebe8", p: "#ffd766" },
  pink: { label: "Pink", b: "#f37ab9", d: "#760b4b", l: "#ffeaf5", p: "#66e0d2" },
  sand: { label: "Sand", b: "#e8c9a0", d: "#5a3517", l: "#fff9ef", p: "#e2583e" },
  ink: { label: "Ink", b: "#414f7d", d: "#171e3b", l: "#e9edfb", p: "#ffb84d" },
};

/** Six skin tones, light to dark: fill and shade. */
export const AVATAR_TONES = [["#ffdfc6", "#f0b896"], ["#f3c5a1", "#dc9c73"], ["#dca377", "#ba7a4e"], ["#b87a4c", "#925630"], ["#8b5433", "#673a20"], ["#613a25", "#432514"]];

const INK = "#2b2132", BROWN = "#5c3524", CHESTNUT = "#8c4c2b", GINGER = "#d8602b", BLOND = "#f2bd52", GRAY = "#b4b8c6", WHITE = "#eef0f6";

/* ---------- People ---------- */
const EYE = "#24161a";
const body = (fill = "$l", more = "") => `<path fill="${fill}" d="M10 100c0-19 15-28 38-28s38 9 38 28z"/>${more}`;
const neck = `<path fill="$k" d="M40 56h16v15c0 5-3.5 9-8 9s-8-4-8-9z"/>`;
const ears = `<circle cx="31" cy="46" r="4.5" fill="$k"/><circle cx="65" cy="46" r="4.5" fill="$k"/>`;
const head = `<path fill="$s" d="M31 38c0-11 7-18 17-18s17 7 17 18v8c0 11.5-7.5 20-17 20s-17-8.5-17-20z"/>`;
const eyes = `<circle cx="41" cy="45" r="2.2" fill="${EYE}"/><circle cx="55" cy="45" r="2.2" fill="${EYE}"/>`;
const smile = `<path fill="none" stroke="${EYE}" stroke-width="2.2" stroke-linecap="round" d="M43 53.5c2.5 3 7.5 3 10 0"/>`;
const grin = `<path fill="#fff" d="M41.5 52.5h13c0 4.5-3 7-6.5 7s-6.5-2.5-6.5-7z"/>`;
const cheeks = `<g fill="$k" opacity=".6"><circle cx="36.5" cy="51" r="2.8"/><circle cx="59.5" cy="51" r="2.8"/></g>`;
const glasses = (c = "$d") => `<g fill="none" stroke="${c}" stroke-width="2.4"><circle cx="40.5" cy="45" r="6.2"/><circle cx="55.5" cy="45" r="6.2"/><path d="M46.7 44.5h2.6M34.3 44l-3-1M61.7 44l3-1"/></g>`;
const face = cheeks + eyes + smile;
const collar = (c) => `<path fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" d="M37 74c2 6 6 9 11 9s9-3 11-9"/>`;
/** Bring a person closer, from the bottom edge up. */
const close = (art, zoom) => (zoom === 1 ? art : `<g transform="translate(${+(48 - 48 * zoom).toFixed(2)} ${+(98 - 98 * zoom).toFixed(2)}) scale(${zoom})">${art}</g>`);
/** back: behind the shoulders. front: over the face. */
const person = ({ back = "", top = body(), front = "", mouth = face, ear = ears, zoom = 1.13 }) => close(`${back}${top}${neck}${ear}${head}${mouth}${front}`, zoom);

const PEOPLE = [
  ["short-hair", "Short hair", "crop neat simple", "blue", 2, person({ front: `<path fill="${BROWN}" d="M30 42c-4-17 5-27 19-27 12 0 20 9 17 27-2-2-3-6-3.5-9-9 .5-19-.5-25-5.5-3 3.5-5.5 8-7.5 14.5z"/>`, top: body("$l", collar("$b")) })],
  ["bob", "Bob cut", "straight bangs fringe short hair", "coral", 1, person({ back: `<path fill="${INK}" d="M24 44c0-18 10-29 24-29s24 11 24 29v18c0 3-2 5-5 5H29c-3 0-5-2-5-5z"/>`, front: `<path fill="${INK}" d="M29 42c-1-15 7-24 19-24s20 9 19 24c-12-3.5-26-3.5-38 0z"/>`, top: body("$d") })],
  ["big-curls", "Big curls", "afro natural round hair volume", "yellow", 5, person({ back: `<g fill="${INK}"><circle cx="48" cy="32" r="22"/><circle cx="29" cy="36" r="12"/><circle cx="67" cy="36" r="12"/><circle cx="26" cy="50" r="10"/><circle cx="70" cy="50" r="10"/><circle cx="36" cy="20" r="11"/><circle cx="60" cy="20" r="11"/></g>`, front: `<path fill="${INK}" d="M30 40c0-14 8-21 18-21s18 7 18 21c-3-1-5-3-6-6-4 1-7 0-9-2-3 3-8 3-11 1-2 4-5 6-10 7z"/>`, top: body("$p"), ear: "", zoom: 1.05 })],
  ["top-bun", "Top bun", "updo knot topknot", "teal", 2, person({ back: `<circle cx="48" cy="13" r="9" fill="${CHESTNUT}"/>`, front: `<path fill="${CHESTNUT}" d="M30 43c-3-17 6-26 18-26s21 9 18 26c-2-8-8-14-18-14s-16 6-18 14z"/><path fill="none" stroke="$p" stroke-width="3" stroke-linecap="round" d="M42 19.5c4-1.5 8-1.5 12 0"/>`, top: body("$l"), zoom: 1.02 })],
  ["beard", "Full beard", "facial hair short hair", "orange", 3, person({ mouth: `<path fill="${INK}" d="M30 42c1 5 4 8.5 8 9 3 .4 4.5-2 7-2 1.5 0 2.3 1 3 1s1.5-1 3-1c2.5 0 4 2.4 7 2 4-.5 7-4 8-9v9c0 12-7 20-18 20s-18-8-18-20z"/>` + eyes + `<path fill="none" stroke="$s" stroke-width="2.4" stroke-linecap="round" d="M43.5 57c2.5 2.2 6.5 2.2 9 0"/>`, front: `<path fill="${INK}" d="M30 45c-4-18 4-29 18-29s22 11 18 29c-2-4-3-8-3.5-12-10 1-19 1-29 0-.5 4-1.5 8-3.5 12z"/>`, top: body("$d") })],
  ["headscarf", "Headscarf", "hijab scarf veil covered", "pink", 2, close(`<path fill="$d" d="M48 12c-17 0-26 13-26 31 0 12 2 21 6 29h40c4-8 6-17 6-29 0-18-9-31-26-31z"/>` + body("$l") + `<path fill="$d" d="M28 50h40c5 12 7 22 0 29-5 5-12 7-20 7s-15-2-20-7c-7-7-5-17 0-29z"/><path fill="none" stroke="$p" stroke-opacity=".7" stroke-width="2.4" stroke-linecap="round" d="M30 73c8 7 22 8 35-3"/><path fill="$s" d="M33 41c0-11 6-17 15-17s15 6 15 17v5c0 11-6.5 19-15 19s-15-8-15-19z"/>` + face + `<path fill="none" stroke="$p" stroke-width="2.6" stroke-linecap="round" d="M33 30c3-6 8-9 15-9s12 3 15 9"/>`, 1.08)],
  ["turban", "Turban", "pagri dastar beard wrap covered", "violet", 3, person({ mouth: `<path fill="${INK}" d="M30 42c1 5 4 8.5 8 9 3 .4 4.5-2 7-2 1.5 0 2.3 1 3 1s1.5-1 3-1c2.5 0 4 2.4 7 2 4-.5 7-4 8-9v9c0 12-7 20-18 20s-18-8-18-20z"/>` + eyes + `<path fill="none" stroke="$s" stroke-width="2.4" stroke-linecap="round" d="M43.5 57c2.5 2.2 6.5 2.2 9 0"/>`, front: `<path fill="$p" d="M27 39c-5-16 5-30 21-30s26 14 21 30c-6-6-13-9-21-9s-15 3-21 9z"/><path fill="none" stroke="$d" stroke-opacity=".4" stroke-width="2" stroke-linecap="round" d="M29 34c7-10 17-16 30-19M31 25c5-5 10-9 18-11.5M67 34c-3-7-8-12-14-15.5"/><path fill="$d" d="M43 31.2 48 25l5 6.2c-3-.7-7-.7-10 0z"/>`, top: body("$l"), zoom: 1.08 })],
  ["braids", "Braids", "plaits long hair", "sky", 5, person({ back: `<path fill="${INK}" d="M27 38c0-15 8-23 21-23s21 8 21 23l3 40c.2 3-2 5-4.5 5S63 81 63 78l-1-32H34l-1 32c0 3-2 5-4.5 5S23.8 81 24 78z"/><path stroke="$p" stroke-width="4" d="M23.8 72h9.5M62.8 72h9.5"/>`, front: `<path fill="${INK}" d="M29 42c-1-15 7-23 19-23s20 8 19 23c-4-9-10-13-18-13v-6h-2v6c-8 0-14 4-18 13z"/>`, top: body("$l"), ear: "" })],
  ["round-glasses", "Round glasses", "spectacles side part", "green", 1, person({ front: `<path fill="${GINGER}" d="M30 42c-5-16 3-27 17-27 13 0 22 8 19 27-2-3-3-6-3.5-9.5C54 33 45 31 40 25c-2 6-6 10-10 17z"/>` + glasses("$d"), top: body("$d", collar("$l")) })],
  ["gray-bun", "Gray bun", "silver older glasses updo", "ink", 2, person({ back: `<circle cx="48" cy="14" r="8.5" fill="${GRAY}"/>`, front: `<path fill="${GRAY}" d="M29 44c-3-18 6-28 19-28s22 10 19 28c-3-7-7-11-12-13-6 1-13-1-17-4-2 5-5 10-9 17z"/>` + glasses("$d"), top: body("$p"), zoom: 1.02 })],
  ["silver-beard", "Silver beard", "gray older bald", "sand", 1, person({ mouth: `<path fill="${WHITE}" d="M30 42c1 5 4 8.5 8 9 3 .4 4.5-2 7-2 1.5 0 2.3 1 3 1s1.5-1 3-1c2.5 0 4 2.4 7 2 4-.5 7-4 8-9v9c0 12-7 20-18 20s-18-8-18-20z"/>` + eyes + `<path fill="none" stroke="#a25a42" stroke-width="2.4" stroke-linecap="round" d="M43.5 57c2.5 2.2 6.5 2.2 9 0"/>`, front: `<path fill="${WHITE}" d="M29 45c-2-5-2-10 0-15l4 2c0 5-1 9-2 13zM67 45c2-5 2-10 0-15l-4 2c0 5 1 9 2 13z"/>`, top: body("$d") })],
  ["beanie", "Beanie", "knit hat winter", "lime", 3, person({ front: `<path fill="${BROWN}" d="M30 34h36v9l-3-4H33l-3 4z"/><path fill="$p" d="M28 35c0-14 8-22 20-22s20 8 20 22z"/><rect x="25" y="29" width="46" height="9" rx="4.5" fill="$d"/><circle cx="48" cy="11" r="5" fill="$l"/>`, top: body("$d"), zoom: 1.03 })],
  ["headphones", "Headphones", "music audio listener", "pink", 4, person({ front: `<path fill="${INK}" d="M31 38c-2-13 5-21 17-21s19 8 17 21c-3-5-9-7-17-7s-14 2-17 7z"/><path fill="none" stroke="$d" stroke-width="5" d="M28 45V37c0-14 8-23 20-23s20 9 20 23v8"/><rect x="22" y="39" width="10" height="16" rx="5" fill="$p"/><rect x="64" y="39" width="10" height="16" rx="5" fill="$p"/>`, top: body("$l"), ear: "" })],
  ["long-waves", "Long waves", "wavy long hair", "blue", 1, person({ back: `<path fill="${BLOND}" d="M24 42c-1-17 9-28 24-28s25 11 24 28c0 8 5 11 4 20-1 8-6 9-5 17H25c1-8-4-9-5-17-1-9 4-12 4-20z"/>`, front: `<path fill="${BLOND}" d="M29 43c-3-16 6-25 19-25s22 9 19 25c-3-7-9-10-13-16-7 6-18 6-25 16z"/>`, top: body("$d") })],
  ["ponytail", "Ponytail", "tied hair sporty", "teal", 4, person({ back: `<path fill="${INK}" d="M62 20c14-3 20 8 16 20-2 6-1 10 2 14-9 1-16-5-17-15z"/>`, front: `<path fill="${INK}" d="M30 42c-3-17 5-26 18-26s21 9 18 26c-3-8-8-12-14-12-9 0-16 3-22 12z"/><circle cx="64" cy="24" r="3.5" fill="$p"/>`, top: body("$p") })],
  ["locs", "Locs", "dreadlocks dreads long hair", "orange", 6, person({ mouth: cheeks + eyes + grin, back: `<g stroke="${INK}" stroke-width="8" stroke-linecap="round"><path d="M31 30 24 70M36 24l-3 50M60 24l3 50M65 30l7 40"/></g>`, front: `<path fill="${INK}" d="M28 42c-3-17 6-28 20-28s23 11 20 28c-2 1-4 0-4-3l-1-6-5 1-3-4-5 3-5-3-4 4-4-3-2 8c0 3-3 4-5 3z"/>`, top: body("$l"), ear: "" })],
  ["shaved", "Shaved head", "bald buzz", "violet", 5, person({ mouth: cheeks + eyes + grin, front: `<path fill="$l" opacity=".18" d="M37 27c3-3.5 7-5 11-5 2 0 2 2.5 0 3-4 .7-6 2-8.5 4.5-1.5 1.5-4-.8-2.5-2.5z"/><circle cx="65.5" cy="51" r="2.2" fill="$p"/><circle cx="30.5" cy="51" r="2.2" fill="$p"/>`, top: body("$p") })],
  ["pixie", "Pixie cut", "short hair swoop", "yellow", 2, person({ front: `<path fill="${GINGER}" d="M29 45c-5-19 5-31 20-31 14 0 21 10 18 29-3-3-4-6-4.5-9-9-1-16-4-20-8 0 6-6 12-11 14-.8 2-1.5 3-2.5 5z"/>`, top: body("$d") })],
  ["curly-top", "Curly top", "curls fade short sides", "sky", 4, person({ front: `<g fill="${BROWN}"><path d="M30 42c-2-9 0-15 5-19h26c5 4 7 10 5 19-2-3-3-6-3-10H33c0 4-1 7-3 10z"/><circle cx="36" cy="24" r="7"/><circle cx="45" cy="18" r="7.5"/><circle cx="55" cy="19" r="7.5"/><circle cx="62" cy="26" r="6"/><circle cx="48" cy="27" r="6"/></g>`, top: body("$p"), zoom: 1.06 })],
  ["cap", "Baseball cap", "hat sporty", "green", 3, person({ front: `<path fill="${INK}" d="M30 34h5l-2 10-3-1zM66 34h-5l2 10 3-1z"/><path fill="$p" d="M29 34c-1-13 7-20 19-20s20 7 19 20z"/><path fill="$d" d="M29 32c8-3 30-3 38 0 6 1 10 3 11 6-9-1-14-1-30-1s-19 1-19-5z"/><circle cx="48" cy="13.5" r="2.5" fill="$d"/>`, top: body("$l"), zoom: 1.07 })],
  ["long-straight", "Long straight hair", "middle part", "coral", 3, person({ back: `<path fill="${INK}" d="M25 42c0-18 9-28 23-28s23 10 23 28v38H25z"/>`, front: `<path fill="${INK}" d="M29 46c-3-18 5-28 19-28s22 10 19 28c-1-9-8-15-19-22-11 7-18 13-19 22z"/>`, top: body("$p"), ear: "" })],
  ["sun-hat", "Sun hat", "summer straw garden", "ink", 2, person({ back: `<path fill="${CHESTNUT}" d="M27 38h42l3 24c-2 5-6 7-10 7H34c-4 0-8-2-10-7z"/>`, front: `<path fill="$p" d="M32 32c0-12 5-19 16-19s16 7 16 19z"/><path fill="$d" d="M32 26.5h32l.3 5.5H31.7z"/><ellipse cx="48" cy="33.5" rx="30" ry="5.5" fill="$p"/>`, top: body("$l"), ear: "", zoom: 1.07 })],
  ["mustache", "Mustache", "moustache facial hair slick", "sand", 4, person({ mouth: cheeks + eyes + `<path fill="${INK}" d="M48 51c3-2.5 8-1.5 11 2.5-4 2.5-8.5 2-11 .5-2.5 1.5-7 2-11-.5 3-4 8-5 11-2.5z"/><path fill="none" stroke="${EYE}" stroke-width="2" stroke-linecap="round" d="M45.5 58.5c1.5 1 3.5 1 5 0"/>`, front: `<path fill="${INK}" d="M30 40c-3-15 5-24 18-24s21 9 18 24c-1.5-3-2.5-5-3-8-10-4-20-4-30 0-.5 3-1.5 5-3 8z"/>`, top: body("$p") })],
  ["space-buns", "Space buns", "two buns updo", "lime", 1, person({ back: `<g fill="${INK}"><circle cx="29" cy="20" r="10"/><circle cx="67" cy="20" r="10"/></g>`, front: `<path fill="${INK}" d="M29 43c-3-17 6-26 19-26s22 9 19 26c-3-8-9-12-19-13-10 1-16 5-19 13z"/>`, top: body("$p"), zoom: 1 })],
];

/* ---------- Animals ---------- */
const dot = (x, y, r = 3, c = EYE) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const pair = (x, y, r = 3, c = EYE) => dot(48 - x, y, r, c) + dot(48 + x, y, r, c);
const nose = (y, c = EYE) => `<path fill="${c}" d="M43.5 ${y}h9c1.5 0 2 1.5 1 2.5l-4 3.7c-.9.8-2.1.800-3 0l-4-3.7c-1-1-.5-2.5 1-2.5z"/>`;
const mouth = (y, c = EYE) => `<path fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" d="M48 ${y}v2c0 3-6 4-7.5.500M48 ${y + 2}c0 3 6 4 7.5.500"/>`;

const ANIMALS = [
  ["fox", "Fox", "clever wild orange", "sky", `<path fill="#e8622a" d="M20 18c9 2 15 6 19 12h18c4-6 10-10 19-12 1 13 0 24-3 33-3 12-13 27-25 27S26 63 23 51c-3-9-4-20-3-33z"/><path fill="#7d2a12" d="M25 25c5 2 8 5 10 9l-8 8c-1.5-6-2-11-2-17zM71 25c-5 2-8 5-10 9l8 8c1.5-6 2-11 2-17z"/><path fill="#fff4e8" d="M23 51c9-3 18 0 25 11 7-11 16-14 25-11-3 12-13 27-25 27S26 63 23 51z"/>` + pair(12, 50) + `<ellipse cx="48" cy="72" rx="5" ry="4" fill="${EYE}"/>`],
  ["cat", "Cat", "kitten pet", "yellow", `<path fill="#4b4a6b" d="M23 20c1-3 4-3 6-1l11 11h16l11-11c2-2 5-2 6 1 2 9 3 18 3 28 0 18-12 29-28 29S20 66 20 48c0-10 1-19 3-28z"/><path fill="#f59ab0" d="M27 27l8 8-8 7zM69 27l-8 8 8 7z"/>` + pair(12, 49, 5.5, "#ffe27a") + pair(12, 49, 2.6) + nose(57, "#f59ab0") + mouth(61.5, "#fff") + `<path stroke="#fff" stroke-width="1.8" stroke-linecap="round" d="M31 59l-9-2M31 64l-8 2M65 59l9-2M65 64l8 2"/>`],
  ["owl", "Owl", "night wise bird", "violet", `<path fill="#6b3f2a" d="M22 20c8 0 14 3 18 7h16c4-4 10-7 18-7-1 6-1 10 0 16 3 24-6 43-26 43S19 60 22 36c1-6 1-10 0-16z"/><path fill="#e9b872" d="M34 60c4 4 9 6 14 6s10-2 14-6c0 11-6 19-14 19s-14-8-14-19z"/><g fill="#fff6e6"><circle cx="36" cy="43" r="12"/><circle cx="60" cy="43" r="12"/></g>` + pair(12, 43, 6) + pair(10, 41, 2, "#fff") + `<path fill="#ffb02e" d="M43 50h10l-5 9z"/>`],
  ["bear", "Bear", "brown strong", "teal", `<g fill="#8a5130"><circle cx="27" cy="29" r="11"/><circle cx="69" cy="29" r="11"/><path d="M48 21c18 0 28 12 28 28S64 77 48 77 20 65 20 49s10-28 28-28z"/></g><circle cx="27" cy="29" r="5.5" fill="#e8b98f"/><circle cx="69" cy="29" r="5.5" fill="#e8b98f"/><ellipse cx="48" cy="60" rx="14" ry="11.5" fill="#f0cfa8"/>` + pair(13, 46) + `<ellipse cx="48" cy="55" rx="5" ry="3.6" fill="${EYE}"/>` + mouth(58.5)],
  ["panda", "Panda", "bamboo black white", "lime", `<g fill="#2b2a3a"><circle cx="26" cy="28" r="11"/><circle cx="70" cy="28" r="11"/></g><path fill="#fff" d="M48 20c18 0 29 12 29 28S65 77 48 77 19 64 19 48s11-28 29-28z"/><g fill="#2b2a3a"><ellipse cx="35" cy="48" rx="7.5" ry="9.5" transform="rotate(28 35 48)"/><ellipse cx="61" cy="48" rx="7.5" ry="9.5" transform="rotate(-28 61 48)"/></g>` + pair(12, 47, 2.8, "#fff") + `<ellipse cx="48" cy="58" rx="4.6" ry="3.3" fill="#2b2a3a"/>` + mouth(61)],
  ["penguin", "Penguin", "ice bird winter", "coral", `<path fill="#26304f" d="M48 16c18 0 28 14 28 33 0 18-10 30-28 30S20 67 20 49c0-19 10-33 28-33z"/><path fill="#fff" d="M37 33c5 0 9 2 11 6 2-4 6-6 11-6 7 0 11 6 11 15 0 16-9 25-22 25S26 64 26 48c0-9 4-15 11-15z"/>` + pair(11, 47) + `<path fill="#ffa62b" d="M40 53c5-3 11-3 16 0 1 .6 1 2 0 2.7l-6 4.6c-1.2.900-2.8.900-4 0l-6-4.6c-1-.7-1-2.1 0-2.7z"/>`],
  ["rabbit", "Rabbit", "bunny hare", "green", `<g fill="#fff3ea"><path d="M29 37c-5-12-5-26 2-28 8-2 12 12 13 25zM67 37c5-12 5-26-2-28-8-2-12 12-13 25z"/><path d="M48 31c16 0 25 10 25 24S63 79 48 79 23 69 23 55s9-24 25-24z"/></g><path fill="#ffb3bd" d="M33 33c-3-8-3-17 0-18 4 0 6 9 7 17zM63 33c3-8 3-17 0-18-4 0-6 9-7 17z"/>` + pair(11, 52, 3.2) + `<g fill="#ffc9ce"><circle cx="31" cy="61" r="4"/><circle cx="65" cy="61" r="4"/></g>` + nose(58, "#e8627c") + mouth(62.5)],
  ["lion", "Lion", "mane brave", "blue", `<g fill="#c4581c"><circle cx="48" cy="48" r="26"/><circle cx="48" cy="19" r="10"/><circle cx="68" cy="27" r="10"/><circle cx="77" cy="47" r="10"/><circle cx="69" cy="68" r="10"/><circle cx="48" cy="77" r="10"/><circle cx="27" cy="68" r="10"/><circle cx="19" cy="47" r="10"/><circle cx="28" cy="27" r="10"/></g><circle cx="31" cy="34" r="6" fill="#ffc35a"/><circle cx="65" cy="34" r="6" fill="#ffc35a"/><circle cx="48" cy="50" r="22" fill="#ffc35a"/><ellipse cx="48" cy="61" rx="11" ry="8.5" fill="#fff1d2"/>` + pair(10, 47) + nose(54, "#7d2a12") + mouth(59)],
  ["koala", "Koala", "eucalyptus sleepy gray", "orange", `<g fill="#8d97ae"><circle cx="23" cy="37" r="14"/><circle cx="73" cy="37" r="14"/><path d="M48 22c17 0 27 11 27 27S64 77 48 77 21 65 21 49s10-27 27-27z"/></g><circle cx="22" cy="38" r="7.5" fill="#f7cfd6"/><circle cx="74" cy="38" r="7.5" fill="#f7cfd6"/>` + pair(14, 47, 3.2) + `<rect x="41" y="46" width="14" height="19" rx="7" fill="#333a52"/><path fill="none" stroke="#333a52" stroke-width="2.2" stroke-linecap="round" d="M43 70c3 2 7 2 10 0"/>`],
  ["frog", "Frog", "pond green", "pink", `<g fill="#3fa65a"><circle cx="31" cy="30" r="12"/><circle cx="65" cy="30" r="12"/><path d="M48 30c19 0 30 10 30 25S66 77 48 77 18 70 18 55s11-25 30-25z"/></g><circle cx="31" cy="30" r="7.5" fill="#fff"/><circle cx="65" cy="30" r="7.5" fill="#fff"/>` + pair(16, 30.5, 4) + `<path fill="none" stroke="#12482a" stroke-width="3" stroke-linecap="round" d="M31 57c9 9 25 9 34 0"/><g fill="#8fd694"><circle cx="27" cy="58" r="3.5"/><circle cx="69" cy="58" r="3.5"/></g><path stroke="#12482a" stroke-width="2.4" stroke-linecap="round" d="M45 47v.5M51 47v.5"/>`],
  ["whale", "Whale", "ocean sea big", "yellow", `<g transform="translate(1 4) scale(.94)"><path fill="#2f6fd6" d="M14 50c0-15 12-24 28-24 18 0 27 11 29 24 5-1 8-4 9-9-4-1-7-4-7-9 5-1 9 0 11 4 3-3 7-4 11-2-1 5-4 8-8 9-1 16-10 32-37 32-22 0-36-9-36-25z"/><path fill="#dcebff" d="M15 56c10 5 24 5 34 1 4 8 2 14-3 18-18 0-29-7-31-19z"/><path fill="none" stroke="#9cc0f2" stroke-width="2.2" stroke-linecap="round" d="M24 61c1 4 3 7 6 9M34 62c1 4 2 7 4 9"/>` + dot(31, 46, 3.4) + `<path fill="none" stroke="#2f6fd6" stroke-width="3.6" stroke-linecap="round" d="M40 21c0-5-3-8-8-8M40 21c0-5 3-8 8-8"/></g>`],
  ["octopus", "Octopus", "tentacles sea many arms", "ink", `<path fill="#f26a8d" d="M48 15c15 0 24 10 24 24 0 8-3 12-3 17 0 6 4 7 8 6 3 0 4 4 1 6-6 4-13 2-15-4-1 6 0 9 2 12 1 3-3 6-6 3-4-4-5-8-5-13h-4c0 5 0 9-2 13-1 3-5 3-6 0-2-4-1-8-1-13h-4c0 5-1 9-5 13-3 3-7 0-6-3 2-3 3-6 2-12-2 6-9 8-15 4-3-2-2-6 1-6 4 1 8 0 8-6 0-5-3-9-3-17 0-14 9-24 24-24z" transform="translate(2.5 0)"/>` + pair(10, 42, 5.5, "#fff") + pair(10, 43, 3) + `<path fill="none" stroke="#7a1238" stroke-width="2.4" stroke-linecap="round" d="M44 52c2 2 6 2 8 0"/><g fill="#ffb1c4"><circle cx="40" cy="25" r="3"/><circle cx="48" cy="21.5" r="2"/></g>`],
  ["dog", "Dog", "puppy pet loyal", "coral", `<path fill="#fff2dc" d="M48 19c17 0 27 12 27 29 0 18-11 30-27 30S21 66 21 48c0-17 10-29 27-29z"/><path fill="#a8642f" d="M48 19c17 0 27 12 27 28 0 6-3 11-9 11-8 0-12-6-14-13-1-9-2-17-4-26z"/><path fill="#7c4520" d="M27 24c-10 1-16 11-15 24 .5 9 4 14 8 14 7 0 8-10 9-20 .5-7 2-12 5-15-2-2-4-3-7-3zM69 24c10 1 16 11 15 24-.5 9-4 14-8 14-7 0-8-10-9-20-.5-7-2-12-5-15 2-2 4-3 7-3z"/>` + pair(11, 45, 3.2) + `<ellipse cx="48" cy="56" rx="6" ry="4.5" fill="${EYE}"/>` + `<path fill="#ee5c7a" d="M43 66h10v5c0 3-2 5-5 5s-5-2-5-5z"/>` + mouth(61)],
  ["tiger", "Tiger", "stripes wild", "green", `<g fill="#f58a1f"><circle cx="27" cy="29" r="10"/><circle cx="69" cy="29" r="10"/><path d="M48 20c18 0 28 12 28 29S64 78 48 78 20 66 20 49s10-29 28-29z"/></g><circle cx="27" cy="29" r="4.5" fill="#4a2412"/><circle cx="69" cy="29" r="4.5" fill="#4a2412"/><path fill="#fff4e0" d="M36 57c5-3 9-2 12 1 3-3 7-4 12-1 7 4 6 13 0 17-4 3-8 4-12 4s-8-1-12-4c-6-4-7-13 0-17z"/><path fill="#4a2412" d="M45 20h6l-3 13zM35 23l5 1 1 9zM61 23l-5 1-1 9zM20 46l10 2-10 3zM76 46l-10 2 10 3zM22 58l9-1-7 6zM74 58l-9-1 7 6z"/>` + pair(12, 46) + nose(57, "#d8456a") + mouth(61.5)],
  ["elephant", "Elephant", "trunk memory big", "pink", `<g fill="#6f86b8"><path d="M30 26c-14-4-24 5-24 20 0 14 9 23 20 19zM66 26c14-4 24 5 24 20 0 14-9 23-20 19z"/></g><g fill="#a9bbe2"><path d="M27 33c-9-2-14 4-14 13s5 14 12 12zM69 33c9-2 14 4 14 13s-5 14-12 12z"/></g><path fill="#8fa3d1" d="M48 18c15 0 24 10 24 25 0 9-4 15-10 18-3 2-5 4-5 9v7c0 5-4 8-9 8s-9-3-9-8v-7c0-5-2-7-5-9-6-3-10-9-10-18 0-15 9-25 24-25z"/><path stroke="#6f86b8" stroke-width="2.2" stroke-linecap="round" d="M43 65h10M43.5 72h9"/>` + pair(12, 45, 3.2) + `<path fill="#fff" d="M31 60c-1 6 1 10 5 11l2-8c-3 0-5-1-7-3zM65 60c1 6-1 10-5 11l-2-8c3 0 5-1 7-3z"/>`],
  ["chick", "Chick", "baby bird hatch egg", "blue", `<path fill="#ffd447" d="M46 13c3-3 5 0 4 3 3-2 6 0 3 4 14 2 23 13 23 28 0 6-1 11-3 15H23c-2-4-3-9-3-15 0-15 9-26 23-28-2-3 0-5 3-7z"/><path fill="#fff" d="M18 58l8 6 7-7 8 7 7-7 7 7 8-7 7 7 8-6c-1 15-13 24-30 24S19 73 18 58z"/>` + pair(12, 43, 3.2) + `<path fill="#ff8a1f" d="M42 47c4-2.5 8-2.5 12 0 1 .7 1 1.7 0 2.4l-4.4 3.4c-1 .7-2.2.7-3.2 0L42 49.4c-1-.7-1-1.7 0-2.4z"/><g fill="#ffab5e"><circle cx="29" cy="50" r="3.5"/><circle cx="67" cy="50" r="3.5"/></g>`],
];

/* ---------- Things ---------- */
const THINGS = [
  ["coffee", "Coffee", "mug cup cafe tea drink", "orange", `<path fill="none" stroke="#fff" stroke-width="7" d="M62 45h5c6 0 9 4 9 9s-3 9-9 9h-7"/><path fill="#fff" d="M22 38h44v23c0 9-7 15-15 15H37c-8 0-15-6-15-15z"/><path fill="#d9e2f5" d="M54 38h12v23c0 9-7 15-15 15h-3c4-4 6-9 6-15z"/><ellipse cx="44" cy="38" rx="22" ry="5" fill="#6b3a20"/><path fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" d="M37 29c-3-4 3-6 0-11M49 29c-3-4 3-6 0-11"/>`],
  ["plant", "House plant", "leaf pot green monstera growth", "pink", `<g fill="#1f8a55"><path d="M47 55C30 55 20 44 21 28c16 0 26 10 26 27z"/><path d="M49 55c17 0 27-11 26-27-16 0-26 10-26 27z"/></g><path fill="#3fbf77" d="M48 57c-11-12-11-28 0-41 11 13 11 29 0 41z"/><path stroke="#12633b" stroke-width="2.2" stroke-linecap="round" d="M48 56V26"/><path fill="#fff" d="M30 54h36l-4 20c-.6 3-3 5-6 5H40c-3 0-5.4-2-6-5z"/><path fill="#ffd24a" d="M31.5 61h33l-1.2 6H32.7z"/>`],
  ["camera", "Camera", "photo picture photography", "yellow", `<path fill="#2c3357" d="M36 26h24l5 8h8c4 0 7 3 7 7v26c0 4-3 7-7 7H23c-4 0-7-3-7-7V41c0-4 3-7 7-7h8z"/><path fill="#f0568c" d="M16 45h64v7H16z"/><circle cx="48" cy="53" r="16" fill="#fff"/><circle cx="48" cy="53" r="11.5" fill="#4fb8f0"/><circle cx="48" cy="53" r="6" fill="#143a7a"/><circle cx="44" cy="49" r="2.6" fill="#fff"/><rect x="66" y="38" width="8" height="4" rx="2" fill="#ffd24a"/>`],
  ["books", "Books", "read library study learn stack", "teal", `<rect x="21" y="60" width="54" height="14" rx="3" fill="#f0568c"/><path fill="#fff" d="M30 63.5h45v7H30z"/><rect x="26" y="45" width="48" height="14" rx="3" fill="#ffd24a"/><path fill="#fff" d="M26 48.5h40v7H26z"/><rect x="23" y="30" width="48" height="14" rx="3" fill="#2f55c8"/><path fill="#fff" d="M32 33.5h39v7H32z"/><path fill="#ff7a4d" d="M56 18h9v18l-4.5-4-4.5 4z"/>`],
  ["palette", "Paint palette", "art color design paint", "blue", `<path fill="#ffe3b8" d="M48 18c18 0 32 12 32 28 0 11-8 16-17 16h-6c-5 0-6 4-4 8 2 5 0 9-6 9-18 0-31-13-31-30s14-31 32-31z"/><circle cx="31" cy="50" r="6" fill="#f0568c"/><circle cx="37" cy="34" r="6" fill="#ff9a3d"/><circle cx="53" cy="30" r="6" fill="#ffd02e"/><circle cx="67" cy="40" r="6" fill="#23b37b"/><circle cx="37" cy="65" r="5" fill="#7c5cf0"/>`],
  ["sailboat", "Sailboat", "sea travel sail boat", "sky", `<path fill="#fff" d="M46 15v43H22c12-10 20-25 24-43z"/><path fill="#ff6b57" d="M51 22c10 9 17 22 22 36H51z"/><path fill="#7a3b1c" d="M46 13h5v52h-5z"/><path fill="#1b3a7a" d="M17 62h62c-3 9-9 14-17 14H34c-8 0-14-5-17-14z"/><path fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" d="M20 80c5-3 9-3 14 0s9 3 14 0 9-3 14 0 9 3 14 0"/>`],
  ["balloon", "Hot-air balloon", "sky travel fly", "violet", `<path fill="#ffd24a" d="M48 12c17 0 27 11 27 25S62 60 57 64H39C34 60 21 51 21 37s10-25 27-25z"/><path fill="#ff6f61" d="M48 12c10 0 15 11 15 25s-5 23-8 27H41c-3-4-8-13-8-27s5-25 15-25z"/><path fill="#fff" d="M48 12c4.5 0 7 11 7 25s-2.5 23-4 27h-6c-1.5-4-4-13-4-27s2.5-25 7-25z"/><path stroke="#35198f" stroke-width="2" d="M41 64l1 9M55 64l-1 9"/><path fill="#7a3b1c" d="M40 72h16l-1.5 9c-.3 2-1.5 3-3.5 3h-6c-2 0-3.2-1-3.5-3z"/>`],
  ["rocket", "Rocket", "launch space startup fast", "ink", `<g transform="rotate(38 48 48)"><path fill="#ff9a3d" d="M41 70h14c0 9-4 13-7 18-3-5-7-9-7-18z"/><path fill="#ffe169" d="M44.5 70h7c0 5-2 8-3.5 10.5-1.5-2.5-3.5-5.5-3.5-10.5z"/><path fill="#ff6b57" d="M36 46c-8 5-12 13-11 23l12-6zM60 46c8 5 12 13 11 23l-12-6z"/><path fill="#fff" d="M48 8c11 9 15 21 15 35 0 11-3 20-7 28H40c-4-8-7-17-7-28 0-14 4-26 15-35z"/><path fill="#ff6b57" d="M48 8c5.5 4.5 9.5 10 12 16H36c2.5-6 6.5-11.5 12-16z"/><circle cx="48" cy="40" r="8" fill="#22326b"/><circle cx="48" cy="40" r="5" fill="#66cbf7"/></g>`],
  ["cactus", "Cactus", "desert plant prickly", "coral", `<path fill="#1f8f5f" d="M39 25c0-5 4-9 9-9s9 4 9 9v18c4 0 6-1 6-5v-3c0-3 2-5 5-5s5 2 5 5v5c0 9-6 14-16 14v12H39V54c-10 0-16-5-16-14v-3c0-3 2-5 5-5s5 2 5 5v2c0 4 2 5 6 5z"/><path stroke="#b8ecc9" stroke-width="2.2" stroke-linecap="round" d="M44 25v6M52 32v6M44 40v6M52 47v6"/><circle cx="48" cy="15" r="5" fill="#ffd24a"/><path fill="#fff" d="M30 62h36l-3 14c-.6 3-3 5-6 5H39c-3 0-5.4-2-6-5z"/><path fill="#5b3fd6" d="M31.3 68h33.4l-1.1 5H32.4z"/>`],
  ["donut", "Donut", "doughnut sweet cake treat", "teal", `<circle cx="48" cy="48" r="32" fill="#dd9a51"/><path fill="#f673ae" d="M48 19c17 0 29 13 29 28 0 5-4 5-6 9-2 5-6 4-9 8s-7 3-11 5-8-1-12-1-6-4-10-6-4-6-7-9-3-4-3-7c0-15 12-27 29-27z"/><circle cx="48" cy="48" r="10.5" fill="$b"/><g stroke-width="3.6" stroke-linecap="round"><path stroke="#fff" d="M34 32l3 3M66 45l-1 4M39 62l4 1"/><path stroke="#ffe169" d="M48 26h4M30 50l1-4M62 60l-3 2"/><path stroke="#5fd9f2" d="M61 32l-2 4M31 41l-2-1M52 64l-3-1"/></g>`],
  ["mushroom", "Mushroom", "toadstool forest", "green", `<path fill="#fff3df" d="M37 50h22c-1 8 0 14 3 20 2 5-1 9-6 9H40c-5 0-8-4-6-9 3-6 4-12 3-20z"/><path fill="#e9d3b0" d="M52 50h7c-1 8 0 14 3 20 2 5-1 9-6 9h-6c4-8 4-18 2-29z"/><path fill="#ee4f4a" d="M48 16c18 0 32 13 32 29 0 6-4 9-10 9H26c-6 0-10-3-10-9 0-16 14-29 32-29z"/><g fill="#fff"><circle cx="35" cy="33" r="6"/><circle cx="56" cy="27" r="4.5"/><circle cx="63" cy="43" r="6"/><circle cx="45" cy="45" r="4"/><circle cx="26" cy="46" r="3.5"/></g>`],
  ["guitar", "Guitar", "music song acoustic", "lime", `<g transform="rotate(38 48 48)"><path fill="#6d3217" d="M45 4h6v40h-6z"/><rect x="42" y="0" width="12" height="13" rx="3" fill="#3b1a0c"/><path fill="#e2712a" d="M48 40c9 0 14 5 14 11 0 4-2 6-2 9 0 4 6 6 6 14 0 10-8 16-18 16s-18-6-18-16c0-8 6-10 6-14 0-3-2-5-2-9 0-6 5-11 14-11z"/><circle cx="48" cy="60" r="6.5" fill="#3b1a0c"/><path fill="#3b1a0c" d="M40 76h16v4H40z"/><path stroke="#ffe9c9" stroke-width="1.6" d="M46.5 12v65M49.5 12v65"/></g>`],
  ["lighthouse", "Lighthouse", "beacon coast sea guide", "blue", `<path fill="#ffe169" opacity=".85" d="M48 29 0 13v32zM48 29l48-16v32z"/><path fill="#fff" d="M39 38h18l5 41H34z"/><path fill="#ee4f4a" d="M37.8 48h20.4l1.2 10H36.6zM35.4 68h25.2l1.4 11H34z"/><rect x="36" y="34" width="24" height="5" rx="2" fill="#16265c"/><path fill="#fff6c9" d="M41 23h14v11H41z"/><path fill="#16265c" d="M48 12c6 3 10 6 11 11H37c1-5 5-8 11-11z"/><path fill="#16265c" d="M20 79c8-4 48-4 56 0v17H20z"/>`],
  ["tent", "Tent", "camp outdoors night adventure", "ink", `<circle cx="70" cy="24" r="8" fill="#ffe9a8"/><g fill="#fff"><circle cx="24" cy="26" r="1.8"/><circle cx="38" cy="16" r="1.8"/><circle cx="16" cy="44" r="1.8"/><circle cx="82" cy="46" r="1.8"/></g><path fill="#2c9c6a" d="M0 72h96v24H0z"/><path fill="#ff8a3d" d="M48 26l31 48H17z"/><path fill="#d95f1d" d="M48 26l31 48H48z"/><path fill="#33204f" d="M48 44l13 30H35z"/><path fill="#ffe169" d="M48 56l7 18H41z"/>`],
  ["shop", "Shop", "store market storefront business", "pink", `<path fill="#fff" d="M22 42h52v32c0 2-1 3-3 3H25c-2 0-3-1-3-3z"/><rect x="29" y="51" width="18" height="15" rx="2" fill="#7fd6f7"/><path fill="#35198f" d="M53 51h14v26H53z"/><circle cx="63.5" cy="64" r="1.6" fill="#ffd24a"/><path fill="#7c5cf0" d="M24 21h48l8 18c0 5-3 8-8 8s-8-3-8-8c0 5-3 8-8 8s-8-3-8-8c0 5-3 8-8 8s-8-3-8-8c0 5-3 8-8 8s-8-3-8-8z"/><path fill="#ffe169" d="M36 21h12v18c0 5-3 8-8 8s-8-3-8-8zM60 21h12l8 18c0 5-3 8-8 8s-8-3-8-8z"/>`],
  ["ice-cream", "Ice cream", "cone sweet summer treat", "violet", `<path fill="#e79a48" d="M32 48h32L50 83c-.8 2-3.2 2-4 0z"/><path stroke="#b96c22" stroke-width="2.2" d="M36 53l17 20M44 49l13 16M60 53L43 73M52 49L39 65"/><circle cx="37" cy="39" r="12.5" fill="#ff9ec4"/><circle cx="59" cy="39" r="12.5" fill="#8ce3cf"/><circle cx="48" cy="27" r="13.5" fill="#fff3d6"/><circle cx="50" cy="13" r="5" fill="#ee3f5c"/>`],
];

/* ---------- Marks: for a brand, a team, a workspace or an agent. Drawn in the four roles only, so any color set fits ---------- */
const spin = (n, shape, start = 0) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${start + (360 / n) * i} 48 48)">${typeof shape === "function" ? shape(i) : shape}</g>`).join("");
const MARKS = [
  ["orbit", "Orbit", "planet ring space saturn", "violet", `<g transform="rotate(-32 48 48)"><path fill="none" stroke="$d" stroke-width="6" stroke-linecap="round" d="M15 47a33 11 0 0 1 66 0"/><circle cx="48" cy="46" r="20" fill="$l"/><path fill="none" stroke="$p" stroke-width="6" stroke-linecap="round" d="M15 47a33 12 0 0 0 66 0"/></g><circle cx="26" cy="27" r="5" fill="$p"/>`],
  ["sunrise", "Sunrise", "sun morning horizon dawn", "coral", `<path stroke="$p" stroke-width="5" stroke-linecap="round" d="M48 13v8M24.7 22.7l5.6 5.6M71.3 22.7l-5.6 5.6M14 47h7M75 47h7"/><path fill="$p" d="M28 53a20 20 0 0 1 40 0z"/><path fill="$l" d="M16 59h64a4 4 0 0 1 0 8H16a4 4 0 0 1 0-8z"/><path fill="$d" d="M28 73h40a4 4 0 0 1 0 8H28a4 4 0 0 1 0-8z"/>`],
  ["peaks", "Peaks", "mountain summit climb", "sky", `<circle cx="70" cy="27" r="8" fill="$p"/><path fill="$d" d="M58 38c2-3 5-3 7 0l23 36H36z"/><path fill="$l" d="M36 24c2-3.5 6-3.5 8 0l29 50H8z"/><path fill="$p" d="M36 24c2-3.5 6-3.5 8 0l9 15-7 5-6-5-6 5-7-5z"/>`],
  ["waves", "Waves", "water ocean flow sea", "blue", `<g fill="none" stroke-width="9" stroke-linecap="round"><path stroke="$l" d="M18 33c10-9 20-9 30 0s20 9 30 0"/><path stroke="$p" d="M18 49c10-9 20-9 30 0s20 9 30 0"/><path stroke="$d" d="M18 65c10-9 20-9 30 0s20 9 30 0"/></g>`],
  ["petals", "Petals", "flower bloom blossom daisy", "pink", spin(6, `<ellipse cx="48" cy="27" rx="10" ry="15" fill="$l"/>`) + `<circle cx="48" cy="48" r="11" fill="$d"/><circle cx="48" cy="48" r="5" fill="$p"/>`],
  ["pinwheel", "Pinwheel", "spin wind fan turn", "teal", spin(6, (i) => `<path fill="${i % 2 ? "$p" : "$l"}" d="M48 48V17c14 0 19 11 13 20.5z"/>`) + `<circle cx="48" cy="48" r="6" fill="$d"/>`],
  ["layers", "Layers", "stack sheets depth", "orange", `<path fill="$d" d="M45 77 17 62c-2-1-2-3 0-4l28-15c2-1 4-1 6 0l28 15c2 1 2 3 0 4L51 77c-2 1-4 1-6 0z"/><path fill="$p" d="M45 65 17 50c-2-1-2-3 0-4l28-15c2-1 4-1 6 0l28 15c2 1 2 3 0 4L51 65c-2 1-4 1-6 0z"/><path fill="$l" d="M45 53 17 38c-2-1-2-3 0-4l28-15c2-1 4-1 6 0l28 15c2 1 2 3 0 4L51 53c-2 1-4 1-6 0z"/>`],
  ["cube", "Cube", "box block build", "green", `<path fill="$l" d="M48 16l28 15-28 16-28-16z"/><path fill="$p" d="M19 36l26 15v30L22 68c-2-1-3-3-3-5z"/><path fill="$d" d="M77 36 51 51v30l23-13c2-1 3-3 3-5z"/>`],
  ["spark", "Spark", "star shine twinkle new ai", "ink", `<path fill="$p" d="M44 16c2 20 9 28 30 31-21 3-28 11-30 31-2-20-9-28-30-31 21-3 28-11 30-31z"/><path fill="$l" d="M72 16c1 7 4 10 11 11-7 1-10 4-11 11-1-7-4-10-11-11 7-1 10-4 11-11zM71 62c.8 6 3 8 9 9-6 1-8.2 3-9 9-.8-6-3-8-9-9 6-1 8.2-3 9-9z"/>`],
  ["bolt", "Bolt", "lightning fast energy power", "yellow", `<circle cx="48" cy="48" r="31" fill="$l"/><path fill="$d" d="M53 21 31 50c-1 1.5 0 3 2 3h11l-4 21c-.4 2 2 3 3 1.5l22-29c1-1.5 0-3-2-3H52l4-21c.4-2-2-3-3-1.5z"/>`],
  ["sprout", "Sprout", "leaf grow seedling plant", "lime", `<path fill="none" stroke="$d" stroke-width="6" stroke-linecap="round" d="M48 78V48"/><path fill="$d" d="M47 53C28 54 17 44 17 26c19-1 30 9 30 27z"/><path fill="$l" d="M49 45c0-17 10-27 30-27 1 18-11 28-30 27z"/><path fill="$p" d="M26 74h44a4 4 0 0 1 0 8H26a4 4 0 0 1 0-8z"/>`],
  ["drop", "Drop", "water rain liquid", "teal", `<path fill="$l" d="M48 13c14 16 25 28 25 42 0 15-11 25-25 25S23 70 23 55c0-14 11-26 25-42z"/><path fill="$d" d="M48 80c-14 0-25-10-25-25 8-5 16-5 25 1s17 5 25-1c0 15-11 25-25 25z"/><path fill="$p" d="M23 55c8-5 16-5 25 1s17 5 25-1c0 3-.5 5.5-1.3 8-8 5-15.7 4-23.7-1s-15.7-5-23.7-.5c-.8-2-1.3-4.5-1.3-6.5z"/>`],
  ["flame", "Flame", "fire hot energy", "coral", `<path fill="$l" d="M50 12c3 13 23 22 23 43 0 15-11 26-25 26S23 70 23 56c0-11 6-17 10-24 2 5 4 7 7 8 1-10 3-19 10-28z"/><path fill="$p" d="M50 41c1 8 11 12 11 23 0 9-6 15-13 15s-13-6-13-14c0-6 3-9 5-13 1 3 3 4 4 4 1-6 2-10 6-15z"/>`],
  ["moon", "Moon", "night crescent stars", "ink", `<path fill="$l" d="M53 15a34 34 0 1 0 28 49A29 29 0 0 1 53 15z"/><path fill="$p" d="M70 22c1 7 4 10 11 11-7 1-10 4-11 11-1-7-4-10-11-11 7-1 10-4 11-11z"/><circle cx="62" cy="52" r="3" fill="$p"/>`],
  ["compass", "Compass", "direction guide navigate", "blue", `<circle cx="48" cy="48" r="33" fill="$l"/><circle cx="48" cy="48" r="26" fill="$d"/><path fill="$p" d="M65 31 54 54 42 42z"/><path fill="$l" d="M31 65l11-23 12 12z"/><circle cx="48" cy="48" r="3.5" fill="$d"/>`],
  ["links", "Links", "rings chain connect together partner", "green", `<g fill="none" stroke-width="10"><circle cx="36" cy="48" r="18" stroke="$l"/><circle cx="60" cy="48" r="18" stroke="$d"/><path stroke="$l" d="M42.2 31.1a18 18 0 0 1 11 11"/></g>`],
  ["arches", "Arches", "rainbow bridge", "violet", `<g fill="none" stroke-width="9.5"><path stroke="$l" d="M17 72V53a31 31 0 0 1 62 0v19"/><path stroke="$p" d="M29 72V53a19 19 0 0 1 38 0v19"/></g><path fill="$d" d="M40 72V53a8 8 0 0 1 16 0v19z"/>`],
  ["halves", "Halves", "split semicircle balance two", "orange", `<path fill="$l" d="M46 17v46a23 23 0 0 1 0-46z"/><path fill="$p" d="M50 33v46a23 23 0 0 0 0-46z"/><circle cx="62" cy="23" r="7" fill="$d"/><circle cx="34" cy="73" r="7" fill="$d"/>`],
  ["comet", "Comet", "meteor fast shooting star", "ink", `<g stroke-linecap="round"><path stroke="$p" stroke-width="13" d="M42 54l32-32"/><path stroke="$l" stroke-width="6" d="M36 34l15-15M62 60l15-15"/></g><circle cx="37" cy="59" r="18" fill="$l"/><circle cx="32" cy="55" r="5" fill="$b"/><circle cx="43" cy="65" r="3.5" fill="$b"/>`],
  ["kite", "Kite", "fly diamond wind", "sky", `<path fill="$l" d="M52 12 28 38h24z"/><path fill="$p" d="M52 12l24 26H52z"/><path fill="$p" d="M28 38l24 32V38z"/><path fill="$d" d="M76 38 52 70V38z"/><path fill="none" stroke="$d" stroke-width="3.6" stroke-linecap="round" d="M52 70c-3 6-8 4-12 6s-4 7-10 6"/>`],
  ["steps", "Steps", "stairs climb growth progress rise", "yellow", `<path fill="$d" d="M17 76V62h16V49h16V36h16V23h14v53z"/><path stroke="$l" stroke-width="6" d="M17 63h16M33 50h16M49 37h16M65 24h14"/><circle cx="25" cy="50" r="9" fill="$p"/>`],
  ["clover", "Clover", "luck four leaf", "lime", `<path fill="none" stroke="$d" stroke-width="5" stroke-linecap="round" d="M50 52c4 10 8 18 17 25"/>` + spin(4, (i) => `<path fill="${i % 2 ? "$l" : "$d"}" d="M48 46c-9-5-17-11-17-20 0-9 12-12 17-4 5-8 17-5 17 4 0 9-8 15-17 20z"/>`, 45) + `<circle cx="48" cy="48" r="4.5" fill="$p"/>`],
  ["gem", "Gem", "diamond jewel crystal", "pink", `<path fill="$l" d="M30 22h36l15 20H15z"/><path fill="$d" d="M15 42h66L51 78c-1.6 2-4.4 2-6 0z"/><path fill="$p" d="M33 42h30L48 80z"/><path fill="$p" d="M48 22l15 20H33z"/>`],
  ["tiles", "Tiles", "mosaic pattern geometric quarter", "sand", `<path fill="$d" d="M20 47V20h27a27 27 0 0 1-27 27z"/><circle cx="62.5" cy="33.5" r="13.5" fill="$p"/><path fill="$l" d="M20 49h27v27a27 27 0 0 1-27-27z"/><path fill="$d" d="M49 76a27 27 0 0 1 27-27v27z"/>`],
];

/** The four groups, in the order a person's picture wants them. `color` and `tone` say what can be changed on a preset. */
export const AVATAR_GROUPS = [
  { id: "people", label: "People", color: true, tone: true },
  { id: "animals", label: "Animals", color: false, tone: false },
  { id: "things", label: "Things", color: false, tone: false },
  { id: "marks", label: "Marks", color: true, tone: false },
];

const ART = new Map();
const add = (group, words) => ([id, name, tags, color, ...rest]) => {
  const tone = rest.length > 1 ? rest[0] : undefined;
  ART.set(id, rest[rest.length - 1]);
  return { id, name, group, color, ...(tone ? { tone } : {}), tags: `${words} ${tags}`.trim() };
};
/** Every preset: id, name, group, the color set (and skin tone) it comes in, and extra words that search looks through. */
export const AVATARS = [
  ...PEOPLE.map(add("people", "person people portrait")),
  ...ANIMALS.map(add("animals", "animal")),
  ...THINGS.map(add("things", "")),
  ...MARKS.map(add("marks", "mark logo shape brand")),
];
const byId = new Map(AVATARS.map((a) => [a.id, a]));

/* ---------- Values. A picture is stored as one short string: "fox", "orbit:teal", "orbit:#0f766e", "bob:sky:4" (id, color, skin tone), or the address of an own picture ---------- */
const HEX = /^#[0-9a-f]{6}$/i;

/** Reads a stored value. Null when it is not a preset. An unknown color or tone falls back to the preset's own. */
export function parseAvatar(value) {
  if (typeof value !== "string") return null;
  const [id, color, tone] = value.split(":");
  const preset = byId.get(id);
  if (!preset) return null;
  const known = Object.keys(AVATAR_COLORS).includes(color) || HEX.test(color || "");
  return { preset, color: known ? color.toLowerCase() : preset.color, tone: preset.tone && AVATAR_TONES[tone - 1] ? +tone : preset.tone };
}

/** Writes the string to store. Leaves out what the preset already has. */
export function avatarValue(id, { color, tone } = {}) {
  const preset = byId.get(id);
  if (!preset) return "";
  const c = color && color !== preset.color ? color : "", t = tone && preset.tone && tone !== preset.tone ? tone : "";
  return id + (c || t ? ":" + c : "") + (t ? ":" + t : "");
}

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (hex, to, share) => "#" + channels(hex).map((v, i) => Math.round(v + (channels(to)[i] - v) * share).toString(16).padStart(2, "0")).join("");
const luminance = (hex) => channels(hex).map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
/** Four roles from one brand color, so a mark can be drawn in it. Very light and very dark colors swap a role to stay readable. */
function colorsFrom(hex) {
  const lum = luminance(hex), [r, g, b] = channels(hex), warm = r > 170 && g > 120 && b < 140;
  return { b: hex, d: lum < 0.04 ? mix(hex, "#ffffff", 0.45) : mix(hex, "#000000", 0.68), l: lum > 0.72 ? mix(hex, "#000000", 0.38) : mix(hex, "#ffffff", 0.88), p: warm ? "#ee4f86" : "#ffd24a" };
}

/** A preset as SVG markup, or "" when the value is not a preset. `circle` clips it round for places that cannot; `size` sets width and height. */
export function avatarSvg(value, { shape = "square", size } = {}) {
  const at = parseAvatar(value);
  if (!at) return "";
  const c = AVATAR_COLORS[at.color] || colorsFrom(at.color), [s, k] = AVATAR_TONES[(at.tone || 1) - 1];
  const role = { b: c.b, d: c.d, l: c.l, p: c.p, s, k };
  const art = `<path fill="${c.b}" d="M0 0h96v96H0z"/>` + ART.get(at.preset.id).replace(/\$([bdlpsk])/g, (_, r) => role[r]);
  const clip = `pix-av-${at.preset.id}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"${size ? ` width="${+size}" height="${+size}"` : ""}>`
    + (shape === "circle" ? `<clipPath id="${clip}"><circle cx="48" cy="48" r="48"/></clipPath><g clip-path="url(#${clip})">${art}</g>` : art) + "</svg>";
}

/** What to put in an image's `src`: a preset becomes a data URI, an address stays as it is, anything else is undefined, so an Avatar shows initials. */
export function avatarSrc(value, options) {
  if (!value || typeof value !== "string") return undefined;
  const svg = avatarSvg(value, options);
  if (svg) return "data:image/svg+xml," + encodeURIComponent(svg).replace(/%20/g, " ").replace(/%3D/g, "=").replace(/%3A/g, ":").replace(/%2F/g, "/").replace(/%22/g, "'");
  return /^(https?:|data:image\/|blob:|\.{0,2}\/)/i.test(value) ? value : undefined;
}

/** Presets whose name or words start with every word typed, best first. An empty query returns them all. */
export function findAvatars(query = "", { groups } = {}) {
  const plain = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const want = plain(query).split(/[^a-z0-9]+/).filter(Boolean);
  const from = groups ? groups.flatMap((g) => AVATARS.filter((a) => a.group === g)) : AVATARS;
  const scored = from.map((a) => {
    const name = plain(a.name).split(/[^a-z0-9]+/), words = plain(`${a.tags} ${a.group}`).split(/[^a-z0-9]+/);
    return [a, want.reduce((sum, w) => sum + (name.includes(w) ? 3 : name.some((n) => n.startsWith(w)) ? 2 : words.some((n) => n.startsWith(w)) ? 1 : -99), 0)];
  });
  return scored.filter(([, n]) => n >= 0).sort((x, y) => y[1] - x[1]).map(([a]) => a);
}
