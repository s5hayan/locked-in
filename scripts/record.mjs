// Records every fixed coach line once with Sarvam Bulbul, so reps play instantly and are only paid for once.
// Run: node --env-file=.env scripts/record.mjs     Unchanged lines are reused from .cache.
import { createHash } from "node:crypto";
import { mkdirSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { speak } from "./sarvam.mjs";
const { LANGS, VOICES, clipTexts } = createRequire(import.meta.url)("../public/lines.js");
mkdirSync(".cache", { recursive: true }); mkdirSync("public/voice", { recursive: true });
let paid = 0, reused = 0;
async function clip(text, code, speaker) {
  const f = `.cache/${createHash("sha1").update([text, code, speaker].join("|")).digest("hex")}.mp3`;
  if (existsSync(f)) { reused++; return readFileSync(f); }
  for (let n = 0; ; n++) {
    try { const b = await speak(text, code, speaker); writeFileSync(f, b); paid += text.length; return b; }
    catch (e) { if (n > 4 || ![429, 500, 503].includes(e.statusCode)) throw e; await new Promise(r => setTimeout(r, 3000 * (n + 1))); }
  }
}
for (const lang of Object.keys(LANGS)) for (const kind of Object.keys(VOICES)) for (const set of ["count", "tough", "hype"]) {
  const jobs = Object.entries(clipTexts(lang, set, kind == "male" ? "Bruno" : "Maya")), out = {};
  await Promise.all(Array.from({ length: 4 }, async () => { for (let j; (j = jobs.shift());) out[j[0]] = (await clip(j[1], LANGS[lang].code, VOICES[kind][lang])).toString("base64"); }));
  const f = `public/voice/${lang}-${kind}-${set}.json`; writeFileSync(f, JSON.stringify(out));
  console.log(f, Object.keys(out).length, "clips");
}
console.log(`Recorded ${paid} new characters (about ₹${(paid * 2 / 1000).toFixed(2)}), reused ${reused} clips.`);
