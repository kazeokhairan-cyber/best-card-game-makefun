// Keyboard + mouse wiring. Mouse clicks land on cards/buttons via delegation
// in main.js; this module owns the keyboard map and stage scaling.

export function fitStageToWindow() {
  const stage = document.getElementById('stage');
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  stage.style.transform = `scale(${scale})`;
}

export function bindKeyboard(handlers) {
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k >= '1' && k <= '7') handlers.playByIndex(Number(k) - 1);
    else if (k === 'enter' || k === ' ') { e.preventDefault(); handlers.confirmOrEndTurn(); }
    else if (k === 'r') handlers.restart();
    else if (k === 'm') handlers.toggleMute();
  });
}
