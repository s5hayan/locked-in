// Exports a sprite sheet for each coach: one row per movement, eight frames from start to finish, transparent background.
// Run: npm run sprites     Uses the app's own drawing code, so the sheets always match what you see on screen.
import { deflateSync, crc32 } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const req = createRequire(import.meta.url), { LIB, clamp } = req("../public/logic.js");
globalThis.clamp = clamp;
const { LOOKS, makeCoach } = req("../public/coach.js");
export const W = 96, H = 92, FRAMES = 8, FLOOR = 80;
const rgb = c => { const h = c.slice(1), f = h.length == 3 ? [...h].map(x => x + x).join("") : h; return [0, 2, 4].map(i => parseInt(f.slice(i, i + 2), 16)); };
// Just enough of a canvas for the coach: filled rectangles, clipped to one cell.
export function surface(w, h) {
  const data = Buffer.alloc(w * h * 4);
  return { data, w, h, cell(cx, cy) {
    return { fillStyle: "#000", clipped: 0, fillRect(x, y, rw, rh) {
      const c = rgb(this.fillStyle);
      for (let j = y; j < y + rh; j++) for (let i = x; i < x + rw; i++) {
        const px = i + W / 2, py = j + FLOOR; if (px < 0 || py < 0 || px >= W || py >= H) { if (py >= 0) this.clipped++; continue; } // cables may run off the top
        const o = ((cy + py) * w + cx + px) * 4; data[o] = c[0]; data[o + 1] = c[1]; data[o + 2] = c[2]; data[o + 3] = 255;
      } } };
  } };
}
export function png({ data, w, h }, zoom = 1, bg) {
  const Z = zoom, raw = Buffer.alloc(h * Z * (w * Z * 4 + 1));
  for (let y = 0; y < h * Z; y++) for (let x = 0; x < w * Z; x++) { const s = ((y / Z | 0) * w + (x / Z | 0)) * 4, d = y * (w * Z * 4 + 1) + 1 + x * 4; if (bg && !data[s + 3]) { raw[d] = bg[0]; raw[d + 1] = bg[1]; raw[d + 2] = bg[2]; raw[d + 3] = 255; } else data.copy(raw, d, s, s + 4); }
  const chunk = (t, b) => { const o = Buffer.alloc(b.length + 12); o.writeUInt32BE(b.length); o.write(t, 4); b.copy(o, 8); o.writeUInt32BE(crc32(o.subarray(4, b.length + 8)), b.length + 8); return o; };
  const head = Buffer.alloc(13); head.writeUInt32BE(w * Z); head.writeUInt32BE(h * Z, 4); head.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from("89504e470d0a1a0a", "hex"), chunk("IHDR", head), chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}
export function sheet(look, moves = LIB, frames = FRAMES) {
  const s = surface(W * frames, H * moves.length), cut = [];
  moves.forEach((m, r) => { for (let f = 0; f < frames; f++) { const g = s.cell(f * W, r * H); makeCoach(g)(m.anim, frames > 1 ? f / (frames - 1) : .8, { look, face: "mad" }); if (g.clipped) cut.push(`${m.id} frame ${f + 1}: ${g.clipped}px`); } });
  return { s, cut };
}
if (process.argv[1]?.endsWith("sprites.mjs")) {
  mkdirSync("sprites", { recursive: true });
  LOOKS.forEach((look, i) => { const name = ["bruno", "maya"][i], { s, cut } = sheet(look); writeFileSync(`sprites/${name}.png`, png(s)); console.log(name, `${s.w}x${s.h}`, cut.length ? "CUT OFF: " + [...new Set(cut.map(c => c.split(" ")[0]))].join(", ") : "nothing cut off"); });
  writeFileSync("sprites/sheet.json", JSON.stringify({ frameWidth: W, frameHeight: H, frames: FRAMES, floorY: FLOOR, note: "Play frames 1 to 8 and back for one rep.", rows: LIB.map((m, row) => ({ row, id: m.id, name: m.name, group: m.group })) }, null, 1));
}
