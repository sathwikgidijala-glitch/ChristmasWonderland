# Christmas Wonderland video asset status

This package includes the complete poster-first video architecture and the generated Village cinematic clip:

```text
public/scenes/village/scene.mp4
```

The following state-aware slots are wired and fall back to their local poster images until clips are added:

```text
public/scenes/arrival/idle.mp4
public/scenes/arrival/entering.mp4
public/scenes/square/idle.mp4
public/scenes/square/lit.mp4
public/scenes/workshop/idle.mp4
public/scenes/workshop/making.mp4
public/scenes/workshop/finished.mp4
public/scenes/wishgarden/idle.mp4
public/scenes/wishgarden/wish-hanging.mp4
```

No external `/manus-storage/...` image path is required. The app remains functional with posters only, and each video slot can be added independently without changing the React scene code.
