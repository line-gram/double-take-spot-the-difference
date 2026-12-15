/* Double Take scenes: three hand-drawn inline-SVG pictures.
   Each scene function takes (uid, altered). With altered=false it draws the original;
   with altered=true it draws the same picture with exactly seven changes, listed in the
   level's `diffs` (centre + radius in the 640x480 picture space, plus a label).
   uid prefixes every gradient id so the two panels never share defs. */
'use strict';

/* ---------- tiny drawing helpers ---------- */
function cloud(x, y, s, fill, cls) {
  return `<g class="${cls || ''}" fill="${fill}">
    <ellipse cx="${x}" cy="${y}" rx="${46 * s}" ry="${17 * s}"/>
    <ellipse cx="${x - 30 * s}" cy="${y + 6 * s}" rx="${30 * s}" ry="${13 * s}"/>
    <ellipse cx="${x + 32 * s}" cy="${y + 6 * s}" rx="${32 * s}" ry="${14 * s}"/>
    <ellipse cx="${x + 2 * s}" cy="${y - 12 * s}" rx="${28 * s}" ry="${16 * s}"/>
  </g>`;
}
function gull(x, y, s, stroke) {
  return `<path d="M ${x - 16 * s} ${y} Q ${x - 6 * s} ${y - 11 * s} ${x} ${y}
                 Q ${x + 6 * s} ${y - 11 * s} ${x + 16 * s} ${y}"
    fill="none" stroke="${stroke}" stroke-width="${3.2 * s}" stroke-linecap="round"/>`;
}
function pine(x, y, s, dark, light) {
  return `<g>
    <rect x="${x - 4 * s}" y="${y - 16 * s}" width="${8 * s}" height="${18 * s}" rx="${3 * s}" fill="#7a4a2b"/>
    <polygon points="${x},${y - 96 * s} ${x - 30 * s},${y - 34 * s} ${x + 30 * s},${y - 34 * s}" fill="${dark}"/>
    <polygon points="${x},${y - 78 * s} ${x - 36 * s},${y - 12 * s} ${x + 36 * s},${y - 12 * s}" fill="${light}"/>
  </g>`;
}
function roundTree(x, y, s, leaf, leafDark, fruit) {
  const apples = fruit ? `
    <circle cx="${x - 26 * s}" cy="${y - 66 * s}" r="${6 * s}" fill="${fruit}"/>
    <circle cx="${x + 18 * s}" cy="${y - 84 * s}" r="${6 * s}" fill="${fruit}"/>
    <circle cx="${x + 30 * s}" cy="${y - 48 * s}" r="${6 * s}" fill="${fruit}"/>
    <circle cx="${x - 6 * s}" cy="${y - 44 * s}" r="${6 * s}" fill="${fruit}"/>
    <circle cx="${x - 38 * s}" cy="${y - 40 * s}" r="${5.4 * s}" fill="${fruit}"/>` : '';
  return `<g>
    <path d="M ${x - 6 * s} ${y} Q ${x - 3 * s} ${y - 34 * s} ${x - 16 * s} ${y - 52 * s}
             M ${x + 6 * s} ${y} Q ${x + 4 * s} ${y - 36 * s} ${x + 20 * s} ${y - 56 * s}"
      stroke="#7a4a2b" stroke-width="${9 * s}" fill="none" stroke-linecap="round"/>
    <rect x="${x - 6 * s}" y="${y - 38 * s}" width="${12 * s}" height="${40 * s}" rx="${5 * s}" fill="#8a5632"/>
    <circle cx="${x}" cy="${y - 78 * s}" r="${42 * s}" fill="${leaf}"/>
    <circle cx="${x - 36 * s}" cy="${y - 54 * s}" r="${28 * s}" fill="${leafDark}"/>
    <circle cx="${x + 36 * s}" cy="${y - 56 * s}" r="${29 * s}" fill="${leaf}"/>
    <circle cx="${x + 4 * s}" cy="${y - 100 * s}" r="${26 * s}" fill="${leafDark}"/>
    ${apples}
  </g>`;
}
function star4(x, y, s, fill, cls) {
  return `<path class="${cls || ''}" fill="${fill}" d="M ${x} ${y - 11 * s}
    L ${x + 3 * s} ${y - 3 * s} L ${x + 11 * s} ${y} L ${x + 3 * s} ${y + 3 * s}
    L ${x} ${y + 11 * s} L ${x - 3 * s} ${y + 3 * s} L ${x - 11 * s} ${y}
    L ${x - 3 * s} ${y - 3 * s} Z"/>`;
}
function windowPane(x, y, w, h, lit) {
  return `<g>
    <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3"
      fill="${lit ? '#ffd166' : '#33506e'}" stroke="#22304a" stroke-width="2.4"/>
    <line x1="${x + w / 2}" y1="${y}" x2="${x + w / 2}" y2="${y + h}" stroke="#22304a" stroke-width="2"/>
    <line x1="${x}" y1="${y + h / 2}" x2="${x + w}" y2="${y + h / 2}" stroke="#22304a" stroke-width="2"/>
  </g>`;
}

/* =====================================================================
   Scene 1 — Harbor Lighthouse (easy)
   ===================================================================== */
