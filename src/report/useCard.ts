import { useEffect, useState } from "react";
import type { ChatType } from "./chatType";
import { renderShare } from "./shareCard";
import { tr } from "./i18n";

const plain = (s: string) => s.replace(/<br\s*\/?>/gi, " ");

/** The finished card (null = the one with no data): the picture to show and the file to share. */
export function useCard(type: ChatType | null, on = true) {
  const [card, setCard] = useState<{ blob: Blob; url: string } | null>(null);
  const [failed, setFailed] = useState(false);
  const [again, setAgain] = useState(0);
  const key = type ? type.id + type.proof : "";
  useEffect(() => {
    if (!on) return;
    let live = true, url = "";
    setCard(null); setFailed(false);
    renderShare(type).then(blob => { if (live) { url = URL.createObjectURL(blob); setCard({ blob, url }); } }, () => live && setFailed(true));
    return () => { live = false; if (url) URL.revokeObjectURL(url); };
  }, [key, on, again]);
  const alt = type ? `${tr("ct_is")} ${tr(`ct_${type.id}`)}. ${tr(`ct_${type.id}_s`)} ${type.proof}.` : plain(tr("ct_neutral"));
  return { blob: card?.blob, url: card?.url, alt, failed, redraw: () => setAgain(n => n + 1) };
}
