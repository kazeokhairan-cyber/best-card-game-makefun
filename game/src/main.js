// Emberfall Duel — entry point. Owns the run, turns state events into motion
// and sound, and exposes deterministic ?shot= states for screenshots.

import { ELEMENTS } from './config.js';
import { seededRng } from './cards.js';
import { createRun, startDuel, playCard, endPlayerTurn, beginPlayerTurn,
         advanceLadder, chooseRelic } from './state.js';
import { renderTitle, renderDuel, renderInterlude, renderEnd } from './render.js';
import { initEffects, burst, burstFrozen, confettiRain, floatText,
         showBanner, shakeStage, stagePointOf } from './effects.js';
import { sfx, startMusic, toggleMute, isMuted } from './audio.js';
import { fitStageToWindow, bindKeyboard } from './input.js';

const root = document.getElementById('screen-root');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
let run = createRun(shot ? seededRng(20261218) : Math.random);
let busy = false; // true while the rival's move animates

function render() {
  if (run.screen !== 'duel') document.getElementById('banner-layer').innerHTML = '';
  if (run.screen === 'title') renderTitle(root, run);
  else if (run.screen === 'duel') renderDuel(root, run);
  else if (run.screen === 'interlude') renderInterlude(root, run);
  else renderEnd(root, run, run.screen === 'win');
}

function logLine(text) {
  if (run.duel) run.duel.log.push(text);
}

function panelPoint(id) {
  const el = document.getElementById(id);
  return el ? stagePointOf(el) : { x: 640, y: 400 };
}

// Translate rule events into particles, floating numbers, banners and sound.
function presentEvents(events) {
  for (const ev of events) {
    switch (ev.type) {
      case 'draw': sfx.deal(); break;
      case 'play': sfx.playCard(); logLine(`You play ${ev.card.name}.`); break;
      case 'hit-rival': {
        const p = panelPoint('rival-panel');
        if (ev.amount > 0) {
          floatText(p.x, p.y - 30, `-${ev.amount}`, ev.amount >= 10 ? '' : 'float-small');
          burst(p.x, p.y, ['#ff5a2a', '#ffb03a', '#ffd94d'], ev.amount >= 10 ? 42 : 24, 6);
          sfx.hit(ev.amount >= 10);
          if (ev.amount >= 10) shakeStage(false);
        } else floatText(p.x, p.y - 30, 'BLOCKED', 'float-shield float-small');
        break;
      }
      case 'hit-player': {
        const p = panelPoint('player-panel');
        if (ev.amount > 0) {
          floatText(p.x, p.y - 40, `-${ev.amount}`, 'float-hurt');
          burst(p.x, p.y, ['#ff5a4d', '#c21807', '#ffb03a'], 26, 5.5);
          sfx.hurt(); shakeStage(ev.amount >= 9);
        } else floatText(p.x, p.y - 40, 'BLOCKED!', 'float-shield');
        break;
      }
      case 'shield-player': {
        const p = panelPoint('player-panel');
        floatText(p.x, p.y - 44, `⛨ +${ev.amount}`, 'float-shield'); sfx.shield(); break;
      }
      case 'shield-rival': {
        const p = panelPoint('rival-panel');
        floatText(p.x, p.y - 30, `⛨ +${ev.amount}`, 'float-shield float-small'); sfx.shield(); break;
      }
      case 'heal-player': {
        const p = panelPoint('player-panel');
        if (ev.amount) floatText(p.x, p.y - 44, `♥ +${ev.amount}`, 'float-heal');
        sfx.heal(); break;
      }
      case 'heal-rival': {
        const p = panelPoint('rival-panel');
        floatText(p.x, p.y - 30, `♥ +${ev.amount}`, 'float-heal float-small'); break;
      }
      case 'combo': {
        const el = ELEMENTS[ev.element];
        showBanner(`${ev.name}!`, ev.text);
        burst(640, 330, [el.main, el.glow, '#ffd94d', '#ffffff'], 54, 7.5);
        sfx.combo();
        logLine(`${ev.name}: ${ev.text}.`);
        break;
      }
      case 'stun': showBanner('STUNNED!', "the rival's move is cancelled"); sfx.stun(); break;
      case 'thorns': logLine(`Thorns bite back for ${ev.amount}.`); break;
      case 'stolen': showBanner('CARD STOLEN!', `${ev.card.name} is torn from your hand`); sfx.hurt(); break;
      case 'charged': showBanner('CHARGING…', 'a huge strike comes next turn — shield or stun!'); sfx.stun(); break;
      case 'your-turn': sfx.turn(); logLine(`Turn ${ev.turn} — your move.`); break;
      case 'revive': showBanner('PHOENIX FEATHER!', 'death refused — you rise at 8 life'); sfx.combo(); break;
      case 'relic': logLine('Relic drafted.'); break;
      case 'run-win': sfx.win(); confettiRain(160); break;
      case 'duel-win': sfx.win(); confettiRain(90); break;
      case 'run-loss': sfx.lose(); shakeStage(true); break;
    }
  }
}