function harborScene(uid, alt) {
  const stripe = alt ? '#0e9594' : '#e4572e';
  const sail = alt ? '#ff9f1c' : '#fff7e6';
  const buoy = alt ? '#8e5bd6' : '#e4572e';
  const flag = alt ? '' : `
    <line x1="512" y1="38" x2="512" y2="76" stroke="#22304a" stroke-width="4" stroke-linecap="round"/>
    <polygon points="512,40 546,49 512,60" fill="#ff6b5e"/>`;
  const extraGull = alt ? gull(368, 92, 1.05, '#33506e') : '';
  const cottageWindow = alt ? '#33506e' : '#ffd166';
  const lantern = alt ? '#9db4c8' : '#ffd166';
  return `<svg viewBox="0 0 640 480" role="img" aria-label="Harbor with a lighthouse">
  <defs>
    <linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8fd8f2"/><stop offset="0.62" stop-color="#cdeffd"/>
      <stop offset="1" stop-color="#fef3d3"/>
    </linearGradient>
    <linearGradient id="${uid}-sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#3fb6c9"/><stop offset="1" stop-color="#1668a8"/>
    </linearGradient>
    <linearGradient id="${uid}-rock" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#8d99ae"/><stop offset="1" stop-color="#5d6b82"/>
    </linearGradient>
  </defs>
  <rect width="640" height="480" fill="url(#${uid}-sky)"/>
  <circle cx="92" cy="78" r="52" fill="#ffe29a" opacity="0.65"/>
  <circle cx="92" cy="78" r="36" fill="#ffd166"/>
  <g class="anim-cloud">${cloud(238, 66, 0.9, '#ffffff')}</g>
  <g class="anim-cloud slow">${cloud(448, 46, 0.7, '#ffffff')}</g>
  ${cloud(120, 150, 0.62, '#ffffff', 'anim-cloud slow')}
  ${gull(300, 118, 1, '#33506e')}${gull(352, 140, 0.8, '#33506e')}${extraGull}
  ${gull(176, 108, 0.72, '#4a6b8a')}

  <!-- distant headland -->
  <path d="M0 292 Q120 238 252 272 Q340 294 430 282 L640 300 L640 480 L0 480 Z" fill="#7fb069" opacity="0.55"/>
  <!-- sea -->
  <rect y="306" width="640" height="174" fill="url(#${uid}-sea)"/>
  <g stroke="#bdeffc" stroke-width="4" stroke-linecap="round" opacity="0.75">
    <path d="M36 356 q18 -9 36 0 q18 9 36 0" fill="none"/>
    <path d="M300 442 q18 -9 36 0 q18 9 36 0" fill="none"/>
    <path d="M500 452 q18 -9 36 0 q18 9 36 0" fill="none"/>
    <path d="M180 398 q15 -8 30 0 q15 8 30 0" fill="none"/>
    <path d="M540 392 q15 -8 30 0 q15 8 30 0" fill="none"/>
  </g>
  <ellipse cx="92" cy="330" rx="58" ry="8" fill="#ffe29a" opacity="0.5"/>

  <!-- shore + cottages (left) -->
  <path d="M0 480 L0 330 Q90 306 196 322 Q268 334 300 372 L300 480 Z" fill="#8fce6e"/>
  <path d="M0 480 L0 372 Q120 348 232 372 Q286 384 300 410 L300 480 Z" fill="#6db356"/>
  <g>
    <rect x="52" y="252" width="104" height="76" rx="6" fill="#fff4e0"/>
    <polygon points="40,256 104,206 168,256" fill="#c75146"/>
    <rect x="92" y="288" width="26" height="40" rx="4" fill="#7a4a2b"/>
    <circle cx="112" cy="309" r="3" fill="#ffd166"/>
    <rect x="62" y="268" width="22" height="22" rx="3" fill="${cottageWindow}" stroke="#22304a" stroke-width="2.4"/>
    <line x1="73" y1="268" x2="73" y2="290" stroke="#22304a" stroke-width="2"/>
    <rect x="126" y="268" width="22" height="22" rx="3" fill="#ffd166" stroke="#22304a" stroke-width="2.4"/>
    <line x1="137" y1="268" x2="137" y2="290" stroke="#22304a" stroke-width="2"/>
    <rect x="128" y="216" width="16" height="30" fill="#a9714b"/>
    <circle cx="140" cy="202" r="9" fill="#ffffff" opacity="0.85"/>
    <circle cx="150" cy="188" r="12" fill="#ffffff" opacity="0.7"/>
  </g>
  <g>
    <rect x="178" y="278" width="78" height="56" rx="6" fill="#ffe3ec"/>
    <polygon points="168,282 217,244 266,282" fill="#5b7fa6"/>
    <rect x="206" y="302" width="22" height="32" rx="4" fill="#5b4a68"/>
    <rect x="186" y="290" width="18" height="18" rx="3" fill="#ffd166" stroke="#22304a" stroke-width="2.2"/>
    <rect x="234" y="290" width="18" height="18" rx="3" fill="#bdeffc" stroke="#22304a" stroke-width="2.2"/>
  </g>
  ${pine(34, 356, 0.85, '#2d6a4f', '#40916c')}
  ${pine(282, 368, 0.7, '#2d6a4f', '#40916c')}
  <g fill="#ff8fab">
    <circle cx="70" cy="352" r="5"/><circle cx="96" cy="362" r="5"/><circle cx="150" cy="356" r="5"/>
    <circle cx="210" cy="366" r="5"/><circle cx="248" cy="354" r="5"/>
  </g>

  <!-- sailboat -->
  <g class="anim-bob">
    <line x1="252" y1="300" x2="252" y2="384" stroke="#7a4a2b" stroke-width="6" stroke-linecap="round"/>
    <polygon points="258,306 258,376 312,376" fill="${sail}" stroke="#d9c9a8" stroke-width="2"/>
    <polygon points="246,314 246,376 204,376" fill="#ffe8c9" stroke="#d9c9a8" stroke-width="2"/>
    <path d="M196 384 L322 384 L300 414 L220 414 Z" fill="#c75146"/>
    <rect x="196" y="384" width="126" height="9" fill="#8a3324"/>
    <circle cx="238" cy="401" r="6" fill="#ffd166"/><circle cx="262" cy="401" r="6" fill="#ffd166"/>
    <circle cx="286" cy="401" r="6" fill="#ffd166"/>
  </g>
  <ellipse cx="259" cy="424" rx="72" ry="7" fill="#0d4d7a" opacity="0.35"/>

  <!-- buoy -->
  <g class="anim-bob">
    <polygon points="576,360 600,360 594,398 582,398" fill="${buoy}"/>
    <rect x="579" y="372" width="18" height="9" fill="#ffffff"/>
    <circle cx="588" cy="354" r="8" fill="#ffd166" stroke="#22304a" stroke-width="2.4"/>
  </g>

  <!-- pier + crates + lantern -->
  <g>
    <rect x="318" y="398" width="196" height="14" rx="4" fill="#a9714b"/>
    <g fill="#7a4a2b">
      <rect x="332" y="412" width="12" height="40"/><rect x="398" y="412" width="12" height="40"/>
      <rect x="470" y="412" width="12" height="40"/>
    </g>
    <g stroke="#8a5632" stroke-width="3">
      <line x1="352" y1="398" x2="352" y2="412"/><line x1="392" y1="398" x2="392" y2="412"/>
      <line x1="432" y1="398" x2="432" y2="412"/><line x1="472" y1="398" x2="472" y2="412"/>
    </g>
    <rect x="352" y="364" width="40" height="36" rx="4" fill="#d9a05b" stroke="#8a5632" stroke-width="3"/>
    <line x1="352" y1="364" x2="392" y2="400" stroke="#8a5632" stroke-width="3"/>
    <line x1="392" y1="364" x2="352" y2="400" stroke="#8a5632" stroke-width="3"/>
    <rect x="398" y="372" width="34" height="28" rx="4" fill="#c98d45" stroke="#8a5632" stroke-width="3"/>
    <ellipse cx="452" cy="382" rx="17" ry="20" fill="#5b7fa6"/>
    <path d="M436 372 q16 8 32 0 M436 392 q16 8 32 0" stroke="#33506e" stroke-width="3.4" fill="none"/>
    <line x1="330" y1="398" x2="330" y2="344" stroke="#22304a" stroke-width="5" stroke-linecap="round"/>
    <circle cx="330" cy="334" r="17" fill="${lantern}" opacity="0.45" class="anim-flicker"/>
    <rect x="319" y="322" width="22" height="24" rx="5" fill="${lantern}" stroke="#22304a" stroke-width="3"/>
    <polygon points="316,322 344,322 330,308" fill="#22304a"/>
  </g>

  <!-- lighthouse rock + tower -->
  <path d="M428 480 Q446 398 512 392 Q592 398 612 480 Z" fill="url(#${uid}-rock)"/>
  <path d="M462 452 q30 -16 62 -4 M486 424 q22 -10 44 -2" stroke="#46536a" stroke-width="5" fill="none" stroke-linecap="round"/>
  <g>
    <polygon points="484,398 492,168 532,168 540,398" fill="#fff7e6"/>
    <polygon points="488,332 536,332 538,382 486,382" fill="${stripe}"/>
    <polygon points="490,252 534,252 535,300 489,300" fill="${stripe}"/>
    <polygon points="492,176 532,176 533,220 491,220" fill="${stripe}"/>
    <rect x="480" y="146" width="64" height="14" rx="5" fill="#22304a"/>
    <g stroke="#22304a" stroke-width="3">
      <line x1="486" y1="146" x2="486" y2="128"/><line x1="500" y1="146" x2="500" y2="128"/>
      <line x1="514" y1="146" x2="514" y2="128"/><line x1="528" y1="146" x2="528" y2="128"/>
      <line x1="538" y1="146" x2="538" y2="128"/>
    </g>
    <rect x="492" y="100" width="40" height="30" rx="4" fill="#ffd166" stroke="#22304a" stroke-width="3.4"/>
    <line x1="512" y1="100" x2="512" y2="130" stroke="#22304a" stroke-width="3"/>
    <polygon points="486,102 538,102 512,72" fill="#c75146"/>
    ${flag}
    <rect x="502" y="356" width="20" height="42" rx="9" fill="#33506e"/>
    <rect x="503" y="266" width="18" height="22" rx="8" fill="#33506e"/>
  </g>
  <g fill="#ffffff" opacity="0.85">
    <ellipse cx="446" cy="470" rx="34" ry="7"/><ellipse cx="590" cy="466" rx="30" ry="6"/>
    <ellipse cx="352" cy="462" rx="26" ry="6"/>
  </g>
</svg>`;
}

