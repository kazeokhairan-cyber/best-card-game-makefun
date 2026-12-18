// All DOM rendering: title screen, the duel table (rival hand, telegraphed
// intent, your fanned hand), interlude, win and loss screens. Cards are big,
// high-contrast and told apart by element colour AND silhouette.

import { ELEMENTS, RIVALS, PLAYER_MAX_LIFE } from './config.js';
import { KIND_LABEL } from './cards.js';
import { canPlay } from './state.js';

export function elementIcon(elId, size = 34) {
  const shapes = {
    flame: '<path d="M21 1 C23 9 31 13 33 22 C35 31 29 39 20 39 C11 39 5 32 7 23 C8 18 12 15 13 10 C15 14 17 15 18 16 C17 10 18 5 21 1Z" fill="currentColor"/><path d="M20 18 c2.5 4 5 6 5 9.5 a5.5 5.5 0 1 1 -11 0 C14 24 17 22 20 18Z" fill="#fff" opacity=".9"/>',
    wave: '<path d="M2 14 q6-9 12 0 t12 0 t12 0" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/><path d="M2 27 q6-9 12 0 t12 0 t12 0" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" opacity=".65"/>',
    leaf: '<path d="M34 4 C16 6 6 16 5 35 C24 34 34 23 34 4Z" fill="currentColor"/><path d="M8 32 C15 22 24 13 32 7" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>',
    star: '<path d="M20 2 L24.5 14.5 L38 15 L27.5 23.5 L31 37 L20 29.5 L9 37 L12.5 23.5 L2 15 L15.5 14.5 Z" fill="currentColor"/>',
  };
  const el = ELEMENTS[elId];
  return `<svg class="el-icon" width="${size}" height="${size}" viewBox="0 0 40 40" style="color:${el.glow}" aria-hidden="true">${shapes[el.shape]}</svg>`;
}

