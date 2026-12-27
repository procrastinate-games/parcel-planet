# Tech stack
## Engine / runtime
Three.js WebGL2 and JavaScript modules. One scene with a fixed follow camera and a rotating diorama.
## Libraries / frameworks
Three.js, bundled fonts, Web Audio cues, npm, Vite.
## Tooling
Node 24. npm ci, npm test, npm run build, npm run test:browser. Publisher v8 on main.
## Project layout
src/core orchestrates the scene and events. gameplay owns route rules. systems handles sound and input. level builds meshes. ui holds the bilingual HUD.
## Conventions
All positions in road stops modulo nine. Reuse geometry across runs, cap motion steps, preserve wall time. Use pg:parcel-planet: keys.
## Out-of-scope dependencies
No physics engine, CDN or third-party runtime service.
