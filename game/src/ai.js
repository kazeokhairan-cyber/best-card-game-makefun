// Rival brain. The rival commits to ONE telegraphed move at the start of your
// turn, so every hand is a decision: race it, shield it, or stun it away.
// Intents: strike (damage), shield, heal, charge (huge strike next turn),
// drain (strike + steal a card from your hand).

import { ENRAGE_TURN } from './config.js';

// Enrage: from ENRAGE_TURN on, every rival strike grows +2 a turn. The
// countdown badge on the table makes stalling a visible, losing choice.
export function enrageBonus(turn) {
  return Math.max(0, turn - ENRAGE_TURN + 1) * 2;
}

export function chooseRivalIntent(state, rng = Math.random) {
  const r = state.rival;
  const def = state.rivalDef;
  const hpFrac = r.life / r.maxLife;
  const rage = enrageBonus(state.turn);

  // A charged rival always unleashes.
  if (state.charged) {
    const v = def.charges + rage;
    return { kind: 'strike', value: v, label: `UNLEASHES for ${v}!`, icon: '⚔' };
  }
  // Wounded rivals mend or turtle — readable, punishable.
  if (def.heals && hpFrac < 0.45 && rng() < 0.55)
    return { kind: 'heal', value: def.heals, label: `will mend +${def.heals}`, icon: '✚' };
  if (state.turn > 1 && rng() < 0.22)
    return { kind: 'shield', value: def.shields, label: `will shield +${def.shields}`, icon: '⛨' };
  if (def.charges && state.turn >= 3 && rng() < 0.2)
    return { kind: 'charge', value: def.charges + rage, label: `is CHARGING a ${def.charges + rage} strike!`, icon: '⚡' };
  if (def.drains && state.hand.length >= 4 && rng() < 0.18)
    return { kind: 'drain', value: 5 + rage, label: `will strike ${5 + rage} and steal a card`, icon: '✦' };

  const base = def.strikes[Math.min(def.strikes.length - 1, Math.floor(rng() * def.strikes.length))];
  const ramp = Math.floor(state.turn / 4); // duels tighten over time
  const total = base + ramp + rage;
  return { kind: 'strike', value: total, label: `will strike for ${total}${rage ? ' (ENRAGED)' : ''}`, icon: '⚔' };
}

export function intentThreat(intent) {
  if (!intent) return 0;
  if (intent.kind === 'strike' || intent.kind === 'drain') return intent.value;
  if (intent.kind === 'charge') return intent.value; // next turn's problem, telegraphed now
  return 0;
}
