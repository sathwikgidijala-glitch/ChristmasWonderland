# Christmas Wonderland — Requirements

## Product goal
Develop the owner's interactive Christmas website into a beautiful, atmospheric place to explore and celebrate Christmas. The visual direction is cinematic and grounded: believable winter environments, tactile materials, practical warm lighting and restrained magic—not a low-detail online toy or generic generated illustration. Work incrementally, establish the desired standard in the Christmas Village first, then carry it through the other seven scenes.

## Existing experience to preserve
Keep all eight connected destinations—Arrival, Village, Christmas Square, Santa's Workshop, Christmas Post Office, Wish Garden, Northern Sky and Memory Room—and their navigation and transitions. Preserve the Village destination shortcuts, shared tree-lighting state, workshop gift counter and messages, the three-design personalized greeting-card editor with copy/share behavior, wish creation and example wishes, sleigh reveal, memory-room return/restart actions, and the music and ambient controls. Music must not autoplay. Keep the current identity, touch-friendly responsive layouts, keyboard access, and `prefers-reduced-motion` support.

## Current approved phase: 3D foundation and Christmas Village
Restore Three.js, React Three Fiber and Drei in the existing React 18/Vite app, with reusable scene infrastructure rather than a one-off canvas. Rebuild the Village as a real spatial 3D environment with a camera visitors can move, detailed alpine buildings and materials, snow-covered trees and terrain, a lantern-lit path, a bridge/frozen-water feature, atmospheric snowfall, practical warm windows, lighting and shadows. Important buildings and the central tree must respond to clicks by opening their existing destinations; the original visible shortcut buttons remain available. The shared tree-lit state must visibly illuminate the Village tree.

The seven other scenes remain functional and keep their current photo-led presentation during this incremental phase; they are future reconstruction work, not a claim that all eight are already 3D. Package the eight scene backdrops locally under `public/images/` and preserve the local soundtrack under `public/audio/`; the application must not depend on `/manus-storage/...` paths to render its scenes.

## Visual, interaction and accessibility goals
Favor realistic proportions, layered natural materials, texture, depth, soft shadows and warm/cool lighting. Avoid low-poly, chunky, cartoonish or toy-like forms, excessive glow and decorative effects that compete with the environment. Ensure every major existing interaction remains understandable and produces a clear response. Keep scene actions touch-friendly and keyboard-accessible. Use modest, responsive WebGL settings and lighter particle density on mobile. Under reduced motion, skip the camera arrival and freeze nonessential environmental motion while retaining usable camera controls and clear state changes.

## Loading and assets
Replace timer-generated loading percentages with progress based on actual local scene-image loads and the local audio file's availability. Do not report speculative model/texture loading: the first 3D Village uses locally constructed geometry and procedural materials, so it has no remote GLB/HDR asset dependency. Verify image files and audio remain available in the project build.

## Responsive behavior
Keep the desktop village immersive while reserving clear space for the navigation, location actions and music controls. On narrow screens, use a closer camera, reduce rendering cost and keep destination actions reachable without obscuring the controls. Retain scrolling where the existing Post Office requires it.

## Explicit non-goals
Do not add accounts, a backend, a database, purchases, public user submissions or new external integrations. Do not remove or silently rewrite the existing card, wish, music, navigation or scene-state behavior.