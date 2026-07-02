# TURBOFAN TF-9 — Interactive Exploded View

An interactive 3D exploded-view visualization of a turbofan jet engine, built with [Three.js](https://threejs.org/). All geometry is generated procedurally — no external models, no textures, no build step.

**Live demo:** https://turbofan-tf9.vercel.app

## Features

- **12 procedural engine parts** — fan with twisted blades, spinner cone, LP/HP compressors, combustor, turbine, central shaft, exhaust nozzle, nacelle half-shells, mount ring, and flange bolts
- **Staggered explosion** — parts separate front-to-back with per-part smoothstep easing, controlled by a slider with soft lerp follow-up
- **Cinematic camera intro** — 2.5 s eased fly-in to a hero pose, then seamless hand-off to OrbitControls
- **Idle animation** — fan, compressors, and shaft rotate continuously; the turbine counter-rotates
- **PBR materials** — brushed titanium, matte casing, polished chrome, and heat-tinted turbine metal, lit by a `RoomEnvironment` environment map
- **Bloom postprocessing** — `UnrealBloomPass` with a high threshold, so only the pulsing combustor glow blooms
- **Click / tap to isolate** — selected part stays solid with a subtle highlight, everything else fades to 8% opacity
- **Technical labels** — CSS2D labels with leader lines fade in beyond 60% disassembly, like a real engineering drawing
- **Hover tooltips** (mouse) and an info chip (touch) with a one-line function hint per part
- **EN / DE language switch** — persisted in `localStorage`
- **Mobile-first UI** — bottom-sheet control panel, safe-area insets, responsive camera framing for portrait screens

## Running locally

ES modules require an HTTP server (opening `index.html` directly via `file://` will not work):

```bash
npx serve .
# or
python -m http.server
```

Then open the printed URL in your browser. Three.js is loaded from the jsDelivr CDN via an import map, so an internet connection is required.

## Project structure

```
index.html         — markup + import map
css/style.css      — mobile-first styles, desktop from 768px
js/main.js         — animation loop, explode state, autoplay, camera flights
js/scene.js        — renderer, camera, lights, environment, postprocessing
js/geometry.js     — procedural blade / spool / nacelle builders
js/materials.js    — PBR material factories
js/parts.js        — part definitions and CSS2D labels
js/interaction.js  — raycasting, isolation, tooltips
js/i18n.js         — EN/DE translations
```

## Tech

- Three.js (via CDN import map, no bundler)
- `EffectComposer` + `UnrealBloomPass` + `OutputPass`
- `CSS2DRenderer` for labels, `OrbitControls` with damping
- Merged `BufferGeometry` per part to keep draw calls low (~15 total)

## Deployment

Static site — deploys to [Vercel](https://vercel.com) (or any static host) with zero configuration:

```bash
npx vercel deploy --prod
```
