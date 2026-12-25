# Cinematic scene assets

Each scene can use a poster-only fallback or a looping video background.

Place optional video files in the matching folder using these names:

- `scene.webm` — preferred modern format
- `scene.mp4` — H.264 fallback

Example:

```text
public/scenes/village/scene.webm
public/scenes/village/scene.mp4
```

The application will show the local image poster immediately and crossfade to video when the browser reports that the clip can play. If a video file is missing or the visitor prefers reduced motion, the poster remains active.

Recommended first production clip:

- 6–12 seconds
- Seamless loop
- 1280×720 desktop master
- Darkened negative space behind the interface panel
- No embedded audio; the site soundtrack remains separately controlled

Scenes with interaction states may use variant filenames. The current contracts are:

```text
public/scenes/square/idle.mp4
public/scenes/square/lit.mp4
public/scenes/workshop/idle.mp4
public/scenes/workshop/making.mp4
public/scenes/workshop/finished.mp4
public/scenes/arrival/idle.mp4
public/scenes/arrival/entering.mp4
public/scenes/wishgarden/idle.mp4
public/scenes/wishgarden/wish-hanging.mp4
```
