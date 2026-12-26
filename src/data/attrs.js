// Powers: what a build is made of, for a fighter who has them (heroes.js, `attrs`). A stat card raises one, and an ability grows from the one or two it names in `scale`.
//   damage = what the ability has at its rank x (1 + the sum of weight x power / PER)
// so a rank is worth more the more of its power he has, and the other way round. A fighter without `attrs` has none of this.
//   id, name   what it is called                key    its keyword: its card only comes up once he has that one (none: always)
//   icon       the keyword whose sign it wears, if not its own key          text   what it does besides damage, and when it counts in full (also: {keyword: more}, once he has that one)
//   base       what he starts with              step   what one Common stat card adds            rarity   how often its card comes up (100: as often as an ability)
//   live(w, n) how much of his n points counts right now, if that depends on how he plays. Looked at four times a second
// On an ability, a side of its rank 3 choice or an Unleashed form:  scale: {knife: 1, slash: .5}, or `best` for whichever is highest. A side's takes the ability's place, a form's comes on top
//   (a form's may be a function of the other keyword in the link that did it).
// On a Boon or an Augment:  attr: {knife: 20, slash: -10} · turn: {from, to, share}: that share of one counts as the other too. On a Knack:  attr: {knife: 1}, times its number
export const PER = 50;
export const attrStats = attrs => attrs.map(a => ({id: a.id, name: a.name, text: `+${a.step} ${a.name}`, max: a.max || 99, rarity: a.rarity ?? 100, key: a.key, attr: a}));
