// Draws the shareable cards (1080×1920). Everything that matters stays between y=230 and y=1620:
// Instagram and TikTok cover the top and the bottom of a story with their own buttons.
import type { ChatType, ChatTypeId } from "./chatType";
import { tr } from "./i18n";

type Ctx = CanvasRenderingContext2D;
const W = 1080, H = 1920, PAD = 96, IW = W - PAD * 2, INK = "#071626", ORANGE = "#ff8b45", TEAL = "#42c5ca";
const DISPLAY = '"Bricolage Grotesque", system-ui, sans-serif', BODY = '"Figtree", system-ui, sans-serif';

/** bg, main text, soft text, button, button text, drawing (strong / faint) */
type Look = { bg: string; fg: string; soft: string; btn: string; btnFg: string; hi: string; lo: string };
const light = (bg: string, lo: string, hi = INK): Look => ({ bg, fg: INK, soft: "#26384a", btn: INK, btnFg: "#fff", hi, lo });
const dark = (bg: string, lo: string): Look => ({ bg, fg: "#f3f7fb", soft: "#c3d0dc", btn: ORANGE, btnFg: "#26120a", hi: ORANGE, lo });
const LOOKS: Record<ChatTypeId | "neutral", Look> = {
  night: dark("#071626", "#27475f"), comet: dark("#24184d", "#4a3b80"),
  podcast: light(ORANGE, "#ffd9c0"), pingpong: light("#bfeeee", "#8fd6d8"), daily: light("#c4ebb4", "#a3d391"),
  novel: light("#f7ead6", "#e0cba9"), telegram: light("#ffd95c", "#f0bf2c"), comedy: light("#ffbfd0", "#f79db5"),
  neutral: light("#ffd9c0", "#f7bd98"),
};

export function clara(x: Ctx, px: number, py: number, size: number, wow = false) {
  x.save(); x.translate(px, py); x.scale(size / 200, size / 200);
  x.lineCap = x.lineJoin = "round"; x.strokeStyle = INK; x.lineWidth = 7;
  const body = new Path2D("M104 12C152 12 186 46 186 92C186 140 154 176 96 192C72 198 44 196 34 192C28 190 30 182 36 180C60 174 74 166 84 156C46 150 18 122 18 86C18 44 56 12 104 12Z");
  x.fillStyle = TEAL; x.fill(body); x.stroke(body);
  const dot = (cx: number, cy: number, rx: number, ry: number, fill: string) => { x.fillStyle = fill; x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); x.fill(); };
  const line = (d: string) => x.stroke(new Path2D(d));
  if (wow) {
    line("M58 58q14 -12 30 -6"); line("M114 50q16 -12 32 -2");
    dot(74, 80, 9, 9, INK); dot(130, 76, 9, 9, INK); dot(104, 118, 8, 10, INK);
  } else {
    x.lineWidth = 6; line("M60 60q12 -7 24 -3"); line("M120 56q12 -7 24 -1"); line("M88 108q14 12 28 0");
    dot(74, 84, 9, 12, INK); dot(130, 80, 9, 12, INK); dot(77, 79, 3.2, 3.2, "#fff"); dot(133, 75, 3.2, 3.2, "#fff");
    x.globalAlpha = 0.5; dot(56, 106, 10, 6, ORANGE); dot(150, 102, 10, 6, ORANGE);
  }
  x.restore();
}

function lines(x: Ctx, text: string, max: number): string[] {
  const out: string[] = [];
  for (const para of text.split(/<br\s*\/?>|\n/i)) {
    let cur = "";
    for (const w of para.split(" ")) { const t = cur ? `${cur} ${w}` : w; if (cur && x.measureText(t).width > max) { out.push(cur); cur = w; } else cur = t; }
    out.push(cur);
  }
  return out;
}
/** Writes `text` from the top `y`, shrinking until it fits in `rows` lines. Returns the bottom. */
function write(x: Ctx, text: string, y: number, o: { size: number; min: number; rows: number; font: string; weight: number; color: string; lead: number }): number {
  let size = o.size, ls: string[] = [];
  for (; ; size -= 4) {
    x.font = `${o.weight} ${size}px ${o.font}`; ls = lines(x, text, IW);
    if (size <= o.min || (ls.length <= o.rows && ls.every(l => x.measureText(l).width <= IW))) break;
  }
  x.fillStyle = o.color; x.textBaseline = "alphabetic";
  ls.forEach((l, k) => x.fillText(l, PAD, y + size * 0.86 + k * size * o.lead));
  return y + size * 0.86 + (ls.length - 1) * size * o.lead + size * 0.24;
}
const box = (x: Ctx, a: number, b: number, w: number, h: number, r: number, fill: string) => { x.fillStyle = fill; x.beginPath(); x.roundRect(a, b, w, h, Math.min(r, w / 2, h / 2)); x.fill(); };

