// Duel state and rules. Pure logic, no DOM: every mutation appends an event
// ({type, ...}) that render.js / effects.js turn into motion and sound.

import { ELEMENTS, REACTIONS, RIVALS, RELICS, PLAYER_MAX_LIFE, ENERGY_PER_TURN,
         HAND_LIMIT, OPENING_HAND, DRAW_PER_TURN } from './config.js';
import { buildDeck, shuffleCards } from './cards.js';
import { chooseRivalIntent } from './ai.js';

export function createRun(rng = Math.random) {
  return {
    screen: 'title',           // title | duel | interlude | win | loss
    ladderIndex: 0,
    playerLife: PLAYER_MAX_LIFE,
    stats: { turns: 0, cardsPlayed: 0, combos: 0, biggestHit: 0, damageDealt: 0, rivalsBeaten: 0 },
    duel: null,
    relics: [],          // drafted relic ids, kept for the whole run
    relicOffer: [],      // the three relics on the interlude table
    phoenixUsed: false,
    rng,
  };
}

export const hasRelic = (run, id) => run.relics.includes(id);

export function startDuel(run) {
  const def = RIVALS[run.ladderIndex];
  const maxEnergy = ENERGY_PER_TURN + (hasRelic(run, 'sun-sigil') ? 1 : 0);
  const deck = shuffleCards(buildDeck(), run.rng);
  const duel = {
    rivalDef: def,
    rival: { life: def.life, maxLife: def.life, shield: 0, handCount: 5 },
    player: { life: run.playerLife, maxLife: PLAYER_MAX_LIFE,
              shield: hasRelic(run, 'tide-charm') ? 3 : 0,
              thorns: hasRelic(run, 'thorn-crown') ? 2 : 0 },
    deck, discard: [], hand: [], playedThisTurn: [],
    energy: maxEnergy, maxEnergy,
    turn: 1, phase: 'player',   // player | rival | over
    intent: null, charged: false, stunned: false,
    comboDone: {}, reactionDone: {}, log: [],
    justDrawn: new Set(),
  };
  run.duel = duel;
  run.screen = 'duel';
  const events = [{ type: 'duel-start', rival: def.name }];
  drawCards(run, OPENING_HAND + (hasRelic(run, 'star-lens') ? 1 : 0), events);
  duel.intent = chooseRivalIntent(duel, run.rng);
  events.push({ type: 'intent', intent: duel.intent });
  return events;
}

export function drawCards(run, n, events = []) {
  const d = run.duel;
  for (let i = 0; i < n; i++) {
    if (d.hand.length >= HAND_LIMIT) break;
    if (d.deck.length === 0) {
      d.deck = shuffleCards(d.discard, run.rng);
      d.discard = [];
      events.push({ type: 'reshuffle' });
    }
    if (d.deck.length === 0) break;
    const card = d.deck.pop();
    d.hand.push(card);
    d.justDrawn.add(card.uid);
    events.push({ type: 'draw', uid: card.uid });
  }
  return events;
}

function damageRival(run, amount, events, source) {
  const d = run.duel;
  const blocked = Math.min(d.rival.shield, amount);
  d.rival.shield -= blocked;
  const dealt = amount - blocked;
  d.rival.life = Math.max(0, d.rival.life - dealt);
  run.stats.damageDealt += dealt;
  run.stats.biggestHit = Math.max(run.stats.biggestHit, dealt);
  events.push({ type: 'hit-rival', amount: dealt, blocked, source });
  if (d.rival.life <= 0) events.push({ type: 'rival-down' });
  return dealt;
}