/* =====================================================================
   Scene 2 — Autumn Farm (medium)
   ===================================================================== */
function farmScene(uid, alt) {
  const barnRoof = alt ? '#5b7fa6' : '#8a3324';
  const apples = alt ? '#7fb069' : '#e4572e';
  const tractor = alt ? '#e8890c' : '#2a9d5c';
  const blades = alt ? 3 : 4;
  const bladeSet = [];
  for (let i = 0; i < blades; i++) {
    const a = (i * 360) / blades + 18;
    bladeSet.push(`<g transform="rotate(${a} 528 150)">
      <polygon points="528,150 516,84 540,84" fill="#e8eef4" stroke="#8d99ae" stroke-width="2.4"/>
    </g>`);
  }
  const pumpkinPatch = alt ? '' : `
    <g>
      <ellipse cx="452" cy="430" rx="21" ry="16" fill="#f4842c"/>
      <path d="M440 418 q4 12 0 24 M452 414 q0 16 0 32 M464 418 q-4 12 0 24"
        stroke="#c75e12" stroke-width="3" fill="none"/>
      <rect x="448" y="408" width="8" height="9" rx="3" fill="#2d6a4f"/>
    </g>`;
  const cowSpot = alt ? '' : '<ellipse cx="330" cy="404" rx="17" ry="12" fill="#5b4a68" transform="rotate(-14 330 404)"/>';
  const hayX = alt ? 150 : 96;
  return `<svg viewBox="0 0 640 480" role="img" aria-label="Autumn farm with a barn">
  <defs>
    <linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffd9a0"/><stop offset="0.55" stop-color="#ffeecf"/>
      <stop offset="1" stop-color="#fff8e6"/>
    </linearGradient>
    <linearGradient id="${uid}-field" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#e9c46a"/><stop offset="1" stop-color="#d9a441"/>
    </linearGradient>
  </defs>
  <rect width="640" height="480" fill="url(#${uid}-sky)"/>
  <circle cx="556" cy="74" r="48" fill="#ffb703" opacity="0.4"/>
  <circle cx="556" cy="74" r="33" fill="#ffb703"/>
  <g class="anim-cloud">${cloud(150, 62, 0.85, '#ffffff')}</g>
  <g class="anim-cloud slow">${cloud(392, 44, 0.66, '#ffffff')}</g>
  ${gull(286, 104, 0.85, '#8a6d3b')}${gull(330, 126, 0.65, '#8a6d3b')}

  <!-- hills + field -->
  <path d="M0 268 Q140 214 300 248 Q470 282 640 240 L640 480 L0 480 Z" fill="#a7c957"/>
  <path d="M0 330 Q200 296 420 322 Q560 338 640 326 L640 480 L0 480 Z" fill="url(#${uid}-field)"/>
  <g stroke="#c98d2d" stroke-width="5" stroke-linecap="round" opacity="0.65">
    <path d="M-10 386 Q220 356 650 380" fill="none"/>
    <path d="M-10 428 Q240 398 650 424" fill="none"/>
    <path d="M-10 466 Q260 440 650 462" fill="none"/>
  </g>
  <g stroke="#f2d492" stroke-width="4" stroke-linecap="round">
    <path d="M60 356 v-16 M66 356 v-20 M54 356 v-13"/>
    <path d="M560 368 v-16 M566 368 v-20 M554 368 v-13"/>
    <path d="M300 470 v-16 M306 470 v-20 M294 470 v-13"/>
    <path d="M486 452 v-15 M492 452 v-19 M480 452 v-12"/>
  </g>

  <!-- barn + silo -->
  <g>
    <rect x="238" y="168" width="46" height="150" rx="8" fill="#c9d4e0"/>
    <path d="M238 176 a23 23 0 0 1 46 0 Z" fill="#8d99ae"/>
    <g stroke="#9fb2c8" stroke-width="3">
      <line x1="238" y1="212" x2="284" y2="212"/><line x1="238" y1="248" x2="284" y2="248"/>
      <line x1="238" y1="284" x2="284" y2="284"/>
    </g>
    <rect x="66" y="216" width="178" height="122" rx="6" fill="#c75146"/>
    <g stroke="#a83e35" stroke-width="4">
      <line x1="96" y1="216" x2="96" y2="338"/><line x1="126" y1="216" x2="126" y2="338"/>
      <line x1="186" y1="216" x2="186" y2="338"/><line x1="216" y1="216" x2="216" y2="338"/>
    </g>
    <polygon points="52,220 104,160 206,160 258,220" fill="${barnRoof}"/>
    <rect x="104" y="160" width="102" height="12" rx="5" fill="${barnRoof}"/>
    <rect x="132" y="182" width="46" height="40" rx="4" fill="#fff4e0" stroke="#8a3324" stroke-width="4"/>
    <line x1="132" y1="182" x2="178" y2="222" stroke="#8a3324" stroke-width="4"/>
    <line x1="178" y1="182" x2="132" y2="222" stroke="#8a3324" stroke-width="4"/>
    <rect x="124" y="262" width="62" height="76" rx="4" fill="#a83e35" stroke="#fff4e0" stroke-width="5"/>
    <line x1="124" y1="262" x2="186" y2="338" stroke="#fff4e0" stroke-width="5"/>
    <line x1="186" y1="262" x2="124" y2="338" stroke="#fff4e0" stroke-width="5"/>
    ${windowPane(82, 252, 26, 30, true)}
    ${windowPane(202, 252, 26, 30, false)}
    <g>
      <line x1="155" y1="160" x2="155" y2="132" stroke="#22304a" stroke-width="4" stroke-linecap="round"/>
      <polygon points="155,132 141,142 155,150 169,142" fill="#22304a"/>
      <circle cx="155" cy="128" r="5" fill="#ffd166"/>
    </g>
  </g>

  <!-- windmill -->
  <g>
    <polygon points="506,338 522,196 534,196 550,338" fill="#8d99ae"/>
    <g stroke="#6b7a90" stroke-width="4">
      <line x1="512" y1="292" x2="544" y2="292"/><line x1="516" y1="248" x2="540" y2="248"/>
      <line x1="512" y1="292" x2="540" y2="248"/><line x1="544" y1="292" x2="516" y2="248"/>
    </g>
    <g class="anim-spin-slow">${bladeSet.join('')}</g>
    <circle cx="528" cy="150" r="11" fill="#c75146" stroke="#8a3324" stroke-width="3"/>
  </g>

  <!-- apple tree + pines -->
  ${roundTree(356, 340, 1.05, '#e07a3f', '#c75e12', apples)}
  ${pine(614, 344, 0.95, '#7a4a21', '#a9714b')}
  ${pine(30, 352, 0.8, '#7a4a21', '#a9714b')}

  <!-- fence -->
  <g stroke="#a9714b" stroke-width="6" stroke-linecap="round">
    <line x1="252" y1="366" x2="640" y2="352"/>
    <line x1="252" y1="386" x2="640" y2="372"/>
  </g>
  <g fill="#8a5632">
    <rect x="268" y="348" width="10" height="52" rx="3"/><rect x="348" y="345" width="10" height="52" rx="3"/>
    <rect x="428" y="342" width="10" height="52" rx="3"/><rect x="508" y="340" width="10" height="52" rx="3"/>
    <rect x="588" y="337" width="10" height="52" rx="3"/>
  </g>

  <!-- cow -->
  <g>
    <rect x="296" y="420" width="11" height="34" rx="5" fill="#f4f1ea"/>
    <rect x="352" y="420" width="11" height="34" rx="5" fill="#f4f1ea"/>
    <ellipse cx="332" cy="404" rx="52" ry="30" fill="#fbf8f2"/>
    ${cowSpot}
    <ellipse cx="306" cy="416" rx="13" ry="9" fill="#5b4a68" transform="rotate(12 306 416)"/>
    <path d="M282 392 q-14 22 -6 44" stroke="#d9d2c4" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="276" cy="440" r="7" fill="#5b4a68"/>
    <g>
      <ellipse cx="392" cy="392" rx="24" ry="21" fill="#fbf8f2"/>
      <ellipse cx="402" cy="404" rx="15" ry="11" fill="#f2b8c6"/>
      <circle cx="397" cy="403" r="2.6" fill="#8a4a5e"/><circle cx="408" cy="403" r="2.6" fill="#8a4a5e"/>
      <circle cx="388" cy="386" r="3.6" fill="#22304a"/>
      <ellipse cx="372" cy="378" rx="11" ry="6" fill="#f2b8c6" transform="rotate(-28 372 378)"/>
      <path d="M380 372 q4 -10 12 -12 M398 371 q8 -8 14 -7" stroke="#d9c9a8" stroke-width="5" fill="none" stroke-linecap="round"/>
      <rect x="376" y="408" width="17" height="13" rx="5" fill="#ffd166"/>
      <circle cx="384" cy="424" r="4.5" fill="#e8890c"/>
    </g>
  </g>

  <!-- tractor -->
  <g>
    <rect x="96" y="392" width="86" height="34" rx="9" fill="${tractor}"/>
    <rect x="128" y="352" width="46" height="46" rx="8" fill="${tractor}"/>
    <rect x="136" y="360" width="30" height="28" rx="5" fill="#bdeffc"/>
    <rect x="104" y="366" width="9" height="30" rx="4" fill="#46536a"/>
    <circle cx="108" cy="360" r="7" fill="#dfe7ef" opacity="0.8"/>
    <circle cx="122" cy="434" r="27" fill="#2f3542"/>
    <circle cx="122" cy="434" r="13" fill="#ffd166"/>
    <circle cx="186" cy="444" r="18" fill="#2f3542"/>
    <circle cx="186" cy="444" r="8.5" fill="#ffd166"/>
    <rect x="88" y="404" width="16" height="12" rx="4" fill="#46536a"/>
  </g>

  <!-- hay bale (moves in the altered picture) + pumpkins -->
  <g>
    <circle cx="${hayX}" cy="452" r="24" fill="#f2d492"/>
    <circle cx="${hayX}" cy="452" r="16" fill="none" stroke="#d9a441" stroke-width="4"/>
    <circle cx="${hayX}" cy="452" r="8" fill="none" stroke="#d9a441" stroke-width="4"/>
  </g>
  <g>
    <ellipse cx="404" cy="446" rx="17" ry="13" fill="#f4842c"/>
    <path d="M394 436 q3 10 0 20 M404 433 q0 13 0 26 M414 436 q-3 10 0 20" stroke="#c75e12" stroke-width="2.6" fill="none"/>
    <rect x="400" y="428" width="7" height="8" rx="3" fill="#2d6a4f"/>
    <ellipse cx="540" cy="438" rx="19" ry="14" fill="#f4842c"/>
    <path d="M529 427 q3 11 0 22 M540 424 q0 14 0 28 M551 427 q-3 11 0 22" stroke="#c75e12" stroke-width="2.8" fill="none"/>
    <rect x="536" y="419" width="8" height="9" rx="3" fill="#2d6a4f"/>
  </g>
  ${pumpkinPatch}
  <g fill="#c75146">
    <circle cx="238" cy="448" r="5"/><circle cx="262" cy="460" r="5"/>
    <circle cx="578" cy="462" r="5"/><circle cx="36" cy="452" r="5"/>
  </g>
</svg>`;
}

