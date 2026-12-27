// Intent animations: motion that acts out what one icon means. A bell rings, a trash can lifts its
// lid, a lock's shackle opens, a chart's bars grow, an approval gate raises its arm.
//
// Each entry animates parts of one icon. A part is [child, keyframes, origin, easing?]:
//   child      1-based position of the shape in the icon, or "*" for every shape
//   keyframes  a name from KEYFRAMES below (emitted as @keyframes pix-i-<name>)
//   origin     transform-origin in the icon's 24 by 24 units, such as "12px 3px"
// Every part shares one cycle (`dur`, overridden by the `duration` prop) and starts and ends at
// rest, so a hover can stop at any moment without a jump. Shapes carry pathLength="1" under this
// animation, so the dash keyframes trace any stroke.

export const KEYFRAMES = {
  // whole-icon or single-part motions
  ring: "0%,100%{transform:none}14%{transform:rotate(14deg)}30%{transform:rotate(-12deg)}46%{transform:rotate(8deg)}62%{transform:rotate(-4deg)}78%{transform:rotate(2deg)}",
  clapper: "0%,6%,100%{transform:none}22%{transform:rotate(15deg)}38%{transform:rotate(-13deg)}54%{transform:rotate(8deg)}70%{transform:rotate(-4deg)}86%{transform:rotate(1.5deg)}",
  waves: "0%,100%{opacity:1}12%{opacity:.15}40%{opacity:1}56%{opacity:.3}76%{opacity:1}",
  lid: "0%,100%{transform:none}32%,62%{transform:translateY(-1.6px) rotate(-16deg)}80%{transform:translateY(.3px) rotate(2deg)}",
  "fly-ne": "0%{transform:none;opacity:1}42%{transform:translate(9px,-9px);opacity:0}43%{transform:translate(-7px,7px);opacity:0}82%,100%{transform:none;opacity:1}",
  "out-ne": "0%{transform:none;opacity:1}40%{transform:translate(4px,-4px);opacity:0}41%{transform:translate(-3px,3px);opacity:0}78%,100%{transform:none;opacity:1}",
  "drop-in": "0%{transform:none;opacity:1}44%{transform:translateY(5px);opacity:0}45%{transform:translateY(-7px);opacity:0}82%,100%{transform:none;opacity:1}",
  "tray-catch": "0%,30%,100%{transform:none}46%{transform:translateY(1px)}62%{transform:none}",
  "rise-out": "0%{transform:none;opacity:1}44%{transform:translateY(-6px);opacity:0}45%{transform:translateY(6px);opacity:0}82%,100%{transform:none;opacity:1}",
  "copy-back": "0%,100%{transform:none}40%,62%{transform:translate(-1.8px,-1.8px)}",
  "copy-front": "0%,100%{transform:none}40%,62%{transform:translate(1px,1px)}",
  turn: "from{transform:rotate(0)}to{transform:rotate(360deg)}",
  "turn-half": "from{transform:rotate(0)}to{transform:rotate(180deg)}",
  "turn-60": "from{transform:rotate(0)}to{transform:rotate(60deg)}",
  "turn-45": "from{transform:rotate(0)}to{transform:rotate(45deg)}",
  "turn-90": "from{transform:rotate(0)}to{transform:rotate(90deg)}",
  scan: "0%,100%{transform:none}25%{transform:translate(-1.6px,-1px)}50%{transform:translate(1px,-1.8px)}75%{transform:translate(1.6px,1px)}",
  heartbeat: "0%,100%{transform:none}16%{transform:scale(1.16)}32%{transform:scale(.98)}48%{transform:scale(1.1)}66%{transform:none}",
  twinkle: "0%,100%{transform:none}38%{transform:scale(.72) rotate(-10deg)}64%{transform:scale(1.14) rotate(8deg)}82%{transform:scale(.98)}",
  "twinkle-late": "0%,28%,100%{transform:none}58%{transform:scale(.55)}80%{transform:scale(1.18)}",
  blink: "0%,30%,62%,100%{transform:none}44%,48%{transform:scaleY(.08)}",
  glance: "0%,100%{transform:none}14%,26%{transform:translateX(-2px)}44%,48%{transform:scaleY(.08)}70%,82%{transform:translateX(2px)}",
  "shackle-up": "0%,100%{transform:none}30%,62%{transform:translateY(-2.6px)}78%{transform:translateY(.4px)}",
  "shackle-down": "0%,100%{transform:none}30%{transform:translateY(1.6px)}48%{transform:translateY(-.4px)}62%{transform:none}",
  "thumb-up": "0%,100%{transform:none}36%{transform:rotate(-16deg) translateY(-1px)}62%{transform:rotate(4deg)}80%{transform:rotate(-1deg)}",
  draw: "0%{stroke-dasharray:1 1;stroke-dashoffset:1}62%,100%{stroke-dasharray:1 1;stroke-dashoffset:0}",
  "draw-a": "0%{stroke-dasharray:1 1;stroke-dashoffset:1}44%,100%{stroke-dasharray:1 1;stroke-dashoffset:0}",
  "draw-b": "0%,36%{stroke-dasharray:1 1;stroke-dashoffset:1}80%,100%{stroke-dasharray:1 1;stroke-dashoffset:0}",
  "draw-late": "0%,40%{stroke-dasharray:1 1;stroke-dashoffset:1}78%,100%{stroke-dasharray:1 1;stroke-dashoffset:0}",
  "pop-late": "0%,56%{transform:translate(-2px,2px);opacity:0}78%,100%{transform:none;opacity:1}",
  "sig-1": "0%{opacity:.15}24%,100%{opacity:1}",
  "sig-2": "0%,18%{opacity:.15}44%,100%{opacity:1}",
  "sig-3": "0%,38%{opacity:.15}64%,100%{opacity:1}",
  "core-glow": "0%,100%{transform:none}45%{transform:scale(.82)}",
  rock: "0%,100%{transform:none}30%{transform:rotate(-16deg)}62%{transform:rotate(7deg)}82%{transform:rotate(-2deg)}",
  flicker: "0%,100%{opacity:1;transform:none}8%{opacity:.25}16%{opacity:1;transform:scale(1.08)}26%{opacity:.4}38%{opacity:1;transform:none}",
  press: "0%,100%{transform:none}36%{transform:translateY(1.2px) scale(.92)}62%{transform:scale(1.03)}",
  scribble: "0%,100%{transform:none}18%{transform:translate(-1px,1px) rotate(-7deg)}36%{transform:translate(1px,0) rotate(3deg)}54%{transform:translate(-1px,1px) rotate(-6deg)}72%{transform:translate(1px,0) rotate(2deg)}",
  listen: "0%,100%{transform:none;opacity:1}50%{transform:scale(1.12);opacity:.45}",
  "press-play": "0%,100%{transform:none}32%{transform:scale(.84)}60%{transform:translateX(.8px) scale(1.06)}",
  "bar-a": "0%,100%{transform:none}30%{transform:scaleY(.55)}60%{transform:none}",
  "bar-b": "0%,22%,100%{transform:none}52%{transform:scaleY(.55)}80%{transform:none}",
  flip: "0%{transform:none}62%,100%{transform:rotate(180deg)}",
  "drop-y": "0%,100%{transform:none}42%{transform:translateY(2.6px)}64%{transform:translateY(-.4px)}",
  "drop-up": "0%,100%{transform:none}42%{transform:translateY(-2.6px)}64%{transform:translateY(.4px)}",
  "drop-x": "0%,100%{transform:none}42%{transform:translateX(2.6px)}64%{transform:translateX(-.4px)}",
  "drop-left": "0%,100%{transform:none}42%{transform:translateX(-2.6px)}64%{transform:translateX(.4px)}",
  "menu-a": "0%,100%{transform:none}34%{transform:scaleX(.55)}",
  "menu-b": "0%,12%,100%{transform:none}46%{transform:scaleX(.8)}",
  "menu-c": "0%,24%,100%{transform:none}58%{transform:scaleX(.45)}",
  exit: "0%{transform:none;opacity:1}40%{transform:translateX(5px);opacity:0}41%{transform:translateX(-4px);opacity:0}80%,100%{transform:none;opacity:1}",
  enter: "0%,100%{transform:none}40%{transform:translateX(2.6px)}62%{transform:translateX(-.4px)}",
  liftoff: "0%,100%{transform:none;opacity:1}8%{transform:translate(-.5px,.5px)}16%{transform:translate(.5px,-.5px)}24%{transform:translate(-.5px,.5px)}52%{transform:translate(7px,-7px);opacity:0}53%{transform:translate(-6px,6px);opacity:0}84%{transform:none;opacity:1}",
  "link-a": "0%,100%{transform:none}36%,60%{transform:translate(1.4px,-1.4px)}",
  "link-b": "0%,100%{transform:none}36%,60%{transform:translate(-1.4px,1.4px)}",
  fade: "0%,100%{opacity:1}36%,60%{opacity:.15}",
  "bookmark-drop": "0%,100%{transform:none}28%{transform:translateY(-2px)}56%{transform:translateY(.6px) scaleY(1.05)}76%{transform:none}",
  wave: "0%,100%{transform:none}25%{transform:skewY(-7deg)}50%{transform:skewY(5deg)}75%{transform:skewY(-2deg)}",
  swing: "0%,100%{transform:none}25%{transform:rotate(-12deg)}55%{transform:rotate(8deg)}80%{transform:rotate(-3deg)}",
  "flap-open": "0%,100%{transform:none}34%,64%{transform:scaleY(-.8)}",
  "node-a": "0%,100%{transform:none}24%{transform:scale(1.3)}46%{transform:none}",
  "node-b": "0%,22%,100%{transform:none}46%{transform:scale(1.3)}68%{transform:none}",
  "node-c": "0%,44%,100%{transform:none}68%{transform:scale(1.3)}88%{transform:none}",
  "grow-a": "0%{transform:scaleY(0)}46%,100%{transform:none}",
  "grow-b": "0%,14%{transform:scaleY(0)}62%,100%{transform:none}",
  "grow-c": "0%,28%{transform:scaleY(0)}78%,100%{transform:none}",
  "wand-flick": "0%,100%{transform:none}30%{transform:rotate(-12deg)}56%{transform:rotate(4deg)}",
  "spark-a": "0%,100%{opacity:1}20%{opacity:.1}44%{opacity:1}",
  "spark-b": "0%,30%,100%{opacity:1}52%{opacity:.1}74%{opacity:1}",
  "bracket-l": "0%,100%{transform:none}40%{transform:translateX(-1.2px)}",
  "bracket-r": "0%,100%{transform:none}40%{transform:translateX(1.2px)}",
  invoke: "0%,100%{transform:none;opacity:1}40%{transform:translateX(2.4px);opacity:.2}41%{transform:translateX(-2.4px);opacity:.2}72%{transform:none;opacity:1}",
  ask: "0%,100%{transform:none}28%{transform:rotate(-14deg)}56%{transform:rotate(9deg)}78%{transform:rotate(-3deg)}",
  shake: "0%,100%{transform:none}12%{transform:translateX(-.9px)}24%{transform:translateX(.9px)}36%{transform:translateX(-.6px)}48%{transform:translateX(.4px)}60%{transform:none}",
  "step-1": "0%{opacity:.15}20%,100%{opacity:1}",
  "step-2": "0%,22%{opacity:.15}44%,100%{opacity:1}",
  "step-3": "0%,46%{opacity:.15}68%,100%{opacity:1}",
  "dot-1": "0%,100%{transform:none}16%{transform:translateY(-1.6px)}32%{transform:none}",
  "dot-2": "0%,18%,100%{transform:none}34%{transform:translateY(-1.6px)}50%{transform:none}",
  "dot-3": "0%,36%,100%{transform:none}52%{transform:translateY(-1.6px)}68%{transform:none}",
  "bubble-fade": "0%,100%{opacity:1}50%{opacity:.35}",
  settle: "0%,100%{transform:none}30%{transform:translateY(-2.8px)}56%{transform:translateY(.7px)}74%{transform:none}",
  "corner-tl": "0%,100%{transform:none}40%,60%{transform:translate(-1.2px,-1.2px)}",
  "corner-tr": "0%,100%{transform:none}40%,60%{transform:translate(1.2px,-1.2px)}",
  "corner-br": "0%,100%{transform:none}40%,60%{transform:translate(1.2px,1.2px)}",
  "corner-bl": "0%,100%{transform:none}40%,60%{transform:translate(-1.2px,1.2px)}",
  hold: "0%,100%{transform:none}28%{transform:translateY(1.3px)}52%{transform:translateY(-.4px)}70%{transform:none}",
  "arm-lift": "0%,100%{transform:none}30%,70%{transform:rotate(-58deg)}86%{transform:rotate(3deg)}",
};

