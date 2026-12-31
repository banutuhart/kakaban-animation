# Upgrades learned on the Pitoy episode
Worked example: `examples/pitoy/` (project-specific; copy the ideas, adapt names and timings).

## Look
- Flat, self-contained engine: Lambert materials, PCF soft shadows, rim light, BokehPass, ACES. Bloom and vignette in ffmpeg.
- Robe collar and emblem are painted into one front texture, never 3D boxes over a graphic (they overlapped).

## Talking (lip.py, vis.py)
- Redraw the speaker's face cell on a canvas each frame; only the speaker's mouth moves.
- Openness from the voice envelope; shape from letters (a wide, o/u round, m/b/p closed).
- Keep beards below the mouth. Separate voice files per character make this easy.

## Solid objects (v5.py)
- Place falling bodies with a ground-plane search: each body is a segment about 1.45 long, centres 1.03+ apart, clear of props.
- Drop hand-held weapons to the ground; check stairs, stands, capes while kneeling, table reach.

## Sound (sndfull.py)
- Layered synthesized SFX plus room reverb; user's music ducked under voice, dipping just before a big hit.
- Remind the user to check they have the right to use the music.

## Rendering on one CPU (full.py)
- 1080x1920 at 60 fps takes about 1 s per frame: render resumable 4 s segments, one call after another.
- Before joining, check every segment's frame count (one was found broken).

## ASR for aligning narration
- sherpa-onnx Whisper from its GitHub releases works when other model hosts are blocked.