/* =====================================================================
   Scene 3 — Rooftop Garden at Dusk (hard)
   ===================================================================== */
function rooftopScene(uid, alt) {
  const moon = alt
    ? '<circle cx="104" cy="84" r="34" fill="#fdf6d8"/><circle cx="92" cy="74" r="7" fill="#e8dcb0"/><circle cx="116" cy="96" r="5.4" fill="#e8dcb0"/><circle cx="112" cy="68" r="4.4" fill="#e8dcb0"/>'
    : `<path d="M126 52 a36 36 0 1 0 22 58 a29 29 0 1 1 -22 -58 Z" fill="#fdf6d8"/>`;
  const billboardIcon = alt
    ? star4(452, 168, 2.5, '#ffd166')
    : `<path d="M452 192 C420 166 428 138 446 138 C456 138 452 150 452 154
             C452 150 448 138 458 138 C476 138 484 166 452 192 Z" fill="#ff6b9d"/>`;
  const billboardWord = alt ? 'STAR' : 'LOVE';
  const cat = alt ? '' : `
    <g fill="#2b2440">
      <ellipse cx="196" cy="356" rx="27" ry="15"/>
      <circle cx="222" cy="342" r="13"/>
      <polygon points="213,334 216,320 224,331"/>
      <polygon points="226,331 233,319 235,334"/>
      <path d="M172 352 q-24 -4 -22 -30" stroke="#2b2440" stroke-width="8" fill="none" stroke-linecap="round"/>
    </g>
    <circle cx="226" cy="341" r="2.4" fill="#ffd166"/>`;
  const scope = alt
    ? `<g transform="rotate(24 486 356)">
         <rect x="442" y="344" width="92" height="24" rx="12" fill="#7c5cbf"/>
         <rect x="442" y="344" width="20" height="24" rx="9" fill="#ffd166"/>
         <rect x="514" y="340" width="22" height="32" rx="9" fill="#4a3a75"/>
       </g>`
    : `<g transform="rotate(-24 486 356)">
         <rect x="442" y="344" width="92" height="24" rx="12" fill="#7c5cbf"/>
         <rect x="514" y="344" width="20" height="24" rx="9" fill="#ffd166"/>
         <rect x="436" y="340" width="22" height="32" rx="9" fill="#4a3a75"/>
       </g>`;
  const flowers = alt ? '#ffd166' : '#ff6b9d';
  const darkWindow = alt ? '#2e2a4a' : '#ffd166';
  const bulbGap = alt ? '' : '<circle cx="320" cy="300" r="8" fill="#ffd166" class="anim-flicker"/>';
  const ledgePigeon = `
    <g>
      <ellipse cx="566" cy="372" rx="17" ry="12" fill="#8d99ae"/>
      <circle cx="582" cy="362" r="8.5" fill="#6b7a90"/>
      <polygon points="590,362 600,365 590,368" fill="#ffb703"/>
      <path d="M552 368 l-18 -8 4 16 Z" fill="#6b7a90"/>
      <circle cx="584" cy="360" r="2" fill="#22304a"/>
    </g>`;
  const litWindows = (x0, y0, cols, rows, dx, dy, seed) => {
    let out = '';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const lit = ((r * 7 + c * 3 + seed) % 5) < 2;
        out += `<rect x="${x0 + c * dx}" y="${y0 + r * dy}" width="13" height="17" rx="2"
          fill="${lit ? '#ffd98a' : '#3a3560'}"/>`;
      }
    }
    return out;
  };
  return `<svg viewBox="0 0 640 480" role="img" aria-label="Rooftop garden at dusk">
  <defs>
    <linearGradient id="${uid}-sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2b2a5e"/><stop offset="0.55" stop-color="#6d4a8f"/>
      <stop offset="1" stop-color="#e88ca0"/>
    </linearGradient>
    <linearGradient id="${uid}-roof" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4a4368"/><stop offset="1" stop-color="#332e4f"/>
    </linearGradient>
  </defs>
  <rect width="640" height="480" fill="url(#${uid}-sky)"/>
  <circle cx="104" cy="84" r="56" fill="#fdf6d8" opacity="0.16"/>
  ${moon}
  ${star4(216, 58, 0.9, '#ffffff', 'anim-twinkle')}
  ${star4(330, 40, 0.7, '#ffe9b8', 'anim-twinkle')}
  ${star4(470, 66, 0.85, '#ffffff', 'anim-twinkle')}
  ${star4(586, 44, 0.65, '#ffe9b8', 'anim-twinkle')}
  ${star4(268, 122, 0.55, '#ffffff', 'anim-twinkle')}
  ${star4(40, 168, 0.6, '#ffe9b8', 'anim-twinkle')}
  <g fill="#ffffff">
    <circle cx="176" cy="96" r="2.6"/><circle cx="392" cy="92" r="2.4"/><circle cx="540" cy="118" r="2.6"/>
    <circle cx="612" cy="170" r="2.2"/><circle cx="300" cy="168" r="2.2"/><circle cx="66" cy="228" r="2.2"/>
  </g>
  <g class="anim-cloud slow" opacity="0.5">${cloud(520, 150, 0.72, '#4a3a75')}</g>
  <g class="anim-cloud" opacity="0.45">${cloud(150, 196, 0.6, '#4a3a75')}</g>

  <!-- skyline -->
  <g>
    <rect x="-8" y="238" width="96" height="170" fill="#3a3560"/>
    ${litWindows(8, 256, 3, 5, 26, 30, 1)}
    <rect x="96" y="196" width="84" height="212" fill="#443d6e"/>
    ${litWindows(110, 214, 2, 6, 30, 31, 3)}
    <rect x="188" y="262" width="104" height="146" fill="#37325c"/>
    ${litWindows(204, 280, 3, 4, 30, 31, 2)}
    <rect x="300" y="222" width="76" height="186" fill="#403a68"/>
    ${litWindows(314, 240, 2, 5, 30, 31, 4)}
    <rect x="384" y="252" width="66" height="156" fill="#37325c"/>
    ${litWindows(398, 270, 2, 4, 28, 31, 0)}
    <rect x="536" y="206" width="112" height="202" fill="#443d6e"/>
    ${litWindows(552, 224, 3, 6, 30, 31, 5)}
    <rect x="128" y="176" width="8" height="22" fill="#2b2440"/>
    <circle cx="132" cy="172" r="4.5" fill="#ff6b5e" class="anim-flicker"/>
    <rect x="584" y="186" width="8" height="22" fill="#2b2440"/>
    <circle cx="588" cy="182" r="4.5" fill="#ff6b5e" class="anim-flicker"/>
  </g>

  <!-- billboard -->
  <g>
    <rect x="452" y="216" width="10" height="52" fill="#2b2440"/>
    <rect x="396" y="116" width="122" height="104" rx="10" fill="#241f45" stroke="#ffd166" stroke-width="4"/>
    ${billboardIcon}
    <text x="457" y="212" text-anchor="middle" font-family="Verdana, sans-serif"
      font-size="21" font-weight="bold" letter-spacing="4" fill="#ffffff">${billboardWord}</text>
  </g>

  <!-- the rooftop -->
  <path d="M0 480 L0 398 L640 384 L640 480 Z" fill="url(#${uid}-roof)"/>
  <rect x="0" y="384" width="640" height="16" fill="#5a517e"/>
  <g stroke="#6d6396" stroke-width="4">
    <line x1="80" y1="384" x2="80" y2="400"/><line x1="200" y1="384" x2="200" y2="400"/>
    <line x1="320" y1="384" x2="320" y2="400"/><line x1="440" y1="384" x2="440" y2="400"/>
    <line x1="560" y1="384" x2="560" y2="400"/>
  </g>
  <g stroke="#453e66" stroke-width="4" opacity="0.8">
    <path d="M0 436 L640 424" fill="none"/><path d="M0 466 L640 456" fill="none"/>
  </g>

  <!-- water tower -->
  <g>
    <g stroke="#2b2440" stroke-width="7" stroke-linecap="round">
      <line x1="66" y1="392" x2="84" y2="300"/><line x1="128" y1="392" x2="112" y2="300"/>
      <line x1="74" y1="352" x2="122" y2="352"/>
    </g>
    <path d="M56 300 L56 238 Q56 214 98 214 Q140 214 140 238 L140 300 Q98 316 56 300 Z" fill="#8a5632"/>
    <g stroke="#6e4226" stroke-width="4">
      <line x1="56" y1="246" x2="140" y2="246"/><line x1="56" y1="276" x2="140" y2="276"/>
    </g>
    <polygon points="48,222 98,182 148,222" fill="#5b4a68"/>
    <rect x="86" y="322" width="24" height="30" rx="4" fill="${darkWindow}" stroke="#2b2440" stroke-width="3"/>
  </g>

  <!-- string lights -->
  <g>
    <line x1="150" y1="252" x2="150" y2="392" stroke="#2b2440" stroke-width="6" stroke-linecap="round"/>
    <line x1="492" y1="252" x2="492" y2="388" stroke="#2b2440" stroke-width="6" stroke-linecap="round"/>
    <path d="M150 256 Q320 326 492 256" fill="none" stroke="#241f45" stroke-width="3.4"/>
    <g>
      <circle cx="196" cy="278" r="8" fill="#ff8fab" class="anim-flicker"/>
      <circle cx="248" cy="293" r="8" fill="#7fe0dd" class="anim-flicker"/>
      ${bulbGap}
      <circle cx="392" cy="293" r="8" fill="#ff8fab" class="anim-flicker"/>
      <circle cx="444" cy="278" r="8" fill="#7fe0dd" class="anim-flicker"/>
    </g>
    <path d="M492 256 Q566 300 640 268" fill="none" stroke="#241f45" stroke-width="3.4"/>
    <circle cx="548" cy="284" r="8" fill="#ffd166" class="anim-flicker"/>
    <circle cx="602" cy="276" r="8" fill="#ff8fab" class="anim-flicker"/>
  </g>

  <!-- planters + flowers -->
  <g>
    <rect x="238" y="402" width="128" height="42" rx="8" fill="#7a4a2b"/>
    <rect x="230" y="394" width="144" height="16" rx="7" fill="#8a5632"/>
    <g class="anim-sway">
      <path d="M262 396 q-4 -30 -20 -40 M292 396 q0 -34 -8 -48 M322 396 q4 -32 18 -44 M348 396 q8 -26 22 -34"
        stroke="#2d6a4f" stroke-width="6" fill="none" stroke-linecap="round"/>
      <circle cx="240" cy="352" r="11" fill="${flowers}"/>
      <circle cx="282" cy="344" r="12" fill="${flowers}"/>
      <circle cx="342" cy="348" r="11" fill="${flowers}"/>
      <circle cx="372" cy="360" r="10" fill="${flowers}"/>
      <circle cx="240" cy="352" r="4" fill="#fff3cf"/><circle cx="282" cy="344" r="4.4" fill="#fff3cf"/>
      <circle cx="342" cy="348" r="4" fill="#fff3cf"/><circle cx="372" cy="360" r="3.8" fill="#fff3cf"/>
    </g>
    <g>
      <polygon points="164,444 172,408 216,408 224,444" fill="#c75146"/>
      <rect x="166" y="400" width="56" height="14" rx="6" fill="#a83e35"/>
      <circle cx="194" cy="382" r="24" fill="#2d6a4f"/>
      <circle cx="176" cy="394" r="15" fill="#40916c"/>
      <circle cx="212" cy="394" r="15" fill="#40916c"/>
      <circle cx="186" cy="376" r="5" fill="#ff8fab"/><circle cx="204" cy="386" r="5" fill="#ff8fab"/>
    </g>
  </g>

  <!-- bench, cat, telescope, pigeon -->
  <g>
    <rect x="96" y="424" width="118" height="13" rx="6" fill="#8a5632"/>
    <rect x="96" y="402" width="118" height="11" rx="5" fill="#a9714b"/>
    <rect x="104" y="437" width="11" height="30" fill="#5b4a68"/>
    <rect x="196" y="437" width="11" height="30" fill="#5b4a68"/>
  </g>
  ${cat}
  <g>
    <g stroke="#2b2440" stroke-width="7" stroke-linecap="round">
      <line x1="486" y1="366" x2="452" y2="438"/><line x1="486" y1="366" x2="486" y2="440"/>
      <line x1="486" y1="366" x2="522" y2="438"/>
    </g>
    ${scope}
    <circle cx="486" cy="362" r="10" fill="#2b2440"/>
  </g>
  <g>
    <ellipse cx="420" cy="448" rx="19" ry="13" fill="#8d99ae"/>
    <circle cx="438" cy="437" r="9.5" fill="#6b7a90"/>
    <polygon points="447,437 458,440 447,444" fill="#ffb703"/>
    <path d="M404 444 l-20 -9 5 18 Z" fill="#6b7a90"/>
    <circle cx="440" cy="435" r="2.2" fill="#22304a"/>
    <path d="M416 460 v8 M428 460 v8" stroke="#e8890c" stroke-width="3.4" stroke-linecap="round"/>
  </g>
  ${ledgePigeon}
  <g>
    <rect x="556" y="408" width="66" height="52" rx="8" fill="#6b7a90"/>
    <circle cx="589" cy="434" r="17" fill="#46536a"/>
    <path d="M589 420 v28 M575 434 h28 M579 424 l20 20 M599 424 l-20 20" stroke="#8d99ae" stroke-width="3.4"/>
  </g>
</svg>`;
}