// A played card flies from the hand to the centre pile before state re-renders.
function flyCardToCenter(cardEl, done) {
  if (!cardEl) { done(); return; }
  const stage = document.getElementById('stage').getBoundingClientRect();
  const scale = stage.width / 1280;
  const r = cardEl.getBoundingClientRect();
  const clone = cardEl.cloneNode(true);
  clone.classList.add('card-flying');
  clone.style.left = ((r.left - stage.left) / scale) + 'px';
  clone.style.top = ((r.top - stage.top) / scale) + 'px';
  clone.style.width = (r.width / scale) + 'px';
  clone.style.height = (r.height / scale) + 'px';
  document.getElementById('stage').appendChild(clone);
  requestAnimationFrame(() => {
    clone.style.left = '556px';
    clone.style.top = '238px';
    clone.style.transform = 'rotate(-4deg) scale(.85)';
  });
  setTimeout(() => { clone.remove(); done(); }, 430);
}

function tryPlayCard(uid, cardEl) {
  if (busy || run.screen !== 'duel') return;
  const card = run.duel.hand.find(c => c.uid === uid);
  if (!card || card.cost > run.duel.energy) {
    if (cardEl) { cardEl.animate(
      [{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' },
       { transform: 'translateX(7px)' }, { transform: 'translateX(0)' }],
      { duration: 220 }); }
    return;
  }
  busy = true;
  startMusic();
  flyCardToCenter(cardEl, () => {
    const events = playCard(run, uid);
    run.duel.justDrawn.clear();
    render();
    presentEvents(events);
    busy = false;
    if (run.screen === 'win') confettiRain(160);
  });
}

function tryEndTurn() {
  if (busy || run.screen !== 'duel' || run.duel.phase !== 'player') return;
  busy = true;
  startMusic();
  const events = endPlayerTurn(run);
  render();
  presentEvents(events);
  if (run.screen !== 'duel') { busy = false; return; }
  setTimeout(() => {
    const next = beginPlayerTurn(run);
    render();
    presentEvents(next);
    busy = false;
  }, 950);
}

function newRun() {
  run = createRun(Math.random);
  busy = false;
  render();
}

root.addEventListener('click', (e) => {
  const cardEl = e.target.closest('.hand-row .card');
  if (cardEl) { tryPlayCard(Number(cardEl.dataset.uid), cardEl); return; }
  if (e.target.closest('#end-turn-btn')) { sfx.click(); tryEndTurn(); return; }
  if (e.target.closest('#start-btn')) {
    sfx.click(); startMusic();
    presentEvents(startDuel(run)); render();
    showBanner(run.duel.rivalDef.name, run.duel.rivalDef.taunt);
    return;
  }
  const relicEl = e.target.closest('.relic-card');
  if (relicEl) {
    sfx.combo();
    presentEvents(chooseRelic(run, relicEl.dataset.relic));
    presentEvents(advanceLadder(run)); render();
    showBanner(run.duel.rivalDef.name, run.duel.rivalDef.taunt);
    return;
  }
  if (e.target.closest('#next-btn')) {
    sfx.click();
    presentEvents(advanceLadder(run)); render();
    showBanner(run.duel.rivalDef.name, run.duel.rivalDef.taunt);
    return;
  }
  if (e.target.closest('#again-btn')) { sfx.click(); newRun(); }
});

document.getElementById('mute-btn').addEventListener('click', () => {
  const m = toggleMute();
  document.getElementById('mute-btn').textContent = m ? '✕' : '♪';
  if (!m) startMusic();
});

bindKeyboard({
  playByIndex(i) {
    if (run.screen === 'interlude') {
      root.querySelectorAll('.relic-card')[i]?.click();
      return;
    }
    if (run.screen !== 'duel' || !run.duel.hand[i]) return;
    const uid = run.duel.hand[i].uid;
    tryPlayCard(uid, root.querySelector(`.hand-row .card[data-uid="${uid}"]`));
  },
  confirmOrEndTurn() {
    if (run.screen === 'title') root.querySelector('#start-btn')?.click();
    else if (run.screen === 'interlude') root.querySelector('#next-btn')?.click();
    else if (run.screen === 'win' || run.screen === 'loss') root.querySelector('#again-btn')?.click();
    else tryEndTurn();
  },
  restart() { if (!shot) newRun(); },
  toggleMute() { document.getElementById('mute-btn').click(); },
});

window.addEventListener('resize', fitStageToWindow);
fitStageToWindow();
initEffects();

// ---- deterministic screenshot states (?shot=cover|title|win|loss) ----
function setupShotState(kind) {
  if (kind === 'title') { render(); return; }
  run.ladderIndex = 1; // Tide Revenant: the prettiest mid-ladder fight
  startDuel(run);
  const d = run.duel;
  if (kind === 'cover') {
    // Mid-duel, turn 4: an Ember combo just fired, big strike incoming.
    d.turn = 4;
    d.rival.life = 26; d.rival.shield = 0; d.rival.handCount = 5;
    d.player.life = 22; d.player.shield = 6; d.player.thorns = 3;
    d.energy = 3;
    run.relics = ['ember-heart', 'tide-charm'];
    const byName = (name) => {
      const i = d.deck.findIndex(c => c.name === name);
      return i >= 0 ? d.deck.splice(i, 1)[0] : d.deck.pop();
    };
    d.hand = ['Pyre Blast', 'Tide Guard', 'Frost Lock', 'Sap Mend', 'Starfall'].map(byName);
    d.playedThisTurn = ['Flame Lash', 'Spark Jab'].map(byName);
    d.discard = d.playedThisTurn.concat(d.deck.splice(0, 7));
    d.comboDone = { ember: true };
    d.intent = { kind: 'strike', value: 9, label: 'will strike for 9', icon: '⚔' };
    d.justDrawn.clear();
    d.log = ['EMBER COMBO: +7 burn damage (Ember Heart).'];
    run.stats = { turns: 3, cardsPlayed: 9, combos: 2, biggestHit: 11, damageDealt: 21, rivalsBeaten: 1 };
    render();
    showBanner('EMBER COMBO!', '+7 burn damage — Ember Heart relic!', '', true);
    burstFrozen(640, 320, ['#ff5a2a', '#ffb03a', '#ffd94d', '#ffffff'], 44, 11);
    burstFrozen(84, 76, ['#ff5a2a', '#ffb03a', '#7fe3ff', '#ffffff'], 26, 5);
    floatText(212, 196, '-13', '', true);
  } else if (kind === 'win' || kind === 'loss') {
    run.stats = { turns: 14, cardsPlayed: 31, combos: 7, biggestHit: 19, damageDealt: 96, rivalsBeaten: kind === 'win' ? 3 : 1 };
    run.relics = kind === 'win' ? ['ember-heart', 'star-lens'] : ['tide-charm'];
    run.screen = kind;
    render();
    if (kind === 'win') {
      burstFrozen(640, 84, ['#ff5a2a', '#ffb03a', '#1f9be0', '#3fbf4f', '#9b4dff', '#ffd94d'], 60, 23);
      burstFrozen(300, 240, ['#ffb03a', '#ffd94d', '#ff5a2a', '#ffffff'], 40, 31);
      burstFrozen(980, 240, ['#39c2e8', '#9b4dff', '#ffd94d', '#ffffff'], 40, 47);
    }
  }
}

if (shot) setupShotState(shot);
else render();

// Playtest/debug handle (harmless in production).
window.__emberfall = { get run() { return run; }, tryPlayCard, tryEndTurn };