function rivalFace(def, size = 96) {
  const c = def.hue;
  const faces = {
    whelp: `<circle cx="50" cy="54" r="34" fill="${c}"/><path d="M28 30 L18 8 L40 22Z" fill="#8f1d05"/><path d="M72 30 L82 8 L60 22Z" fill="#8f1d05"/><circle cx="38" cy="50" r="6" fill="#2a0d02"/><circle cx="62" cy="50" r="6" fill="#2a0d02"/><path d="M36 70 q14 10 28 0 l-5 8 h-6 l-3-6 -3 6 h-6Z" fill="#fff3e2"/>`,
    revenant: `<path d="M50 6 C74 6 86 28 86 52 L78 92 L64 78 L50 94 L36 78 L22 92 L14 52 C14 28 26 6 50 6Z" fill="${c}"/><circle cx="37" cy="46" r="7" fill="#04263b"/><circle cx="63" cy="46" r="7" fill="#04263b"/><circle cx="37" cy="46" r="3" fill="#bff1ff"/><circle cx="63" cy="46" r="3" fill="#bff1ff"/><ellipse cx="50" cy="68" rx="9" ry="12" fill="#04263b"/>`,
    sovereign: `<path d="M50 4 L60 26 L86 16 L72 40 L92 48 L70 58 L78 86 L56 70 L50 96 L44 70 L22 86 L30 58 L8 48 L28 40 L14 16 L40 26Z" fill="${c}"/><circle cx="50" cy="52" r="24" fill="#1d4a22"/><circle cx="41" cy="48" r="4.5" fill="#d8ffb0"/><circle cx="59" cy="48" r="4.5" fill="#d8ffb0"/><path d="M40 64 q10 6 20 0" stroke="#d8ffb0" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true">${faces[def.face]}</svg>`;
}

export function cardHtml(card, opts = {}) {
  const el = ELEMENTS[card.el];
  const big = card.kind === 'stun' ? '✕' : card.value;
  const cls = ['card', 'el-' + card.el, opts.cls || ''].join(' ');
  return `<div class="${cls}" data-uid="${card.uid}" role="button" tabindex="-1"
      style="--el-main:${el.main};--el-deep:${el.deep};--el-glow:${el.glow};--el-ink:${el.ink}"
      title="${card.name} — ${card.text}">
    <div class="card-top">
      <span class="card-cost" title="Energy cost">${card.cost}</span>
      <span class="card-name">${card.name}</span>
    </div>
    <div class="card-art">${elementIcon(card.el, 62)}<span class="card-big">${big}</span></div>
    <div class="card-kind">${KIND_LABEL[card.kind]} · ${el.name.toUpperCase()}</div>
    <div class="card-text">${card.text}</div>
    ${opts.key ? `<span class="card-key">${opts.key}</span>` : ''}
  </div>`;
}

function cardBackHtml(i) {
  return `<div class="card-back" style="--i:${i}"><span class="card-back-flame">◆</span></div>`;
}

function lifeBar(life, max, cls) {
  const pct = Math.max(0, Math.round((life / max) * 100));
  return `<div class="life-bar ${cls}"><div class="life-fill" style="width:${pct}%"></div>
    <span class="life-num">♥ ${life} / ${max}</span></div>`;
}

export function renderTitle(root, run) {
  const demo = [
    { name: 'Pyre Blast', el: 'ember', cost: 2, kind: 'strike', value: 10, text: 'Deal 10 damage.', uid: -1 },
    { name: 'Tide Guard', el: 'wave', cost: 1, kind: 'shield', value: 8, text: 'Gain 8 shield.', uid: -2 },
    { name: 'Sap Mend', el: 'thorn', cost: 1, kind: 'heal', value: 6, text: 'Heal 6 life.', uid: -3 },
    { name: 'Starfall', el: 'star', cost: 3, kind: 'strike', value: 15, text: 'Deal 15 damage.', uid: -4 },
  ];
  root.innerHTML = `
  <div class="screen title-screen">
    <div class="title-flames">${elementIcon('ember', 54)}${elementIcon('wave', 54)}${elementIcon('thorn', 54)}${elementIcon('star', 54)}</div>
    <h1 class="game-title">EMBERFALL <span>DUEL</span></h1>
    <p class="tagline">Chain elemental combos. Read the rival's next move. Counter it — or fall.</p>
    <div class="title-cards">${demo.map((c, i) => cardHtml(c, { cls: 'title-card tc' + i })).join('')}</div>
    <div class="howto-row">
      <div class="howto"><b>1 · PLAY</b><span>Click cards (or keys 1–7). You have 3 energy a turn.</span></div>
      <div class="howto"><b>2 · COMBO</b><span>Two cards of one element = combo. Opposite pairs react!</span></div>
      <div class="howto"><b>3 · COUNTER</b><span>The rival's move is telegraphed — shield it or stun it.</span></div>
      <div class="howto"><b>4 · CLIMB</b><span>Beat 3 rivals in a row to take the Ember Crown.</span></div>
    </div>
    <button class="big-btn" id="start-btn">▶ &nbsp;START THE DUEL</button>
    <div class="title-ladder">${RIVALS.map(r => `<span style="color:${r.hue}">◆ ${r.name} · ♥${r.life}</span>`).join('<span class="ladder-arrow">→</span>')}</div>
  </div>`;
}

export function renderInterlude(root, run) {
  const beaten = RIVALS[run.ladderIndex];
  const next = RIVALS[run.ladderIndex + 1];
  root.innerHTML = `
  <div class="screen interlude-screen">
    <div class="interlude-face">${rivalFace(beaten, 130)}</div>
    <h2 class="screen-title win-title">${beaten.name} FALLS!</h2>
    <p class="tagline">You catch your breath: <b>+8 life</b> (now ♥ ${run.playerLife} / ${PLAYER_MAX_LIFE}).</p>
    <div class="next-rival">
      <div>${rivalFace(next, 92)}</div>
      <div class="next-rival-text"><b>NEXT: ${next.name}</b><span>${next.title} · ♥ ${next.life}</span><i>${next.taunt}</i></div>
    </div>
    <button class="big-btn" id="next-btn">▶ &nbsp;FACE ${next.name}</button>
  </div>`;
}

function statsGrid(run) {
  const s = run.stats;
  const rows = [
    ['Rivals beaten', `${s.rivalsBeaten} / 3`],
    ['Turns played', s.turns],
    ['Cards played', s.cardsPlayed],
    ['Combos fired', s.combos],
    ['Biggest hit', s.biggestHit],
    ['Total damage', s.damageDealt],
  ];
  return `<div class="stats-grid">${rows.map(([k, v]) =>
    `<div class="stat-cell"><span class="stat-value">${v}</span><span class="stat-label">${k}</span></div>`).join('')}</div>`;
}

export function renderEnd(root, run, won) {
  root.innerHTML = `
  <div class="screen end-screen ${won ? 'win-screen' : 'loss-screen'}">
    <div class="end-emblem">${won ? elementIcon('star', 110) : '<span class="broken-heart">♥</span>'}</div>
    <h2 class="screen-title ${won ? 'win-title' : 'loss-title'}">${won ? 'EMBER CHAMPION!' : 'THE EMBER DIES…'}</h2>
    <p class="tagline">${won
      ? 'All three rivals fall. The Ember Crown is yours — every combo sang.'
      : `The ${RIVALS[run.ladderIndex].name} stands over the ashes. Shuffle up and duel again.`}</p>
    ${statsGrid(run)}
    <button class="big-btn" id="again-btn">${won ? '▶ &nbsp;DUEL AGAIN' : '↻ &nbsp;TRY AGAIN'}</button>
    <p class="keys-hint">Press <b>R</b> to restart · <b>M</b> for sound</p>
  </div>`;
}

// The duel table: rival panel + hand backs + intent on top, the played pile
// and combo tracker in the middle, your panel + fanned hand + END TURN below.
export function renderDuel(root, run) {
  const d = run.duel;
  const def = d.rivalDef;
  const intent = d.intent;
  const intentCls = intent ? 'intent-' + intent.kind : '';
  const playedEls = d.playedThisTurn.map(c => c.el);
  const comboPips = Object.keys(ELEMENTS).map(elId => {
    const n = playedEls.filter(e => e === elId).length;
    const done = d.comboDone[elId];
    return `<span class="combo-pip ${n ? 'pip-on' : ''} ${done ? 'pip-done' : ''}"
      style="--pip:${ELEMENTS[elId].main}" title="${ELEMENTS[elId].comboName}: ${ELEMENTS[elId].comboText}">
      ${elementIcon(elId, 22)}<b>${done ? '✓' : n + '/2'}</b></span>`;
  }).join('');
  const energyPips = Array.from({ length: Math.max(d.maxEnergy, d.energy) }, (_, i) =>
    `<span class="energy-pip ${i < d.energy ? 'pip-full' : 'pip-empty'}">◆</span>`).join('');
  const handHtml = d.hand.map((card, i) => {
    const playable = canPlay(run, card);
    const fresh = d.justDrawn.has(card.uid) ? ' card-dealt' : '';
    const rot = (i - (d.hand.length - 1) / 2) * 3.2;
    const lift = Math.abs(i - (d.hand.length - 1) / 2) * 7;
    return `<div class="hand-slot" style="--rot:${rot}deg;--lift:${lift}px;--deal-delay:${i * 0.09}s">
      ${cardHtml(card, { cls: (playable ? 'card-playable' : 'card-dim') + fresh, key: i + 1 })}</div>`;
  }).join('');
  const centerCards = d.playedThisTurn.slice(-3).map((c, i) =>
    cardHtml(c, { cls: 'center-card cc' + i })).join('');
  const threat = intent && (intent.kind === 'strike' || intent.kind === 'drain' || intent.kind === 'charge');

  root.innerHTML = `
  <div class="screen duel-screen">
    <div class="rival-row">
      <div class="fighter-panel rival-panel" id="rival-panel">
        <div class="fighter-face">${rivalFace(def, 84)}</div>
        <div class="fighter-info">
          <div class="fighter-name" style="color:${def.hue}">${def.name}</div>
          <div class="fighter-title">${def.title}</div>
          ${lifeBar(d.rival.life, d.rival.maxLife, 'rival-life')}
          <div class="fighter-badges">
            ${d.rival.shield ? `<span class="badge badge-shield">⛨ ${d.rival.shield}</span>` : ''}
            ${d.charged ? '<span class="badge badge-charge">⚡ CHARGED</span>' : ''}
          </div>
        </div>
      </div>
      <div class="intent-banner ${intentCls} ${threat ? 'intent-threat' : ''}" id="intent-banner">
        <span class="intent-icon">${intent ? intent.icon : '…'}</span>
        <span class="intent-text">${intent ? `<b>${def.name}</b> ${intent.label}` : 'The rival ponders…'}</span>
        ${threat ? '<span class="intent-hint">shield or stun to counter!</span>' : ''}
      </div>
      <div class="rival-hand" title="The rival's hand">
        ${Array.from({ length: d.rival.handCount }, (_, i) => cardBackHtml(i)).join('')}
        <span class="rival-hand-label">RIVAL HAND · ${d.rival.handCount}</span>
      </div>
    </div>

    <div class="table-row">
      <div class="pile-box deck-box"><span class="pile-num">${d.deck.length}</span><span class="pile-label">DECK</span></div>
      <div class="center-zone" id="center-zone">
        ${centerCards || '<div class="center-empty">Play cards here —<br>chain 2 of one element for a COMBO!</div>'}
      </div>
      <div class="combo-tracker">
        <span class="combo-tracker-title">COMBOS THIS TURN</span>
        <div class="combo-pips">${comboPips}</div>
        <span class="combo-hint">ember+wave=STEAM · thorn+star=BLOOM</span>
      </div>
      <div class="pile-box discard-box"><span class="pile-num">${d.discard.length}</span><span class="pile-label">DISCARD</span></div>
    </div>

    <div class="player-row">
      <div class="fighter-panel player-panel" id="player-panel">
        <div class="fighter-info">
          <div class="fighter-name player-name">YOU · TURN ${d.turn}</div>
          ${lifeBar(d.player.life, d.player.maxLife, 'player-life')}
          <div class="fighter-badges">
            ${d.player.shield ? `<span class="badge badge-shield">⛨ ${d.player.shield} shield</span>` : ''}
            ${d.player.thorns ? `<span class="badge badge-thorns">♣ thorns ${d.player.thorns}</span>` : ''}
          </div>
          <div class="energy-row"><span class="energy-label">ENERGY</span>${energyPips}<b class="energy-num">${d.energy}</b></div>
        </div>
      </div>
      <div class="hand-row" id="hand-row">${handHtml || '<div class="hand-empty">No cards — end your turn.</div>'}</div>
      <button class="end-turn-btn" id="end-turn-btn" ${d.phase !== 'player' ? 'disabled' : ''}>
        END<br>TURN<span>Enter ↵</span></button>
    </div>
    <div class="duel-log" id="duel-log">${d.log[d.log.length - 1] || ''}</div>
  </div>`;
}
