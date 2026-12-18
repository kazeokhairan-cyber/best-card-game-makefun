// Emberfall Duel — tuning constants and the four elements.
// Each element owns a colour AND a silhouette, so a card reads at thumbnail size.

export const STAGE_W = 1280;
export const STAGE_H = 800;

export const PLAYER_MAX_LIFE = 30;
export const ENERGY_PER_TURN = 3;
export const HAND_LIMIT = 7;
export const OPENING_HAND = 5;
export const DRAW_PER_TURN = 1;

export const ELEMENTS = {
  ember: {
    id: 'ember', name: 'Ember', shape: 'flame',
    main: '#ff5a2a', deep: '#8f1d05', glow: '#ffb03a', ink: '#fff3e2',
    comboName: 'EMBER COMBO', comboText: '+4 burn damage',
  },
  wave: {
    id: 'wave', name: 'Wave', shape: 'wave',
    main: '#1f9be0', deep: '#0a3d66', glow: '#7fe3ff', ink: '#eaf8ff',
    comboName: 'WAVE COMBO', comboText: 'draw 1, +4 shield',
  },
  thorn: {
    id: 'thorn', name: 'Thorn', shape: 'leaf',
    main: '#3fbf4f', deep: '#14532a', glow: '#b6ff7a', ink: '#efffec',
    comboName: 'THORN COMBO', comboText: 'heal 3, thorns 3',
  },
  star: {
    id: 'star', name: 'Star', shape: 'star',
    main: '#9b4dff', deep: '#3b1470', glow: '#ffd94d', ink: '#f6ecff',
    comboName: 'STAR COMBO', comboText: '+2 energy, draw 1',
  },
};

// Opposite pairs fuse into a named reaction when both are played in one turn.
export const REACTIONS = [
  { pair: ['ember', 'wave'], name: 'STEAM BURST', text: '5 damage + draw 1' },
  { pair: ['thorn', 'star'], name: 'BLOOM NOVA', text: 'heal 4 + 4 shield' },
  { pair: ['ember', 'thorn'], name: 'WILDFIRE', text: '6 damage to the rival' },
  { pair: ['wave', 'star'], name: 'MOON TIDE', text: '+2 energy + 4 shield' },
];

// The ladder: three rivals, each meaner and more cunning than the last.
export const RIVALS = [
  {
    name: 'CINDER WHELP', title: 'Rival I · the spark',
    life: 34, hue: '#ff7a3c', face: 'whelp',
    strikes: [6, 7, 8], shields: 6, heals: 0, charges: 0, drains: 0,
    taunt: 'It snaps at your heels, all teeth and sparks.',
  },
  {
    name: 'TIDE REVENANT', title: 'Rival II · the drowned',
    life: 44, hue: '#39c2e8', face: 'revenant',
    strikes: [7, 9, 10], shields: 8, heals: 6, charges: 13, drains: 1,
    taunt: 'It remembers every duel it ever lost. It plans to collect.',
  },
  {
    name: 'THORN SOVEREIGN', title: 'Rival III · the crowned root',
    life: 54, hue: '#7fe06a', face: 'sovereign',
    strikes: [9, 10, 12], shields: 10, heals: 7, charges: 16, drains: 1,
    taunt: 'The garden itself stands up to duel you.',
  },
];
