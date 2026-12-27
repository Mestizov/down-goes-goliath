import {KNACKS as MORE} from './more.js';
// Rarity. The same card can come up Common, Uncommon, Rare or Legendary: a higher one has bigger numbers, and does nothing else that is new.
export const TIERS = ['Common', 'Uncommon', 'Rare', 'Legendary'];
// What a level-up deals (offers.js, deal). Each slot first draws a kind of card, then a card of that kind, then how rare it is.
//   kinds   how often each kind comes up: a rank for an ability he has, a fresh ability, a stat, a knack, or an ability from outside his build. Knacks come only once he has his opening. At 7 a run shows about 11 of them; at 2.5 it was 2 to 6 of about 50, so nobody ever met most of them
//   early   how much likelier a fresh ability is until he has his opening     again   what is left of a kind's chance once it is on this screen
//   after   a kind's chance after a screen that had it     wait, most   how that chance grows with every screen without it, and where it stops
//   own, far   the odds of the four rarities, for what fits his build and for what comes from outside it
//   luck    how much likelier Rare and Legendary get, each by its own share, with every screen that had neither. It starts again when one comes up
//   ranks, start, boost, stat   what the four rarities are worth: ranks for an ability he has, the rank a fresh one starts at, extra damage for that ability, how many times a stat counts
//   wants   how likely a stat his abilities grow from is to come up, against its rarity: the first number if none of his ranks grow from it, both together if all of them do
//   aug     how likely an Augment is to come up, by its own fixed rarity (augments.js, RARE)
export const DEAL = {wants: [.4, 1.6], kinds: {rank: 3, fresh: 2.5, stat: 2, knack: 7, far: 2.2}, early: 4, again: .4, after: .7, wait: 1.4, most: 2.5, own: [.52, .3, .14, .04], far: [.25, .37, .28, .1], luck: .25,
  ranks: [1, 1, 2, 2], start: [1, 1, 2, 3], boost: [0, .2, .3, .6], stat: [1, 2, 3, 5], aug: [1, .75, .5, .3]};