function damagePlayer(run, amount, events, source) {
  const d = run.duel;
  const blocked = Math.min(d.player.shield, amount);
  d.player.shield -= blocked;
  const dealt = amount - blocked;
  d.player.life = Math.max(0, d.player.life - dealt);
  events.push({ type: 'hit-player', amount: dealt, blocked, source });
  if (dealt > 0 && d.player.thorns > 0 && d.rival.life > 0) {
    events.push({ type: 'thorns', amount: d.player.thorns });
    damageRival(run, d.player.thorns, events, 'thorns');
  }
  if (d.player.life <= 0 && hasRelic(run, 'phoenix-feather') && !run.phoenixUsed) {
    run.phoenixUsed = true;
    d.player.life = 8;
    events.push({ type: 'revive', amount: 8 });
  }
  if (d.player.life <= 0) events.push({ type: 'player-down' });
  return dealt;
}

function healPlayer(run, amount, events) {
  const d = run.duel;
  const healed = Math.min(d.player.maxLife - d.player.life, amount);
  d.player.life += healed;
  events.push({ type: 'heal-player', amount: healed });
}

// Combo + reaction check after a card lands: second card of an element in a
// turn fires its combo; an opposite pair fires its named reaction. Once each.
function checkCombos(run, card, events) {
  const d = run.duel;
  const sameEl = d.playedThisTurn.filter(c => c.el === card.el).length;
  if (sameEl === 2 && !d.comboDone[card.el]) {
    d.comboDone[card.el] = true;
    run.stats.combos++;
    const el = ELEMENTS[card.el];
    const burn = hasRelic(run, 'ember-heart') ? 7 : 4;
    events.push({ type: 'combo', element: card.el, name: el.comboName,
                  text: card.el === 'ember' ? `+${burn} burn damage` : el.comboText });
    if (card.el === 'ember') damageRival(run, burn, events, 'combo');
    if (card.el === 'wave') { d.player.shield += 4; drawCards(run, 1, events); }
    if (card.el === 'thorn') { healPlayer(run, 3, events); d.player.thorns += 3; }
    if (card.el === 'star') { d.energy += 2; drawCards(run, 1, events); }
  }
  for (const r of REACTIONS) {
    const key = r.pair.join('+');
    if (d.reactionDone[key] || !r.pair.includes(card.el)) continue;
    const played = new Set(d.playedThisTurn.map(c => c.el));
    if (!r.pair.every(e => played.has(e))) continue;
    d.reactionDone[key] = true;
    run.stats.combos++;
    events.push({ type: 'combo', element: card.el, name: r.name, text: r.text, reaction: true });
    if (r.name === 'STEAM BURST') { damageRival(run, 5, events, 'reaction'); drawCards(run, 1, events); }
    if (r.name === 'BLOOM NOVA') { healPlayer(run, 4, events); d.player.shield += 4; }
    if (r.name === 'WILDFIRE') damageRival(run, 6, events, 'reaction');
    if (r.name === 'MOON TIDE') { d.energy += 2; d.player.shield += 4; }
  }
}

export function canPlay(run, card) {
  const d = run.duel;
  return d && d.phase === 'player' && card.cost <= d.energy;
}

export function playCard(run, uid) {
  const d = run.duel;
  const idx = d.hand.findIndex(c => c.uid === uid);
  if (idx < 0 || !canPlay(run, d.hand[idx])) return [];
  const [card] = d.hand.splice(idx, 1);
  d.energy -= card.cost;
  d.playedThisTurn.push(card);
  d.discard.push(card);
  run.stats.cardsPlayed++;
  const events = [{ type: 'play', card }];
  switch (card.kind) {
    case 'strike': damageRival(run, card.value, events, 'card'); break;
    case 'drain': damageRival(run, card.value, events, 'card'); healPlayer(run, 3, events); break;
    case 'shield': d.player.shield += card.value; events.push({ type: 'shield-player', amount: card.value }); break;
    case 'heal': healPlayer(run, card.value, events); break;
    case 'draw': drawCards(run, card.value, events); break;
    case 'energy': d.energy += card.value; events.push({ type: 'energy', amount: card.value }); break;
    case 'thorns': d.player.thorns += card.value; events.push({ type: 'thorns-up', amount: card.value }); break;
    case 'stun':
      d.stunned = true; d.charged = false;
      events.push({ type: 'stun', cancelled: d.intent });
      d.intent = { kind: 'stunned', value: 0, label: 'is STUNNED — move cancelled!', icon: '✕' };
      break;
  }
  if (d.rival.life > 0) checkCombos(run, card, events);
  if (d.rival.life <= 0) finishDuel(run, true, events);
  return events;
}

