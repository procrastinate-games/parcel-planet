# ADR 0001 — Spherical railway
## Status
Accepted
## Date
2026-12-27
## Context
Maintain legible, reversible driving on a tiny planet in both orientations.
## Decision
Use Three.js and Vite with a scalar wrapped road coordinate. Rotate the toy sphere under a van fixed to a latitude line.
## Consequences
The van cannot fall or drift away from the camera. One route constrains exploration.
## Alternatives considered
Rigid bodies would add unnecessary contact and camera instability.
## Related
docs/tech.md
