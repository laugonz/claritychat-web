// What the report is written from (the selected messages), kept in THIS browser until the full report is done:
// the server never stores messages, and it only writes the full report once it has been paid for.
const KEY = "rp-draft-", LIFE = 30 * 86400000;   // reports live 30 days too

function clean() {
  for (const k of Object.keys(localStorage)) {
    if (!k.startsWith(KEY)) continue;
    let ts = 0; try { ts = JSON.parse(localStorage.getItem(k) || "{}").ts ?? 0; } catch { /* broken: remove */ }
    if (Date.now() - ts > LIFE) localStorage.removeItem(k);
  }
}

export const draft = {
  /** False if the browser won't keep it (private mode, no room): then the report has to be written whole from the start. */
  save(id: string, body: object): boolean {
    try { clean(); const v = JSON.stringify({ ts: Date.now(), body }); localStorage.setItem(KEY + id, v); return localStorage.getItem(KEY + id) === v; } catch { return false; }
  },
  get(id: string): object | null {
    try { return JSON.parse(localStorage.getItem(KEY + id) || "null")?.body ?? null; } catch { return null; }
  },
  remove(id: string) { try { localStorage.removeItem(KEY + id); } catch { /* unavailable */ } },
};
