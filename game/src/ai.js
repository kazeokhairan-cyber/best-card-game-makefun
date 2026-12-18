// Rival brain. The rival commits to ONE telegraphed move at the start of your
// turn, so every hand is a decision: race it, shield it, or stun it away.
// Intents: strike (damage), shield, heal, charge (huge strike next turn),
// drain (strike + steal a card from your hand).

export function chooseRivalIntent(state, rng = Math.random) {
  const r = state.rival;
  const def = state.rivalDef;
  const hpFrac = r.life / r.maxLife;

  // A charged rival always unleashes.
  if (state.charged) {
    return { kind: 'strike', value: def.charges, label: `UNLEASHES for ${def.charges}!`, icon: '⚔' };
  }
  // Wounded rivals mend or turtle — readable, punishable.
  if (def.heals && hpFrac < 0.45 && rng() < 0.55)
    return { kind: 'heal', value: def.heals, label: `will mend +${def.heals}`, icon: '✚' };
  if (state.turn > 1 && rng() < 0.22)
    return { kind: 'shield', value: def.shields, label: `will shield +${def.shields}`, icon: '⛨' };
  if (def.charges && state.turn >= 3 && rng() < 0.2)
    return { kind: 'charge', value: def.charges, label: `is CHARGING a ${def.charges} strike!`, icon: '⚡' };
  if (def.drains && state.hand.length >= 4 && rng() < 0.18)
    return { kind: 'drain', value: 5, label: 'will strike 5 and steal a card', icon: '✦' };

  const base = def.strikes[Math.min(def.strikes.length - 1, Math.floor(rng() * def.strikes.length))];
  const ramp = Math.floor(state.turn / 4); // duels tighten over time
  return { kind: 'strike', value: base + ramp, label: `will strike for ${base + ramp}`, icon: '⚔' };
}

export function intentThreat(intent) {
  if (!intent) return 0;
  if (intent.kind === 'strike' || intent.kind === 'drain') return intent.value;
  if (intent.kind === 'charge') return intent.value; // next turn's problem, telegraphed now
  return 0;
}
