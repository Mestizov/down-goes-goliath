# Rue: what is Cinderia's and what is ours

Rue (also Lou or Lu, 露, ルー) is the starting character of Cinderia by MyACG Studio, in Early Access on Steam since 30 March 2026. She is rebuilt here to be tested against Talus and Nightveil. Her kit is copied as closely as public sources allow. Her drawings, model, icons and effects are our own, and no art or sound of Cinderia is used.

No public source has a full table of her numbers. Three labels say where each one comes from:

- **A**: a guide written by a player, a review or Steam's own patch notes.
- **B**: cinderia.wiki. It contradicts itself in places, so check these in the game when you can.
- **C**: an estimate of ours.

Everything is in `src/data/rue.js`. Damage is shown at level 1.

## How she works

| What | Here | From |
|---|---|---|
| Five-hit combo, thrown knives, Energy, fast and frail | the same | A |
| Three Magic Cards, each upgraded three times, left or right | the same | A |
| With three cards held, new ones become upgrades. Cards cannot be swapped | the same | A |
| Embers: any number, 10 to 50 Erosion each | the same | A |
| At 100 Erosion: a random curse for the run, and the rest carries over | the same | A |
| 8 to 10 Embers a run | 10, on levels 3 to 21 | A |
| One dash to begin with | the same | A |
| Extra damage from behind | 30% | A that it exists, C for the number |
| Strength, Agility (critical hits, attack speed), Spirit (Energy, cooldowns) | the same three, and health, armor and speed beside them | A for what they do, C for the numbers |
| Rerolls lean towards what you have not seen (since 0.6.5) | the same | A |
| Realm of Desire: grow stronger or lift a curse | what the Herald drops | A |

## Numbers we had to choose (all C)

Health 130. Energy 6, returning 0.8 a second. Speed 10% above the others. Five blows of 14, 14, 16, 20 and 32. Knives of 30 for 1 Energy (the cost is B). Critical hits 5%, for 1.75 times the damage. Broken armor: 25% more damage taken. A stack of Poison deals 1 a second for 6 seconds, and a Wound 3. A dash returns after 2.6 seconds. Three options on every screen. No source gives the chances of being offered a card, so new cards are all equally likely, and an upgrade is 1.6 times as likely as a new card.

## Magic Cards

The two branches of the first upgrade are B for the first five cards below. The second upgrade is C everywhere. The third is C unless the table says otherwise.

| Card | Sourced | Ours |
|---|---|---|
| Shadow Raid | B: 0 Energy, 50 six times; 50% wider or 30% armor break | cooldown |
| Deadly Serial Stabs | B: 2 Energy, 4 stabs, kick 70, 50 around, 4 Energy back; 2 more stabs or a 1.5 s stun | damage of a stab (24), cooldown |
| Chain Prison Curse | B: 3 Energy, 70, chained for 5 s; 2 s longer or 2 more foes | how many foes (5), cooldown |
| Claw Hook | B: 2 Energy, 30, stun 1 s, spin 45; 0.5 s longer or 40% further | cooldown |
| Boomerang Blade | B: 2 Energy, 3 blades for 4 s; 2 s longer or armor break | damage (22), cooldown |
| Rapid Dagger Throw | A: the first left branch lets you throw without end if Energy comes back, the right one is about critical hits | every number |
| Poison Blade Rain | A: at level 4 it falls by itself when a knife is thrown, or every knife carries poison | every number |
| Fan of Knives | A: clears a very large area | every number |
| Poison Coating | A: blows add poison; the last upgrade is 12% more damage to poisoned foes | the other numbers |
| Predator's Hour | A: critical hits on marked foes; the same 12% | the other numbers |
| Shadow Clones | A: exists, and is much stronger at full level | every number |
| Smoke Bomb | A: hides you, and poisons those inside at full level | every number |
| Detonate Poison | A: exists | every number |

## Embers

| Ember | Sourced |
|---|---|
| Shadow Pursuit | A: 25%, 40 damage, 30 Erosion |
| Shadow Twin Strike | A: after the fourth blow, two shadows for 36, 45 Erosion |
| Shadow Thrower | A: 150%, knives cost 1 more |
| Adversity Fighter | A: 21% less damage for 3 s |
| Escape, Split, Throatseeker, Vital Strike, Heartpiercer, Poison Thrust, Flexible, Death Poison Fog | A: every number on the card, except how far the fog reaches |
| Shadow Summon, Poison Bomb Dash, Blade Wave Release, Hate Cohesion | B: chance and timing. The damage is C |
| Second Wind (a critical hit gives 1 Energy) | B. The limit of four a second is C |
| Left Behind, Ambush, Cross Slash, Wheel of Judgment | B for what they do. Ambush's 0.7 s is B, the damage of the others C |
| Unnerve, Evasion Instinct, Energy, Straight Throw, Charged Throw, Ricochet, Consecutive Thrusts, First Taste, Poisoned Knives, Throwing Fan, Lifesteal, Blood Price | named or described without numbers, so the numbers are C. Some of the English names are ours |

Only two Erosion values were found, 30 for Shadow Pursuit and 45 for Shadow Twin Strike. The rest are C, inside the sourced range of 10 to 50.

## Curses

Overthinking (cooldowns 20% longer) is A. Bosses hitting harder and taking more damage are A without numbers. The other five are C.

## What had to change to fit this game

- Cinderia is a room-by-room action game with a button for every attack. Here she attacks, throws and uses cards by herself, as Talus and Nightveil do. You walk and you dash. Until you first press dash she does it herself.
- Cinderia's power comes from gear and shops between rooms. Here every level adds 3% damage, and chests hold attributes.
- Cards come on even levels and Embers on odd ones.
- Bosses are not fooled by hiding, are never held in place, and are stunned for half a second at most, as with the other two fighters.

## Trying a build

Add these to the address: `?hero=rue&go&cards=rapid:LRL,fan&embers=critenergy,straight`. The letters after a card are its upgrades, left or right. The ids are in `src/data/rue.js`. `&at=420&level=20` starts at seven minutes, and `&god` cannot lose. Records are not saved in such a run.

## Sources

thegamer.com/cinderia-complete-guide-to-unlock-play-all-characters · steamcommunity.com/sharedfiles/filedetails/?id=3756529886 · steamcommunity.com/games/3214610/announcements/detail/787708395133075688 · wap.pp.cn/news/1149967.html · m.18183.com/gonglue/202604/8916443.html, 8916405, 8916426, 8916413 · note.com/pero_900666/n/n842a4187dac6 · note.com/kamioai/n/nc2a99d6a8232 · steam.itlibra.com/game/cinderia/guide/beginner · gameswiki.jp/2026/04/09/713 · gamemeca.com/en/view.php?gid=1773750 · taptap.cn/moment/761565701017174446 · 233leyuan.com/post-detail/2070389307759779840 · cinderia.wiki/skills and /characters
