// "What kind of chat are you?": one of eight types, from the free stats and on the device (no AI).
// It describes the CHAT, never the relationship or a person, so it works for a couple, a friend or a mother,
// and it carries no names and no messages: it's made to be shared.
import type { Stats } from "./chat";
import { loc, tr } from "./i18n";

export type ChatTypeId = "night" | "podcast" | "pingpong" | "daily" | "comet" | "novel" | "telegram" | "comedy";
/** Saved with the report's stories, so the card can be drawn again on a later visit. */
export type ChatType = { id: ChatTypeId; proof: string; hours?: number[]; split?: [number, number]; days?: number[] };

const DAY = 86400000;

/** The numbers each type is decided on. `days`: did they write on that day? (last 140 days of the chat). */
export function chatSignals(s: Stats) {
  const top = Math.max(...s.people.map(p => p.share));
  const words = s.people.reduce((a, p) => a + p.words, 0), texts = s.people.reduce((a, p) => a + p.messages - p.media, 0);
  const active = s.perDay.size, span = Math.max(s.spanDays, active);
  const days: number[] = [];
  const last = new Date(s.last.getFullYear(), s.last.getMonth(), s.last.getDate());
  for (let k = Math.min(139, Math.round((+last - +new Date(s.first.getFullYear(), s.first.getMonth(), s.first.getDate())) / DAY)); k >= 0; k--) {
    const d = new Date(last.getFullYear(), last.getMonth(), last.getDate() - k);
    days.push(s.perDay.has(`${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`) ? 1 : 0);
  }
  return { night: s.afterTenShare, top, active, span, regular: active / Math.max(1, span), perActiveDay: s.total / active,
    wpm: words / Math.max(1, texts), laughs: s.people.reduce((a, p) => a + p.laughs, 0), days };
}

/** Each type has a minimum (below it, the joke wouldn't be true). Among those that pass, the most unusual one wins. */
export function pickType(x: Omit<ReturnType<typeof chatSignals>, "days">, total: number): ChatTypeId {
  const laughShare = x.laughs / total;
  const options: [ChatTypeId, boolean, number][] = [
    ["night", x.night >= 0.3, (x.night - 0.2) / 0.12],
    ["podcast", x.top >= 0.62, (x.top - 0.56) / 0.06],
    ["pingpong", x.top <= 0.53, (0.55 - x.top) / 0.05],
    ["daily", x.regular >= 0.85 && x.span >= 21, (x.regular - 0.6) / 0.2],
    ["comet", x.regular <= 0.35 && x.span >= 45 && x.perActiveDay >= 15, (0.6 - x.regular) / 0.2],
    ["novel", x.wpm >= 12, (x.wpm - 7) / 4],
    ["telegram", x.wpm <= 4, (5 - x.wpm) / 0.8],
    ["comedy", laughShare >= 0.12, (laughShare - 0.08) / 0.04],
  ];
  const best = options.filter(o => o[1]).sort((a, b) => b[2] - a[2])[0];
  return best?.[0] ?? (x.top <= 0.57 ? "pingpong" : "podcast");
}

export function chatType(s: Stats): ChatType | null {
  if (s.total < 40 || s.people.length < 2) return null;   // too little to say anything
  const x = chatSignals(s), id = pickType(x, s.total);
  const n = (v: number, digits = 0) => v.toLocaleString(loc(), { maximumFractionDigits: digits });
  const pct = (v: number) => v.toLocaleString(loc(), { style: "percent", maximumFractionDigits: 0 });
  const a = Math.round(x.top * 100) / 100;
  switch (id) {
    case "night": return { id, proof: tr("ct_p_night", { p: pct(x.night) }), hours: s.hours };
    case "podcast": case "pingpong": return { id, proof: tr("ct_p_split", { a: pct(a), b: pct(1 - a) }), split: [Math.round(a * 100), 100 - Math.round(a * 100)] };
    case "daily": case "comet": return { id, proof: tr("ct_p_days", { a: n(x.active), b: n(x.span) }), days: x.days };
    case "novel": case "telegram": return { id, proof: tr("ct_p_words", { n: n(x.wpm, 1) }) };
    case "comedy": return { id, proof: tr("ct_p_laughs", { n: n(x.laughs), t: n(s.total) }) };
  }
}
