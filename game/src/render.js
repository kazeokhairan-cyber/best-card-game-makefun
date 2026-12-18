// All DOM rendering: title screen, the duel table (rival portrait + hand,
// telegraphed intent, enrage countdown, relic chips, your fanned hand),
// the relic-draft interlude, and the win / loss screens. Cards are big,
// high-contrast and told apart by element colour, silhouette AND painted
// scene; epic and rare cards wear glowing frames.

import { ELEMENTS, RIVALS, RELICS, ENRAGE_TURN, PLAYER_MAX_LIFE } from './config.js';
import { KIND_LABEL, cardRarity } from './cards.js';
import { canPlay } from './state.js';
import { enrageBonus } from './ai.js';
import { arenaBackdrop, crownEmblem } from './arena.js';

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

// A tiny painted scene inside every card's art window, one per element, so
// a hand reads as four different worlds even at thumbnail size.
function elementScene(elId) {
  const scenes = {
    ember: `<path d="M0 86 L34 34 L52 18 L70 34 L110 86Z" fill="#4d0f02"/>
      <path d="M52 18 L62 36 L54 36 L52 52 L46 35 L38 36Z" fill="#ffd94d"/>
      <path d="M52 52 C48 66 56 76 50 86" stroke="#ff5a2a" stroke-width="6" fill="none" stroke-linecap="round"/>
      <circle cx="24" cy="22" r="3" fill="#ffb03a"/><circle cx="86" cy="16" r="2.4" fill="#ffd94d"/>
      <circle cx="94" cy="44" r="2" fill="#ffb03a"/>`,
    wave: `<circle cx="84" cy="22" r="13" fill="#ffe9c9"/><circle cx="79" cy="18" r="3" fill="#f2d5a8"/>
      <path d="M0 58 q14-16 28 0 t28 0 t28 0 t28 0 L112 86 L0 86Z" fill="#062f4d"/>
      <path d="M0 58 q14-16 28 0 t28 0 t28 0 t28 0" fill="none" stroke="#7fe3ff" stroke-width="5" stroke-linecap="round"/>
      <path d="M6 76 q14-12 28 0 t28 0 t28 0" fill="none" stroke="#39c2e8" stroke-width="4" stroke-linecap="round" opacity=".7"/>`,
    thorn: `<circle cx="26" cy="20" r="11" fill="#efffec" opacity=".9"/>
      <path d="M14 86 L22 40 L30 86Z M82 86 L92 34 L102 86Z" fill="#0b2e16"/>
      <circle cx="22" cy="36" r="17" fill="#14532a"/><circle cx="92" cy="30" r="19" fill="#14532a"/>
      <circle cx="56" cy="52" r="22" fill="#1d6b36"/>
      <path d="M40 86 C48 66 64 66 72 86" stroke="#b6ff7a" stroke-width="4" fill="none" stroke-linecap="round"/>
      <circle cx="46" cy="44" r="3" fill="#b6ff7a"/><circle cx="70" cy="60" r="2.6" fill="#efffec"/>`,
    star: `<circle cx="18" cy="16" r="2.4" fill="#fff"/><circle cx="44" cy="10" r="1.8" fill="#ffd94d"/>
      <circle cx="96" cy="14" r="2.2" fill="#fff"/><circle cx="70" cy="30" r="1.6" fill="#ffd94d"/>
      <path d="M88 8 L44 52" stroke="#ffd94d" stroke-width="6" stroke-linecap="round"/>
      <path d="M88 8 L58 40" stroke="#fff6e8" stroke-width="3" stroke-linecap="round"/>
      <path d="M40 48 l4 10 10 1 -8 7 2 10 -8-5 -8 5 2-10 -8-7 10-1Z" fill="#ffd94d"/>
      <path d="M0 86 L30 64 L58 78 L84 62 L112 80 L112 86Z" fill="#24104d"/>`,
  };
  return `<svg class="card-scene" viewBox="0 0 112 86" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${scenes[elId]}</svg>`;
}

