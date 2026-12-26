// Which symbol each ability has. A name is a picture from game-icons.net (CC BY 3.0). [name, size, x, y, turn, flip] places several in one tile, {d} is drawn here, {over} is drawn in the colour of the tile.
// One object for each ability, and no two alike.
const ring = (n, f) => Array.from({length: n}, (_, i) => f(i));
export const PICKS = {
  // Talus
  piledriver: 'fist', crater: 'meteor-impact', faultline: 'earth-crack', rubble: 'rock', beatdown: 'brass-knuckles',
  overdrive: 'sonic-boom', liveground: 'fire-zone', roar: 'lion', flashpoint: 'match-head', debris: 'star-satellites',
  thunderclap: [['hand', .56, 118, 290, -14], ['hand', .56, 394, 290, 14, 1], ['electric', .5, 256, 118]], skyvault: 'spring', skyhook: 'hook', upheaval: 'peaks',
  swat: {d: 'M40 60q0-30 30-34L250 14q34 0 40 34l14 170q2 28-26 34l-60 8L472 470l-34 30L186 268l-90 12q-30 2-34-30ZM92 78l6 44 46-5-6-45ZM168 69l6 44 46-5-6-44ZM102 154l6 46 46-6-6-45ZM178 145l6 45 46-6-6-44Z'},
  groundpound: [['fist', .62, 256, 170, 180], {d: 'M30 372q226-90 452 0l-20 40q-206-80-412 0ZM84 452q172-66 344 0l-22 40q-150-54-300 0Z'}], hammerblow: 'thor-hammer', epicenter: 'radar-sweep', pinball: 'pinball-flipper', earthquake: 'exploding-planet',
  clothesline: 'forearm', undertow: 'vortex', ragdoll: 'voodoo-doll', fastball: 'baseball-glove', breakapart: 'dynamite',
  flywheel: 'cartwheel', immovable: 'anvil', haymaker: 'punch-blast', payback: 'spiked-shield', kineticburst: 'atom',
  bobandweave: 'boxing-glove', stopsign: 'stop-sign',
  manholecover: {d: 'M256 20a236 236 0 1 0 .1 0ZM256 62a194 194 0 1 1-.1 0ZM256 88a168 168 0 1 0 .1 0Z' + [[-96, -48], [-32, -48], [32, -48], [96, -48], [-96, 12], [-32, 12], [32, 12], [96, 12], [-32, -108], [32, -108], [-32, 72], [32, 72]].map(([x, y]) => `M${236 + x} ${238 + y}h40v36h-40Z`).join('')},
  headbutt: 'goat', loosecable: 'plug',
  fusebox: {d: 'M80 24h352v464H80ZM116 60v392h280V60ZM140 84h232v344H140ZM282 112 178 276h64l-22 124 118-176h-68l34-112Z'},
  jumpercables: 'car-battery', compactcar: 'city-car', volley: 'volleyball-ball', longtoss: 'catapult',
  hydrant: {d: 'M232 14h48v26h-48ZM168 122q4-74 88-74t88 74ZM144 136h224v36H144ZM166 186h180v44h44v-20h42v112h-42v-20h-44v126H166V302h-44v20H80V210h42v20h44ZM256 210a56 56 0 1 0 .1 0ZM256 236a30 30 0 1 1-.1 0ZM132 442h248v52H132Z'},
  punchingbag: 'punching-bag', expresstrain: 'subway-train', drumroll: 'drum', headlock: 'luchador',
  dumpster: {d: 'M20 120 60 40h392l40 80v26H20ZM36 160h440l-20 90h36v44h-46l-26 130H92L66 294H20v-44h36ZM130 200l16 180h34l-12-180ZM238 200v180h36V200ZM344 200l-12 180h34l16-180ZM120 436a30 30 0 1 0 .1 0ZM392 436a30 30 0 1 0 .1 0Z'},
  suplex: 'boxing-ring', grouphug: 'bear-head', talktrash: 'megaphone', seeingdouble: 'knocked-out-stars', walkitoff: 'bandage-roll',
  // Nightveil
  razorknife: 'plain-dagger', batblade: 'boomerang', flock: 'thrown-daggers', shadowslash: 'saber-slash', bladehalo: 'circular-sawblade', cutthroat: 'dripping-knife',
  shadowstep: 'running-shoe', shadowanchor: 'anchor', smoke: 'smoke-bomb', deathmark: 'death-skull', grapple: 'grapple', blackout: 'unlit-bomb', hollowcloak: 'vampire-cape', fade: 'ghost', outofnowhere: 'cloak-dagger',
  lightsout: [['light-bulb', .92, 256, 256], {over: 'M10 74 74 10 502 438 438 502Z', d: 'M30 62 62 30 482 450 450 482Z'}], lastbreath: [['tombstone', 1, 256, 256], {over: 'M238 130h36v44h44v36h-44v104h-36V210h-44v-36h44Z'}],
  whatgoesup: ring(3, i => ['plain-dagger', .56, 100 + i * 156, i === 1 ? 330 : 190, 45]), upyoursleeve: 'switchblade', downthehall: 'doorway', sameplacetwice: 'bullseye', tradingplaces: 'cycle',
  alltogether: 'dark-squad', redstring: 'yarn', pinned: 'pin', badfeeling: [['evil-eyes', 1.18, 256, 256]], wireddoor: 'tripwire', chainletter: 'letter-bomb', trapdoor: 'floor-hatch',
  // Oathless
  firstcut: 'katana', flyingcut: 'winged-sword', onestroke: 'broadsword', thousandcuts: 'sword-array', secondthought: 'return-arrow',
  openjaws: 'sharp-lips', giveitback: 'croc-sword', comecloser: 'magnet', wolftrap: 'wolf-trap', cleanplate: 'meal', loosethepack: 'wolf-head', afterimage: 'biceps',
  burningsteps: [['boot-prints', .62, 256, 350], ['flame', .55, 256, 118]], longstride: 'footsteps', walkpast: 'tabi-boot', alreadythere: 'position-marker',
  zigzag: {d: 'M30 400 160 130 256 330 352 130 400 226 446 200 440 372 296 290 340 264 352 240 256 442 160 242 84 426Z'}, whereyouwere: 'treasure-map', wrongone: 'scarecrow',
  allatonce: ring(3, i => ['plain-dagger', .5, 256 + 130 * Math.sin(i * 2.0944), 256 - 130 * Math.cos(i * 2.0944), 45 + i * 120])
};
