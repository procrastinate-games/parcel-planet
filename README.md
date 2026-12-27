# Parcel Planet

A two-minute toy mail route in Three.js for [Games to Procrastinate To](https://procrastinate.games/).

Drive in either direction with the arrows or A and D. Release on a striped stop to collect a parcel or leave it at the matching house. Deliver six in a shift and keep going for a high score. Each delivery earns 100 points, plus 25 for a centered stop.

## Build and test

Use Node 24 and npm. Run `npm ci`, `npm test`, `npm run build` then `npm run test:browser`. The latter runs headless Chromium against dist, using /usr/bin/chromium or the executable specified by CHROME. Captures go to test-results. Use `npm run dev` to play locally and `npm run preview` to serve dist.

The portal handles optional cloud saves. Standalone play needs no account or external service. Local keys use the pg:parcel-planet: prefix.

## Credits

The toy world, models, signs, interface and sound cues were created for this game. The cover is a dedicated camera shot of the same scene. The instrumental loop was generated for this game using OpenAI Sound, then faded and encoded as MP3. See [third-party notices](public/notices.txt) for Three.js and the bundled Nunito font.
