# Kakaban Animation

A three.js toolkit and Claude skill for making narrated vertical (9:16) 3D shorts with blocky toy-like characters.

This is a modified version of [bang-animation-roblox](https://github.com/bangtutorial/bang-animation-roblox) by [Bang Tutorial](https://www.youtube.com/@bangtutorial), who made the original engine, player and render scripts.

## Added in this version

Developed with the help of Claude while making the "Pitoy" episode:

- Talking mouths driven by the voice-over
- Placement checks so falling bodies do not overlap
- Layered sound effects, with music lowered under the voice
- Resumable rendering in segments for computers without a GPU

Notes are in `references/enhanced.md`. The worked example is in `examples/pitoy/`. It is specific to that episode and does not include its audio, so read it as a reference rather than a ready-to-run demo.

## Quick start

Requirements: Chrome, Edge or Chromium, Python 3 with numpy, and ffmpeg.

```
cp -r assets/starter my-project/three
python my-project/three/serve.py 8800
```

Open http://localhost:8800/ to preview, then render:

```
python assets/scripts/render.py my-project/three
```

See `SKILL.md` for the full workflow.

## License

MIT, see `LICENSE`. three.js is MIT and the Bangers font is SIL OFL 1.1; their licenses are included beside them.

Not affiliated with or endorsed by Roblox Corporation.
