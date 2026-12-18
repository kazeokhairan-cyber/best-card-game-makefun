// The card pool. Every card: element (colour + shape), energy cost, one big
// number, and a one-line effect. `kind` drives resolution in state.js:
//   strike  — damage to the rival          shield — block for you
//   heal    — restore your life            draw   — draw cards
//   stun    — cancel the rival's intent    energy — gain energy this turn
//   thorns  — reflect damage when hit      drain  — strike + heal for half

let nextUid = 1;

export const CARD_POOL = [
  // ---- Ember: raw damage, burn finishers ----
  { name: 'Spark Jab',    el: 'ember', cost: 0, kind: 'strike', value: 3,  copies: 3, text: 'Deal 3 damage.' },
  { name: 'Flame Lash',   el: 'ember', cost: 1, kind: 'strike', value: 6,  copies: 3, text: 'Deal 6 damage.' },
  { name: 'Cinder Shield',el: 'ember', cost: 1, kind: 'shield', value: 6,  copies: 2, text: 'Gain 6 shield.' },
  { name: 'Pyre Blast',   el: 'ember', cost: 2, kind: 'strike', value: 10, copies: 2, text: 'Deal 10 damage.' },
  { name: 'Emberheart',   el: 'ember', cost: 2, kind: 'drain',  value: 7,  copies: 1, text: 'Deal 7, heal 3.' },
  // ---- Wave: shield, draw, control ----
  { name: 'Tide Guard',   el: 'wave', cost: 1, kind: 'shield', value: 8,  copies: 3, text: 'Gain 8 shield.' },
  { name: 'Riptide',      el: 'wave', cost: 1, kind: 'strike', value: 5,  copies: 2, text: 'Deal 5 damage.' },
  { name: 'Deep Current', el: 'wave', cost: 1, kind: 'draw',   value: 2,  copies: 2, text: 'Draw 2 cards.' },
  { name: 'Frost Lock',   el: 'wave', cost: 2, kind: 'stun',   value: 0,  copies: 2, text: "Cancel rival's move." },
  { name: 'Maelstrom',    el: 'wave', cost: 3, kind: 'strike', value: 13, copies: 1, text: 'Deal 13 damage.' },
  // ---- Thorn: heal, thorns, steady pressure ----
  { name: 'Briar Jab',    el: 'thorn', cost: 0, kind: 'strike', value: 3,  copies: 2, text: 'Deal 3 damage.' },
  { name: 'Bark Wall',    el: 'thorn', cost: 1, kind: 'shield', value: 7,  copies: 2, text: 'Gain 7 shield.' },
  { name: 'Sap Mend',     el: 'thorn', cost: 1, kind: 'heal',   value: 6,  copies: 2, text: 'Heal 6 life.' },
  { name: 'Thornmail',    el: 'thorn', cost: 1, kind: 'thorns', value: 4,  copies: 2, text: 'Thorns 4: reflect hits.' },
  { name: 'Root Crush',   el: 'thorn', cost: 2, kind: 'strike', value: 9,  copies: 2, text: 'Deal 9 damage.' },
  // ---- Star: energy, draw, burst ----
  { name: 'Starlight',    el: 'star', cost: 0, kind: 'energy', value: 1,  copies: 2, text: 'Gain 1 energy.' },
  { name: 'Comet Strike', el: 'star', cost: 2, kind: 'strike', value: 11, copies: 2, text: 'Deal 11 damage.' },
  { name: 'Nova Veil',    el: 'star', cost: 1, kind: 'shield', value: 6,  copies: 2, text: 'Gain 6 shield.' },
  { name: 'Oracle Draw',  el: 'star', cost: 1, kind: 'draw',   value: 2,  copies: 1, text: 'Draw 2 cards.' },
  { name: 'Starfall',     el: 'star', cost: 3, kind: 'strike', value: 15, copies: 1, text: 'Deal 15 damage.' },
];

export const KIND_LABEL = {
  strike: 'STRIKE', shield: 'SHIELD', heal: 'HEAL', draw: 'DRAW',
  stun: 'STUN', energy: 'ENERGY', thorns: 'THORNS', drain: 'DRAIN',
};

export function buildDeck() {
  const deck = [];
  for (const def of CARD_POOL)
    for (let i = 0; i < def.copies; i++)
      deck.push({ ...def, uid: nextUid++ });
  return deck;
}

export function shuffleCards(cards, rng = Math.random) {
  const a = [...cards];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Deterministic RNG so screenshot states and playtests are reproducible.
export function seededRng(seed) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Rarity is read off cost and punch: epic cards wear a gold animated frame,
// rare cards a bright silver one, so the best cards glow in the hand.
export function cardRarity(card) {
  if (card.cost >= 3 || card.value >= 13) return 'epic';
  if (card.cost >= 2 || card.value >= 9 || card.kind === 'stun') return 'rare';
  return 'common';
}