// Talus's and Oathless's: adapting to the cards should win more than a plan made before the run. Ranking up what he starts with and two more abilities was enough, so nothing made a player use what turned up
//   each   rank cards come this often for every ability that can still go up, and at most as often as kinds.rank: a small build sees few of them
//   first  and the ability he starts with, which every plan can count on, counts this much of one          start   a rarer new ability comes at a higher rank, so it can be worth changing course for
const WIDE = {each: 1, first: .1, start: [1, 2, 3, 4]};
export const OATH_DEAL = {...DEAL, ...WIDE};
// Talus's six stats are what his builds are made of, so they come up more often for him
export const TALUS_DEAL = {...DEAL, ...WIDE, wants: [.5, 1], kinds: {...DEAL.kinds, stat: 3, far: 2.9, both: 2.5}};
export const HARD_DEAL = {...TALUS_DEAL, each: 1.5};
// Nightveil's: more stats, because that is where the powers come from (attrs.js)
export const NIGHT_DEAL = {...DEAL, kinds: {...DEAL.kinds, stat: 3.4}};
// Knacks: small things that suit many builds. One of each at most. {v} in a text is the number, by rarity.
//   needs   he must have one of these abilities or Arts      sends   something of his must send out Afterimages (Oathless)
//   the last part of Talus's list works on his six stats (ways.js)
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
  // about his stats (ways.js).   adds, cost: a lot of one stat, for something else      ease: the stat counts in full more easily      turn: part of one stat counts as another too
  N('allfists', 'Nothing but Fists', '+{v} Fists, but your AoE is 8% smaller.', [14, 20, 28, 42], {key: 'crack', attr: {fists: 1}, cost: {area: -.08}}),
  N('bothends', 'Burn Both Ends', '+{v} Heat, but you lose 20 max HP.', [14, 20, 28, 42], {key: 'charge', attr: {heat: 1}, cost: {hp: -20}}),
  N('allarm', 'All Arm, No Chin', '+{v} Throw, but you take 8% more damage.', [14, 20, 28, 42], {key: 'launch', attr: {throw: 1}, cost: {hurt: .08}}),
  N('heavyboots', 'Heavy Boots', '+{v} Weight, but you walk 8% slower.', [14, 20, 28, 42], {key: 'tremor', attr: {weight: 1}, cost: {speed: -.08}}),
  N('comecloser', 'Come Closer', '+{v} Grip, but you lose 20 max HP.', [14, 20, 28, 42], {key: 'pile', attr: {grip: 1}, cost: {hp: -20}}),
  N('badblood', 'Bad Blood', '+{v} Spite, but you heal 20% less from everything.', [14, 20, 28, 42], {key: 'force', attr: {spite: 1}, cost: {heal: -.2}}),
  N('longerarms', 'Longer Arms', 'Your Fists count in full from {v}% further away.', [30, 45, 65, 100], {key: 'crack', ease: 'fists'}),
  N('warmengine', 'Warm Engine', 'Your Heat keeps counting in full for {v} seconds after you stop.', [1, 1.5, 2.5, 4], {key: 'charge', ease: 'heat'}),
  N('eyesclosed', 'Eyes Closed', 'Foes can get {v}% closer before your Throw drops.', [20, 30, 40, 60], {key: 'launch', ease: 'throw'}),
  N('slowtoleave', 'Slow to Leave', 'Your Weight keeps counting in full for {v} seconds after you start walking.', [1, 1.5, 2, 3], {key: 'tremor', ease: 'weight'}),
  N('smallcrowd', 'Small Crowd', 'Your Grip counts in full with {v} fewer foes close to you.', [2, 3, 4, 6], {key: 'pile', ease: 'grip'}),
  N('thinskin', 'Thin Skin', 'Your Spite counts in full at {v}% HP or less, instead of 40%.', [50, 58, 66, 80], {key: 'force', ease: 'spite'}),
  N('rollingstart', 'Rolling Start', '{v}% of your Heat also counts as Throw.', [30, 45, 65, 100], {turn: ['heat', 'throw']}),
  N('dugin', 'Dug In', '{v}% of your Weight also counts as Grip.', [30, 45, 65, 100], {turn: ['weight', 'grip']}),
  N('fightdirty', 'Fight Dirty', '{v}% of your Spite also counts as Fists.', [30, 45, 65, 100], {turn: ['spite', 'fists']}),
  N('bodyslam', 'Body Slam', '{v}% of your Grip also counts as Weight.', [30, 45, 65, 100], {turn: ['grip', 'weight']}),
  N('wildswing', 'Wild Swing', '{v}% of your Throw also counts as Spite.', [30, 45, 65, 100], {turn: ['throw', 'spite']}),
  N('hotfists', 'Hot Fists', '{v}% of your Fists also counts as Heat.', [30, 45, 65, 100], {turn: ['fists', 'heat']}),
  ...MORE,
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
  // ── the second big batch, 26 December 2026
  N('sharpeye', 'Sharp Eye', 'You deal {v}% more damage to a foe with no other foe next to it.', [15, 23, 35, 55]),
  N('patienthand', 'Patient Hand', 'An ability deals {v}% more damage if it was ready for at least 1 second before you used it.', [12, 18, 28, 45], {many: 2}),
  N('tailored', 'Tailored', 'Your highest-ranked ability deals {v}% more damage for each Boon you have with the first keyword on that ability\'s card.', [3, 5, 7, 12], {many: 2}),
  N('trademark', 'Trademark', 'Boons made for one ability come up {v}% more often.', [60, 90, 130, 200], {many: 2}),
  N('deepsleeves', 'Deep Sleeves', 'Your Knives fly {v}% further.', [15, 22, 33, 55], {key: 'knife'}),
  N('cleanedge', 'Clean Edge', 'A Slash that hits only 1 foe deals {v}% more damage.', [20, 30, 45, 75], {key: 'slash'}),
  N('longerleash', 'Longer Leash', 'Your Shadows last {v} seconds longer.', [.5, .8, 1.2, 2], {key: 'shadow'}),
  N('goodmemory', 'Good Memory', 'Your Marks store {v}% more of the damage the foe takes.', [4, 6, 9, 15], {key: 'mark'}),
  N('widerblast', 'Bigger Mess', 'Your Detonations have a {v}% bigger AoE.', [10, 15, 23, 38], {key: 'detonate'}),
  N('softsteps', 'Soft Steps', 'You walk {v}% faster while you are Veiled and for 2 seconds after.', [12, 18, 28, 45], {key: 'veil'}),
  N('firstinline', 'First in Line', 'Your first Ambush in each Veil deals {v}% more damage.', [40, 60, 90, 150], {key: 'veil'}),
  N('wronglead', 'Wrong Lead', 'You deal {v}% more damage to foes that are going for a Shadow instead of you.', [15, 23, 35, 55], {key: 'shadow', lure: true}),
  N('paidinfull', 'Collected Debts', 'You heal {v} HP when a Marked boss dies.', [12, 18, 28, 45], {key: 'mark'}),
  N('emptystreet', 'Empty Street', 'While fewer than 10 foes are on screen, your abilities are ready {v}% sooner. Abilities that have no wait between uses get nothing from this.', [15, 23, 35, 55]),
  N('lookbothways', 'Look Both Ways', 'Your Trap abilities have a {v}% bigger AoE.', [10, 15, 23, 38], {type: 'trap'}),
  N('insidejob', 'Inside Job', 'You deal {v}% more damage to foes that are stunned, slowed or pinned.', [12, 18, 28, 45]),
  N('lastpage', 'Last Page', 'You deal {v}% more damage to Goliath for each boss you killed before Goliath.', [2, 3, 5, 8]),
];
export const NIGHT_KNACKS = [same('underdog'), same('onetrack', {text: 'Your abilities deal {v}% more damage for each ability you have of your most common keyword. Only the first keyword on an ability card counts.'}),
  same('kickthem', {text: 'You deal {v}% more damage to foes below 30% HP.'}), same('notdone', {text: 'You deal {v}% more damage while you are below half HP.'}),
  same('thickofit', {text: 'You deal {v}% more damage for each foe near you, up to 10 foes.'}), same('grudge', {name: 'Old Scores'}),          // Grudge is what one side of Death Mark is called
  ...['trophies', 'elbowroom', 'bigeater', 'goodwork', 'breather', 'oneround', 'quickstudy', 'goodeye'].map(id => same(id)), ...OWN];