const ALL = "*";
const C = "12px 12px";
const chevron = (kf, does) => ({ does, dur: ".7s", parts: [[ALL, kf, C]] });

export const INTENTS = {
  // Notifications and messages
  bell: { does: "Rings, with the clapper a beat behind", dur: "1s", parts: [[2, "ring", "12px 2.5px"], [1, "clapper", "12px 2.5px"]] },
  "bell-ring": { does: "Rings, and the sound waves flicker", dur: "1s", parts: [[3, "ring", "12px 2.5px"], [1, "clapper", "12px 2.5px"], [2, "waves", C], [4, "waves", C]] },
  mail: { does: "The envelope's flap opens", dur: ".9s", parts: [[1, "flap-open", "12px 7px"]] },
  send: { does: "Flies off and comes back around", dur: ".9s", parts: [[ALL, "fly-ne", C]] },
  "share-2": { does: "Each point lights up in turn", dur: ".9s", parts: [[2, "node-a", "6px 12px"], [1, "node-b", "18px 5px"], [3, "node-c", "18px 19px"]] },

  // Files and actions
  trash: { does: "Lifts its lid", dur: ".9s", parts: [[4, "lid", "20px 6px"], [5, "lid", "20px 6px"]] },
  download: { does: "The arrow drops into the tray", dur: ".9s", parts: [[1, "drop-in", C], [3, "drop-in", C], [2, "tray-catch", C]] },
  upload: { does: "The arrow rises out of the tray", dur: ".9s", parts: [[1, "rise-out", C], [2, "rise-out", C]] },
  "cloud-upload": { does: "The arrow rises out of the cloud", dur: ".9s", parts: [[1, "rise-out", C], [3, "rise-out", C]] },
  copy: { does: "The copy slides out from behind", dur: ".7s", parts: [[2, "copy-back", C], [1, "copy-front", C]] },
  save: { does: "Presses down, like a key", dur: ".6s", parts: [[ALL, "press", "12px 21px"]] },
  pencil: { does: "Scribbles a few strokes", dur: ".8s", parts: [[ALL, "scribble", "3px 21px"]] },
  paperclip: { does: "Swings on its clip", dur: ".8s", parts: [[ALL, "swing", "17px 4px"]] },
  bookmark: { does: "Drops into place", dur: ".7s", parts: [[ALL, "bookmark-drop", "12px 3px"]] },
  flag: { does: "Waves in the wind", dur: "1s", parts: [[ALL, "wave", "4px 22px"]] },
  link: { does: "The two links part and rejoin", dur: ".8s", parts: [[1, "link-a", C], [2, "link-b", C], [3, "fade", C]] },
  "external-link": { does: "The arrow heads out and comes back", dur: ".8s", parts: [[1, "out-ne", C], [2, "out-ne", C]] },

  // Navigation
  "chevron-down": chevron("drop-y", "Drops toward what it opens"),
  "chevron-up": chevron("drop-up", "Lifts toward what it opens"),
  "chevron-right": chevron("drop-x", "Steps forward"),
  "chevron-left": chevron("drop-left", "Steps back"),
  menu: { does: "Its lines shuffle", dur: ".8s", parts: [[1, "menu-a", "4px 5px"], [2, "menu-b", "4px 12px"], [3, "menu-c", "4px 19px"]] },
  "log-out": { does: "The arrow walks out the door", dur: ".9s", parts: [[1, "exit", C], [2, "exit", C]] },
  "log-in": { does: "The arrow steps in through the door", dur: ".7s", parts: [[1, "enter", C], [2, "enter", C]] },
  "refresh-cw": { does: "Turns once", dur: ".8s", parts: [[ALL, "turn", C]] },
  "rotate-cw": { does: "Turns once", dur: ".8s", parts: [[ALL, "turn", C]] },
  search: { does: "Scans around", dur: "1s", parts: [[ALL, "scan", C]] },

  // State and feedback
  check: { does: "Draws its check mark", dur: ".6s", parts: [[1, "draw", C]] },
  "circle-check": { does: "Draws its check mark", dur: ".7s", parts: [[2, "draw", C]] },
  "shield-check": { does: "Draws its check mark inside the shield", dur: ".7s", parts: [[2, "draw", C]] },
  x: { does: "Turns a quarter", dur: ".5s", parts: [[ALL, "turn-90", C]] },
  plus: { does: "Turns a quarter", dur: ".5s", parts: [[ALL, "turn-90", C]] },
  heart: { does: "Beats twice", dur: "1s", parts: [[ALL, "heartbeat", "12px 13px"]] },
  star: { does: "Twinkles", dur: ".9s", parts: [[ALL, "twinkle", C]] },
  sparkle: { does: "Twinkles", dur: ".9s", parts: [[ALL, "twinkle", C]] },
  sparkles: { does: "Twinkles, then the small sparks follow", dur: "1s", parts: [[1, "twinkle", C], [2, "twinkle-late", "20px 4px"], [3, "twinkle-late", "20px 4px"], [4, "twinkle-late", "4px 20px"]] },
  "wand-sparkles": { does: "Flicks, and the sparks blink", dur: ".9s", parts: [[1, "wand-flick", "3px 21px"], [2, "wand-flick", "3px 21px"], [3, "spark-a", C], [5, "spark-a", C], [8, "spark-a", C], [4, "spark-b", C], [6, "spark-b", C], [7, "spark-b", C]] },
  "thumbs-up": { does: "Gives a thumbs up", dur: ".8s", parts: [[ALL, "thumb-up", "6px 21px"]] },
  eye: { does: "Glances left and right, and blinks", dur: "1.4s", parts: [[1, "blink", C], [2, "glance", C]] },
  lock: { does: "The shackle lifts open", dur: ".9s", parts: [[2, "shackle-up", C]] },
  "lock-open": { does: "The shackle snaps down", dur: ".6s", parts: [[2, "shackle-down", C]] },
  zap: { does: "Flickers like a spark", dur: ".8s", parts: [[ALL, "flicker", C]] },
  "trending-up": { does: "The line climbs, then the arrow lands", dur: ".9s", parts: [[2, "draw", C], [1, "pop-late", C]] },
  "chart-column": { does: "The bars grow in turn", dur: ".9s", parts: [[4, "grow-a", "12px 17px"], [3, "grow-b", "12px 17px"], [2, "grow-c", "12px 17px"]] },
  wifi: { does: "The signal fills from the middle out", dur: "1s", parts: [[4, "sig-1", C], [3, "sig-2", C], [2, "sig-3", C]] },
  "volume-2": { does: "The sound waves fill in", dur: ".9s", parts: [[2, "sig-1", C], [3, "sig-2", C]] },
  rocket: { does: "Shakes, lifts off and comes around", dur: "1.2s", parts: [[ALL, "liftoff", C]] },

  // Time and media
  settings: { does: "The gear turns one tooth", dur: ".7s", parts: [[1, "turn-60", C]] },
  sun: { does: "Its rays turn while the sun glows", dur: "1s", parts: [[1, "core-glow", C], ...[2, 3, 4, 5, 6, 7, 8, 9].map((n) => [n, "turn-45", C])] },
  moon: { does: "Rocks gently", dur: "1s", parts: [[ALL, "rock", C]] },
  clock: { does: "The hands sweep round", dur: "1.2s", parts: [[2, "turn", C]] },
  hourglass: { does: "Turns over", dur: "1s", parts: [[ALL, "flip", C]] },
  mic: { does: "Listens", dur: "1.2s", parts: [[2, "listen", "12px 12px"]] },
  play: { does: "Presses and plays", dur: ".6s", parts: [[ALL, "press-play", C]] },
  pause: { does: "The bars dip in turn", dur: ".8s", parts: [[2, "bar-a", C], [1, "bar-b", C]] },

  // PIX originals
  agent: { does: "The spark twinkles", dur: ".9s", parts: [[2, "twinkle", C]] },
  "agent-memory": { does: "The spark in the store twinkles", dur: ".9s", parts: [[3, "twinkle", "12px 13.5px"]] },
  thinking: { does: "The dots bob in turn and the bubbles fade", dur: "1.2s", parts: [[4, "dot-1", C], [5, "dot-2", C], [6, "dot-3", C], [2, "bubble-fade", C], [3, "bubble-fade", C]] },
  "tool-call": { does: "The call runs between the brackets", dur: ".8s", parts: [[1, "bracket-l", C], [2, "bracket-r", C], [3, "invoke", C]] },
  trace: { does: "Each step lights up in order", dur: "1.1s", parts: [[1, "step-1", C], [6, "step-1", C], [4, "step-2", C], [2, "step-2", C], [7, "step-2", C], [5, "step-3", C], [3, "step-3", C], [8, "step-3", C]] },
  "context-window": { does: "The window opens out, and its lines fill in", dur: "1s", parts: [[1, "corner-tl", C], [2, "corner-tr", C], [3, "corner-br", C], [4, "corner-bl", C], [5, "step-1", C], [6, "step-2", C], [7, "step-3", C]] },
  grounded: { does: "The spark settles onto the ground", dur: ".8s", parts: [[1, "settle", C]] },
  claim: { does: "The question mark tilts, asking", dur: ".9s", parts: [[2, "ask", "12px 11px"], [3, "ask", "12px 11px"]] },
  "claim-verified": { does: "Draws its check mark", dur: ".7s", parts: [[2, "draw", C]] },
  "claim-refuted": { does: "Strikes through, one line then the other", dur: ".8s", parts: [[2, "draw-a", C], [3, "draw-b", C]] },
  fault: { does: "Shakes while the crack runs through", dur: ".9s", parts: [[1, "shake", C], [2, "draw", C]] },
  eval: { does: "Marks each case in turn", dur: "1s", parts: [[2, "draw-a", C], [3, "step-2", C], [4, "draw-b", C], [5, "draw-b", C], [6, "step-3", C]] },
  guardrail: { does: "Takes the push and holds", dur: ".8s", parts: [[1, "hold", C], [4, "hold", C], [5, "hold", C]] },
  "approval-gate": { does: "Raises its arm, then draws a check mark", dur: "1.2s", parts: [[3, "arm-lift", "6px 8px"], [4, "draw-late", C]] },
  "human-in-loop": { does: "The loop turns around the person", dur: "1s", parts: [[1, "turn-half", C], [2, "turn-half", C], [3, "turn-half", C], [4, "turn-half", C]] },
};

/** CSS for one icon's intent animation: its parts and the keyframes they use. */
export function intentCss(name, intent) {
  const sel = `.pix-icon-${name}.pix-icon--intent`;
  const rules = [`${sel}{--pix-icon-dur:${intent.dur}}`];
  const used = new Set();
  for (const [child, kf, origin, ease] of intent.parts) {
    if (!KEYFRAMES[kf]) throw new Error(`${name}: unknown keyframes "${kf}"`);
    used.add(kf);
    const target = child === ALL ? `${sel}>*` : `${sel}>:nth-child(${child})`;
    rules.push(`${target}{--pix-a:pix-i-${kf};transform-origin:${origin}${ease ? `;--pix-e:${ease}` : ""}}`);
  }
  for (const kf of used) rules.push(`@keyframes pix-i-${kf}{${KEYFRAMES[kf]}}`);
  return rules.join("");
}
