# Soundtrack

`python build.py` (from this folder) writes `out/mix.wav` + stems (voice, laugh, sfx, music).
48 kHz stereo, -14 LUFS integrated, true peak <= -1 dBTP. Music is ducked ~9 dB under the narrator.

| File | What it is |
|---|---|
| `sfxlib.py` | Every sound effect, synthesised (impacts, punches, whooshes, rubber stretch/snap, sizzle, thunder, zaps…) |
| `score.py` | Original score (own composition): adventure → comedy stop → battle → tension → Enel → heartbeat/drum build |
| `build.py` | Places every effect on its frame (from SHOTS.md), mixes, ducks, limits, writes stems |
| `engine/` | DSP + instrument toolkit (from the cartoon-3d-short skill, MIT) |
| `cues_locked.json` | Voice + laugh placement |

The Gear 5 laugh (`sfx/gear5_laugh2*`) and `out/` are kept out of this public repo (third-party audio).
Without the laugh file the build still runs and leaves that slot empty.
