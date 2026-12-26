// What Nightveil's cards do for each other, in words: the raw material of the "With your build" line (src/sim/nightbonds.js picks what is true now).
// ability: [keyword it lives off, the line]. {u} is that ability, {m} are the ones that make the keyword
export const USES = {
  shadowslash: ['shadow', 'every time you use {u}, the Shadows from {m} attack too.'], bladehalo: ['shadow', '{u} makes the attacks of Shadows from {m} count as Slashes.'],
  blackout: ['mark', '{u} Detonates the Marks from {m}.'], hollowcloak: ['mark', '{u} Detonates the Marks from {m} around you.'], lastbreath: ['veil', '{u} strikes when a Veil from {m} ends.'], flock: ['mark', '{u} targets foes Marked by {m} first.'],
};
// Boons that make more of something, and Boons that feed on it, whoever made it
export const FEEDS = {
  keen: ['fromthedark', 'followthrough', 'goodarm', 'pressganged'], shadow: ['takemyplace', 'footsteps', 'behindyou', 'bothsides', 'conjurersedge', 'silentwitness', 'legion', 'thelongdark'], mark: ['neversawit', 'brandingthrow', 'cutdeep'],
  det: ['fuse', 'massgrave', 'hollowreckoning', 'countdown', 'pinpulled', 'chainreaction'], slash: ['openedup', 'andagain', 'afterimageedge', 'flinch'],
};
export const RIDES = {
  keen: ['conjurersedge', 'brandingthrow', 'openedup', 'pinpulled', 'honed', 'goodarm'], shadow: ['pressganged', 'mirrorblades', 'afterimageedge', 'crossfire', 'hollowreckoning', 'flinch', 'standin', 'restless'],
  mark: ['fuse', 'massgrave', 'countdown', 'interest', 'heavyconscience', 'silentwitness', 'pinpulled', 'openwound'], det: ['chainreaction', 'pyre', 'shellshock', 'patience', 'flinch'], slash: ['cutdeep', 'fuse', 'crowdwork', 'openwound', 'followthrough'],
};
export const STEPS = {keen: 'keen Knives', shadow: 'Shadows', mark: 'Marks', det: 'Detonations', slash: 'Slashes'};
// a link that only needs one of its two keywords on the ability itself to work on it
export const LIVES = {pressganged: ['shadow'], mirrorblades: ['knife', 'shadow'], cutdeep: ['slash'], fuse: ['slash'], openwound: ['slash'], brandingthrow: ['knife'], conjurersedge: ['knife'], openedup: ['knife'], pinpulled: ['knife'], followthrough: ['slash'], hollowreckoning: ['shadow'], silentwitness: ['mark'], massgrave: ['mark'], countdown: ['mark'], afterimageedge: ['shadow'], fromthedark: ['knife'], cutandrun: ['slash'], neversawit: ['veil'], takemyplace: ['veil'], bothsides: ['veil']};
