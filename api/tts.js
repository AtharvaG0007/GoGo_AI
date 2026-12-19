import { Readable } from "node:stream";

const MAX_TEXT_LENGTH = 5000;
const DEFAULT_VOICE_ID = "21m00Tcm4TlvDq8ikWAM"; // Rachel

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: "Neural voice is not configured on the server." });
  }

  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  if (!text) return res.status(400).json({ error: "Text is required." });
  if (text.length > MAX_TEXT_LENGTH) {
    return res.status(413).json({ error: `Text must be ${MAX_TEXT_LENGTH} characters or fewer.` });
  }

  const voiceId = process.env.ELEVENLABS_VOICE_ID || DEFAULT_VOICE_ID;
  const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}/stream?output_format=mp3_44100_128`;

  try {
    const upstream = await fetch(url, {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: "eleven_v4",
        voice_settings: {
          stability: 0.48,
          similarity_boost: 0.78,
          style: 0.22,
          use_speaker_boost: true,
          speed: 1.0,
        },
      }),
    });

    if (!upstream.ok || !upstream.body) {
      const details = await upstream.text().catch(() => "");
      console.error("ElevenLabs TTS error:", upstream.status, details.slice(0, 500));
      return res.status(upstream.status >= 400 && upstream.status < 600 ? upstream.status : 502)
        .json({ error: "Neural voice generation failed." });
    }

    res.setHeader("Content-Type", upstream.headers.get("content-type") || "audio/mpeg");
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    Readable.fromWeb(upstream.body).pipe(res);
  } catch (error) {
    console.error("TTS proxy error:", error);
    if (!res.headersSent) return res.status(502).json({ error: "Voice service is temporarily unavailable." });
    res.end();
  }
}
