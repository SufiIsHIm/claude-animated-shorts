# Voice files

**LOCKED for animation:** `voice_locked.wav` + `words_locked.json` + `../audio/cues_locked.json` (ending B).
Every shot, face swap, caption and sound effect is timed to `words_locked.json`.
Changing the voice after this means re-timing everything.

| File | What it is |
|---|---|
| `voice_final_source.mp3` | Your sped-up ElevenLabs take (52.1 s, pitch unchanged at ~132 Hz) |
| `voice_final.wav` / `words_final.json` | That take as WAV + raw word timings |
| `voice_locked.wav` / `words_locked.json` | Ending B: 0.9 s KO beat, then "Unless…" (51.69–52.50 s) |
| `voice_take1.mp3` / `voice.wav` / `words.json` | Original slower take (62.5 s), kept for reference |
| `compare/voice_locked_preview.mp3` | Loudness-normalised preview for listening |

Pace: 3.16 words/s overall, 4.05 words/s while speaking (railroad reference: 3.36 overall).

## Ending (B)
"…the rubber doesn't save him." (ends 50.79) → 0.9 s KO beat → "Unless…" (51.69–52.50) →
Gear 5 laugh fades in from 52.05 (equal-power fade over 1.1 s, -4 dB), full by ~53.2, ends 55.23 → cut at 55.28.
The laugh audio is third-party anime audio: kept out of this public repo (see ../.gitignore). Keep your own copy.
