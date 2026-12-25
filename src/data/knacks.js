// Rarity. The same card can come up Common, Uncommon, Rare or Legendary: a higher one has bigger numbers, and does nothing else that is new.
export const TIERS = ['Common', 'Uncommon', 'Rare', 'Legendary'];
// What a level-up deals (offers.js, deal). Each slot first draws a kind of card, then a card of that kind, then how rare it is.
//   kinds   how often each kind comes up: a rank for an ability he has, a fresh ability, a stat, a knack, or an ability from outside his build
//   early   how much likelier a fresh ability is until he has his opening     again   what is left of a kind's chance once it is on this screen
//   after   a kind's chance after a screen that had it     wait, most   how that chance grows with every screen without it, and where it stops
//   own, far   the odds of the four rarities, for what fits his build and for what comes from outside it
//   luck    how much likelier Rare and Legendary get, each by its own share, with every screen that had neither. It starts again when one comes up
//   ranks, start, boost, stat   what the four rarities are worth: ranks for an ability he has, the rank a fresh one starts at, extra damage for that ability, how many times a stat counts
export const DEAL = {kinds: {rank: 3, fresh: 2.5, stat: 2, knack: 2.5, far: 1.5}, early: 4, again: .4, after: .7, wait: 1.4, most: 2.5, own: [.52, .3, .14, .04], far: [.25, .37, .28, .1], luck: .25,
  ranks: [1, 1, 2, 2], start: [1, 1, 2, 3], boost: [0, .2, .3, .6], stat: [1, 2, 3, 5]};
// Knacks: small things that suit many builds. One of each at most. {v} in a text is the number, by rarity.
//   tag   he must have an ability with this tag      key   he must have this keyword      many   how many abilities he must have
const N = (id, name, text, v, o) => ({id, name, text, v, ...o});
export const KNACKS = [
  N('underdog', 'Underdog', 'Your lowest-ranked ability does {v}% more damage.', [50, 75, 100, 160], {many: 3}),
  N('jack', 'Jack of All Trades', 'Your abilities do {v}% more damage for each different keyword you have.', [3, 5, 7, 12]),
  N('onetrack', 'One-Track Mind', 'Your abilities do {v}% more damage for each ability you have of your most common keyword.', [3, 5, 7, 12], {many: 3}),
  N('kickthem', "Kick Them When They're Down", 'Your attacks do {v}% more damage to foes under 30% health.', [20, 30, 45, 75]),
  N('impression', 'First Impression', 'Your attacks do {v}% more damage to foes at full health.', [25, 40, 60, 100]),
  N('notdone', 'Not Done Yet', 'While you are under half health, your attacks do {v}% more damage.', [15, 25, 40, 65]),
  N('thickofit', 'Thick of It', 'Your attacks do {v}% more damage for each foe close to you, up to 10 foes.', [1, 1.5, 2.5, 4]),
  N('brass', 'Brass Knuckles', 'Your Melee attacks do {v}% more damage.', [12, 18, 28, 45], {tag: 'melee'}),
  N('goodarm', 'Good Arm', 'Your Projectile attacks do {v}% more damage.', [12, 18, 28, 45], {tag: 'proj'}),
  N('shoulders', 'Wide Shoulders', 'Your Cleave attacks do {v}% more damage.', [8, 12, 18, 30], {tag: 'cleave'}),
  N('roughedges', 'Rough Edges', 'Your Physical attacks do {v}% more damage.', [8, 12, 18, 30], {tag: 'phys'}),
  N('wiring', 'Bad Wiring', 'Your Shock attacks do {v}% more damage.', [12, 18, 28, 45], {tag: 'shock'}),
  N('grudge', 'Grudge', 'Bosses take {v}% more damage from everything you do.', [10, 15, 23, 38]),
  N('trophies', 'Trophy Hunter', 'Every boss you kill from now on gives your abilities {v}% more damage, for the rest of the run.', [1.5, 2, 3, 5]),
  N('elbowroom', 'Elbow Room', 'When a foe hurts you, everyone close to you is pushed away and stunned for {v} seconds.', [.5, .8, 1.2, 2]),
  N('bigeater', 'Big Eater', 'Food from street lamps heals {v} more health.', [20, 30, 45, 80]),
  N('goodwork', 'Good Work', 'You heal {v} health for every 100 foes you kill.', [2, 3, 5, 8]),
  N('breather', 'Breather', 'When nothing has hurt you for 5 seconds, you heal {v} health a second until something does.', [.8, 1.2, 1.8, 3]),
  N('oneround', 'One More Round', 'Once a run, a killing blow leaves you standing with {v}% of your health.', [20, 35, 50, 100]),
  N('quickstudy', 'Quick Study', 'You get {v}% more XP.', [6, 9, 14, 24]),
  N('goodeye', 'Good Eye', 'You get {v} more rerolls.', [2, 3, 4, 7]),
  N('weakspots', 'Weak Spots', 'Your Shatters do {v}% more damage.', [15, 23, 35, 55], {key: 'crack'}),
  N('kindling', 'Dry Kindling', 'Foes you Charge burn {v}% harder, and Overloads do {v}% more damage.', [15, 23, 35, 55], {key: 'charge'}),
  N('hardstreet', 'Hard Street', 'Crashes do {v}% more damage.', [15, 23, 35, 55], {key: 'launch'}),
  N('foundations', 'Bad Foundations', 'Quakes do {v}% more damage.', [12, 18, 28, 45], {key: 'tremor'}),
  N('packedin', 'Packed In', 'When you Crush your Pile, it takes {v}% more damage.', [15, 23, 35, 55], {key: 'pile'}),
  N('shortfuse', 'Short Fuse', 'Your Force bar fills {v}% faster.', [15, 25, 40, 70], {key: 'force'}),
];
export const KNACK = Object.fromEntries(KNACKS.map(k => [k.id, k]));
