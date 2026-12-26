// The playtesters' roles for tools/playtest.mjs: who is holding the controls. Each number changes what the player does, so two roles never play alike. They are guesses until real run logs say otherwise.
// look: steps between two looks at the street, 60 a second (15 is about a person)    cards: how many of his card choices he thinks about, the rest are random
// miss: how often he overlooks the marks on the ground when he looks    slip: how often he pushes the wrong way    away: seconds he lets go of the controls, about once in 40    brave: he lets foes come much closer
const base = {look: 15, cards: 1, miss: 0, slip: 0, away: 0, brave: false};
export const PLAYERS = {
  expert: {...base, name: 'Good gamer', look: 6},
  careful: {...base, name: 'Experienced, ordinary hands'},
  average: {...base, name: 'Regular gamer', cards: .5},
  stubborn: {...base, name: 'Stuck to a plan'},
  blind: {...base, name: 'Random cards', cards: 0},
  greedy: {...base, name: 'Greedy', cards: .8, brave: true},
  distracted: {...base, name: 'Distracted', look: 20, cards: .6, away: 3},
  clumsy: {...base, name: 'Bad gamer', look: 28, cards: .4, miss: .25, slip: .12},
  newcomer: {...base, name: 'New to gaming', look: 40, cards: .2, miss: .5, slip: .2, away: 1},
};
// His hands: one look at the street, and which way he pushes. rnd is his own, so the game's luck stays the same for every role on a seed
export function hands(w, st, who, steer, rnd) {
  if (who.away && w.t > 20) { if (w.t < (st.back || 0)) return [0, 0]; if (rnd() < who.look / 60 / 40) { st.back = w.t + who.away; return [0, 0]; } }
  if (who.slip && rnd() < who.slip) { const a = rnd() * Math.PI * 2; return [Math.cos(a), Math.sin(a)]; }
  st.close = who.brave; const seen = w.hazards; if (who.miss && rnd() < who.miss) w.hazards = [];
  try { return steer(w, st); } finally { w.hazards = seen; }
}
