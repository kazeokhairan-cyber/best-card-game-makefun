// The painted arena behind every screen: a volcano shore under a star sea,
// thorn vines in the corners and a glowing rune circle for the duel table.
// Pure inline SVG (no network, no assets), tinted toward the current rival.

const STARS = [
  [70, 60, 2.4], [180, 130, 1.8], [300, 44, 2.8], [430, 96, 1.6], [560, 40, 2.2],
  [700, 78, 1.7], [820, 36, 2.6], [960, 110, 1.8], [1080, 52, 2.4], [1190, 140, 1.9],
  [240, 210, 1.5], [1020, 200, 1.6], [640, 150, 1.5], [120, 300, 1.4], [1160, 300, 1.5],
  [380, 170, 1.4], [900, 170, 1.4], [500, 120, 1.3], [760, 130, 1.3],
].map(([x, y, r], i) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffeecb" opacity="${0.35 + (i % 5) * 0.13}"/>`).join('');

const EMBERS = [
  [150, 640, 3.2], [260, 560, 2.4], [420, 690, 2.8], [590, 620, 2.2], [760, 680, 3],
  [930, 590, 2.4], [1090, 660, 2.8], [340, 470, 2], [1010, 460, 2.1], [640, 520, 1.8],
].map(([x, y, r], i) =>
  `<circle class="ember-dot" cx="${x}" cy="${y}" r="${r}" fill="#ffb03a" style="animation-delay:${(i % 6) * 0.7}s"/>`).join('');

function thornVine(flip) {
  return `<g transform="translate(${flip ? 1280 : 0},800) scale(${flip ? -1 : 1},-1)" opacity=".55">
    <path d="M0 210 C60 150 40 80 110 30 C70 90 90 140 60 210Z" fill="#0e2e18"/>
    <path d="M0 150 C44 110 34 60 84 18 C52 64 62 104 40 150Z" fill="#14532a"/>
    <path d="M18 176 l26-8 -18 20Z M40 118 l24-4 -16 18Z M66 66 l22 0 -14 16Z" fill="#3fbf4f"/>
    <circle cx="52" cy="140" r="6" fill="#b6ff7a"/><circle cx="88" cy="52" r="5" fill="#b6ff7a"/>
  </g>`;
}

// Full-stage backdrop. `hue` is the current rival's colour for the moon glow
// and rune ring, so each duel visibly changes the arena's mood.
export function arenaBackdrop(hue = '#ffb03a') {
  return `<div class="arena" aria-hidden="true">
  <svg viewBox="0 0 1280 800" preserveAspectRatio="xMidYMid slice">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2a0f33"/><stop offset=".55" stop-color="#1d0a24"/>
        <stop offset="1" stop-color="#12060f"/>
      </linearGradient>
      <radialGradient id="moonGlow" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="${hue}" stop-opacity=".55"/>
        <stop offset="1" stop-color="${hue}" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="lava" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffd94d"/><stop offset=".5" stop-color="#ff5a2a"/>
        <stop offset="1" stop-color="#c21807"/>
      </linearGradient>
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0a3d66" stop-opacity=".0"/>
        <stop offset="1" stop-color="#0a3d66" stop-opacity=".55"/>
      </linearGradient>
    </defs>
    <rect width="1280" height="800" fill="url(#sky)"/>
    ${STARS}
    <circle cx="1115" cy="68" r="160" fill="url(#moonGlow)"/>
    <circle cx="1115" cy="68" r="42" fill="#ffe9c9"/>
    <circle cx="1100" cy="56" r="9" fill="#f2d5a8"/><circle cx="1130" cy="84" r="7" fill="#f2d5a8"/>
    <circle cx="1115" cy="68" r="42" fill="none" stroke="${hue}" stroke-width="3" opacity=".7"/>
    <path d="M0 470 L170 330 L330 440 L470 350 L640 452 L820 342 L990 446 L1130 356 L1280 448 L1280 800 L0 800Z"
      fill="#1a0b26" opacity=".8"/>
    <g>
      <path d="M-40 800 L120 470 L196 408 L262 470 L420 800Z" fill="#3a1a33"/>
            <path d="M196 430 C190 520 214 640 196 740" stroke="url(#lava)" stroke-width="13"
        fill="none" stroke-linecap="round"/>
      <path d="M150 560 C120 630 96 700 104 770" stroke="#ff5a2a" stroke-width="7"
        fill="none" stroke-linecap="round" opacity=".75"/>
                  <circle cx="176" cy="368" r="15" fill="#3a2438" opacity=".8"/>
      <circle cx="208" cy="338" r="20" fill="#3a2438" opacity=".65"/>
      <circle cx="244" cy="304" r="26" fill="#3a2438" opacity=".45"/>
    </g>
    <rect x="0" y="600" width="1280" height="200" fill="url(#sea)"/>
    <g fill="none" stroke="#39c2e8" stroke-width="5" stroke-linecap="round" opacity=".4">
      <path d="M880 640 q28-20 56 0 t56 0 t56 0 t56 0"/>
      <path d="M820 700 q28-20 56 0 t56 0 t56 0 t56 0 t56 0"/>
      <path d="M920 756 q28-20 56 0 t56 0 t56 0"/>
    </g>
    <g fill="none">
      <ellipse cx="640" cy="428" rx="470" ry="196" stroke="${hue}" stroke-width="3" opacity=".34"/>
      <ellipse cx="640" cy="428" rx="392" ry="158" stroke="#ffb03a" stroke-width="2"
        stroke-dasharray="14 18" opacity=".4"/>
      <ellipse cx="640" cy="428" rx="300" ry="116" stroke="#9b4dff" stroke-width="2" opacity=".3"/>
    </g>
    <g font-size="30" font-weight="900" text-anchor="middle">
      <text x="640" y="248" fill="#ff5a2a" opacity=".85">◆</text>
      <text x="640" y="626" fill="#39c2e8" opacity=".85">◆</text>
      <text x="182" y="440" fill="#3fbf4f" opacity=".85">◆</text>
      <text x="1098" y="440" fill="#9b4dff" opacity=".85">◆</text>
    </g>
    ${thornVine(false)}${thornVine(true)}
    ${EMBERS}
  </svg></div>`;
}

// The Ember Crown: the prize on the win screen and the title's promise.
export function crownEmblem(size = 150) {
  return `<svg width="${size}" height="${size * 0.78}" viewBox="0 0 200 156" aria-hidden="true">
    <defs><linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffe98a"/><stop offset=".55" stop-color="#ffb03a"/>
      <stop offset="1" stop-color="#e07b12"/></linearGradient></defs>
    <path d="M14 128 L26 44 L74 92 L100 22 L126 92 L174 44 L186 128Z" fill="url(#gold)"
      stroke="#fff3b0" stroke-width="4" stroke-linejoin="round"/>
    <rect x="14" y="122" width="172" height="24" rx="9" fill="url(#gold)"
      stroke="#fff3b0" stroke-width="4"/>
    <circle cx="26" cy="38" r="11" fill="#ff5a2a" stroke="#fff3b0" stroke-width="3"/>
    <circle cx="100" cy="16" r="13" fill="#ffd94d" stroke="#fff3b0" stroke-width="3"/>
    <circle cx="174" cy="38" r="11" fill="#39c2e8" stroke="#fff3b0" stroke-width="3"/>
    <path d="M100 62 l7 15 16 2 -12 11 3 16 -14-8 -14 8 3-16 -12-11 16-2Z" fill="#fff6e8"/>
    <circle cx="52" cy="134" r="7" fill="#c21807"/><circle cx="100" cy="134" r="8" fill="#9b4dff"/>
    <circle cx="148" cy="134" r="7" fill="#1d8f3a"/>
  </svg>`;
}
