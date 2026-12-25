# Locked-In

**A loud Indian gym coach who holds you to your word.**

Pick a coach, pick a language, and he (or she) performs every exercise with you, shouts your reps out loud, times your rests and tells you off when you quit early. Your own money is on the line for every session you skip.

Built for the Sarvam Year-End Hackathon, *Hit the Gym* track.

## What works today

- Two pixel-art coaches, Bruno (tough) and Maya (upbeat), with editable looks, attitude and voice
- Coaches speak **Hinglish** and **English**, using Sarvam voices
- **50 of the most common gym movements**, each performed by both coaches with the right equipment. See them all at `/moves.html`
- Build a workout, paste one as plain text, or start from a ready-made plan
- Live sessions with rep counting, timed holds, rests, pause and skip
- **Squat check** at `/squat.html` (experimental): counts squats through your camera, rejects half squats and shouts corrections. Tracking runs on your device; the video is never uploaded
- Built for phone browsers, upright or sideways
- A four-week commitment tracker. **All money in the app is pretend. No payments are taken.**

## How Sarvam is used

| Product | Where | What it does |
|---|---|---|
| Bulbul (`bulbul:v4-flash`) | [`scripts/record.mjs`](scripts/record.mjs) | Records every fixed line and rep count once, so they play instantly |
| Bulbul (`bulbul:v4-flash`) | [`api/say.mjs`](api/say.mjs) | Speaks anything else live, such as "Next, Bench press, 10 reps, 40 kilo" |

If Sarvam can't be reached, the coach falls back to the voice built into your device.

## Coming during the hackathon

Spoken workouts and appeals (Saaras), a coach who plans your week and argues with your excuses (Sarvam 105B), verdicts on those excuses (Sarvam Prism), and more Indian languages.

## Run it

You need Node 22 or newer and a [Sarvam API key](https://indus.sarvam.ai/key-management).

```bash
npm install
echo "SARVAM_API_KEY=your_key" > .env
npm run dev
```

Then open http://localhost:4173.

- `npm run record` re-records the coaches after you change [`public/lines.js`](public/lines.js). Lines that haven't changed are reused.
- `npm run sprites` exports every movement to [`sprites/`](sprites), one row per movement and eight frames each.
- `npm test` checks the workout parser, the session engine and the money rules.

The key stays on the server. The browser never sees it.

## What existed before the hackathon

The pixel-art coaches with 23 movements, workout player and commitment tracker were a prototype made shortly before the hackathon started, using the device's built-in voices. Everything that uses Sarvam, and the other 27 movements, were built during it.
