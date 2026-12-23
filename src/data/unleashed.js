import {ABILITIES, BY_ID, RANKS} from './abilities.js';
import {AUG} from './augments.js';
import {ULT as NIGHT} from './nightveil.js';
// UNLEASHED: what an ability turns into. This is the game's answer to Vampire Survivors' evolutions, and it follows the same rule:
//   the ability at its last rank  +  its partner, held  +  a boss's chest   =   a new form that plays differently.
// The partner is a link augment, the one that joins the ability's own keyword to one other. Six keywords, five abilities each, five
// other keywords each: every ability has a link of its own, and every link unleashes exactly two abilities, one on either side of it.
// So the thing that ties two keywords together is also the thing that lets the build go off. With three keywords he can make three links,
// so six of the fifteen abilities open to him can be Unleashed, and six is what he can carry.
// Pile Driver is the exception: everybody starts with it, so ANY Crack link does it, and which one decides what the blows leave behind.
//
//   link  the augment it needs     name, text  what it becomes (the text may only name the two keywords of that link)
//   any, by  any link of this keyword will do; what the other keyword adds
//   set   its numbers on top of rank 5, written like a rank: '+2' adds, 1.5 multiplies
export const ULT = {
  // Crack
  piledriver: {link: 'livewound', any: 'crack', name: 'Jackhammer', text: 'Every blow in front is the big one: both fists, 40% wider', by: {charge: 'and each leaves 2 Charge', launch: 'and each Launches whoever it does not kill', tremor: 'and each leaves a Tremor', pile: 'and each sweeps whoever it hits into one Pile', force: 'and each gives 4 more Force'}, set: {r: 1.4, wave: 1.4}},
  crater: {link: 'brittle', name: 'Ground Zero', text: 'The blast is 50% wider and Launches everyone it does not kill.', set: {r: 1.5, dmg: 1.3}},
  faultline: {link: 'shakenloose', name: 'Every Which Way', text: 'The street splits in six directions at once, and every split leaves Tremors.', set: {dmg: 1.4}},
  rubble: {link: 'packedtight', name: 'Avalanche', text: 'He throws the whole wall: a fan of bigger stones that sweeps everyone it hits into Piles.', set: {n: '+4', pierce: '+4', dmg: 1.7}},
  beatdown: {link: 'stressfracture', name: 'Free-for-All', text: 'Four more punches, and every one hits everybody around its target too. Each Shatter gives 4 more Force.', set: {blows: '+4', range: 1.2}},
  // Charge
  overdrive: {link: 'carrierwave', name: 'Full Throttle', text: 'His arms never go out. The waves are 60% wider and leave Tremors.', set: {w: 1.6}},
  liveground: {link: 'comet', name: 'Eruption', text: 'Every patch is 40% wider and erupts once a second, Launching whoever stands on it.', set: {r: 1.4, dmg: 1.2}},
  roar: {link: 'powersurge', name: 'Loudest Man Alive', text: 'The roar carries twice as far, and anyone in it with 8 Charge or more Overloads.', set: {r: 2}},
  flashpoint: {link: 'livewound', name: 'Chain Reaction', text: 'Goes off three times in a row, each wider than the last, and every Overload leaves 2 Cracks.', set: {}},
  debris: {link: 'livepile', name: 'Scrapstorm', text: 'Twice the chunks, bigger and further out. Whoever they touch is swept into one Pile.', set: {n: 2, r: 1.4, orbit: 1.3, dmg: 1.4}},
  // Launch
  thunderclap: {link: 'hangtime', name: 'Standing Ovation', text: 'Three claps, one after another, all the way round him, 30% further. Each fills Force.', set: {r: 1.3, throw: 1.4, dmg: 1.2}},
  skyvault: {link: 'hardlanding', name: 'Touchdown', text: 'Lands 60% wider, and a ring rolls out from it that leaves a Tremor in everyone it passes.', set: {r: 1.6}},
  skyhook: {link: 'heave', name: 'Going Up', text: 'Each uppercut takes everyone around the target up as well, and they come down as one Pile.', set: {range: 1.3, dmg: 1.2}},
  upheaval: {link: 'brittle', name: 'Roadworks', text: 'Three times as many slabs, 20% wider, all over the street. Each leaves 2 Cracks.', set: {n: 3, r: 1.2}},
  swat: {link: 'comet', name: 'No-Fly Zone', text: 'Nobody stays up. He throws a dozen up himself, swats three times as many, 30% wider, and each blow leaves 4 Charge.', set: {n: 3, r: 1.3}},
  // Tremor
  groundpound: {link: 'shakenloose', name: 'Round Trip', text: 'The ring rolls out 60% further, then comes all the way back, and Cracks everyone it passes on the way home.', set: {r: 1.6}},
  hammerblow: {link: 'rollingthunder', name: 'Open Season', text: 'Six more blows, one after another, each on the toughest foe not hit yet. Each gives 4 Force.', set: {n: '+6', r: 1.25}},
  epicenter: {link: 'domino', name: 'Sinkhole', text: 'The hole drags in everyone around it and heaps them into a Pile. It hits twice as hard.', set: {dmg: 2, r: 1.2}},
  pinball: {link: 'hardlanding', name: 'Multiball', text: 'Whoever it hits goes flying as a ball of their own, up to 6 a punch. Each is Launched out of it at the end.', set: {bounce: '+2', dmg: 1.9}},
  earthquake: {link: 'carrierwave', name: 'The Big One', text: 'It does not stop at one: two more follow, a second apart, at 30% strength. Each leaves 3 Charge on everyone in sight.', set: {cd: .8}},
  // Pile
  clothesline: {link: 'packedtight', name: 'Merry-Go-Round', text: 'He swings all the way round. Everyone he catches takes 2 Cracks and joins a Pile.', set: {len: 1.1}},
  undertow: {link: 'domino', name: 'Riptide', text: 'Hauls from 80% further and leaves Tremors, and they all Quake the moment they arrive.', set: {r: 1.8}},
  ragdoll: {link: 'livepile', name: 'Wrecking Ball', text: 'What he swings grows with every foe it hits, up to twice the size and twice the damage, and leaves 1 Charge a hit.', set: {dur: 1.5}},
  fastball: {link: 'deadlift', name: 'Batting Practice', text: 'Three rounds of throws, one after another, each at wherever the crowd is thickest by then. Each round gives 6 Force.', set: {}},
  breakapart: {link: 'heave', name: 'Human Fireworks', text: 'Everyone he tears loose is thrown up, and bursts again where they land, 40% wider. With nothing Piled he heaps up 24 first.', set: {r: 1.2, dmg: 1.3}},
  // Force
  flywheel: {link: 'powersurge', name: 'Twister', text: 'The spin never wears off, and it is 50% wider. A touch leaves 1 Charge, and a foe with 6 or more Overloads.', set: {r: 1.5, dmg: 1.5}},
  immovable: {link: 'rollingthunder', name: 'Unstoppable', text: 'He answers every 2.5 seconds without being hit, 50% wider, and leaves Tremors.', set: {r: 1.5}},
  haymaker: {link: 'hangtime', name: 'One Punch', text: 'It goes through everything out to the edge of sight, twice as wide, and Launches the whole line.', set: {len: 2.8, w: 2}},
  payback: {link: 'stressfracture', name: 'Last Word', text: 'He hits back all the time, touched or not, and always as if he were nearly dead. Each blow leaves 2 Cracks.', set: {r: 1.3, cd: .75}},
  kineticburst: {link: 'deadlift', name: 'Critical Mass', text: 'First he drags in everyone from twice as far, then he lets go, 40% wider.', set: {r: 1.4, dmg: 1.3}},
};
Object.assign(ULT, NIGHT); for (const a of ABILITIES) a.ult = ULT[a.id];
const LINKS = Object.values(AUG).filter(a => a.kind === 'link'), linksOf = u => u.any ? LINKS.filter(l => l.keys.includes(u.any)) : [AUG[u.link]];
export const WAKES = {}; for (const [id, u] of Object.entries(ULT)) for (const l of linksOf(u)) (WAKES[l.id] ||= []).push(id);          // which abilities a link unleashes
// what the form does, in words. `link` only matters for the one that takes any
export const ultText = (id, link) => { const u = ULT[id]; if (!u.any) return u.text; const k = link && AUG[link].keys.find(k => k !== u.any); return `${u.text}, ${k ? u.by[k] : u.other || 'and each leaves something of the other keyword in the link'}.`; };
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
