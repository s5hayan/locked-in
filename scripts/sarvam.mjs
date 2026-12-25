// The one place that talks to Sarvam's text to speech. The key only ever lives on the server.
import { SarvamAIClient } from "sarvamai";
let client;
export async function speak(text, code, speaker, extra = {}) {
  client ||= new SarvamAIClient({ apiSubscriptionKey: process.env.SARVAM_API_KEY?.trim() });
  const r = await client.textToSpeech.convert({
    text, language_code: code, model: "bulbul:v4-flash", speaker,
    pace: 1.1, temperature: 0.7, output_audio_codec: "mp3", speech_sample_rate: 24000, enable_preprocessing: true, ...extra,
  });
  return Buffer.from(r.audios[0], "base64");
}
