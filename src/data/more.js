// Talus's bigger pool: 21 more abilities, 48 more Augments and 31 more Knacks (abilities.js, augments.js and knacks.js fold them in). What the abilities do is in sim/brawl.js, what the cards do in sim/brawlcards.js.
// He uses what is bolted to the street, and other people. A new card should change what his feet do or which foe matters, not be one more blast around him.
//   put     what the ability leaves on the street (sim/brawl.js, put): foes touch it, and some of it he can hit or kick
//   own     an Augment that belongs to one ability: it only comes up while he has that one, and once he has one of them the others come up more often (offers.js, OWN)
const A = (id, name, home, tags, shape, scale, o) => ({id, name, home, tags: tags.split(' '), type: tags, shape, scale, makes: [home], uses: [], needs: [], first: true, vs: null, ...o});
export const ABILITIES = [
  // ───────────── CRACK
  A('bobandweave', 'Bob and Weave', 'crack', 'melee phys', 'answers a hit', {fists: 1}, {first: false,
    text: '*You duck the next hit from a foe close to you*, take no damage and answer with {blows} punches. Each punch applies 1 Crack. Ready again after {cd} seconds.',
    base: {cd: 6, dmg: 34, blows: 4},
    r2: ['+1 punch, +25% damage', {blows: '+1', dmg: 1.25}], r4: ['+2 punches, +60% damage', {blows: '+2', dmg: 1.6}], r5: ['Ready 2 seconds sooner', {cd: '-2'}],
    a: {id: 'readhim', name: 'Read Him Like a Book', text: 'After you duck, *you deal 30% more damage to that foe* until it dies.'},
    b: {id: 'takeone', name: 'Take One, Give Five', text: 'You take half the damage instead of none, but *throw twice as many punches*.', scale: {fists: .6, spite: .6}}}),
  A('stopsign', 'Stop Sign', 'crack', 'melee cleave phys', 'swings a sign, then throws it', {fists: 1}, {
    text: 'Swings a street sign in a wide arc. Each swing applies 1 Crack. *After {n} swings the sign is bent and you throw it through the crowd* for double damage. Then you rip out a new sign.',
    base: {cd: 2.2, dmg: 17, r: 130, arc: 2.2, n: 5},
    r2: ['20% wider, +30% damage', {r: 1.2, dmg: 1.3}], r4: ['Twice the damage', {dmg: 2}], r5: ['*Every 4th swing goes all the way around you*', {}],
    a: {id: 'goodsign', name: 'Good Sign', text: 'The sign lasts twice as many swings, and *each swing with the same sign deals 5% more damage than the last*.'},
    b: {id: 'badsign', name: 'Bad Sign', text: 'The sign lasts only 3 swings, and *the sign you throw comes back to you*. On the way back, the sign hits every foe in its path again.', scale: {throw: 1}}}),
  A('manholecover', 'Manhole Cover', 'crack', 'proj phys', 'bounces off the edges of the screen', {fists: .5, throw: .6}, {through: true,
    text: 'Throws a manhole cover that *bounces off the edges of the screen for {life} seconds* and goes through every foe in its path. Each hit applies 1 Crack.',
    base: {cd: 6, dmg: 22, n: 1, life: 4, speed: 900, size: 26},
    r2: ['Lasts 2 seconds longer, +30% damage', {life: '+2', dmg: 1.3}], r4: ['Twice the damage, 25% bigger', {dmg: 2, size: 1.25}], r5: ['+1 manhole cover', {n: '+1'}],
    a: {id: 'headsup', name: 'Heads Up', text: '*If a cover comes back to you, you throw it again*, for 30% more damage, at the biggest crowd nearby. Up to 3 times for each cover.'},
    b: {id: 'offthearmor', name: 'Off the Armor', text: '*The cover also bounces off Armored foes and bosses*, and those hits deal triple damage.'}}),
  A('headbutt', 'Headbutt', 'crack', 'melee phys', 'the nearest foe', {fists: .8, spite: .5}, {
    text: 'Headbutts the nearest foe at very short range. Applies 2 Cracks and stuns the foe for 1 second, bosses for 0.25 seconds. *Each headbutt costs you 1 HP*, but never your last one.',
    base: {cd: 2.2, dmg: 80, range: 95, cracks: 2, tough: 1},
    r2: ['+40% damage', {dmg: 1.4}], r4: ['Twice the damage', {dmg: 2}], r5: ['*Deals double damage to Armored foes and bosses*', {tough: 2}],
    a: {id: 'thickskull', name: 'Thick Skull', text: 'A headbutt costs you no HP, and *you take 20% less damage for 2 seconds* after each one.', scale: {fists: .7, weight: .6}},
    b: {id: 'seesred', name: 'Sees Red', text: 'A headbutt costs you 3 HP instead of 1, and *deals 1% more damage for every 1% of your HP that is missing*.', scale: {fists: .6, spite: .8}}}),

  // ───────────── CHARGE
  A('loosecable', 'Loose Cable', 'charge', 'cleave shock', 'drags behind you', {heat: 1}, {
    text: '*A live cable drags behind you as you walk.* The cable whips from side to side when you turn, damages every foe it touches and applies 1 Charge, at most once every {gap} seconds for each foe.',
    base: {dmg: 6, len: 170, n: 1, gap: .5},
    r2: ['25% longer', {len: 1.25}], r4: ['Twice the damage, 25% longer', {dmg: 2, len: 1.25}], r5: ['*A second cable*', {n: '+1'}],
    a: {id: 'crackthewhip', name: 'Crack the Whip', text: '*Each time you turn by 45 degrees or more, the outer 30% of the cable deals triple damage* for 0.6 seconds.'},
    b: {id: 'tangledup', name: 'Tangled Up', text: '*Foes the cable touches are dragged along* for 1 second. Bosses are not.', scale: {grip: 1}}}),
  A('fusebox', 'Fuse Box', 'charge', 'cleave shock', 'a box that throws lightning', {heat: 1}, {put: true,
    text: 'Punches a fuse box out of the ground that stays for {life} seconds. Every second, *lightning jumps from it to a foe nearby and on to {n} more*, burning foes first. Each hit applies 2 Charge.',
    base: {cd: 7, dmg: 11, life: 6, n: 3, boxes: 1},
    r2: ['+2 jumps', {n: '+2'}], r4: ['Twice the damage, 2 seconds longer', {dmg: 2, life: '+2'}], r5: ['+1 fuse box', {boxes: '+1'}],
    a: {id: 'badconnection', name: 'Bad Connection', text: '*Walk into the fuse box to punch it again.* Each punch makes its lightning strike 5 times at once. At most once every 2 seconds.'},
    b: {id: 'closedcircuit', name: 'Closed Circuit', text: '*You deal 25% more damage while you stand near a fuse box.*'}}),
  A('jumpercables', 'Jumper Cables', 'charge', 'cleave shock', 'the highest-HP foes', {heat: .7, grip: .5}, {first: false,
    text: '*Clamps the {n} highest-HP foes near you together for {life} seconds.* Each clamped foe also takes {share}% of the damage the other clamped foes take. Every half second, each clamped foe takes damage and gets 1 Charge.',
    base: {cd: 6, dmg: 16, n: 2, life: 4, share: 40},
    r2: ['Clamps 3 foes', {n: '+1'}], r4: ['Each clamped foe takes 60% of the damage the others take instead of 40%. Lasts 1 second longer, +60% damage', {share: '+20', life: '+1', dmg: 1.6}], r5: ['Clamps 4 foes', {n: '+1'}],
    a: {id: 'shortcircuit', name: 'Short Circuit', text: '*Foes that stand between two clamped foes also take damage every half second* and get 1 Charge.'},
    b: {id: 'pulltheleads', name: 'Pull the Leads', text: 'When the clamps come off, *the clamped foes are pulled into each other* and stunned for 1 second. Bosses are only stunned, for 0.25 seconds.', scale: {grip: 1.1}}}),

  // ───────────── LAUNCH
  A('compactcar', 'Compact Car', 'launch', 'proj cleave phys', 'the biggest crowd far away', {throw: 1.1}, {put: true, through: true,
    text: '*Throws a car at a big crowd far away.* The car Launches every foe it lands on and stays there for {life} seconds. Walk into the car to kick it: the car then slides through every foe in its way.',
    base: {cd: 9, dmg: 95, r: 100, life: 6, n: 1},
    r2: ['+40% damage', {dmg: 1.4}], r4: ['Twice the damage, 20% wider', {dmg: 2, r: 1.2}], r5: ['You can kick each car twice', {n: '+1'}],
    a: {id: 'alarmgoesoff', name: 'Alarm Goes Off', text: '*While a car stands there, foes near it go for the car* instead of you. Bosses do not.'},
    b: {id: 'keysin', name: 'Keys in the Ignition', text: '*The car keeps rolling after it lands*, away from you, to the edge of the screen.', scale: {throw: .7, heat: .6}}}),
  A('volley', 'Volley', 'launch', 'melee proj phys', 'smacks foes far away', {throw: 1}, {through: true,
    text: 'Launches the nearest foe. When that foe comes down, *you smack it at the foe furthest away*. The smacked foe hits every foe on its way and Crashes where it lands.',
    base: {cd: 3.4, dmg: 26, n: 1, speed: 460},
    r2: ['+1 foe', {n: '+1'}], r4: ['Twice the damage', {dmg: 2}], r5: ['+1 foe, and smacked foes fly twice as fast', {n: '+1', speed: 2}],
    a: {id: 'serve', name: 'Serve', text: 'The Crash where the smacked foe lands *deals 15% more damage for each foe it hit on the way*.'},
    b: {id: 'setup', name: 'Set Up', text: '*Volley also smacks foes near you that another card Launched*, up to 4 a second.'}}),
  A('longtoss', 'Long Toss', 'launch', 'proj phys', 'the highest-HP foe', {throw: 1.2}, {through: true,
    text: '*Throws the lowest-HP foe near you at the highest-HP foe on screen.* The further the thrown foe flies, the more damage the throw deals: 3 times as much from a third of the screen away. The highest-HP foe then Crashes where it stands.',
    base: {cd: 4, dmg: 58, n: 1},
    r2: ['+40% damage', {dmg: 1.4}], r4: ['Twice the damage', {dmg: 2}], r5: ['Throws 2 foes', {n: '+1'}],
    a: {id: 'aimforthehead', name: 'Aim for the Head', text: '*The highest-HP foe is stunned for 1 second when the thrown foe hits it*, bosses for 0.3 seconds. For 3 seconds, the highest-HP foe also deals half damage to you.'},
    b: {id: 'skippingstones', name: 'Skipping Stones', text: '*The thrown foe skips off 3 foes on the way* and Launches each of the 3.', scale: {throw: .8, fists: .5}}}),
  A('hydrant', 'Hydrant', 'launch', 'cleave phys', 'water that throws foes', {throw: .7, weight: .5}, {put: true,
    text: 'Kicks the top off a hydrant under the biggest crowd. *For {life} seconds, the water Launches every foe that walks over it*, at most once every 2 seconds for each foe.',
    base: {cd: 7, dmg: 14, r: 66, life: 4, n: 1},
    r2: ['25% wider', {r: 1.25}], r4: ['Twice the damage, 1.5 seconds longer', {dmg: 2, life: '+1.5'}], r5: ['+1 hydrant', {n: '+1'}],
    a: {id: 'wetstreet', name: 'Wet Street', text: '*Foes near the water slide:* everything that knocks them back or Launches them sends them twice as far.'},
    b: {id: 'highpressure', name: 'High Pressure', text: '*The water also sprays sideways* and pushes foes into the biggest crowd nearby.'}}),

  // ───────────── TREMOR
  A('punchingbag', 'Punching Bag', 'tremor', 'melee cleave phys', 'the highest-HP foe', {weight: .7, fists: .5}, {
    text: 'Pulls the highest-HP foe near you close and strings it up for {life} seconds, so it can\'t move, then punches it 3 times. *Each time you hit the foe you strung up, it swings into the foes around it*. Those foes take the damage of Punching Bag plus {share}% of your hit, and get a Tremor. This happens up to 3 times a second. Bosses can still move.',
    base: {cd: 7, dmg: 15, r: 92, life: 5, n: 1, range: 260, share: 50},
    r2: ['+40% damage, 1 second longer', {dmg: 1.4, life: '+1'}], r4: ['Twice the damage', {dmg: 2}], r5: ['*Two punching bags*', {n: '+1'}],
    a: {id: 'goodform', name: 'Good Form', text: '*Every 5th hit on the foe you strung up lands twice.*'},
    b: {id: 'everybodylineup', name: 'Everybody Line Up', text: '*Foes near the one you strung up stop and wait* for as long as it hangs there. Bosses do not.', scale: {weight: .7, grip: .6}}}),
  A('expresstrain', 'Express Train', 'tremor', 'cleave shock', 'a line across the whole screen', {weight: 1}, {
    text: '*A train runs under the street, across the whole screen*, along the row with the most foes. The train damages every foe above it, applies Tremor and slows those foes by 40% for 1 second.',
    base: {cd: 8, dmg: 20, w: 60},
    r2: ['20% wider, +30% damage', {w: 1.2, dmg: 1.3}], r4: ['Twice the damage', {dmg: 2}], r5: ['*The train comes back 1.5 seconds later*', {}],
    a: {id: 'mindthegap', name: 'Mind the Gap', text: '*The train leaves a gap in the street for 4 seconds* that foes can\'t cross. Bosses can.'},
    b: {id: 'transferhere', name: 'Transfer Here', text: '*A second train crosses the first one.* Foes where the two trains cross are stunned for 1 second, bosses for 0.25 seconds.', scale: {weight: .7, throw: .6}}}),
  A('drumroll', 'Drumroll', 'tremor', 'melee cleave shock', 'pounds in front of you', {weight: 1.1}, {
    text: 'Pounds the ground in front of you and applies Tremor. *While you stand still, each blow comes 20% faster than the last*, up to 5 times as fast. Walking takes away all of that speed.',
    base: {cd: 1.4, dmg: 10, r: 84},
    r2: ['20% wider, +30% damage', {r: 1.2, dmg: 1.3}], r4: ['Twice the damage', {dmg: 2}], r5: ['Walking takes away only half of the speed', {}],
    a: {id: 'marchingband', name: 'Marching Band', text: '*Every 8th blow also hits in a long line in front of you* and knocks foes back.', scale: {weight: .7, throw: .6}},
    b: {id: 'keepthebeat', name: 'Keep the Beat', text: 'While Drumroll is at full speed (5 times as fast), *you take 25% less damage*.'}}),

  // ───────────── PILE
  A('headlock', 'Headlock', 'pile', 'melee phys', 'the highest-HP foe', {grip: 1}, {
    text: '*Holds the highest-HP foe near you under one arm for {life} seconds.* The foe you hold is in your Pile, takes damage every half second, and is also hit by every Melee attack of yours. The foes next to you take {share}% of all the damage the held foe takes. Bosses aren\'t held: they are stunned for 0.5 seconds and take one hit.',
    base: {cd: 6, dmg: 32, life: 3, n: 1, share: 40},
    r2: ['1 second longer, +30% damage', {life: '+1', dmg: 1.3}], r4: ['Twice the damage', {dmg: 2}], r5: ['*Holds one foe under each arm*', {n: '+1'}],
    a: {id: 'humanhelmet', name: 'Human Helmet', text: '*The foe you hold takes the next 2 hits meant for you.*'},
    b: {id: 'noogie', name: 'Noogie', text: '*The other foes in your Pile take 20% more damage* while you hold a foe in a Headlock.', scale: {grip: .7, fists: .5}}}),
  A('dumpster', 'Dumpster', 'pile', 'cleave phys', 'catches foes', {grip: 1}, {put: true,
    text: 'Drops a dumpster at the edge of the biggest crowd. *Foes that touch it are thrown in, up to {n}.* When the dumpster is full, or after {life} seconds, the lid slams: every foe inside takes damage and is Piled.',
    base: {cd: 8, dmg: 95, n: 8, life: 5, r: 54},
    r2: ['+3 foes', {n: '+3'}], r4: ['Twice the damage, +3 foes', {dmg: 2, n: '+3'}], r5: ['*The lid slams twice*', {}],
    a: {id: 'recycling', name: 'Recycling', text: '*Each foe that dies inside heals you for 1 HP*, up to 6 for each dumpster.'},
    b: {id: 'downhill', name: 'Downhill', text: '*A full dumpster rolls at the furthest crowd*, through every foe in its way, and spills the foes inside it there.', scale: {throw: 1}}}),
  A('suplex', 'Suplex', 'pile', 'melee cleave phys', 'the highest-HP foe', {grip: .7, weight: .5}, {
    text: '*Grabs the highest-HP foe near you and slams it down behind you.* That foe and the foes it lands on each take the damage of Suplex plus {share}% of the slammed foe\'s max HP, and are Piled. Bosses aren\'t lifted: they take double damage instead.',
    base: {cd: 4.5, dmg: 34, r: 92, share: 10},
    r2: ['+30% damage, 15% wider', {dmg: 1.3, r: 1.15}], r4: ['Twice the damage', {dmg: 2}], r5: ['Adds 15% of the slammed foe\'s max HP instead of 10%', {share: '+5'}],
    a: {id: 'germansuplex', name: 'German Suplex', text: '*You keep hold of the foe and slam it down again*, 3 slams in all. The later slams deal 60% of the damage.'},
    b: {id: 'offthetoprope', name: 'Off the Top Rope', text: '*You jump first* and land on the biggest crowd near you. Nothing can hurt you in the air.', scale: {grip: .6, throw: .6}}}),
  A('grouphug', 'Group Hug', 'pile', 'melee cleave phys', 'everybody close to you', {grip: 1}, {
    text: '*Grabs every foe within arm\'s reach and squeezes for {life} seconds.* They can\'t move or attack, take damage every 0.3 seconds and are Piled. Bosses take the damage but aren\'t held.',
    base: {cd: 6, dmg: 9, r: 104, life: 1.5},
    r2: ['20% wider, +30% damage', {r: 1.2, dmg: 1.3}], r4: ['Twice the damage', {dmg: 2}], r5: ['Squeezes 1 second longer', {life: '+1'}],
    a: {id: 'warmandfuzzy', name: 'Warm and Fuzzy', text: '*You heal 1 HP for every 3 foes you squeeze*, up to 6 HP.'},
    b: {id: 'popped', name: 'Popped', text: '*Foes that die in the hug fly out* at the nearest foes and deal 4 times the damage of a squeeze.', scale: {grip: .7, throw: .6}}}),

  // ───────────── FORCE
  A('talktrash', 'Talk Trash', 'force', 'cleave shock', 'makes them come to you', {spite: 1}, {
    text: '*Every foe near you comes straight at you for {life} seconds, 30% faster.* Those foes take {dmg} damage at once, and {more}% more damage from you while they come at you. Each of them gives you 1 Force, up to 10.',
    base: {cd: 8, dmg: 14, r: 260, life: 4, more: 12},
    r2: ['25% wider', {r: 1.25}], r4: ['Those foes take 20% more damage from you instead of 12%. Twice the damage at once', {more: '+8', dmg: 2}], r5: ['Ready 2 seconds sooner', {cd: '-2'}],
    a: {id: 'sayittomyface', name: 'Say It to My Face', text: '*The highest-HP foe near you takes twice as much of that extra damage.*', scale: {spite: .7, fists: .5}},
    b: {id: 'isthatall', name: 'Is That All You Got', text: '*Every 3rd time you use Talk Trash, you also get a Guard.* A Guard blocks one hit.'}}),
  A('seeingdouble', 'Seeing Double', 'force', 'melee phys', 'random foes close to you', {spite: 1.1}, {
    text: 'Swings wildly at {n} random foes close to you. *The lower your HP, the faster you swing*, up to 4 times as fast at 20% HP.',
    base: {cd: 2, dmg: 17, n: 4, range: 125},
    r2: ['+1 foe, +25% damage', {n: '+1', dmg: 1.25}], r4: ['Twice the damage', {dmg: 2}], r5: ['+3 foes', {n: '+3'}],
    a: {id: 'swingingatnothing', name: 'Swinging at Nothing', text: 'When fewer foes are close, *the punches that are left hit the same foe harder*: 30% more damage for each.', scale: {spite: .8, fists: .5}},
    b: {id: 'bloodinyoureyes', name: 'Blood in Your Eyes', text: '*You heal 1 HP for every 4 foes Seeing Double kills* while you are below half HP.'}}),
  A('walkitoff', 'Walk It Off', 'force', 'melee phys', 'takes the hit later', {spite: .6, weight: .6}, {quiet: true, unit: 'HP',
    text: '*{part}% of the damage you take is spread over the next {time} seconds* instead of hitting you at once. Each foe you kill takes {boost} HP off the damage that is still to come, at most {most} HP a second. While any damage is still to come, your Force bar never drains.',
    base: {boost: .4, most: .8, part: 35, time: 5},
    r2: ['Kills take off twice as much, up to 1.6 HP a second', {boost: 2, most: 2}], r4: ['Spreads 50% of the damage instead of 35%', {part: '+15'}], r5: ['Spreads the damage over 8 seconds', {time: '+3'}],
    a: {id: 'didntfeel', name: 'Didn\'t Feel a Thing', text: '*When you Burst, all the damage that is still to come is gone.*'},
    b: {id: 'useit', name: 'Use It', text: '*You deal 1% more damage for every 1 HP of damage still to come*, up to 50% more.'}}),
];
export const ULT = {
  bobandweave: {link: 'chiponshoulder', name: 'Can\'t Touch This', text: 'Once you duck, you *duck every hit from foes close to you for 2 seconds* and answer each one with punches.', set: {dmg: 1.4}},
  stopsign: {link: 'glassjaw', name: 'Road Closed', text: '*One sign in each hand:* you swing in front of you and behind you. When the signs bend, you throw both, and every foe the thrown signs hit is Launched.', set: {dmg: 1.2}},
  manholecover: {link: 'settling', name: 'Open Sewer', text: '*The covers never stop.* You can have 3 bouncing at once, and every foe they hit gets a Tremor.', set: {dmg: 1.5}},
  headbutt: {link: 'hardhead', name: 'Lights Out for Everybody', text: '*The foe you headbutt falls into the foes behind it.* Up to 8 of those foes take the same damage, are stunned and get the same Cracks.', set: {dmg: 1.3}},
  loosecable: {link: 'powersurge', name: 'Down Power Lines', text: '*4 cables, half again as long*, and every foe they touch gets a Tremor.', set: {n: '+2', len: 1.5}},
  fusebox: {link: 'boilingover', name: 'Whole Block Goes Dark', text: 'The lightning also *jumps to every burning foe on screen*. Each strike gives you 1 Force for every foe hit, up to 15.', set: {dmg: 1.2}},
  jumpercables: {link: 'huddled', name: 'Battery Pack', text: '*Clamps 10 foes*, and every one of them is Piled. Each takes 30% of what the others take.', set: {n: '+6', share: '-30', dmg: 1.8}},
  compactcar: {link: 'throwafit', name: 'Bus', text: '*You throw a bus.* The bus is three times as long as the car, and knocks aside every foe between you and the place where it lands.', set: {dmg: 2.5}},
  volley: {link: 'makeroom', name: 'Game, Set, Match', text: '*Every foe that lands near you is smacked away too*, up to 6 a second.', set: {dmg: 1.7}},
  longtoss: {link: 'airmail', name: 'Out of the Park', text: '*Every throw counts as thrown from as far away as possible*, and also hits every foe near the target.', set: {dmg: 1.3}},
  hydrant: {link: 'airmail', name: 'Water Main', text: '*The street bursts open in a line of 5 jets* for each hydrant, and burning foes in the water get 3 Charge.', set: {dmg: 1.2}},
  punchingbag: {link: 'settling', name: 'Heavy Bag', text: '*The foe you strung up hangs there until it dies or you leave it behind*, and takes 1% more damage for every hit on it so far, up to 100% more. That foe swings into others up to 6 times a second.', set: {dmg: 1.4}},
  expresstrain: {link: 'powersurge', name: 'Rush Hour', text: '*A train every 2 seconds*, each along the row with the most foes. Every train also applies 2 Charge.', set: {cd: .25, dmg: .7}},
  drumroll: {link: 'aftershocked', name: 'Solo', text: '*Your blows get up to 10 times as fast, and walking no longer slows them.* Only a hit from a foe takes the speed away. Every 8th blow Launches.', set: {dmg: 1.3}},
  headlock: {link: 'badneighbors', name: 'Nobody Leaves This Party', text: '*You don\'t let go until the foe is dead*, then you grab the next one at once. The foe you hold also gets 1 Crack every half second.', set: {dmg: 1.8}},
  dumpster: {link: 'makeroom', name: 'Garbage Truck', text: '*The dumpster drives.* It rolls from crowd to crowd, holds up to 40 foes and slams its lid every second. The last slam Launches the foes inside.', set: {n: '+26', life: '+1', r: 1.3}},
  suplex: {link: 'badneighbors', name: 'Main Event', text: '*Slams 6 foes in a row*, each in another direction. Every foe hit gets 1 Crack.', set: {dmg: .9}},
  grouphug: {link: 'standingonthem', name: 'Everybody In', text: '*First pulls in every foe on that side of the street.* Every squeeze also applies Tremor.', set: {r: 1.3, dmg: 1.4}},
  talktrash: {link: 'throwafit', name: 'The Whole Neighborhood Heard That', text: '*Reaches every foe on screen*, and foes that reach you are Launched, each once every 3 seconds.', set: {dmg: 3}},
  seeingdouble: {link: 'chiponshoulder', name: 'Can\'t Stop Swinging', text: '*Always goes at full speed*, whatever your HP, and each punch applies 1 Crack.', set: {dmg: 1.1}},
  walkitoff: {link: 'boilingover', name: 'Too Angry to Die', text: '*80% of the damage you take is spread, and damage that is still to come can\'t kill you* while a foe near you is burning. That protection lasts up to 10 seconds, once every 40 seconds.', set: {part: '+30', most: 1.5}},
};
// tier: 0 Common to 3 Legendary
// Both Sides: at rank 5 a card can bring the side he did not take at rank 3 as well. Not for these: their two sides undo each other, and Pile Driver, which every run has, is strong enough
export const ONE_SIDE = new Set(['piledriver', 'rubble', 'beatdown', 'skyhook', 'stopsign', 'headbutt', 'bobandweave']);
// how much more damage every one of an ability's own cards makes it deal, in %, besides what the card does. So three of them make it the build
export const PUSH = {haymaker: 60, skyvault: 30, ragdoll: 40, debris: 100, flywheel: 80, beatdown: 15, clothesline: 10, tie: 40};
const NAMED = {haymaker: 'Haymaker', skyvault: 'Skyvault', ragdoll: 'Rag Doll', debris: 'Debris Field', flywheel: 'Flywheel', beatdown: 'Beatdown', clothesline: 'Clothesline'};
const C = (id, name, kind, keys, tier, text, o) => ({id, name, kind, keys, tags: [], tier, text, need: [], ...o}), own = (of, id, name, tier, text, o) => C(id, name, 'own', [ABILITY_KEY[of]].concat(o?.also2 || []), tier, `${text} ${NAMED[of]}${of === 'flywheel' ? ', your Bursts' : ''} and everything it sets off deal ${PUSH[of]}% more damage.`, {own: of, ...o});
const ABILITY_KEY = {haymaker: 'force', beatdown: 'crack', skyvault: 'launch', ragdoll: 'pile', debris: 'charge', clothesline: 'pile', flywheel: 'force'};
// Cards that go on an ability he chooses (sim/ties.js, sim/brawlties.js). NO_CAST never go off by themselves, NONSTOP are left out at every rank, because they stop resting along the way or hold on to foes. Others stop resting only when Unleashed (w.endless), and are left out from then on
const NO_CAST = ['immovable', 'payback', 'bobandweave', 'loosecable', 'walkitoff'], NONSTOP = ['debris', 'headlock', 'punchingbag', 'manholecover', 'drumroll'], goes = (w, ab) => !NO_CAST.includes(ab.id), quick = (w, ab) => goes(w, ab) && !NONSTOP.includes(ab.id) && !w.endless(ab);
const walked = (w, ab) => ab?.id === 'walkitoff' ? 'Walk It Off deals no damage itself, so all your attacks count as Walk It Off while some of the damage you took is still to come. Those attacks don\'t get the damage bonus of this card.' : '';
const MIX = {crack: '1 Crack', charge: '1 Charge', tremor: 'a Tremor', launch: 'a Launch, 8 times a second at most', pile: 'a place in your Pile', force: 'half a Force for you'}, mixes = (w, ab) => { const k = ab && w.other1(ab.id); return [k ? `Right now each hit gives ${MIX[k]}.` : '', walked(w, ab)].filter(Boolean).join(' '); };
const tie = (id, name, tier, text, sort, o) => C(id, name, 'tie', o?.keys || [], tier, `${text} {x} and everything it sets off deal ${PUSH.tie}% more damage.`, {tie: true, sort, note: o?.note, also: o?.also});
export const AUGMENTS = [
  tie('doitagain', 'Do It Again', 1, '*Every 10th foe that {x} kills makes {x} ready again at once.* At most once every 2 seconds.', quick),
  tie('onnine', 'Saved the Best for Last', 1, '*Every 9th punch of Pile Driver makes {x} ready at once.* At most once every 2 seconds.', quick),
  tie('personal', 'Now It\'s Personal', 1, '*{x} is ready at once when a hit takes HP from you.* At most once every 3 seconds.', quick, {also: {force: '{x} is also ready at once when a Guard blocks a hit.'}}),
  tie('crowdpleaser', 'Crowd Pleaser', 0, '*Each time {x} goes off, you get 8 Force.* At most once a second.', goes, {keys: ['force'], note: (w, ab) => ab && w.endless(ab) ? `${ab.def.name} never stops, so this happens every 3 seconds.` : ''}),
  tie('thrownout', 'Thrown Out', 1, '*Foes that {x} kills fly into the next crowd*, up to 3 a second. Each body deals the damage of the hit that killed it to every foe where it lands, and half of that to the foes on its way.', () => true, {note: walked}),
  tie('mixedarts', 'Mixed Martial Arts', 1, '*Each hit from {x} also applies the keyword of your highest-ranked other ability*, not counting Pile Driver and abilities with the same keyword as {x}. At most once a second for each foe.', () => true, {note: mixes}),
  tie('passiton', 'Pass It On', 0, '*Every hit from {x} also hits the 2 foes nearest to the foe it hit* for half the damage. At most twice a second for each foe.', () => true, {note: walked}),
  // ── the pairs of keywords that had no link, and a second one for some
  C('glassjaw', 'Glass Jaw', 'link', ['crack', 'launch'], 1, '*Each Crack on a foe makes it fly 15% further when you Launch it* and its Crash deal 15% more damage, up to 5 Cracks.'),
  C('powersurge', 'Power Surge', 'link', ['charge', 'tremor'], 1, '*Tremors store damage from burning three times over.*'),
  C('boilingover', 'Boiling Over', 'link', ['charge', 'force'], 0, '*Every burning foe near you fills your Force bar* by 0.5 a second, up to 10 foes.'),
  C('throwafit', 'Throw a Fit', 'link', ['launch', 'force'], 2, 'While your Force bar is more than half full, *foes you Launch fly at the highest-HP foe near them* and Crash there for 50% more damage.'),
  C('standingonthem', 'Standing on Them', 'link', ['tremor', 'pile'], 1, '*A Tremor on a foe in your Pile stores 6% more damage for each foe in the Pile*, up to 20 foes.'),
  C('chiponshoulder', 'Chip on Your Shoulder', 'link', ['crack', 'force'], 0, '*Each time a foe Shatters, you get 4 Force and heal 1 HP.* At most once a second.'),
  C('badneighbors', 'Bad Neighbors', 'link', ['pile', 'crack'], 2, '*Every Crack on a foe in your Pile makes the whole Pile take 1% more damage*, up to 40%.'),
  C('makeroom', 'Make Room', 'link', ['pile', 'launch'], 1, 'When your Pile is full, *each new foe pushes the oldest one out: it flies at the furthest crowd* and Crashes there. Up to 4 a second.'),
  C('airmail', 'Airmail', 'link', ['launch', 'charge'], 0, '*A burning foe in the air drops 1 Charge every quarter second* on the foes below it.'),
  C('aftershocked', 'Bad Landing', 'link', ['launch', 'tremor'], 1, '*A Crash applies Tremor to every foe it hits*, at most once every 2 seconds for each foe.'),
  C('settling', 'Settling', 'link', ['tremor', 'crack'], 1, '*A foe with a Tremor gets 1 Crack for every 5 attacks that hit it.*'),
  C('huddled', 'Huddled for Warmth', 'link', ['charge', 'pile'], 0, '*Burning foes walk to your Pile and join it when they touch it.* Bosses do not.'),
  C('hardhead', 'Hard Head', 'link', ['force', 'crack'], 1, 'While your Force bar is more than half full, *your Melee attacks apply 1 more Crack to Armored foes and bosses*.'),
  // ── one ability as the build
  own('haymaker', 'windup', 'Wind It Up', 1, '*Each foe you hit with another Melee attack makes Haymaker ready 0.05 seconds sooner*, up to 0.5 seconds for each attack.', {role: 'more'}),
  own('haymaker', 'swingthrough', 'Swing Through', 2, '*When Haymaker kills a foe, the damage that was left over goes on to the next foe in the line*, on top of the damage that foe takes anyway.', {role: 'sets'}),
  own('haymaker', 'counterpunch', 'Counterpunch', 1, '*When a Guard blocks a hit, or one hit takes 10 HP or more, Haymaker goes off at once* as if your Force bar were full. At most once every 2 seconds.', {role: 'by'}),
  own('beatdown', 'notfinished', 'Not Finished', 1, '*Each foe Beatdown kills adds 1 punch to your next Beatdown*, up to 12. Foes killed by a Shatter or by another keyword\'s effect don\'t count.', {role: 'more'}),
  own('beatdown', 'lookatme', 'Look at Me', 1, '*While Beatdown hits a foe, the foes near it stop and watch.* Those foes don\'t walk or attack until Beatdown is over. Bosses still do.', {role: 'sets'}),
  own('beatdown', 'tagin', 'Tag In', 2, '*Every 6th foe that Shatters starts another Beatdown* on the highest-HP foe next to it. Shatters from Beatdown don\'t count.', {role: 'by'}),
  own('skyvault', 'noelevator', 'No Elevator', 1, '*Every Crash near you makes Skyvault ready 0.3 seconds sooner*, up to 3 seconds for each jump. Crashes from Skyvault don\'t count.', {role: 'more'}),
  own('skyvault', 'bellyflop', 'Belly Flop', 1, 'Each Skyvault landing on 5 or more foes *makes the next one deal 20% more damage*, up to 100% more. Landing on fewer foes takes all of that bonus away.', {role: 'sets'}),
  own('skyvault', 'leapfrog', 'Leapfrog', 1, '*When 8 or more foes are close to you, you jump at once*, even if Skyvault isn\'t ready. At most once every 4 seconds.', {role: 'by'}),
  own('ragdoll', 'freshone', 'Fresh One', 1, 'When the foe you swing dies, *you grab the nearest one and keep swinging*, half a second longer each time, up to 4 seconds longer.', {role: 'more'}),
  own('ragdoll', 'carrier', 'It\'s Catching', 2, '*Rag Doll also puts what is on the foe you swing* on every foe that foe hits.', {role: 'sets', also: {crack: 'If the foe you swing is Cracked, each foe it hits gets 1 Crack.', charge: 'If the foe you swing is burning, each foe it hits gets 1 Charge.', tremor: 'If the foe you swing has a Tremor, each foe it hits gets a Tremor.'}}),
  own('ragdoll', 'anyonewilldo', 'Anyone Will Do', 1, '*A foe that touches you while Rag Doll isn\'t swinging is grabbed at once.* At most once every 3 seconds.', {role: 'by'}),
  own('debris', 'pickthatup', 'Pick That Up', 1, '*Every 6th foe that dies near you adds a chunk to Debris Field for 8 seconds*, up to 5 more. While you have any added chunks, all the chunks keep orbiting without a break.', {role: 'more'}),
  own('debris', 'centrifuge', 'Centrifuge', 1, '*Debris Field spins faster while you walk*: twice as fast after 4 seconds, and it hits each foe twice as often. When you stand still, the extra speed is gone after 2 seconds. Each hit applies 4 Charge instead of 2.', {role: 'sets'}),
  own('debris', 'looseorbit', 'Loose Orbit', 1, '*Every 8th foe that Debris Field hits sends a chunk flying* at the highest-HP foe near you, for 4 times its damage.', {role: 'by'}),
  own('clothesline', 'bothlanes', 'Both Lanes', 1, '*When Clothesline hits 4 or more foes, it swings again the other way at once.* The second swing can\'t start a third.', {role: 'more'}),
  own('clothesline', 'stackedup', 'Stacked Up', 1, '*Every foe Clothesline hits is carried to the end of the swing*, so all of them end up in one heap. Clothesline also deals 40% more damage to foes already in your Pile.', {role: 'sets'}),
  own('clothesline', 'rebound', 'On the Rebound', 1, '*When a foe you Launched lands near you, Clothesline goes off at once.* At most once every 1.5 seconds.', {role: 'by', also2: 'launch'}),
  own('flywheel', 'pushoff', 'Push Off', 1, '*Each foe Flywheel hits makes the spin last 0.05 seconds longer*, up to 3 seconds longer for each spin.', {role: 'more'}),
  own('flywheel', 'holdontight', 'Hold On Tight', 1, '*While you spin, you walk 40% faster and foes can\'t slow you down.* Flywheel hits twice as often while you walk.', {role: 'sets'}),
  own('flywheel', 'revolvingdoor', 'Revolving Door', 1, '*When you lose a Guard, you spin for 2 seconds.* This spin gives you no Guard.', {role: 'by'}),
  // ── for one keyword
  C('finecracks', 'Hairline Fractures', 'deep', ['crack'], 0, '*Every 3rd foe walks onto the screen with 2 Cracks already in it.*'),
  C('seconddegree', 'Second Degree', 'deep', ['charge'], 0, '*A foe that has stopped burning takes 25% more damage from you* until it burns again.'),
  C('hangtime', 'Hang Time', 'deep', ['launch'], 1, '*Foes you Launch stay in the air 1 second longer* and take 30% more damage there.'),
  C('turncoat', 'Turncoat', 'deep', ['pile'], 2, '*The highest-HP foe in your Pile fights for you.* Once a second, it hits the 3 nearest foes outside the Pile. Bosses don\'t.'),
  C('stillshaking', 'Still Shaking', 'deep', ['tremor'], 0, '*After a foe Quakes, the next Tremors on that foe store twice as much damage.*'),
  C('longmemories', 'It Was You', 'deep', ['force'], 1, '*The last foe that hurt you takes 40% more damage from you.* Killing that foe fills a quarter of your Force bar.'),
  // ── for a tag
  C('somethingheavier', 'Something Heavier', 'tag', [], 1, '*Every 5th Projectile you throw is a mailbox.* The mailbox is bigger, deals double damage and knocks foes back.', {tags: ['proj'], need: ['ab:proj']}),
  C('elbowgrease', 'Elbow Grease', 'tag', [], 1, '*Each Melee attack in the last 2 seconds makes the next one deal 10% more damage*, up to 60% more.', {tags: ['melee'], need: ['ab:melee']}),
  C('rubsomedirt', 'Rub Some Dirt on It', 'tag', [], 0, '*Your Physical attacks heal you for 1 HP when they hit an Armored foe or a boss.* At most once a second.', {tags: ['phys'], need: ['phys'], armored: true}),
  // ── bends the build
  C('signaturemove', 'Signature Move', 'change', [], 2, 'Choose one of your abilities, but not Pile Driver. *That ability is ready twice as fast and deals 40% more damage.* Cards that belong to that ability come up 3 times as often.', {cost: 'Your other abilities deal 30% less damage.'}),
  C('twelverounds', 'Twelve Rounds', 'change', [], 2, '*You deal 5% more damage for every minute from now on.*', {cost: 'You deal 20% less damage from the start.'}),
  C('lastmanstanding', 'Last Man Standing', 'change', ['force'], 3, '*Your Spite always counts in full*, whatever your HP.', {cost: 'You have 40% less max HP.'}),
  C('livewiring', 'Not Hot, Just Sore', 'change', ['charge'], 2, '*Each Charge on a foe makes it take 4% more damage from you*, up to 60%.', {cost: 'Burning no longer deals damage by itself.'}),
  C('crowdsurfing', 'Crowd Surfing', 'change', ['pile'], 3, '*Your Pile stays under your feet and carries you.* Foes in it can\'t hurt you or slow you down. Bosses still can.', {cost: 'You walk 15% slower while anyone is in your Pile.'}),
];
export const FIGHT = {signaturemove: 'onefist', onefist: 'signaturemove', crowdsurfing: 'rollingstone', rollingstone: 'crowdsurfing'};
//   needs   he must have one of these abilities
const N = (id, name, text, v, o) => ({id, name, text, v, ...o}), STREET = ['compactcar', 'hydrant', 'dumpster', 'fusebox'];
export const KNACKS = [
  N('knownfor', 'Known for It', 'Your highest-ranked ability besides Pile Driver deals {v}% more damage.', [15, 23, 35, 55], {many: 2}),
  N('practiced', 'Muscle and Habit', 'From now on, each rank you give an ability also makes it ready {v}% faster.', [4, 6, 9, 15], {climbs: true}),
  N('askaround', 'Ask Around', 'Augments that belong to one ability come up {v}% more often.', [40, 60, 90, 150], {owned: true}),
  N('onemore', 'And Another One', 'Every {v}th time an ability goes off, that ability goes off once more right away.', [12, 9, 7, 5]),
  N('bigtarget', 'Big Target', 'You deal {v}% more damage to Armored foes.', [15, 23, 35, 55]),
  N('smallfry', 'Small Fry', 'You deal {v}% more damage to foes that aren\'t Armored and aren\'t bosses.', [8, 12, 18, 30]),
  N('streetfood', 'Street Food', 'Food from street lamps also makes you deal {v}% more damage for 20 seconds.', [25, 38, 55, 90]),
  N('heavythings', 'Lift With Your Back', 'Things you put on the street (cars, hydrants, dumpsters, fuse boxes) deal {v}% more damage. For Compact Car, this is the damage when it slides, not when it lands.', [20, 30, 45, 75], {needs: STREET}),
  N('stayput', 'Built to Last', 'Things you put on the street stay {v}% longer.', [20, 30, 45, 75], {needs: [...STREET, 'epicenter', 'liveground']}),
  N('holdthem', 'Good Grip', 'Foes you stun, root or hold stay that way {v}% longer. Bosses don\'t.', [20, 30, 45, 75]),
  N('heldstill', 'Hold It for Me', 'You deal {v}% more damage to foes that are stunned, rooted or held.', [12, 18, 28, 45]),
  N('firstblood', 'First Punch Counts', 'Your first hit on each boss deals {v} times as much damage.', [4, 6, 9, 15]),
  N('lastround', 'Last Round', 'From 12:00 on, you deal {v}% more damage.', [12, 18, 28, 45]),
  N('earlybird', 'Morning Person', 'Until 5:00, you get {v}% more XP.', [15, 23, 35, 55], {until: 240}),
  N('scartissue', 'Scar Tissue', 'Each boss you kill gives you {v} max HP and heals you for as much.', [3, 5, 7, 12]),
  N('stubborn', 'Won\'t Go Down', 'Below 30% HP, you take {v}% less damage.', [10, 15, 22, 35]),
  N('adrenaline', 'Got the Shakes', 'After a hit takes 8 HP or more, your feet and your abilities are {v}% faster for 3 seconds.', [12, 18, 28, 45]),
  N('cleanhit', 'Clean Hit', 'Each of your attacks has a {v}% chance to deal double damage.', [5, 7, 11, 18]),
  N('spareparts', 'Spare Change', 'A foe that dies on something you put on the street has a {v}% chance to drop its XP twice.', [15, 23, 35, 55], {needs: [...STREET, 'epicenter', 'liveground']}),
  N('deepcracks', 'Deep Cracks', 'Foes take {v}% more damage from you for each Crack on them, up to 5 Cracks.', [2, 3, 4.5, 7], {key: 'crack'}),
  N('longburn', 'Long Burn', 'Foes burn {v}% longer.', [15, 23, 35, 55], {key: 'charge'}),
  N('highceiling', 'High Ceiling', 'Foes in the air take {v}% more damage.', [15, 23, 35, 55], {key: 'launch'}),
  N('deafening', 'Deafening', 'Tremors store another {v}% of the damage a foe takes.', [5, 7, 11, 18], {key: 'tremor'}),
  N('biggerheap', 'Bigger Heap', 'Your Pile holds {v} more foes.', [2, 3, 5, 8], {key: 'pile'}),
  N('longfuse', 'Long Fuse', 'Your Force bar drains {v}% slower, and Melee attacks fill it {v}% faster.', [25, 40, 60, 100], {key: 'force'}),
  N('elbowtofist', 'Second Career', '{v}% of your Throw also counts as Heat.', [30, 45, 65, 100], {turn: ['throw', 'heat']}),
  N('leanin', 'Lean In', '{v}% of your Weight also counts as Fists.', [30, 45, 65, 100], {turn: ['weight', 'fists']}),
  N('sweatitout', 'Sweat It Out', '{v}% of your Heat also counts as Spite.', [30, 45, 65, 100], {turn: ['heat', 'spite']}),
  N('bringithere', 'Bring It Here', '{v}% of your Fists also counts as Grip.', [30, 45, 65, 100], {turn: ['fists', 'grip']}),
  N('throwhands', 'Throw Hands', '{v}% of your Grip also counts as Throw.', [30, 45, 65, 100], {turn: ['grip', 'throw']}),
  N('deadweightrage', 'Slow and Angry', '{v}% of your Spite also counts as Weight.', [30, 45, 65, 100], {turn: ['spite', 'weight']}),
];