export function endPlayerTurn(run) {
  const d = run.duel;
  if (!d || d.phase !== 'player') return [];
  d.phase = 'rival';
  run.stats.turns++;
  const events = [{ type: 'rival-turn' }];
  const intent = d.intent;
  if (!d.stunned && intent) {
    if (intent.kind === 'strike') damagePlayer(run, intent.value, events, 'rival');
    else if (intent.kind === 'drain') {
      damagePlayer(run, intent.value, events, 'rival');
      if (d.hand.length) {
        const i = Math.floor(run.rng() * d.hand.length);
        const [stolen] = d.hand.splice(i, 1);
        d.discard.push(stolen);
        events.push({ type: 'stolen', card: stolen });
      }
    }
    else if (intent.kind === 'shield') { d.rival.shield += intent.value; events.push({ type: 'shield-rival', amount: intent.value }); }
    else if (intent.kind === 'heal') {
      const healed = Math.min(d.rival.maxLife - d.rival.life, intent.value);
      d.rival.life += healed;
      events.push({ type: 'heal-rival', amount: healed });
    }
    else if (intent.kind === 'charge') { d.charged = true; events.push({ type: 'charged' }); }
  } else if (d.stunned) {
    events.push({ type: 'stun-skip' });
  }
  d.stunned = false;
  if (d.player.life <= 0) { finishDuel(run, false, events); return events; }
  if (d.rival.life <= 0) { finishDuel(run, true, events); return events; }
  return events;
}

// Called after the rival's animation resolves: fresh energy, draw, new intent.
export function beginPlayerTurn(run) {
  const d = run.duel;
  const events = [];
  d.turn++;
  d.phase = 'player';
  d.energy = d.maxEnergy;
  d.player.shield = hasRelic(run, 'tide-charm') ? 3 : 0; // shield answers one telegraph
  d.playedThisTurn = [];
  d.comboDone = {};
  d.reactionDone = {};
  d.justDrawn.clear();
  d.rival.handCount = 4 + Math.floor(run.rng() * 3);
  drawCards(run, DRAW_PER_TURN + (hasRelic(run, 'star-lens') ? 1 : 0), events);
  d.intent = chooseRivalIntent(d, run.rng);
  if (d.intent.kind === 'strike' && d.charged) d.charged = false;
  events.push({ type: 'intent', intent: d.intent }, { type: 'your-turn', turn: d.turn });
  return events;
}

function finishDuel(run, won, events) {
  const d = run.duel;
  d.phase = 'over';
  run.playerLife = d.player.life;
  if (won) {
    run.stats.rivalsBeaten++;
    if (run.ladderIndex >= RIVALS.length - 1) {
      run.screen = 'win';
      events.push({ type: 'run-win' });
    } else {
      run.screen = 'interlude';
      const pool = shuffleCards(RELICS.filter(r => !hasRelic(run, r.id)), run.rng);
      run.relicOffer = pool.slice(0, 3).map(r => r.id);
      run.playerLife = Math.min(PLAYER_MAX_LIFE, run.playerLife + 8); // catch your breath
      events.push({ type: 'duel-win', next: RIVALS[run.ladderIndex + 1].name });
    }
  } else {
    run.screen = 'loss';
    events.push({ type: 'run-loss' });
  }
}

export function advanceLadder(run) {
  run.ladderIndex++;
  return startDuel(run);
}

// Draft the picked relic (interlude), then the caller advances the ladder.
export function chooseRelic(run, id) {
  if (run.relicOffer.includes(id) && !hasRelic(run, id)) run.relics.push(id);
  run.relicOffer = [];
  return [{ type: 'relic', id }];
}
