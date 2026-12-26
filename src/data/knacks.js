// Rarity. The same card can come up Common, Uncommon, Rare or Legendary: a higher one has bigger numbers, and does nothing else that is new.
export const TIERS = ['Common', 'Uncommon', 'Rare', 'Legendary'];
// What a level-up deals (offers.js, deal). Each slot first draws a kind of card, then a card of that kind, then how rare it is.
//   kinds   how often each kind comes up: a rank for an ability he has, a fresh ability, a stat, a knack, or an ability from outside his build
//   early   how much likelier a fresh ability is until he has his opening     again   what is left of a kind's chance once it is on this screen
//   after   a kind's chance after a screen that had it     wait, most   how that chance grows with every screen without it, and where it stops
//   own, far   the odds of the four rarities, for what fits his build and for what comes from outside it
//   luck    how much likelier Rare and Legendary get, each by its own share, with every screen that had neither. It starts again when one comes up
//   ranks, start, boost, stat   what the four rarities are worth: ranks for an ability he has, the rank a fresh one starts at, extra damage for that ability, how many times a stat counts
//   aug     how likely an Augment is to come up, by its own fixed rarity (augments.js, RARE)
export const DEAL = {kinds: {rank: 3, fresh: 2.5, stat: 2, knack: 2.5, far: 1.5}, early: 4, again: .4, after: .7, wait: 1.4, most: 2.5, own: [.52, .3, .14, .04], far: [.25, .37, .28, .1], luck: .25,
  ranks: [1, 1, 2, 2], start: [1, 1, 2, 3], boost: [0, .2, .3, .6], stat: [1, 2, 3, 5], aug: [1, .75, .5, .3]};
