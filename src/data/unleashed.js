import {ABILITIES, BY_ID, RANKS} from './abilities.js';
import {AUG} from './augments.js';
import {ULT as NIGHT} from './nightveil.js';
import {ULT as OATH} from './oathless.js';
import {ULT as MORE} from './more.js';
import {formScale} from './ways.js';
// UNLEASHED: what an ability turns into. This is the game's answer to Vampire Survivors' evolutions, and it follows the same rule:
//   the ability at its last rank  +  its partner, held  +  a boss's chest   =   a new form that plays differently.
// The partner is an Augment, and it always brings the second keyword the form needs: either a link between the ability's keyword and that one,
// or, where no link joins the two, an Augment of that other keyword. So a form's text may name the ability's own keyword and its partner's.
// Pile Driver is the exception: everybody starts with it, so ANY Crack link does it, and which one decides what the blows leave behind.
//
//   link  the augment it needs     name, text  what it becomes (the text may only name the two keywords of that link)
//   any, by  any link of this keyword will do; what the other keyword adds
//   set   its numbers on top of rank 5, written like a rank: '+2' adds, 1.5 multiplies
export const ULT = {...MORE,
  // Crack
  piledriver: {link: 'livewound', any: 'crack', name: 'Jackhammer', text: '*Every punch uses both fists*, not only the third, and reaches 40% wider', by: {charge: 'and each applies 2 Charge', tremor: 'and each applies Tremor', pile: 'and each applies Pile', force: 'and each gives you 4 more Force', launch: 'and each Launches the foe it hits'}, set: {r: 1.4, wave: 1.4}},
  crater: {link: 'carom', name: 'Ground Zero', text: 'The blast is 50% wider and *Launches every foe that survives it*.', set: {r: 1.5, dmg: 1.3}},
  faultline: {link: 'shakenloose', name: 'Every Which Way', text: 'The street *splits in six directions at once* and applies Tremor to every foe hit.', set: {dmg: 1.4}},
  rubble: {link: 'packedtight', name: 'Avalanche', text: 'Throws 4 more, bigger slabs in a fan. *Every foe the slabs hit is Piled*.', set: {n: '+4', pierce: '+4', dmg: 1.7}},
  beatdown: {link: 'stressfracture', name: 'Free-for-All', text: '4 extra punches, and *every punch also hits the foes around its target*. Each Shatter gives 4 extra Force.', set: {blows: '+4', range: 1.2}},
  // Charge
  overdrive: {link: 'rumble', name: 'Full Throttle', text: '*Never ends: you keep throwing waves.* They are 60% wider and also apply Tremor.', set: {w: 1.6}},
  liveground: {link: 'comet', name: 'Eruption', text: 'Every patch is 40% wider and *erupts every second*, Launching every foe on it.', set: {r: 1.4, dmg: 1.2}},
  roar: {link: 'whitehot', name: 'Loudest Man Alive', text: 'Reaches twice as far. *Foes that already have 6 or more Charge Overload*.', set: {r: 2}},
  flashpoint: {link: 'livewound', name: 'Chain Reaction', text: '*Goes off three times in a row*, wider each time, and every Overload applies 2 Cracks.', set: {}},
  debris: {link: 'livepile', name: 'Scrapstorm', text: 'Twice as many chunks, bigger and further out. *Every foe the chunks hit is Piled.*', set: {n: 2, r: 1.4, orbit: 1.3, dmg: 1.4}},
  // Launch
  thunderclap: {link: 'secondwind', name: 'Standing Ovation', text: '*Three claps in a row, all around you*, that reach 30% further. Each clap also gives you Force.', set: {r: 1.3, throw: 1.4, dmg: 1.2}},
  skyvault: {link: 'hardlanding', name: 'Touchdown', text: 'The landing is 60% wider and *sends out a shockwave that applies Tremor to every foe it passes*.', set: {r: 1.6}},
  skyhook: {link: 'heave', name: 'Going Up', text: 'Each uppercut *also Launches every foe around the target*, and they land in your Pile.', set: {range: 1.3, dmg: 1.4}},
  upheaval: {link: 'cascade', name: 'Roadworks', text: '*Three times as many slabs*, each 20% wider. Each slab applies 2 Cracks.', set: {n: 3, r: 1.2}},
  swat: {link: 'comet', name: 'No-Fly Zone', text: 'If fewer than 10 foes are in the air, *Swat first Launches 12 foes*. Swat hits three times as many foes with a 30% wider AoE, and applies 4 Charge.', set: {n: 3, r: 1.3}},
  // Tremor
  groundpound: {link: 'shakenloose', name: 'Round Trip', text: 'The shockwave reaches 60% further, *then comes all the way back* and applies 2 Cracks on the way.', set: {r: 1.6}},
  hammerblow: {link: 'rollingthunder', name: 'Open Season', text: '*6 extra blows, one after another*, each on the highest-HP foe not hit yet. Each blow gives you 4 Force.', set: {n: '+6', r: 1.25}},
  epicenter: {link: 'nextinline', name: 'Sinkhole', text: 'Every pulse *pulls in the foes around the hole and applies Pile*. Each pulse deals double damage.', set: {dmg: 2, r: 1.2}},
  pinball: {link: 'hardlanding', name: 'Multiball', text: 'Foes hit by the bouncing foe *start bouncing too*, up to 6 for each punch. Each bouncing foe is Launched when it stops.', set: {bounce: '+2', dmg: 1.9}},
  earthquake: {link: 'wildfire', name: 'The Big One', text: '*Two more earthquakes follow, a second apart*, at 30% strength. All three apply 3 Charge to every foe on screen.', set: {cd: .8}},
  // Pile
  clothesline: {link: 'packedtight', name: 'Merry-Go-Round', text: '*Swings all the way around you.* Every foe hit is Piled and gets 2 Cracks.', set: {len: 1.1}},
  undertow: {link: 'domino', name: 'Riptide', text: 'Pulls foes in from 80% further and applies Tremor. *Every foe it pulls Quakes when it reaches you*.', set: {r: 1.8}},
  ragdoll: {link: 'livepile', name: 'Wrecking Ball', text: 'The foe you swing *grows with every foe it hits*, up to twice the size and twice the damage. Each hit applies 1 Charge.', set: {dur: 1.5}},
  fastball: {link: 'deadlift', name: 'Batting Practice', text: '*Three rounds of throws in a row*, each at the biggest crowd. Each round gives you 6 Force.', set: {}},
  breakapart: {link: 'heave', name: 'Human Fireworks', text: 'The foes from your Pile are Launched after they explode, and *explode again where they land*, 40% wider. If your Pile holds fewer than 3 foes, more foes near you are Piled first.', set: {r: 1.2, dmg: 1.3}},
  // Force
  flywheel: {link: 'backdraft', name: 'Twister', text: '*Never stops spinning*, and is 50% wider. Each hit applies 1 Charge. Burning foes with 6 or more Charge Overload instead.', set: {r: 1.5, dmg: 1.5}},
  immovable: {link: 'rollingthunder', name: 'Unstoppable', text: '*Also strikes every 2.5 seconds by itself.* Every strike is 50% wider and applies Tremor.', set: {r: 1.5}},
  haymaker: {link: 'personalspace', name: 'One Punch', text: 'The punch *hits every foe out to the edge of the screen*, twice as wide, and Launches them all.', set: {len: 2.8, w: 2}},
  payback: {link: 'stressfracture', name: 'Last Word', text: '*You hit back all the time, even when nothing hurts you*, and always as hard as at your lowest HP. Each hit applies 2 Cracks.', set: {r: 1.3, cd: .75}},
  kineticburst: {link: 'deadlift', name: 'Critical Mass', text: 'Just before every huge blast, *foes are pulled to you from up to twice as far away*. The blast is 40% wider.', set: {r: 1.4, dmg: 1.3}},
};
for (const id in ULT) ULT[id].scale = formScale;
Object.assign(ULT, NIGHT, OATH); for (const a of ABILITIES) a.ult = ULT[a.id];
const LINKS = Object.values(AUG).filter(a => a.kind === 'link'), linksOf = u => u.any ? LINKS.filter(l => l.keys.includes(u.any)) : [AUG[u.link]];
export const WAKES = {}; for (const [id, u] of Object.entries(ULT)) for (const l of linksOf(u)) (WAKES[l.id] ||= []).push(id);          // which abilities a link unleashes
// what the form does, in words. `link` only matters for the one that takes any
export const ultText = (id, link, big) => { const u = big && ULT[id].big ? {...ULT[id], ...ULT[id].big} : ULT[id]; if (!u.any) return u.text; const k = link && AUG[link].keys.find(k => k !== u.any); return `${u.text}, ${k ? u.by[k] : u.other || 'and each leaves something of the other keyword in the link'}.`; };
export const otherKey = (id, link) => AUG[link || ULT[id].link].keys.find(k => k !== ULT[id].any);

// Where an ability stands on the way there, for the cards, the slots and the chest. `keys` is the set of keywords he has, `ok` says
// whether a link can still turn up (it may be banished, or a temper may have put it to sleep), `full` whether he has all the keywords he will get.
// Where several links would do, the one he took first decides, so a later one never changes what is coming.
//   shut   the link needs a keyword he does not have        open   he has both keywords, not the link
//   never  this build cannot do it
//   held   he has the link                                  ready  the link and the last rank: the next chest does it       done
export function path(id, rank, keys, aug, done, ok = () => true, full = false) {
  const u = ULT[id], all = linksOf(u), has = l => l.keys.every(k => keys.has(k)), open = l => has(l) && ok(l.id), mine = Object.keys(aug).find(id => all.some(l => l.id === id)), link = done ? AUG[done] : mine ? AUG[mine] : all.find(open) || all.find(l => !has(l)) || all[0], got = !!aug[link.id];
  return {u, link, got, rank, state: done ? 'done' : got ? rank >= RANKS ? 'ready' : 'held' : open(link) ? 'open' : has(link) || full ? 'never' : 'shut'};
}
export {BY_ID};
