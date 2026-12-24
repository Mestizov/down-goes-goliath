# Down Goes Goliath

A 15-minute survivors game in the browser. You walk, everything else happens by itself. Thirty waves, two fighters, and Goliath at the end.

To run it on a computer: `node server.mjs`, then open http://127.0.0.1:4318/. There is nothing to build or install apart from Node.js.

The new Talus lives in `src/data/street.js` (every number he and his horde use, the card texts, the slider list) and `src/sim/street.js` (his rules). Press T in a run for the Sliders. "Copy my numbers" gives the changed ones as text; to make them the default, put them into `S` in `src/data/street.js`.

To check it: `npm test`. Before every upload: `node tools/stamp.mjs`, so that phones notice the new version.