// Big character portraits: a dragon whelp, a drowned revenant, a tree king.
export function rivalFace(def, size = 104) {
  const c = def.hue;
  const faces = {
    whelp: `
      <path d="M14 66 C2 50 4 30 18 18 C16 36 24 48 34 56Z" fill="#8f1d05"/>
      <path d="M106 66 C118 50 116 30 102 18 C104 36 96 48 86 56Z" fill="#8f1d05"/>
      <path d="M36 36 C24 22 14 18 4 20 C16 30 22 40 26 52Z" fill="#ffe9c9"/><path d="M84 36 C96 22 106 18 116 20 C104 30 98 40 94 52Z" fill="#ffe9c9"/>
      <ellipse cx="60" cy="66" rx="38" ry="42" fill="${c}"/>
      <ellipse cx="60" cy="88" rx="20" ry="16" fill="#ffb03a"/>
      <path d="M38 44 q10-8 20-2 M82 44 q-10-8-20-2" stroke="#8f1d05" stroke-width="6" fill="none" stroke-linecap="round"/>
      <circle cx="46" cy="56" r="7" fill="#2a0d02"/><circle cx="74" cy="56" r="7" fill="#2a0d02"/>
      <circle cx="48" cy="53" r="2.4" fill="#ffd94d"/><circle cx="76" cy="53" r="2.4" fill="#ffd94d"/>
      <circle cx="52" cy="76" r="3" fill="#8f1d05"/><circle cx="68" cy="76" r="3" fill="#8f1d05"/>
      <path d="M40 92 q20 12 40 0 l-6 10 h-7 l-4-7 -3 7 -3-7 -4 7 h-7Z" fill="#fff3e2"/>
      <path d="M52 20 q8-12 16 0 q-8 6-16 0Z" fill="#ffd94d"/>`,
    revenant: `
      <path d="M60 4 C90 4 104 30 104 62 L96 114 L80 98 L66 116 L54 100 L40 116 L26 98 L16 114 L16 62 C16 30 30 4 60 4Z" fill="${c}"/>
      <path d="M60 14 C82 14 94 34 94 58 L88 96 L76 84 L64 98 L54 86 L42 98 L30 84 L24 96 L26 58 C26 34 38 14 60 14Z" fill="#0a5d84" opacity=".55"/>
      <path d="M34 26 l-8-16 16 8 6-14 8 12 8-12 6 14 16-8 -8 16 q-22-10-44 0Z" fill="#ffd94d"/>
      <ellipse cx="45" cy="56" rx="8" ry="11" fill="#04263b"/><ellipse cx="75" cy="56" rx="8" ry="11" fill="#04263b"/>
      <circle cx="45" cy="56" r="3.6" fill="#bff1ff"/><circle cx="75" cy="56" r="3.6" fill="#bff1ff"/>
      <ellipse cx="60" cy="84" rx="10" ry="14" fill="#04263b"/>
      <path d="M28 78 q10 8 4 20 M92 78 q-10 8-4 20" stroke="#bff1ff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>`,
    sovereign: `
      <path d="M40 36 C26 22 14 20 6 8 M40 36 C30 30 20 32 12 26 M80 36 C94 22 106 20 114 8 M80 36 C90 30 100 32 108 26"
        stroke="#5b3a1a" stroke-width="7" fill="none" stroke-linecap="round"/>
      <circle cx="12" cy="12" r="10" fill="#3fbf4f"/><circle cx="108" cy="12" r="10" fill="#3fbf4f"/>
      <circle cx="30" cy="22" r="9" fill="#7fe06a"/><circle cx="90" cy="22" r="9" fill="#7fe06a"/>
      <path d="M34 30 h52 l6 84 q-32 12-64 0Z" fill="#5b3a1a"/>
      <path d="M44 34 v72 M60 32 v78 M76 34 v72" stroke="#3d2610" stroke-width="5" stroke-linecap="round"/>
      <circle cx="60" cy="30" r="17" fill="${c}"/>
      <circle cx="47" cy="58" r="6" fill="#d8ffb0"/><circle cx="73" cy="58" r="6" fill="#d8ffb0"/>
      <path d="M38 48 q9-6 18-1 M82 48 q-9-6-18-1" stroke="#2e1c08" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M46 82 q14 10 28 0" stroke="#d8ffb0" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M40 96 q6 14 2 20 M60 100 q0 14-4 18 M80 96 q-6 14-2 20" stroke="#3fbf4f" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true">${faces[def.face]}</svg>`;
}

// You: a hooded ember mage, staff lit, ready to counter the telegraph.
function playerFace(size = 80) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 120 120" aria-hidden="true">
    <path d="M60 6 C88 6 100 34 98 66 L104 114 L16 114 L22 66 C20 34 32 6 60 6Z" fill="#7a1e4d"/>
    <path d="M60 16 C80 16 90 38 88 62 L92 104 L28 104 L32 62 C30 38 40 16 60 16Z" fill="#a12a63"/>
    <ellipse cx="60" cy="56" rx="24" ry="28" fill="#ffd9b0"/>
    <path d="M36 50 C38 28 82 28 84 50 C72 38 48 38 36 50Z" fill="#4d0f2e"/>
    <circle cx="50" cy="58" r="4" fill="#2a0d1c"/><circle cx="70" cy="58" r="4" fill="#2a0d1c"/>
    <path d="M50 76 q10 7 20 0" stroke="#8f4a2a" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M60 88 l5 10 11 1 -8 7 2 11 -10-6 -10 6 2-11 -8-7 11-1Z" fill="#ffd94d"/>
    <path d="M100 114 L106 40" stroke="#5b3a1a" stroke-width="6" stroke-linecap="round"/>
    <path d="M106 22 c4 8 10 11 11 18 c1 8-5 14-11 14 c-6 0-11-6-10-13 c1-5 4-7 5-11 c2 3 3 4 4 5 c0-5 0-9 1-13Z" fill="#ffb03a"/>
  </svg>`;
}

export function cardHtml(card, opts = {}) {
  const el = ELEMENTS[card.el];
  const rarity = cardRarity(card);
  const big = card.kind === 'stun' ? '✕' : card.value;
  const cls = ['card', 'el-' + card.el, 'rarity-' + rarity, opts.cls || ''].join(' ');
  const stars = rarity === 'epic' ? '★★★' : rarity === 'rare' ? '★★' : '★';
  return `<div class="${cls}" data-uid="${card.uid}" role="button" tabindex="-1"
      style="--el-main:${el.main};--el-deep:${el.deep};--el-glow:${el.glow};--el-ink:${el.ink}"
      title="${card.name} (${rarity}) — ${card.text}">
    <div class="card-top">
      <span class="card-cost" title="Energy cost">${card.cost}</span>
      <span class="card-name">${card.name}</span>
    </div>
    <div class="card-art">${elementScene(card.el)}${elementIcon(card.el, 58)}<span class="card-big">${big}</span></div>
    <div class="card-kind">${KIND_LABEL[card.kind]} · ${el.name.toUpperCase()}</div>
    <div class="card-text">${card.text}</div>
    <span class="card-rarity rarity-tag-${rarity}">${rarity.toUpperCase()} ${stars}</span>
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

export function relicChips(run) {
  if (!run.relics.length) return '';
  const chips = run.relics.map(id => {
    const r = RELICS.find(x => x.id === id);
    return `<span class="relic-chip" style="--relic:${r.hue}" title="${r.name}: ${r.text}">
      <b>${r.glyph}</b> ${r.name}</span>`;
  }).join('');
  return `<div class="relic-row"><span class="relic-row-label">RELICS</span>${chips}</div>`;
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
    ${arenaBackdrop('#ffb03a')}
    <div class="title-flames">${elementIcon('ember', 54)}${elementIcon('wave', 54)}${elementIcon('thorn', 54)}${elementIcon('star', 54)}</div>
    <h1 class="game-title">EMBERFALL <span>DUEL</span></h1>
    <p class="tagline">Chain elemental combos. Read the rival's next move. Counter it — or fall.</p>
    <div class="title-cards">${demo.map((c, i) => cardHtml(c, { cls: 'title-card tc' + i })).join('')}</div>
    <div class="howto-row">
      <div class="howto"><b>1 · PLAY</b><span>Click cards (or keys 1–7). You have 3 energy a turn.</span></div>
      <div class="howto"><b>2 · COMBO</b><span>Two cards of one element = combo. Opposite pairs react!</span></div>
      <div class="howto"><b>3 · COUNTER</b><span>The rival's move is telegraphed — shield it or stun it.</span></div>
      <div class="howto"><b>4 · CLIMB</b><span>Beat 3 rivals, draft a relic after each win, take the Ember Crown.</span></div>
    </div>
    <button class="big-btn" id="start-btn">▶ &nbsp;START THE DUEL</button>
    <div class="title-ladder">${RIVALS.map(r =>
      `<span class="ladder-rival">${rivalFace(r, 60)}<span style="color:${r.hue}">${r.name}<br>♥ ${r.life}</span></span>`)
      .join('<span class="ladder-arrow">→</span>')}</div>
  </div>`;
}

export function renderInterlude(root, run) {
  const beaten = RIVALS[run.ladderIndex];
  const next = RIVALS[run.ladderIndex + 1];
  const offer = run.relicOffer.map(id => RELICS.find(r => r.id === id)).filter(Boolean);
  root.innerHTML = `
  <div class="screen interlude-screen">
    ${arenaBackdrop(next.hue)}
    <div class="interlude-face">${rivalFace(beaten, 84)}</div>
    <h2 class="screen-title win-title">${beaten.name} FALLS!</h2>
    <p class="tagline">You catch your breath: <b>+8 life</b> (now ♥ ${run.playerLife} / ${PLAYER_MAX_LIFE}).
      Draft <b>one relic</b> for the rest of the run:</p>
    <div class="relic-draft">${offer.map((r, i) => `
      <button class="relic-card" data-relic="${r.id}" style="--relic:${r.hue}">
        <span class="relic-glyph">${r.glyph}</span>
        <span class="relic-name">${r.name}</span>
        <span class="relic-text">${r.text}</span>
        <span class="relic-key">press ${i + 1}</span>
      </button>`).join('')}</div>
    ${relicChips(run)}
    <div class="next-rival">
      <div>${rivalFace(next, 92)}</div>
      <div class="next-rival-text"><b>NEXT: ${next.name}</b><span>${next.title} · ♥ ${next.life}</span><i>${next.taunt}</i></div>
    </div>
    <button class="big-btn" id="next-btn">▶ &nbsp;FACE ${next.name} (skip relic)</button>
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
  const fallen = RIVALS[run.ladderIndex];
  root.innerHTML = `
  <div class="screen end-screen ${won ? 'win-screen' : 'loss-screen'}">
    ${arenaBackdrop(won ? '#ffd94d' : '#ff5a2a')}
    ${won
      ? `<div class="end-crown">${crownEmblem(190)}</div>
         <div class="defeated-row">${RIVALS.map(r =>
           `<span class="defeated-rival">${rivalFace(r, 74)}<b>✓ ${r.name}</b></span>`).join('')}</div>`
      : `<div class="end-looming">${rivalFace(fallen, 196)}</div>
         <div class="scattered-backs">${cardBackHtml(0)}${cardBackHtml(1)}${cardBackHtml(2)}
           <span class="broken-heart">♥</span></div>`}
    <h2 class="screen-title ${won ? 'win-title' : 'loss-title'}">${won ? 'EMBER CHAMPION!' : 'THE EMBER DIES…'}</h2>
    <p class="tagline">${won
      ? 'All three rivals fall. The Ember Crown is yours — every combo sang.'
      : `The ${fallen.name} stands over the ashes. Shuffle up and duel again.`}</p>
    ${relicChips(run)}
    ${statsGrid(run)}
    <button class="big-btn" id="again-btn">${won ? '▶ &nbsp;DUEL AGAIN' : '↻ &nbsp;TRY AGAIN'}</button>
    <p class="keys-hint">Press <b>R</b> to restart · <b>M</b> for sound</p>
  </div>`;
}

function pileHtml(kind, count) {
  return `<div class="pile-box ${kind}-box">
    <div class="pile-stack">${cardBackHtml(0)}${cardBackHtml(1)}${cardBackHtml(2)}</div>
    <span class="pile-num">${count}</span><span class="pile-label">${kind.toUpperCase()}</span></div>`;
}

// The duel table: rival portrait + hand backs + intent on top, the played
// pile and combo tracker in the middle, your panel + fanned hand below.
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
      ${elementIcon(elId, 24)}<b>${done ? '✓' : n + '/2'}</b></span>`;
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
  const rage = enrageBonus(d.turn);
  const enrageBadge = rage > 0
    ? `<span class="badge badge-enrage">ENRAGED +${rage}</span>`
    : `<span class="badge badge-enrage-soon">enrage in ${ENRAGE_TURN - d.turn} turns</span>`;

  root.innerHTML = `
  <div class="screen duel-screen">
    ${arenaBackdrop(def.hue)}
    <div class="rival-row">
      <div class="fighter-panel rival-panel" id="rival-panel">
        <div class="fighter-face rival-bob">${rivalFace(def, 108)}</div>
        <div class="fighter-info">
          <div class="fighter-name" style="color:${def.hue}">${def.name}</div>
          <div class="fighter-title">${def.title}</div>
          ${lifeBar(d.rival.life, d.rival.maxLife, 'rival-life')}
          <div class="fighter-badges">
            ${d.rival.shield ? `<span class="badge badge-shield">⛨ ${d.rival.shield} shield</span>` : ''}
            ${d.charged ? '<span class="badge badge-charge">⚡ CHARGED</span>' : ''}
            ${enrageBadge}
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
      ${pileHtml('deck', d.deck.length)}
      <div class="center-zone" id="center-zone">
        ${centerCards || '<div class="center-empty">Play cards here —<br>chain 2 of one element for a COMBO!</div>'}
      </div>
      <div class="combo-tracker">
        <span class="combo-tracker-title">COMBOS THIS TURN</span>
        <div class="combo-pips">${comboPips}</div>
        <span class="combo-hint">ember+wave=STEAM BURST<br>thorn+star=BLOOM NOVA</span>
        ${relicChips(run)}
      </div>
      ${pileHtml('discard', d.discard.length)}
    </div>

    <div class="player-row">
      <div class="fighter-panel player-panel" id="player-panel">
        <div class="fighter-face">${playerFace(74)}</div>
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
