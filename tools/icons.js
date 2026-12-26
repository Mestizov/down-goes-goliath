// Which moment of each move makes its icon, and what stands around him.
export const PICK = {
  piledriver: {t: .06, dx: 22}, crater: {t: .06, vh: 230, n: 4}, faultline: {t: .14, vh: 215, dx: 26, up: 10}, rubble: {t: .09, d: 120, dx: 30, pre: 'c', n: 2}, beatdown: {t: .1, dx: 26},
  overdrive: {t: .3, vh: 200, up: 14}, liveground: {t: .06, vh: 235, dx: 34, up: 4}, roar: {t: .07, dx: 26}, flashpoint: {t: .27, pre: 'e', n: 4, vh: 270}, debris: {t: .3, vh: 260, up: 4, dx: 0},
  thunderclap: {t: .06, dx: 26}, skyvault: {t: .17, vh: 270, up: 60, dx: 0}, skyhook: {t: .09, dx: 30}, upheaval: {t: .2, vh: 240, up: 30, dx: 30}, swat: {t: .1, pre: 'l', n: 3, vh: 220, dx: 34},
  groundpound: {t: .06, vh: 240, dx: 0, up: 8}, hammerblow: {t: .42, vh: 250, up: 36, dx: 30}, epicenter: {t: .15, vh: 220, dx: 6}, pinball: {t: .06, vh: 220, n: 5, dx: 26}, earthquake: {t: .11, vh: 270, dx: 0},
  clothesline: {t: .06, dx: 26}, undertow: {t: .1, d: 90, n: 6, vh: 250, dx: 0}, ragdoll: {t: .32, vh: 270, n: 4, dx: 20}, fastball: {t: .06, vh: 240, up: 46, dx: 10}, breakapart: {t: .05, pre: 'h', n: 6, vh: 240},
  // Nightveil's
  razorknife: {t: .1, dx: 30, at: [.4, 0, .8], d: 104, rank: 3}, batblade: {t: .26, dx: 40, vh: 230, d: 90}, flock: {t: .3, dx: 30, vh: 230, d: 110, rank: 5}, shadowslash: {t: .06, dx: 22, vh: 215}, bladehalo: {t: .08, vh: 250, dx: 0, up: 14, n: 6}, shadowstep: {t: .1, move: 1, dx: -20, vh: 215, up: 18},
  shadowanchor: {t: .5, dx: 10, vh: 215, n: 2, d: 90}, smoke: {t: .6, vh: 270, dx: 30, up: 12}, deathmark: {t: .24, dx: 40, up: 34, vh: 215, n: 1, d: 84}, grapple: {t: .1, dx: 60, vh: 235, n: 2, d: 96}, blackout: {t: .34, vh: 300, dx: 0, n: 8, pre: 'm'}, hollowcloak: {t: .08, vh: 240, hit: true, dx: 0},
  cutthroat: {t: .1, dx: 30, vh: 240, up: 34, n: 1, d: 70}, fade: {t: .1, dx: 0, vh: 270, up: 30, n: 6}, outofnowhere: {t: .22, dx: 40, vh: 260, up: 30, d: 96, n: 3}, lightsout: {t: .48, dx: 22, vh: 290, up: 24}, lastbreath: {t: .16, dx: 40, vh: 250, up: 34, d: 90, n: 1, veil: 1},
  whatgoesup: {t: .17, dx: 0, up: 66, vh: 330, n: 1}, upyoursleeve: {t: .07, dx: 36, up: 30, vh: 270, d: 110, rank: 3, fork: 'b', warm: 3.6}, downthehall: {t: .2, dx: 60, vh: 290, up: 22, d: 110}, sameplacetwice: {t: .05, dx: 26, vh: 240, up: 34, n: 1, d: 74, at: [.35], rank: 2}, tradingplaces: {t: .2, dx: 0, vh: 300, n: 6, up: 30, d: 90},
  alltogether: {t: .2, dx: 50, vh: 290, up: 40, n: 1, d: 100, rank: 2}, redstring: {t: .4, dx: 10, vh: 300, up: 34, n: 4, d: 84, rank: 2, at: [.4, -.7, 2.6, -2.3]}, pinned: {t: .22, dx: 50, vh: 270, up: 36, n: 1, d: 100}, badfeeling: {t: .5, dx: 0, vh: 330, up: 24, n: 3, d: 90, rank: 2}, wireddoor: {t: .2, dx: 0, vh: 260, up: 30, n: 1, d: 170, rank: 2},
  chainletter: {t: .14, dx: 40, vh: 310, up: 36, n: 5, d: 90, pre: 'm', rank: 2}, trapdoor: {t: .14, dx: 20, vh: 300, up: 24, n: 5, d: 76, rank: 4},
  // Oathless's
  firstcut: {t: .07, dx: 26, vh: 220}, flyingcut: {t: .2, dx: 50, vh: 240, d: 100}, onestroke: {t: .1, dx: 30, up: 24, vh: 230, n: 1, d: 84, at: [.2]}, thousandcuts: {t: .24, dx: 0, vh: 260, n: 8},
  openjaws: {t: .07, hit: true, vh: 250, dx: 0, up: 10, n: 6}, giveitback: {t: .1, dx: 26, vh: 240}, comecloser: {t: .08, dx: 0, vh: 300, n: 7}, wolftrap: {t: .36, dx: 60, vh: 250, up: 6, d: 110, at: [.1, .5, -.3, .2]},
  walkpast: {t: .12, move: 1, dx: -20, vh: 230, up: 18}, loosethepack: {t: .16, dx: 44, vh: 250, d: 130, at: [.1, .7, -.5], rank: 3}, afterimage: {t: .08, dx: 0, vh: 250, rush: 1, n: 5}, burningsteps: {t: .4, dx: -10, vh: 230, n: 2, rush: 1},
  secondthought: {t: .07, turn: 1, move: .01, dx: 46, vh: 250, up: 32}, cleanplate: {up: 36, t: .05, dx: 0, vh: 250, n: 7}, longstride: {up: 36, t: .69, move: 1, near: 230, dx: 0, vh: 250, n: 6}, alreadythere: {up: 36, t: .5, dx: 30, vh: 270, d: 90, n: 5},
  zigzag: {t: .2, move: 1, dx: -10, vh: 260, n: 4}, whereyouwere: {up: 36, t: .32, move: 1, dx: -50, vh: 270, n: 5}, wrongone: {up: 36, t: .5, hit: true, dx: -20, vh: 260, n: 5}, allatonce: {up: 36, t: .12, dx: 40, vh: 270, n: 1, d: 80},
  flywheel: {t: .1, vh: 230, dx: 0}, immovable: {t: .1, vh: 230, hit: true, dx: 0}, haymaker: {t: .06, dx: 34}, payback: {t: .08, vh: 230, hit: true, dx: 0}, kineticburst: {t: .1, force: 100, vh: 270, dx: 0},
};
