// POST {text, lang, kind} -> mp3. Lets a coach say anything, without the Sarvam key ever reaching the browser.
import { createRequire } from "node:module";
import { speak } from "../scripts/sarvam.mjs";
const { LANGS, VOICES } = createRequire(import.meta.url)("../public/lines.js");
const MAX = 160, PER_MINUTE = 20, PER_DAY = 1500;
const seen = new Map(), cache = new Map(); let day = "", spent = 0;

export default async function handler(req, res) {
  const fail = (code, error) => { res.statusCode = code; res.setHeader("Content-Type", "application/json"); res.end(JSON.stringify({ error })); };
  if (req.method != "POST") return fail(405, "POST only");
  const from = req.headers.origin; let host; try { host = from && new URL(from).host; } catch {}
  if (host != req.headers.host) return fail(403, "Only the app can use this");
  let b = req.body; if (typeof b == "string") try { b = JSON.parse(b); } catch { b = null; }
  const text = typeof b?.text == "string" ? b.text.trim() : "";
  if (!text || text.length > MAX || !Object.hasOwn(LANGS, b.lang) || !Object.hasOwn(VOICES, b.kind)) return fail(400, "Bad request");
  const key = [b.lang, b.kind, text].join("|");
  let audio = cache.get(key);
  if (!audio) {
    const now = Date.now(), today = new Date(now).toDateString(), ip = req.headers["x-real-ip"] || req.socket?.remoteAddress || "?";
    if (today != day) { day = today; spent = 0; seen.clear(); }
    const mine = (seen.get(ip) || []).filter(t => now - t < 60000);
    if (mine.length >= PER_MINUTE || spent >= PER_DAY) return fail(429, "Coach needs a breather");
    mine.push(now); seen.set(ip, mine); spent++;
    try { audio = await speak(text, LANGS[b.lang].code, VOICES[b.kind][b.lang]); }
    catch (e) { console.error("say failed", e.statusCode || e.name); return fail(502, !process.env.SARVAM_API_KEY?.trim() ? "Voice key missing" : e.statusCode == 403 ? "Voice key refused" : "Voice unavailable"); }
    if (cache.size > 300) cache.delete(cache.keys().next().value);
    cache.set(key, audio);
  }
  res.statusCode = 200; res.setHeader("Content-Type", "audio/mpeg"); res.end(audio);
}
