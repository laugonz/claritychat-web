import type { Story } from "./stories";
import { tr } from "./i18n";

/** Stand-in text for blurred paid parts: pseudo-words, not the real text (that never reaches an unpaid browser). */
export function fakeText(words: number, seed = 7): string {
  const C = "nrstlmcdpbgv", V = "aeiou";
  let x = seed * 9301 + 49297, out: string[] = [];
  const rnd = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  for (let w = 0; w < words; w++) {
    const len = 2 + Math.floor(rnd() * 7);
    let word = "";
    for (let k = 0; k < len; k++) word += k % 2 ? V[Math.floor(rnd() * V.length)] : C[Math.floor(rnd() * C.length)];
    out.push(word);
  }
  return out.join(" ") + ".";
}

/** A locked number's stand-in: same shape ("75", "1–2"), other digits. The real one is never on the page. */
export const fakeNum = (s: string) => s.replace(/\d/g, d => String((Number(d) * 7 + 3) % 10));

export function Blurred({ words = 40, seed, className = "" }: { words?: number; seed?: number; className?: string }) {
  return <p className={`rp-blur ${className}`} aria-hidden="true">{fakeText(words, seed)}</p>;
}

export const LockIcon = ({ size = 16 }: { size?: number }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>;

/** Under a blurred stat: "You'll see it with the full report". */
export const LockNote = () => <p className="rp-lock-note"><LockIcon size={14} /> {tr("r_lockedStat")}</p>;

/** blurWho: silences of a locked story show how long and when, but not who broke them. */
export function StoryVisual({ v, blurWho }: { v: NonNullable<Story["visual"]>; blurWho?: boolean }) {
  if (v.type === "split") return (
    <div className="rp-split">{v.rows.map(r => (
      <div key={r.name}><div className="rp-split-l"><span>{r.name}</span><span>{r.label}</span></div>
        <div className="rp-meter"><b style={{ width: `${r.value}%`, background: r.mine ? "var(--rp-teal)" : "var(--rp-orange)" }} /></div></div>))}
    </div>);
  if (v.type === "silences") return (
    <div className="rp-sil">{v.rows.map((r, k) => <div key={k}><em>{r.days} {r.days === 1 ? tr("day1") : tr("daysW")}</em><span>{tr("d_since", { d: r.from })}</span>{blurWho ? <span className="rp-blur" aria-hidden="true">{k % 2 ? "Xxxx" : "Xx"}</span> : <span>{r.who}</span>}</div>)}</div>);
  if (v.type === "hours") {
    const max = Math.max(...v.hours);
    return (<div><div className="rp-hours">{v.hours.map((h, k) => <i key={k} className={k === v.peak ? "pk" : ""} style={{ height: `${Math.max(2, h / max * 100)}%` }} />)}</div>
      <div className="rp-hours-ax"><span>0 h</span><span>6</span><span>12</span><span>18</span><span>23</span></div></div>);
  }
  if (v.type === "calendar") {
    const level = (n: number) => n < 0 ? "x" : n === 0 ? "0" : String(Math.min(4, Math.ceil(Math.sqrt(n / v.max) * 4)));
    return (
      <div className="rp-cal" style={{ ["--cols" as string]: v.weeks.length }}>
        <div className="rp-cal-m">{v.months.map(m => <span key={m.col} style={{ gridColumn: m.col + 1 }}>{m.label}</span>)}</div>
        <div className="rp-cal-g">{v.weeks.map((w, c) => w.map((n, r) => <i key={`${c}-${r}`} className={`l${level(n)}`} style={{ gridColumn: c + 1, gridRow: r + 1 }} />))}</div>
      </div>
    );
  }
  return (<div className="rp-words">{v.groups.map(g => (
    <div key={g.name}><p>{g.name}</p><div className={g.mine ? "mine" : ""}>{g.items.map(w => <span key={w}>{w}</span>)}</div></div>))}</div>);
}
