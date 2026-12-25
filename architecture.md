# Christmas Wonderland — Architecture & Design

## Existing architecture
The project is a client-side React 18 + Vite application. Zustand owns the active scene, transition state, tree-lighting state, audio preferences and reduced-motion/device flags; scene components own their local interaction state. There is no backend or database. The eight-scene navigation and existing interfaces remain intact.

The visual architecture is deliberately staged. The first phase introduces a reusable React Three Fiber/Three.js/Drei renderer and replaces the Village photo scene with an interactive 3D environment. The remaining seven scenes keep the recent photo-led presentation during their later reconstruction phases; they use the same local image assets and existing interaction components in the meantime.

## Rendering and asset architecture
`src/components/WorldCanvas.jsx` is the shared WebGL boundary: it configures physically based color/tone mapping, shadows, atmospheric fog, responsive pixel ratio, camera arrival and Drei orbit controls. It accepts scene content instead of owning Village-specific geometry. `src/scenes/village/` contains the Village world, detailed architectural and landscape components, locally generated procedural material textures, interactive landmarks and depth-based snow. The world contains no remote GLB, HDR or shader dependencies; geometry and materials are constructed by the app, with performance-conscious meshes and fewer effects on mobile.

`public/images/` contains the eight packaged 1920×1080 WebP scene backdrops. `public/audio/we-wish-you-a-merry-christmas.mp3` remains local. Photo scenes reference project-relative `/images/...` paths, not development storage URLs. The loading screen reports actual progress for these images and audio availability; it does not simulate an asset percentage with a timer. When later scenes add asynchronous 3D assets, their loaders should join this real progress path.

## Design

### Design movement
**Photorealistic cinematic alpine Christmas** — a detailed, explorable winter village with the intimacy and lighting of a beautifully art-directed holiday film.

### Core principles
1. **A believable place first:** convincing scale, layered timber and stone, snow accumulation, terrain, foreground depth and recognizable architecture.
2. **Warm light, cold air:** blue-hour snow and shadow contrast with restrained amber windows and lanterns; lighting affects the scene rather than sitting only in overlays.
3. **Material detail over decoration:** use textured, varied surfaces and architectural detail; avoid toy-like silhouettes, low-poly shortcuts and gratuitous glow.
4. **Small moments of delight:** clear physical actions lead to brief, visible environmental responses; motion remains soft, optional and accessible.

### Color philosophy
Use inked spruce and blue-black for night atmosphere, winter ivory and cold stone for snow, aged brass for small interface accents, and cranberry only for meaningful seasonal emphasis. Warmth comes from practical windows, lanterns and the tree rather than neon effects.

### Layout paradigm
The 3D Village fills the viewport beneath the persistent navigation and music controls. Its location panel and destination shortcuts sit in an asymmetrical lower-side overlay, leaving the central path and key buildings visible. Camera controls support drag/touch orbit and restrained zoom; the first entrance eases from a wider elevated view unless reduced motion is requested. The other scenes retain their scene-specific photographic compositions and action panels until their later rebuilds.

### Signature elements
A quiet north-star/evergreen wordmark; slim brass rules and tracked location labels; amber practical lights reflected against snow and dark timber.

### Interaction philosophy
Keep the existing direct verbs—enter, light, make, write, share, return. Visitors can select prominent 3D Village landmarks or use the persistent route/navigation controls. State remains local and needs no login. No sound plays without a visitor's choice; clear keyboard focus and touch targets remain available.

### Animation
Use depth-based snow and subtle environmental movement, with no relentless particles or auto-orbit. The camera arrival is short and skips under reduced motion. WebGL resolution, shadow coverage and particle count adapt to mobile. Existing crossfades and scene transitions remain shared and consistent.

### Typography system
Use Cormorant Garamond for expressive headlines and DM Sans for readable controls, with system/Georgia fallbacks. Keep the hierarchy editorial: large scene title, small tracked location overline, concise body copy and short button labels.

### Brand essence
A warm, wonder-filled, unhurried winter village for people who want to pause, explore and share a Christmas moment.

### Brand voice
Use gentle, specific invitations rather than generic interface filler. Examples: “Meet us beneath the lights.” and “Make a little Christmas magic.”

### Wordmark & logo
A restrained north-star above a slender evergreen bough, paired with the serif wordmark “Christmas Wonderland”; avoid cartoon mascots or default emoji.

### Signature brand color
**Winter brass — `#c8a66a`**, used sparingly for interaction and navigation detail.