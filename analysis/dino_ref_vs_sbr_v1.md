# Reference #3 "Why Dio became a dinosaur" vs. our SBR v1

68 s, 720x1280, 29.97 fps, same creator as the Harvest reference. Transcript + ~25 of 68 one-second, 30-frame sheets
viewed in full (sampled across the whole video, including the opening, transformation, transitions, mid and ending) + motion measurements.

## Measured
| | Reference | Ours (SBR v1) | Meaning |
|---|---|---|---|
| Median motion per frame | 3.99 | 1.28 | Theirs moves ~3x more every frame: the camera, characters and backgrounds are always visibly moving. |
| Motion jerkiness | 1.63 | 0.27 | Their motion has rhythm (bounces, gallops, pops); ours is a uniform slow drift. |
| Contrast (std) | 48 | 80 | Theirs is softer and cleaner (lighter outlines, no heavy hatching); ours is harsher. |
| Loudness | -12.1 LUFS | -12.5 LUFS | Same. |

## What they have that we don't
1. **Characters move WITH the world.** The rider bobs with the horse's walk cycle; the horse's legs cycle every 3–4 frames; cacti, rocks and mesas slide past at different speeds (parallax). Ours: riders sit almost frozen, horses barely move, backgrounds are mostly static.
2. **Progressive change inside one held shot.** Scales spread over the face frame by frame, then a tail sprouts and wags, then teeth grow, then the eyes pop, all in one slow push-in. The boulder gets clawed, cracks, then slides apart. Ours: a shot = one state.
3. **Clean, crisp rendering.** Flat colours + one soft shadow tone, even thick outline, no hatching, blurred background (depth of field) behind characters. Ours is busier (hatching, heavy contrast) and the backgrounds are as sharp as the characters.
4. **Small captions at the bottom** (~85 % height, small white bold with a thin outline, words accumulate) that never cover faces. Ours are big and sit over the characters.
5. **Small ribbon labels at the top** ("YOUR STAND", "RAPTOR!", "EATS ROCKS") that drop in with a bounce.
6. **Transitions with energy**: spin-blur whirl (8 f), glitch/scanline RGB-split wipe, flash-to-white, match cut (same pose continues in the next shot), zoom-through. Ours: one slide-crossfade everywhere.
7. **Anticipation → pop**: a dashed ring pulses, then a flash ring and the character scales up from 0 with overshoot.
8. **Constant micro-life**: blinks, 1–2 px breathing bob, tail sways, brows and mouth change on stressed words, the hat bounces, hands move in smooth arcs over ~8 frames.
9. **Expressive simple faces**: big readable eyes that swap between half-lid, wide and pop, plus gritted teeth. Our JoJo faces have detail but change too little and are too small on screen.

## What we do better (keep)
- Real story with a twist plus a horror jumpscare; detailed character designs (Gyro, Johnny, horses); real ambience and the T-rex roar.

## Fix plan for SBR v2 (priority order)
1. Gallop/walk cycle with riders bobbing in sync; parallax background layers sliding at 3 speeds in every riding shot.
2. Render style: drop hatching to a single soft shadow, lighter outline weight, blur backgrounds (DOF), softer contrast.
3. Captions: smaller, bottom 85 %, words accumulate; ribbon labels at the top.
4. Bigger, more frequent expression changes on stressed words + constant blink/breath/bob.
5. Varied transitions: spin-blur, glitch wipe, flash, match cut; anticipation-pop entrances.
6. Jumpscare: progressive transformation on the face in one push-in (scales → teeth → eyes), THEN the lunge.
