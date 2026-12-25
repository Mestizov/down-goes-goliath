import {ABILITIES, BY_ID, RANKS} from './abilities.js';
import {AUG} from './augments.js';
import {ULT as NIGHT} from './nightveil.js';
// UNLEASHED: what an ability turns into. This is the game's answer to Vampire Survivors' evolutions, and it follows the same rule:
//   the ability at its last rank  +  its partner, held  +  a boss's chest   =   a new form that plays differently.
// The partner is an Augment, and it always brings the second keyword the form needs: either a link between the ability's keyword and that one,
// or, where no link joins the two, an Augment of that other keyword. So a form's text may name the ability's own keyword and its partner's.
// Pile Driver is the exception: everybody starts with it, so ANY Crack link does it, and which one decides what the blows leave behind.
//
//   link  the augment it needs     name, text  what it becomes (the text may only name the two keywords of that link)
//   any, by  any link of this keyword will do; what the other keyword adds
//   set   its numbers on top of rank 5, written like a rank: '+2' adds, 1.5 multiplies
export const ULT = {
  // Crack
  piledriver: {link: 'livewound', any: 'crack', name: 'Jackhammer', text: '*Every punch uses both fists*, not only the third, and reaches 40% wider', by: {charge: 'and each leaves 2 Charge', tremor: 'and each leaves a Tremor', pile: 'and each sweeps whoever it hits into your Pile', force: 'and each fills 4 more Force'}, set: {r: 1.4, wave: 1.4}},
  crater: {link: 'carom', name: 'Ground Zero', text: 'The blast is 50% wider and *Launches everyone it does not kill*.', set: {r: 1.5, dmg: 1.3}},
  faultline: {link: 'shakenloose', name: 'Every Which Way', text: 'The street *splits in six directions at once*, and every foe on a split gets a Tremor.', set: {dmg: 1.4}},
  rubble: {link: 'packedtight', name: 'Avalanche', text: 'You throw bigger stones, in a fan, 4 more at a time. *Every foe they hit is Piled*.', set: {n: '+4', pierce: '+4', dmg: 1.7}},
  beatdown: {link: 'stressfracture', name: 'Free-for-All', text: 'Four more punches, and *every one hits everybody around its target too*. Each Shatter fills 4 more Force.', set: {blows: '+4', range: 1.2}},
  // Charge
  overdrive: {link: 'rumble', name: 'Full Throttle', text: '*It never ends: you keep throwing waves.* They are 60% wider, and give every foe they hit a Tremor.', set: {w: 1.6}},
  liveground: {link: 'comet', name: 'Eruption', text: 'Every patch is 40% wider and *erupts once a second*, Launching whoever stands on it.', set: {r: 1.4, dmg: 1.2}},
  roar: {link: 'whitehot', name: 'Loudest Man Alive', text: 'The roar reaches twice as far. *A foe it hits that already had 6 Charge or more Overloads*.', set: {r: 2}},
  flashpoint: {link: 'livewound', name: 'Chain Reaction', text: '*Goes off three times in a row*, each wider than the last, and every Overload leaves 2 Cracks.', set: {}},
  debris: {link: 'livepile', name: 'Scrapstorm', text: 'Twice the chunks, bigger and further out. *Whoever they touch is swept into your Pile.*', set: {n: 2, r: 1.4, orbit: 1.3, dmg: 1.4}},
  // Launch
  thunderclap: {link: 'secondwind', name: 'Standing Ovation', text: '*Three claps, one after another, all the way around you*, 30% further. Each one fills some of your Force bar.', set: {r: 1.3, throw: 1.4, dmg: 1.2}},
  skyvault: {link: 'hardlanding', name: 'Touchdown', text: 'You land 60% wider, and *a ring spreads out from where you land. Every foe it passes gets a Tremor*.', set: {r: 1.6}},
  skyhook: {link: 'heave', name: 'Going Up', text: 'Each uppercut *takes everyone around the target up as well*, and they come down in your Pile.', set: {range: 1.3, dmg: 1.2}},
  upheaval: {link: 'cascade', name: 'Roadworks', text: '*Three times as many slabs*, 20% wider, all over the street. Each leaves 2 Cracks.', set: {n: 3, r: 1.2}},
  swat: {link: 'comet', name: 'No-Fly Zone', text: 'If fewer than 10 foes are in the air, *you Launch 12 yourself*. You then hit three times as many foes, 30% wider, and each blow gives 4 Charge.', set: {n: 3, r: 1.3}},
  // Tremor
  groundpound: {link: 'shakenloose', name: 'Round Trip', text: 'The ring rolls out 60% further, *then comes all the way back*, and Cracks everyone it passes on the way home.', set: {r: 1.6}},
  hammerblow: {link: 'rollingthunder', name: 'Open Season', text: '*Six more blows, one after another*, each on the toughest foe not hit yet. Each fills 4 Force.', set: {n: '+6', r: 1.25}},
  epicenter: {link: 'nextinline', name: 'Sinkhole', text: 'Every pulse of the hole *drags in the foes around it and Piles them*. It hits twice as hard.', set: {dmg: 2, r: 1.2}},
  pinball: {link: 'hardlanding', name: 'Multiball', text: 'Every foe that the flying foe hits *starts flying and bouncing too*, up to 6 for each punch. When one stops, it is Launched.', set: {bounce: '+2', dmg: 1.9}},
  earthquake: {link: 'wildfire', name: 'The Big One', text: '*Two more earthquakes follow, a second apart*, at 30% strength. Each of the three gives every foe on screen 3 Charge.', set: {cd: .8}},
  // Pile
  clothesline: {link: 'packedtight', name: 'Merry-Go-Round', text: '*You swing all the way around you.* Every foe you hit gets 2 Cracks and is Piled.', set: {len: 1.1}},
  undertow: {link: 'domino', name: 'Riptide', text: 'Drags foes in from 80% further and gives each of them a Tremor. *When they reach you, they all Quake at once*.', set: {r: 1.8}},
  ragdoll: {link: 'livepile', name: 'Wrecking Ball', text: 'The foe you swing *grows with every foe it hits*, up to twice the size and twice the damage. Each hit gives 1 Charge.', set: {dur: 1.5}},
  fastball: {link: 'deadlift', name: 'Batting Practice', text: '*Three rounds of throws, one after another*, each at wherever the crowd is thickest by then. Each round fills 6 Force.', set: {}},
  breakapart: {link: 'heave', name: 'Human Fireworks', text: 'Every foe from your Pile is Launched after it explodes, and *explodes again where it lands*, 40% wider. If your Pile has fewer than 3 foes, more foes near you are Piled first.', set: {r: 1.2, dmg: 1.3}},
  // Force
  flywheel: {link: 'backdraft', name: 'Twister', text: '*You never stop spinning*, and the spin is 50% wider. Each hit gives 1 Charge. A burning foe with 6 Charge or more Overloads instead.', set: {r: 1.5, dmg: 1.5}},
  immovable: {link: 'rollingthunder', name: 'Unstoppable', text: '*You also strike every 2.5 seconds without being hit.* Every strike is 50% wider, and gives each foe it hits a Tremor.', set: {r: 1.5}},
  haymaker: {link: 'personalspace', name: 'One Punch', text: 'It *goes through everything out to the edge of sight*, twice as wide, and Launches the whole line.', set: {len: 2.8, w: 2}},
  payback: {link: 'stressfracture', name: 'Last Word', text: '*You hit back all the time, even when nothing hurts you*, and always as hard as if you were almost dead. Each blow gives 2 Cracks.', set: {r: 1.3, cd: .75}},
  kineticburst: {link: 'deadlift', name: 'Critical Mass', text: 'Just before every huge blast, *foes up to twice as far away are dragged to you*. The blast is 40% wider.', set: {r: 1.4, dmg: 1.3}},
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
