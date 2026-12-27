// Gear: what bosses drop, what it does, and which tiers this map can drop.
// A piece is plain data, so it can be kept: {id, slot, base, rar, mods: {stat: number}, named?}. `mods` is everything it adds; a named piece also has a rule of its own (src/sim/gear.js).
export const SLOTS = ['chest', 'amulet', 'ring'], SLOT = {chest: 'Chest armor', amulet: 'Amulet', ring: 'Ring'};
export const RARITY = [{id: 'common', name: 'Common', color: '#c8ccd4'}, {id: 'magic', name: 'Magic', color: '#6ea8ff'}, {id: 'rare', name: 'Rare', color: '#ffe066'}, {id: 'low', name: 'Profane D', color: '#ff3b4f'}, {id: 'low', name: 'Profane C', color: '#ff3b4f'}];
// the loot of the one map there is, an early one. The numbers are chances out of 100 for each tier above, in order.
// Higher tiers are for later maps, which would each get a table like this one.
export const LOOT = {
  odds: [40, 33, 17, 6, 4], goliath: [0, 0, 65, 20, 15],
  sure: ['reaverLord', 'houndLord', 'bruteLord', 'bloomQueen'], other: .15          // these four always drop a piece; any other boss does this often
};
// what a number does, as the card says it
export const STAT = {
  hp: v => `+${v} max HP`, take: v => `Hits deal ${v}% less damage to you`, regen: v => `You heal ${v} HP a second`, move: v => `You walk ${v}% faster`,
  dmg: v => `Your abilities deal ${v}% more damage`, cdr: v => `Your abilities recharge ${v}% faster`, xp: v => `You get ${v}% more XP`
};
export const BASE = {
  coat: {slot: 'chest', name: 'Oilcloth Coat', mods: {move: 6}}, mail: {slot: 'chest', name: 'Chainlink Mail', mods: {take: 6}}, plate: {slot: 'chest', name: 'Boiler Plate', mods: {hp: 20}},
  charm: {slot: 'amulet', name: 'Bottlecap Charm', mods: {xp: 10}}, talisman: {slot: 'amulet', name: 'Bolt Talisman', mods: {hp: 16}}, idol: {slot: 'amulet', name: 'Twine Idol', mods: {dmg: 7.5}},
  band: {slot: 'ring', name: 'Washer Band', mods: {dmg: 7.5}}, signet: {slot: 'ring', name: 'Tin Signet', mods: {cdr: 6}}, loop: {slot: 'ring', name: 'Knotted Loop', mods: {regen: .4}}
};
// what a Magic piece adds one of and a Rare one two of, from the lowest to the highest number
export const ROLLS = {hp: [8, 20], take: [3, 4.5], regen: [.2, .4], move: [3, 6], dmg: [5, 10], cdr: [4, 6], xp: [6, 10]}, POOL = {chest: ['hp', 'take', 'regen', 'move'], amulet: ['dmg', 'cdr', 'hp', 'regen', 'xp'], ring: ['dmg', 'cdr', 'hp', 'regen', 'xp']};
// The numbers of the rules, so the cards and src/sim/gear.js can't disagree
export const G = {
  rainslick: {safe: 1}, rivetrow: {r: 150, pow: 6}, stitchwork: {part: 25, over: 6}, caisson: {every: 40},
  lostfare: {odds: 10, times: 3}, razorsshare: {below: 6}, fogbell: {r: 320, stun: 3, boss: 1, every: 60}, filament: {odds: 10, n: 2, r: 200, part: 40, rate: 4},
  drizzle: {low: 2}, stamp: {every: 15}, mooringloop: {}, somewhere: {odds: 10, part: 15, r: 110, rate: 4}
};
// what every Profane piece adds on top of its own numbers, by tier, so that it beats a Rare one: Rare has two more numbers instead of a rule
const TOP = {3: {hp: 10, dmg: 6}, 4: {hp: 16, dmg: 10}};
const n = (id, name, rar, base, more, text) => { const mods = {...BASE[base].mods}; for (const [k, v] of Object.entries(more)) mods[k] = +((mods[k] || 0) + v).toFixed(2); for (const [k, v] of Object.entries(TOP[rar])) mods[k] = +((mods[k] || 0) + v).toFixed(2); return {id, name, rar, base, slot: BASE[base].slot, mods, text}; }, D = 3, C = 4;
export const NAMED = Object.fromEntries([
  n('rainslick', 'Rainslick', D, 'coat', {hp: 16}, `After a hit costs you HP, nothing can hit you for ${G.rainslick.safe} second. Without this it is half a second.`),
  n('rivetrow', 'Rivet Row', D, 'plate', {hp: 20}, `When a hit costs you HP, every foe within ${G.rivetrow.r} takes 63 damage. This grows by ${1.5 * G.rivetrow.pow} for each level you gain.`),
  n('stitchwork', 'Stitchwork', C, 'mail', {hp: 20}, `When a hit costs you HP, you heal ${G.stitchwork.part}% of what it cost over the next ${G.stitchwork.over} seconds.`),
  n('caisson', 'The Bosun\'s Caisson', C, 'plate', {hp: 20}, `The next hit on you costs no HP. This is ready when a run starts, and again ${G.caisson.every} seconds after each hit it stops.`),
  n('lostfare', 'Lost Fare', D, 'charm', {hp: 16}, `Each foe you kill has a ${G.lostfare.odds}% chance to drop ${G.lostfare.times} times its XP.`),
  n('razorsshare', 'Razor\'s Share', D, 'talisman', {dmg: 7.5}, `When you damage a foe and it has less than ${G.razorsshare.below}% of its HP left, it dies. Bosses and Goliath don't.`),
  n('fogbell', 'Fogbell', C, 'idol', {hp: 20}, `When a hit leaves you below half your max HP, every foe within ${G.fogbell.r} is stunned for ${G.fogbell.stun} seconds, bosses for ${G.fogbell.boss}, Goliath not at all. At most once every ${G.fogbell.every} seconds.`),
  n('filament', 'Archlight Filament', C, 'charm', {cdr: 6}, `Each time you damage a foe, there is a ${G.filament.odds}% chance to arc to the ${G.filament.n} other foes nearest to it within ${G.filament.r}, for ${G.filament.part}% of that damage each. Damage from your gear doesn't arc. At most ${G.filament.rate} times a second.`),
  n('drizzle', 'Drizzle', D, 'band', {regen: .8}, `While you are below half your max HP, this ring heals ${G.drizzle.low} HP a second instead.`),
  n('stamp', 'Stationmaster\'s Stamp', D, 'signet', {hp: 20}, `Every ${G.stamp.every} seconds, the ability of yours with the longest wait left is ready at once. If none is waiting then, the next one that has to wait is. Abilities that are still going don't count, and neither does Oathless's Wrong One.`),
  n('mooringloop', 'Mooring Loop', C, 'loop', {hp: 16, take: 6}, 'Foes pressing against you don\'t slow you down.'),
  n('somewhere', 'Somewhere to Be', C, 'band', {cdr: 6}, `Each foe you kill has a ${G.somewhere.odds}% chance to burst. The burst deals ${G.somewhere.part}% of that foe's max HP to every foe within ${G.somewhere.r}. Foes killed by a burst don't burst. At most ${G.somewhere.rate} bursts a second.`)
].map(x => [x.id, x]));
export const nameOfGear = it => (NAMED[it.named] || BASE[it.base]).name;
export const linesOf = it => Object.entries(it.mods).map(([k, v]) => STAT[k](v));
// whatever was kept may be old or broken: is this still a piece of gear?
export const isGear = it => !!it && typeof it === 'object' && typeof it.id === 'string' && !!BASE[it.base] && BASE[it.base].slot === it.slot && !!RARITY[it.rar] && !!it.mods && Object.entries(it.mods).every(([k, v]) => STAT[k] && Number.isFinite(v)) && (it.rar < D ? !it.named : NAMED[it.named]?.rar === it.rar);
// a named piece is always as its table says now, however long ago it was found
export const fresh = it => it.named ? {...it, mods: NAMED[it.named].mods} : it;