// Talus's on Hard: adapting to the cards should win more than a plan made before the run. Under DEAL ranking up his fists and any one other ability was enough, so nothing made a player use what turned up.
//   each   rank cards come this often for every ability that can still go up, and at most as often as kinds.rank: a small build sees few of them
//   first  and the ability he starts with, which every plan can count on, counts this much of one          start   a rarer new ability comes at a higher rank, so it can be worth changing course for
export const HARD_DEAL = {...DEAL, each: 1.5, first: .1, start: [1, 2, 3, 4]};
// Nightveil's: more stats, because that is where the powers come from (attrs.js), and fewer knacks
export const NIGHT_DEAL = {...DEAL, kinds: {...DEAL.kinds, stat: 3.4, knack: 1.6}};
// Knacks: small things that suit many builds. One of each at most. {v} in a text is the number, by rarity.
//   tag   he must have an ability with this tag      type   an Attack, Trap or Defense (Nightveil's three kinds of ability)      key   he must have this keyword      many   how many abilities he must have
const N = (id, name, text, v, o) => ({id, name, text, v, ...o});
export const KNACKS = [
  N('underdog', 'Underdog', 'Your lowest-ranked ability deals {v}% more damage.', [50, 75, 100, 160], {many: 3}),
  N('jack', 'Jack of All Trades', 'Your abilities deal {v}% more damage for each different keyword you have.', [3, 5, 7, 12]),
  N('onetrack', 'One-Track Mind', 'Your abilities deal {v}% more damage for each ability you have of your most common keyword.', [3, 5, 7, 12], {many: 3}),
  N('kickthem', "Kick Them When They're Down", 'Your attacks deal {v}% more damage to foes below 30% HP.', [20, 30, 45, 75]),
  N('impression', 'First Impression', 'Your attacks deal {v}% more damage to foes at full HP.', [25, 40, 60, 100]),
  N('notdone', 'Not Done Yet', 'Your attacks deal {v}% more damage while you are below half HP.', [15, 25, 40, 65]),
  N('thickofit', 'Thick of It', 'Your attacks deal {v}% more damage for each foe near you, up to 10 foes.', [1, 1.5, 2.5, 4]),
  N('brass', 'Brass Knuckles', 'Your Melee attacks deal {v}% more damage.', [12, 18, 28, 45], {tag: 'melee'}),
  N('goodarm', 'Good Arm', 'Your Projectile attacks deal {v}% more damage.', [12, 18, 28, 45], {tag: 'proj'}),
  N('shoulders', 'Wide Shoulders', 'Your Cleave attacks deal {v}% more damage.', [8, 12, 18, 30], {tag: 'cleave'}),
  N('roughedges', 'Rough Edges', 'Your Physical attacks deal {v}% more damage.', [8, 12, 18, 30], {tag: 'phys'}),
  N('wiring', 'Bad Wiring', 'Your Shock attacks deal {v}% more damage.', [12, 18, 28, 45], {tag: 'shock'}),
  N('grudge', 'Grudge', 'You deal {v}% more damage to bosses.', [10, 15, 23, 38]),
  N('trophies', 'Trophy Hunter', 'Every boss you kill from now on makes your abilities deal {v}% more damage for the rest of the run.', [1.5, 2, 3, 5]),
  N('elbowroom', 'Elbow Room', 'When a foe damages you, every foe near you is knocked back and stunned for {v} seconds.', [.5, .8, 1.2, 2]),
  N('bigeater', 'Big Eater', 'Food from street lamps heals {v} more HP.', [20, 30, 45, 80]),
  N('goodwork', 'Good Work', 'You heal {v} HP for every 100 foes you kill.', [2, 3, 5, 8]),
  N('breather', 'Breather', 'After 5 seconds without taking damage, you heal {v} HP a second until you are hit.', [.8, 1.2, 1.8, 3]),
  N('oneround', 'One More Round', 'Once per run, a killing blow leaves you at {v}% HP instead.', [20, 35, 50, 100]),
  N('quickstudy', 'Quick Study', 'You get {v}% more XP.', [6, 9, 14, 24]),
  N('goodeye', 'Good Eye', 'You get {v} more rerolls.', [2, 3, 4, 7]),
  N('weakspots', 'Weak Spots', 'Your Shatters deal {v}% more damage.', [15, 23, 35, 55], {key: 'crack'}),
  N('kindling', 'Dry Kindling', 'Burning deals {v}% more damage, and Overloads deal {v}% more damage.', [15, 23, 35, 55], {key: 'charge'}),
  N('hardstreet', 'Hard Street', 'Crashes deal {v}% more damage.', [15, 23, 35, 55], {key: 'launch'}),
  N('foundations', 'Bad Foundations', 'Quakes deal {v}% more damage.', [12, 18, 28, 45], {key: 'tremor'}),
  N('packedin', 'Packed In', 'Crushing your Pile deals {v}% more damage.', [15, 23, 35, 55], {key: 'pile'}),
  N('shortfuse', 'Short Fuse', 'Your Force bar fills {v}% faster.', [15, 25, 40, 70], {key: 'force'}),
];
// Nightveil's: the ones above that do not lean on Talus's tags and keywords, and nine more. For Nightveil "Attack" is a kind of ability, so the shared ones say it another way.
// Left out because a Boon does the same: First Impression (Opening Move), Jack of All Trades (Many Faces).
const same = (id, o) => ({...KNACKS.find(k => k.id === id), ...o});
const OWN = [
  N('steadyhand', 'Steady Hand', 'Your Attack abilities deal {v}% more damage.', [8, 12, 18, 30], {type: 'blade'}),
  N('homework', 'Homework', 'Your Trap abilities deal {v}% more damage.', [12, 18, 28, 45], {type: 'trap'}),
  N('sharpcorners', 'Sharp Corners', 'Your Defense abilities deal {v}% more damage.', [15, 23, 35, 55], {type: 'cover'}),
  N('whetstone', 'Whetstone', 'Your keen Knives deal {v}% more damage.', [15, 23, 35, 55], {key: 'knife'}),
  N('widestance', 'Wide Stance', 'Your Slashes deal {v}% more damage.', [10, 15, 23, 38], {key: 'slash'}),
  N('badcompany', 'Bad Company', 'Your Shadows deal {v}% more damage.', [12, 18, 28, 45], {key: 'shadow'}),
  N('coldcase', 'Cold Case', 'Marks deal {v}% more damage when they run out or the foe dies.', [20, 30, 45, 75], {key: 'mark'}),
  N('loudgoodbye', 'Loud Goodbye', 'Your Detonations deal {v}% more damage.', [12, 18, 28, 45], {key: 'detonate'}),
  N('surprise', 'Surprise', 'Your Ambushes deal {v}% more damage.', [15, 23, 35, 55], {key: 'veil'}),
  N('streetlight', 'Out of the Streetlight', 'You deal {v}% more damage while no foe is near you.', [12, 18, 28, 45]),
];
export const NIGHT_KNACKS = [same('underdog'), same('onetrack', {text: 'Your abilities deal {v}% more damage for each ability you have of your most common keyword. Only the first keyword on an ability card counts.'}),
  same('kickthem', {text: 'You deal {v}% more damage to foes below 30% HP.'}), same('notdone', {text: 'You deal {v}% more damage while you are below half HP.'}),
  same('thickofit', {text: 'You deal {v}% more damage for each foe near you, up to 10 foes.'}), same('grudge', {name: 'Old Scores'}),          // Grudge is what one side of Death Mark is called
  ...['trophies', 'elbowroom', 'bigeater', 'goodwork', 'breather', 'oneround', 'quickstudy', 'goodeye'].map(id => same(id)), ...OWN];
// Oathless's: the shared ones, the three about a kind of ability, and one for each power. Left out because it is always the same: Jack of All Trades
const OWN2 = [
  N('firmgrip', 'Firm Grip', 'Your Cuts deal {v}% more damage.', [10, 15, 23, 38], {key: 'cut'}),
  N('indigestion', 'Indigestion', 'Your bites and Counters deal {v}% more damage.', [20, 30, 45, 75], {key: 'devour'}),
  N('fullspeed', 'Full Speed', 'You deal {v}% more damage while you Rush.', [10, 15, 23, 38], {key: 'rush'}),
];
const nights = id => NIGHT_KNACKS.find(k => k.id === id);
export const OATH_KNACKS = [...['underdog', 'onetrack', 'kickthem', 'notdone', 'thickofit', 'grudge', 'steadyhand', 'homework', 'sharpcorners', 'streetlight'].map(nights), same('impression', {text: 'You deal {v}% more damage to foes at full HP.'}),
  ...['trophies', 'elbowroom', 'bigeater', 'goodwork', 'breather', 'oneround', 'quickstudy', 'goodeye'].map(id => same(id)), ...OWN2];
export const KNACK = Object.fromEntries([...KNACKS, ...OWN, ...OWN2].map(k => [k.id, k]));