/** The drawing of each type, inside a W−2·PAD wide area that starts at `y` and is `h` tall. Real data where there is any. */
function art(x: Ctx, t: ChatType, y: number, h: number, c: Look) {
  const bottom = y + h;
  if (t.id === "night" && t.hours?.length === 24) {
    // From 6 am on, so the night is one block at the end.
    const hs = [...t.hours.slice(6), ...t.hours.slice(0, 6)], max = Math.max(...hs, 1), gap = 10, w = (IW - gap * 23) / 24;
    hs.forEach((v, k) => { const bh = Math.max(12, v / max * h); box(x, PAD + k * (w + gap), bottom - bh, w, bh, 8, k >= 16 ? c.hi : c.lo); });
  } else if (t.id === "podcast" && t.split) {
    const bh = Math.min(130, h), top = y + (h - bh) / 2, cut = IW * t.split[0] / 100;
    box(x, PAD, top, cut - 7, bh, 26, c.hi); box(x, PAD + cut + 7, top, IW - cut - 7, bh, 26, c.lo);
  } else if (t.id === "pingpong") {
    const net = PAD + IW / 2, g = bottom - 8;
    x.save(); x.strokeStyle = c.hi; x.lineCap = "round"; x.lineWidth = 8;
    x.beginPath(); x.moveTo(PAD, g); x.lineTo(PAD + IW, g); x.moveTo(net, g); x.lineTo(net, g - Math.min(90, h * 0.4)); x.stroke();
    x.setLineDash([2, 26]); x.lineWidth = 9; x.beginPath(); x.moveTo(PAD + 40, g - 30);
    x.quadraticCurveTo(PAD + IW * 0.27, y - h * 0.75, net - 10, g - 110); x.quadraticCurveTo(PAD + IW * 0.75, y - h * 0.75, PAD + IW - 60, g - 50); x.stroke(); x.restore();
    x.beginPath(); x.arc(PAD + IW - 50, g - 70, 34, 0, Math.PI * 2); x.fillStyle = ORANGE; x.fill(); x.lineWidth = 8; x.strokeStyle = INK; x.stroke();
  } else if ((t.id === "daily" || t.id === "comet") && t.days?.length) {
    const rows = 7, cols = Math.ceil(t.days.length / rows), gap = 9, s = Math.min((h - gap * (rows - 1)) / rows, (IW - gap * (cols - 1)) / cols, 44);
    t.days.forEach((on, k) => box(x, PAD + Math.floor(k / rows) * (s + gap), y + (k % rows) * (s + gap), s, s, 8, on ? c.hi : c.lo));
  } else if (t.id === "novel" || t.id === "telegram") {
    const long = t.id === "novel", rowsN = long ? [[0, 0.86, 4], [0.2, 0.8, 3]] : [[0, 0.16, 1], [0.78, 0.22, 1], [0, 0.12, 1], [0.86, 0.14, 1]];
    const unit = h / rowsN.reduce((a, r) => a + r[2] + 0.45, 0); let yy = y;
    for (const [off, w, n] of rowsN) {
      const bh = unit * n; box(x, PAD + IW * off, yy, IW * w, bh, 30, off ? c.hi : c.lo);
      if (long) for (let k = 0; k < n; k++) box(x, PAD + IW * off + 34, yy + unit * (k + 0.42), (IW * w - 68) * (k === n - 1 ? 0.55 : 1), 10, 5, off ? c.lo : c.hi);
      yy += bh + unit * 0.45;
    }
  } else if (t.id === "comedy") {
    const ha = tr("ct_haha"); let yy = y;
    for (const [k, f] of [0.5, 0.72, 1].entries()) {
      const rh = h * [0.24, 0.31, 0.45][k]; let size = rh; x.font = `800 ${size}px ${DISPLAY}`;
      const w = x.measureText(ha).width; if (w > IW * f) { size *= IW * f / w; x.font = `800 ${size}px ${DISPLAY}`; }
      x.fillStyle = k === 2 ? c.hi : c.lo; x.textBaseline = "alphabetic"; x.fillText(ha, PAD, yy + rh * 0.5 + size * 0.36); yy += rh;
    }
  }
}

