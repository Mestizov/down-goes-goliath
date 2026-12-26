// What Talus's cards do for each other, in words: the raw material of the "With your build" line on a card (src/sim/bonds.js picks what is true now).
// {u} is the ability that uses the keyword, {m} are the ones that make it. Keys are ability ids, or fork ids for what only one fork does.
export const USES = {
  rubble: ['crack', '{u} Shatters foes Cracked by {m}.'], branching: ['crack', '{u} splits at foes Cracked by {m}.'],
  flashpoint: ['charge', '{u} Overloads foes set burning by {m}.'], backdraft: ['charge', '{u} Overloads foes set burning by {m}.'], debris: ['charge', '{u} Overloads foes that got enough Charge from {m}.'],
  swat: ['launch', '{u} smashes down foes Launched by {m}.'], juggle: ['launch', '{u} hits foes Launched by {m} twice as hard.'], spike: ['launch', '{u} drives foes Launched by {m} back down, and they Crash for double.'],
  pinball: ['tremor', '{u} sets off Tremors left by {m}.'], earthquake: ['tremor', '{u} sets off Tremors left by {m}.'], concussion: ['tremor', '{u} sets off Tremors left by {m}.'], fracture: ['tremor', '{u} Cracks foes that have a Tremor from {m}.'], answering: ['tremor', '{u} pulses when a Tremor from {m} Quakes near it.'],
  breakapart: ['pile', '{u} blows up foes Piled by {m}.'], undertow: ['pile', '{u} drags in foes Piled by {m} from twice as far.'], rough: ['pile', '{u} Cracks foes Piled by {m}.'],
  setup: ['launch', '{u} smacks away foes Launched by {m}.'],
  haymaker: ['force', '{u} hits harder with the Force from {m}.'], kineticburst: ['force', '{u} goes off when Force from {m} makes you Burst.'],
};
// what sets off more of a payoff, and what works on every one of them, whatever set it off
export const SETS = {shatter: ['sorespot', 'cascade', 'packedtight', 'stressfracture'], overload: ['wildfire', 'whitehot', 'backdraft', 'livewound', 'livepile', 'comet'], crash: ['personalspace', 'carom', 'heave', 'upyougo', 'throwafit', 'makeroom'], quake: ['shakenloose', 'hardlanding', 'domino', 'onetoomany', 'rumble', 'rollingthunder']};
export const RIDES = {shatter: ['sorespot', 'cascade', 'looseteeth', 'seeingstars', 'livewound', 'shakenloose', 'chiponshoulder', 'tagin'], overload: ['backdraft'], crash: ['glassjaw', 'aftershocked', 'carom', 'jugglingact', 'heavyweight', 'comet', 'hardlanding'], quake: ['domino', 'walkaway', 'rumble', 'stillshaking']};
