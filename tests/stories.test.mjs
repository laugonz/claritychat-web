// "Who texts more" title: who writes more × who writes longer, in the six languages.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";

let server, buildStories, computeStats, setLang, tr;
before(async () => {
  // Vite resolves the TypeScript sources the same way the site build does.
  server = await createServer({ configFile: false, appType: "custom", logLevel: "error", server: { middlewareMode: true, ws: false, watch: null }, optimizeDeps: { noDiscovery: true } });
  ({ buildStories } = await server.ssrLoadModule("/src/report/stories.ts"));
  ({ computeStats } = await server.ssrLoadModule("/src/report/chat.ts"));
  ({ setLang, tr } = await server.ssrLoadModule("/src/report/i18n.ts"));
});
after(() => server?.close());

const ME = "Laura", THEM = "Paula Pérez";

/** Title of the story for a chat with these message counts and words per message. */
function title(lang, me, them) {
  setLang(lang);
  const messages = [];
  const add = (author, { count, words }) => {
    for (let i = 0; i < count; i++) messages.push({ date: new Date(2026, 0, 1, 10, messages.length), author, text: Array(words).fill("casa").join(" "), kind: "text" });
  };
  add(ME, me); add(THEM, them);
  const stats = computeStats({ messages, participants: [ME, THEM], startsWithEncryptionNotice: false });
  return buildStories(stats, ME).find(s => s.kicker === tr("s_more_k")).title;
}

const many = words => ({ count: 12, words }), few = words => ({ count: 8, words });
const CASES = [
  ["I write more and longer", many(10), few(4), {
    en: "You text more. And longer.", es: "Tú escribes más. Y más largo.", fr: "C'est toi qui écris le plus. Et plus long.",
    de: "Du schreibst mehr. Und länger.", it: "Scrivi di più tu. E più lungo.", pl: "Ty piszesz więcej. I dłużej." }],
  ["I write more, they write longer", many(4), few(10), {
    en: "You text more. But Paula writes longer.", es: "Tú escribes más. Pero Paula escribe más largo.", fr: "C'est toi qui écris le plus. Mais Paula écrit plus long.",
    de: "Du schreibst mehr. Aber Paula schreibt länger.", it: "Scrivi di più tu. Ma Paula scrive più lungo.", pl: "Ty piszesz więcej. Ale Paula pisze dłużej." }],
  ["they write more and longer", few(4), many(10), {
    en: "Paula texts more. And longer.", es: "Paula escribe más. Y más largo.", fr: "Paula écrit le plus. Et plus long.",
    de: "Paula schreibt mehr. Und länger.", it: "Paula scrive di più. E più lungo.", pl: "Paula pisze więcej. I dłużej." }],
  ["they write more, I write longer", few(10), many(4), {
    en: "Paula texts more. But you write longer.", es: "Paula escribe más. Pero tú escribes más largo.", fr: "Paula écrit le plus. Mais toi, tu écris plus long.",
    de: "Paula schreibt mehr. Aber du schreibst länger.", it: "Paula scrive di più. Ma tu scrivi più lungo.", pl: "Paula pisze więcej. Ale ty piszesz dłużej." }],
  ["I write more, similar length", many(5), few(5), {
    en: "You text more.", es: "Tú escribes más.", fr: "C'est toi qui écris le plus.", de: "Du schreibst mehr.", it: "Scrivi di più tu.", pl: "Ty piszesz więcej." }],
  ["they write more, similar length", few(5), many(5), {
    en: "Paula texts more.", es: "Paula escribe más.", fr: "Paula écrit le plus.", de: "Paula schreibt mehr.", it: "Paula scrive di più.", pl: "Paula pisze więcej." }],
];

for (const [name, me, them, expected] of CASES) test(name, () => {
  for (const [lang, want] of Object.entries(expected)) assert.equal(title(lang, me, them), want, lang);
});