function frame(id: ChatTypeId | "neutral", kicker: string, title: string, sub: string, proof: string, cta: string, drawing?: (x: Ctx, y: number, h: number, c: Look) => void): HTMLCanvasElement {
  const c = LOOKS[id], el = document.createElement("canvas"); el.width = W; el.height = H;
  const x = el.getContext("2d")!;
  x.fillStyle = c.bg; x.fillRect(0, 0, W, H);
  const neutral = id === "neutral";
  clara(x, PAD - 14, 230, neutral ? 330 : 210, neutral);
  x.textBaseline = "alphabetic"; x.fillStyle = c.fg; x.font = `800 60px ${DISPLAY}`; x.fillText("Clarity Chat", PAD + (neutral ? 350 : 226), neutral ? 416 : 356);
  const text = (size: number) => {
    let y = neutral ? 620 : 490;
    if (kicker) y = write(x, kicker, y, { size: 46, min: 36, rows: 1, font: BODY, weight: 700, color: c.soft, lead: 1.2 }) + 14;
    y = write(x, title, y, { size, min: 72, rows: neutral ? 5 : size > 110 ? 3 : 2, font: DISPLAY, weight: 800, color: c.fg, lead: 1.04 }) + 26;
    return sub ? write(x, sub, y, { size: 52, min: 40, rows: 3, font: BODY, weight: 600, color: c.fg, lead: 1.26 }) : y;
  };
  // A long title gives way when it leaves too little room for the drawing (measured first, without painting).
  x.globalAlpha = 0; const tight = !neutral && text(132) > 960; x.globalAlpha = 1;
  const y = text(neutral ? 116 : tight ? 108 : 132);
  // From the bottom up: brand, question, proof. The drawing takes what's left.
  x.textBaseline = "alphabetic"; x.fillStyle = c.fg; x.font = `800 52px ${DISPLAY}`; x.fillText("claritychat.app", PAD, 1612);
  x.font = `700 40px ${BODY}`; x.textAlign = "right"; x.fillText("@claritychatapp", W - PAD, 1610);
  box(x, PAD, 1410, IW, 124, 62, c.btn); x.fillStyle = c.btnFg; x.textAlign = "center";
  let s = 50; do { x.font = `700 ${s}px ${BODY}`; s -= 2; } while (x.measureText(cta).width > IW - 80 && s > 30);
  x.fillText(cta, W / 2, 1410 + 62 + s * 0.36); x.textAlign = "start";
  if (proof) {
    x.font = `600 42px ${BODY}`; const n = lines(x, proof, IW).length;
    write(x, proof, 1366 - n * 52, { size: 42, min: 34, rows: 2, font: BODY, weight: 600, color: c.soft, lead: 1.24 });
    const top = y + 44, room = 1366 - n * 52 - 40 - top, h = Math.min(330, room);
    if (h > 90) drawing?.(x, top + (room - h) / 2, h, c);
  }
  return el;
}

export const typeCard = (t: ChatType) => frame(LOOKS[t.id] ? t.id : "neutral", tr("ct_is"), tr(`ct_${t.id}`), tr(`ct_${t.id}_s`), t.proof, tr("ct_cta"), (x, y, h, c) => art(x, t, y, h, c));
export const neutralCard = () => frame("neutral", "", tr("ct_neutral"), "", tr("ct_neutral_s"), tr("ct_neutral_cta"));