// Oathless's: the shared ones, the three about a kind of ability, one for each power, and fifteen about feet, the sword and single abilities. Left out because it is always the same: Jack of All Trades
const OWN2 = [
  N('firmgrip', 'Firm Grip', 'Your Cuts deal {v}% more damage.', [10, 15, 23, 38], {key: 'cut'}),
  N('indigestion', 'Indigestion', 'Your Counters and the sword\'s own bites deal {v}% more damage. Bites from Wolf Trap and from wolves don\'t count.', [20, 30, 45, 75], {key: 'devour'}),
  N('fullspeed', 'Full Speed', 'You deal {v}% more damage while you Rush.', [10, 15, 23, 38], {key: 'rush'}),
  N('secondlook', 'Second Look', 'Your Afterimages deal {v}% more damage.', [15, 23, 35, 55], {key: 'image', sends: true}),
  // feet
  N('lightstep', 'Light Step', 'Your Dashes go {v}% further.', [15, 22, 33, 55], {key: 'image', needs: ['walkpast', 'zigzag', 'wrongone']}),
  N('quickfeet', 'Quick Feet', 'Your Dashes are ready {v}% sooner.', [8, 12, 18, 30], {key: 'image', needs: ['walkpast', 'zigzag']}),
  N('runout', 'Run It Out', 'When a Rush ends, all your abilities that are not ready yet have {v}% less time to wait.', [15, 23, 35, 55], {key: 'rush'}),
  N('longroad', 'Long Road', 'You get {v}% more XP while you Rush.', [10, 15, 23, 38], {key: 'rush'}),
  // the sword
  N('longtable', 'Long Table', 'The sword is ready to Devour {v}% sooner.', [6, 9, 14, 24], {key: 'devour'}),
  N('secondserving', 'Second Serving', 'Each Counter heals you for {v} HP.', [1, 1.5, 2.5, 4], {key: 'devour'}),
  N('bristle', 'Bristle', 'For 4 seconds after the sword Devours a hit, foes deal {v}% less damage to you.', [15, 23, 35, 55], {key: 'devour'}),
  N('coldedge', 'Cold Edge', 'After 8 seconds without losing HP, your Cuts deal {v}% more damage until you lose HP again.', [15, 23, 35, 55], {key: 'cut'}),
  N('wolfsshare', "Wolf's Share", 'Your wolves deal {v}% more damage.', [20, 30, 45, 75], {key: 'rush', needs: ['loosethepack', 'theycome', 'huntingparty', 'calltheothers']}),
  // one ability, or how the abilities take turns
  N('practice', 'Practice', 'Your highest-ranked ability deals {v}% more damage.', [12, 18, 28, 45], {many: 2}),
  N('oldhabits', 'Old Habits', 'From now on, each rank you give an ability also makes it deal {v}% more damage.', [6, 9, 14, 24], {climbs: true}),
  N('neversame', 'Never the Same Twice', 'An ability deals {v}% more damage if the ability that went off before it was of another kind (Attack, Trap or Defense).', [10, 15, 23, 38], {many: 3}),
  N('stayonit', 'Stay on It', 'Each hit on a boss makes your next hits on that boss deal {v}% more damage, up to 10 times. The bonus starts over when you hit another boss, or after 3 seconds without hitting that boss.', [1.5, 2, 3, 5]),
  N('farside', 'The Far Side', 'You deal {v}% more damage to foes that are too far away for First Cut to reach.', [12, 18, 28, 45]),
];
const nights = id => NIGHT_KNACKS.find(k => k.id === id);
export const OATH_KNACKS = [...['underdog', 'onetrack', 'kickthem', 'notdone', 'thickofit', 'grudge', 'steadyhand', 'homework', 'sharpcorners', 'streetlight'].map(nights), same('impression', {text: 'You deal {v}% more damage to foes at full HP.'}),
  ...['trophies', 'elbowroom', 'bigeater', 'goodwork', 'breather', 'oneround', 'quickstudy', 'goodeye'].map(id => same(id)), ...OWN2];
export const KNACK = Object.fromEntries([...KNACKS, ...OWN, ...OWN2].map(k => [k.id, k]));