/* ---------- level catalogue ---------- */
const LEVELS = [
  {
    id: 'harbor',
    name: 'Harbor Lighthouse',
    badge: 'Easy',
    badgeClass: 'easy',
    blurb: 'A sleepy little port, one proud lighthouse — and seven things that quietly changed.',
    scene: harborScene,
    diffs: [
      { x: 512, y: 276, r: 44, label: 'The lighthouse stripes turned teal' },
      { x: 528, y: 50, r: 32, label: 'The red flag on the lighthouse vanished' },
      { x: 272, y: 344, r: 40, label: 'The sailboat’s big sail turned orange' },
      { x: 368, y: 92, r: 32, label: 'An extra seagull appeared in the sky' },
      { x: 588, y: 376, r: 34, label: 'The buoy turned purple' },
      { x: 73, y: 279, r: 26, label: 'A cottage window went dark' },
      { x: 330, y: 330, r: 30, label: 'The pier lantern went out' },
    ],
  },
  {
    id: 'farm',
    name: 'Autumn Farm',
    badge: 'Medium',
    badgeClass: 'medium',
    blurb: 'Harvest time at the farm. The cow is innocent; seven other things are not.',
    scene: farmScene,
    diffs: [
      { x: 155, y: 188, r: 46, label: 'The barn roof changed colour' },
      { x: 528, y: 116, r: 46, label: 'The windmill lost a blade' },
      { x: 356, y: 262, r: 50, label: 'The apples turned green' },
      { x: 140, y: 402, r: 48, label: 'The tractor turned orange' },
      { x: 452, y: 428, r: 32, label: 'A pumpkin went missing' },
      { x: 330, y: 404, r: 32, label: 'The cow lost a spot' },
      { x: 150, y: 452, r: 32, altX: 96, altY: 452, label: 'The hay bale rolled away' },
    ],
  },
  {
    id: 'rooftop',
    name: 'Rooftop Garden',
    badge: 'Hard',
    badgeClass: 'hard',
    blurb: 'Dusk over the city, string lights glowing. Small changes hide in the twilight.',
    scene: rooftopScene,
    diffs: [
      { x: 108, y: 84, r: 42, label: 'The crescent moon became full' },
      { x: 457, y: 168, r: 52, label: 'The billboard swapped its heart for a star' },
      { x: 204, y: 344, r: 38, label: 'The rooftop cat slipped away' },
      { x: 486, y: 352, r: 50, label: 'The telescope flipped to point the other way' },
      { x: 306, y: 352, r: 52, label: 'The planter flowers turned yellow' },
      { x: 320, y: 300, r: 28, label: 'A string-light bulb went missing' },
      { x: 98, y: 337, r: 28, label: 'The water-tower window went dark' },
    ],
  },
];
