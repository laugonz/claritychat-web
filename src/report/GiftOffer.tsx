// "Rather not pay? Share this card and the report is free." Only shown when the server says so (`gift_offer`): the reader
// opened the payment and came back without paying, and neither this connection nor their email had a free one before.
// A browser only tells us that the share sheet finished, not whether the image was really posted.
import { useEffect, useRef, useState } from "react";
import type { ChatType } from "./chatType";
import { canShareImage, shareImage } from "./shareCard";
import { useCard } from "./useCard";
import { SaveLink } from "./ReportView";
import { sendHint, tr } from "./i18n";

/** open: the report is on screen · used: this connection or email already had its free report · error: try again. */
export type GiftResult = "open" | "used" | "error";
type Props = {
  /** What kind of chat this is; without it (few messages, older reports) only the card with no data is offered. */
  type?: ChatType;
  relation?: string;
  /** Real numbers from the server: gifts left today, out of how many. */
  left?: { n: number; cap: number };
  /** Tells the server they shared. */
  onShared: () => Promise<GiftResult>;
  track: (name: string, props?: Record<string, string | number>) => void;
};

/** Random tag in the shared link, so we can count the visits each shared card brings. Says nothing about the person. */
const newRef = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), b => b.toString(16).padStart(2, "0")).join("");

export function GiftOffer({ type, relation, left, onShared, track }: Props) {
  const [neutral, setNeutral] = useState(!type);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  /** Shared, but the server didn't answer: "try again" must not make them share twice. */
  const [pending, setPending] = useState(false);
  const [used, setUsed] = useState(false);
  const [can] = useState(canShareImage);
  const [ref] = useState(newRef);
  // Drawn beforehand: the phone only opens the share sheet right after a tap, not after waiting for the image.
  const card = useCard(neutral ? null : type ?? null, can);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); track("gift_offer", { value: can ? "share" : "no_share" }); } }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  async function open() {
    const r = await onShared();
    if (r === "open") return;   // the report replaces this box
    if (r === "used") { setUsed(true); return; }
    setPending(true); setNote(tr("giftErr"));
  }
  async function go() {
    setBusy(true); setNote("");
    try {
      if (pending) { await open(); return; }
      if (!card.blob) throw new Error("png");
      const from = neutral ? "neutral" : type!.id;
      track("gift_share", { value: "tap", from, gift: ref });
      const r = await shareImage(card.blob, { source: "gift_card", ref });
      track("gift_share", { value: r, from, gift: ref });
      if (r !== "shared") { setNote(tr("giftCancelled")); return; }
      // Remembered so that their own visits through that link aren't counted as someone else's.
      try { localStorage.setItem("rp-gift-ref", ref); } catch { /* private mode */ }
      await open();
    } catch { setNote(tr("imgFail")); card.redraw(); }
    finally { setBusy(false); }
  }

  if (used) return <div className="rp-gift" ref={box}><p role="status">{tr("giftUsed")}</p></div>;
  return (
    <div className="rp-gift" ref={box}>
      <h4>{tr("giftT")}</h4>
      {can ? <>
        <p>{tr("giftBody")}</p>
        {left && <p className="rp-gift-left">{tr("giftLeft", { c: left.cap, n: left.n })}</p>}
        {type && <div className="rp-gift-pick" role="group" aria-label={tr("ct_pick")}>
          <button aria-pressed={!neutral} disabled={busy || pending} onClick={() => setNeutral(false)}>{tr("ct_mine")}</button>
          <button aria-pressed={neutral} disabled={busy || pending} onClick={() => setNeutral(true)}>{tr("ct_nodata")}</button>
        </div>}
        <div className="rp-gift-card">{card.url && <img src={card.url} alt={card.alt} width={1080} height={1920} />}</div>
        {!neutral && sendHint(relation) && <p>{sendHint(relation)}</p>}
        <button className="rp-btn rp-teal" onClick={go} disabled={busy || (!pending && !card.blob && !card.failed)}>{busy ? tr("giftOpening") : pending ? tr("retry") : tr("giftBtn")}</button>
        {note && <p className="rp-hint" role="status">{note}</p>}
        <p className="rp-hint">{tr("giftTag")}</p>
        <p className="rp-hint">{tr("giftPrivate")}</p>
      </> : <SaveLink text={tr("giftOnPhone")} />}
    </div>
  );
}
