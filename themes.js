/* Themes (look + art) and occasion types. Shared by the invitation page and the app editor. */
(function (g) {
  function rng(seed) { seed = seed % 2147483647 || 7; return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }

  /* ---------- small drawing helpers (SVG strings) ---------- */
  function rose(x, y, r, c) {
    return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})">` +
      `<circle r="${r}" fill="${c[0]}"/>` +
      `<circle cx="${(r * .12).toFixed(1)}" cy="${(r * .1).toFixed(1)}" r="${(r * .72).toFixed(1)}" fill="${c[1]}"/>` +
      `<path d="M${(-r * .42).toFixed(1)},0 a${(r * .42).toFixed(1)},${(r * .42).toFixed(1)} 0 1,1 ${(r * .84).toFixed(1)},0" fill="none" stroke="${c[2]}" stroke-width="${(r * .16).toFixed(1)}" stroke-linecap="round"/>` +
      `<circle r="${(r * .2).toFixed(1)}" fill="${c[2]}"/></g>`;
  }
  function leaf(x, y, len, ang, col, vein) {
    const w = len * .3;
    return `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${ang.toFixed(0)})">` +
      `<path d="M0,0 Q${len * .5},${-w} ${len},0 Q${len * .5},${w} 0,0Z" fill="${col}"/>` +
      (vein ? `<path d="M1,0 L${len * .9},0" stroke="${vein}" stroke-width=".5" opacity=".6"/>` : '') + '</g>';
  }
  function flower5(x, y, r, petal, center) {
    let s = `<g transform="translate(${x.toFixed(1)},${y.toFixed(1)})">`;
    for (let i = 0; i < 5; i++) s += `<ellipse cx="0" cy="${-r * .55}" rx="${r * .42}" ry="${r * .6}" fill="${petal}" transform="rotate(${i * 72})"/>`;
    return s + `<circle r="${r * .28}" fill="${center}"/></g>`;
  }
  function qpt(p0, p1, p2, t) { const u = 1 - t; return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]; }
  /* leaves + flowers along a quadratic curve */
  function garland(p0, p1, p2, o) {
    const R = rng(o.seed || 3); let s = '';
    const n = o.n || 40;
    for (let i = 0; i <= n; i++) {
      const t = i / n, [x, y] = qpt(p0, p1, p2, t);
      const [x2, y2] = qpt(p0, p1, p2, Math.min(1, t + .02));
      const a = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI;
      const side = i % 2 ? 1 : -1;
      s += leaf(x, y, o.leaf * (0.7 + R() * .6), a + side * (35 + R() * 35), o.leaves[Math.floor(R() * o.leaves.length)], o.vein);
    }
    if (o.flowers) for (let i = 0; i < (o.fn || 9); i++) {
      const t = (i + .5) / (o.fn || 9) + (R() - .5) * .05, [x, y] = qpt(p0, p1, p2, Math.max(0, Math.min(1, t)));
      s += o.flowers(x + (R() - .5) * 10, y + (R() - .5) * 10, R);
    }
    return s;
  }
  function swan(x, y, flip, col, beak) {
    return `<g transform="translate(${x},${y}) scale(${flip ? -1 : 1},1)">` +
      `<path d="M-30,6 C-26,-8 -6,-10 8,-4 C16,-1 22,2 26,6 C14,14 -18,16 -30,6Z" fill="${col}"/>` +
      `<path d="M-22,0 C-14,-12 0,-10 8,-6" fill="none" stroke="rgba(0,0,0,.08)" stroke-width="1"/>` +
      `<path d="M16,2 C26,-6 26,-20 18,-30 C12,-38 18,-46 26,-43" fill="none" stroke="${col}" stroke-width="5" stroke-linecap="round"/>` +
      `<circle cx="25" cy="-43" r="3.6" fill="${col}"/>` +
      `<path d="M28,-44 L35,-41 L28,-40Z" fill="${beak}"/></g>`;
  }
  function stars(n, seed, w, h, col) {
    const R = rng(seed); let s = '';
    for (let i = 0; i < n; i++) {
      const r = R() * 1.3 + .3;
      s += `<circle class="tw" style="animation-delay:${(R() * 4).toFixed(2)}s" cx="${(R() * w).toFixed(0)}" cy="${(R() * h).toFixed(0)}" r="${r.toFixed(2)}" fill="${col}"/>`;
    }
    return s;
  }
  function cloud(x, y, s, col, op) {
    return `<g transform="translate(${x},${y}) scale(${s})" fill="${col}" opacity="${op}"><circle cx="0" cy="0" r="22"/><circle cx="24" cy="-10" r="28"/><circle cx="52" cy="0" r="22"/><circle cx="26" cy="10" r="20"/><rect x="-8" y="2" width="70" height="20" rx="10"/></g>`;
  }
  /* ornate corner flourish (drawn for top-left, transformed for the rest) */
  function corner(col, sw) {
    return `<path d="M0,60 C0,25 25,0 60,0 M8,60 C8,30 30,8 60,8 M18,18 C30,4 46,30 30,34 C20,36 20,24 28,24 M18,18 C4,30 30,46 34,30" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`;
  }
  function corners(col, sw, w, h, m) {
    const c = corner(col, sw);
    return `<g transform="translate(${m},${m})">${c}</g><g transform="translate(${w - m},${m}) scale(-1,1)">${c}</g>` +
      `<g transform="translate(${m},${h - m}) scale(1,-1)">${c}</g><g transform="translate(${w - m},${h - m}) scale(-1,-1)">${c}</g>`;
  }
  const W = 400, H = 800;
  const svg = (inner, extra) => `<svg class="art" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" ${extra || ''}>${inner}</svg>`;

  /* ---------- hero scenes ---------- */
  function heroPearl() {
    const roseC = [['#e7aaa6', '#f2c9c2', '#c97f7c'], ['#f4d3cb', '#fbe5df', '#dca59c'], ['#d99592', '#e9b5ae', '#b86c6a']];
    const fl = (x, y, R) => rose(x, y, 6 + R() * 6, roseC[Math.floor(R() * 3)]);
    const L = ['#9db38f', '#86a17a', '#b5c6a5'];
    let s = `<defs><linearGradient id="pSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9c4dc"/><stop offset=".45" stop-color="#e9cfc3"/><stop offset=".75" stop-color="#f6e3d6"/><stop offset="1" stop-color="#f3ddd0"/></linearGradient>` +
      `<linearGradient id="pWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfdbe3"/><stop offset="1" stop-color="#ead8cc"/></linearGradient>` +
      `<linearGradient id="pCol" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e2d3c1"/><stop offset=".45" stop-color="#f7efe5"/><stop offset="1" stop-color="#d9c7b3"/></linearGradient>` +
      `<filter id="pBlur"><feGaussianBlur stdDeviation="6"/></filter></defs>` +
      `<rect width="${W}" height="${H}" fill="url(#pSky)"/>` +
      `<g filter="url(#pBlur)">${cloud(40, 170, 1.6, '#fff', .55)}${cloud(230, 120, 2, '#fff', .5)}${cloud(150, 330, 1.4, '#fff', .35)}${cloud(260, 420, 1.2, '#fbe9e2', .5)}</g>` +
      `<g opacity=".5" fill="#9fb4b0">${[60, 110, 300, 345].map((x, i) => `<ellipse cx="${x}" cy="${672 - i % 2 * 6}" rx="${26 + i * 3}" ry="${34 + i % 2 * 8}"/>`).join('')}</g>` +
      `<rect y="680" width="${W}" height="120" fill="url(#pWater)"/>` +
      `<g stroke="#fff" stroke-width="1.2" opacity=".55">${[700, 718, 740, 765, 790].map((y, i) => `<path d="M${40 + i * 20},${y} h${120 - i * 8} M${230 - i * 10},${y + 9} h${100 + i * 6}"/>`).join('')}</g>` +
      swan(165, 716, false, '#fffdf9', '#d79a6d') + swan(235, 716, true, '#fffdf9', '#d79a6d') +
      `<g opacity=".25" transform="translate(0,1444) scale(1,-1)">${swan(165, 716, false, '#fff', '#fff')}${swan(235, 716, true, '#fff', '#fff')}</g>`;
    // colonnade
    const pillar = x => `<g><rect x="${x}" y="200" width="54" height="490" fill="url(#pCol)"/>` +
      `<rect x="${x - 6}" y="188" width="66" height="16" fill="#efe2d2"/><rect x="${x - 4}" y="680" width="62" height="22" fill="#e8d9c6"/>` +
      `<g stroke="#d6c4ae" stroke-width="1">${[12, 22, 32, 42].map(d => `<line x1="${x + d}" y1="206" x2="${x + d}" y2="678"/>`).join('')}</g></g>`;
    s += pillar(-14) + pillar(360);
    s += `<path d="M40,196 Q200,-10 360,196" fill="none" stroke="#f3e8da" stroke-width="30"/>` +
      `<path d="M40,196 Q200,-10 360,196" fill="none" stroke="#d8c6b0" stroke-width="1.5" transform="translate(0,15)"/>`;
    s += garland([30, 205], [200, -10], [370, 205], { n: 60, leaf: 13, leaves: L, flowers: fl, fn: 16, seed: 11 });
    // climbing roses on pillars
    s += garland([22, 200], [40, 440], [16, 690], { n: 34, leaf: 12, leaves: L, flowers: fl, fn: 9, seed: 5 });
    s += garland([378, 200], [360, 440], [384, 690], { n: 34, leaf: 12, leaves: L, flowers: fl, fn: 9, seed: 9 });
    return svg(s);
  }

  function heroBordeaux() {
    const gold = '#d6b46a';
    const roseC = [['#7a1422', '#9b2232', '#5a0c18'], ['#a3313f', '#c04a57', '#7d1a28'], ['#e8d4c0', '#f5e8da', '#c9ad92']];
    const fl = (x, y, R) => rose(x, y, 8 + R() * 8, roseC[Math.floor(R() * 3)]);
    let s = `<defs><radialGradient id="bBg" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#6d1a26"/><stop offset=".6" stop-color="#3f0a13"/><stop offset="1" stop-color="#22050a"/></radialGradient>` +
      `<pattern id="bDam" width="60" height="80" patternUnits="userSpaceOnUse"><path d="M30,6 C40,20 50,24 54,40 C50,56 40,60 30,74 C20,60 10,56 6,40 C10,24 20,20 30,6Z M30,24 C34,32 38,36 38,40 C38,44 34,48 30,56 C26,48 22,44 22,40 C22,36 26,32 30,24Z" fill="none" stroke="#e9c98a" stroke-width=".8"/></pattern>` +
      `<linearGradient id="bGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3dc9b"/><stop offset=".5" stop-color="#c9a052"/><stop offset="1" stop-color="#f0d68e"/></linearGradient></defs>` +
      `<rect width="${W}" height="${H}" fill="url(#bBg)"/><rect width="${W}" height="${H}" fill="url(#bDam)" opacity=".07"/>` +
      `<rect x="16" y="16" width="${W - 32}" height="${H - 32}" fill="none" stroke="url(#bGold)" stroke-width="1.4"/>` +
      `<rect x="24" y="24" width="${W - 48}" height="${H - 48}" fill="none" stroke="url(#bGold)" stroke-width=".6"/>` +
      corners('url(#bGold)', 1.4, W, H, 30) +
      `<path d="M70,720 L70,250 Q70,120 200,80 Q330,120 330,250 L330,720" fill="none" stroke="url(#bGold)" stroke-width="1.2" opacity=".85"/>` +
      `<path d="M80,720 L80,254 Q80,132 200,94 Q320,132 320,254 L320,720" fill="none" stroke="url(#bGold)" stroke-width=".5" opacity=".7"/>` +
      `<g transform="translate(200,80)"><path d="M0,-14 L6,0 L0,14 L-6,0Z" fill="url(#bGold)"/></g>`;
    const L = ['#2f4a2c', '#3e5c38', '#c9a052'];
    s += garland([-10, 770], [90, 640], [175, 790], { n: 26, leaf: 16, leaves: L, flowers: fl, fn: 8, seed: 21 });
    s += garland([410, 770], [310, 640], [225, 790], { n: 26, leaf: 16, leaves: L, flowers: fl, fn: 8, seed: 23 });
    s += garland([-10, 40], [60, 120], [40, 220], { n: 16, leaf: 13, leaves: L, flowers: fl, fn: 4, seed: 25 });
    s += garland([410, 40], [340, 120], [360, 220], { n: 16, leaf: 13, leaves: L, flowers: fl, fn: 4, seed: 27 });
    return svg(s);
  }

  function heroSage() {
    const L = ['#8fa68a', '#6f8a6c', '#b4c5aa', '#a3b89b'];
    const fl = (x, y, R) => flower5(x, y, 5 + R() * 4, R() > .5 ? '#ffffff' : '#f6dcd8', '#e8c9a0');
    let s = `<defs><linearGradient id="sBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbf8f3"/><stop offset="1" stop-color="#f6efe8"/></linearGradient>` +
      `<linearGradient id="sDr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f1dcd8"/><stop offset=".3" stop-color="#fbf1ee"/><stop offset=".55" stop-color="#ecd2cd"/><stop offset=".8" stop-color="#fcf3f1"/><stop offset="1" stop-color="#efd8d3"/></linearGradient></defs>` +
      `<rect width="${W}" height="${H}" fill="url(#sBg)"/>` +
      `<path d="M0,0 L70,0 Q40,300 64,800 L0,800Z" fill="url(#sDr)"/><path d="M400,0 L330,0 Q360,300 336,800 L400,800Z" fill="url(#sDr)"/>`;
    // hanging strands from the top garland (wisteria feel)
    const R = rng(31);
    for (let i = 0; i < 16; i++) {
      const x = 20 + i * 24 + (R() - .5) * 8, top = 70 + Math.sin(i / 15 * Math.PI) * 55, len = 50 + R() * 120;
      s += `<path d="M${x},${top} L${x + (R() - .5) * 6},${top + len}" stroke="#9db195" stroke-width=".6"/>`;
      for (let j = 0; j < len / 9; j++) s += leaf(x, top + j * 9, 7 + R() * 3, 90 + (j % 2 ? 40 : -40), L[Math.floor(R() * 4)]);
    }
    s += garland([-20, 60], [200, 190], [420, 60], { n: 70, leaf: 15, leaves: L, flowers: fl, fn: 14, seed: 33, vein: '#fff' });
    s += garland([-20, 790], [200, 650], [420, 790], { n: 70, leaf: 16, leaves: L, flowers: fl, fn: 16, seed: 35, vein: '#fff' });
    return svg(s);
  }

  function heroOmani() {
    const gold = '#d9b872';
    let s = `<defs><linearGradient id="oBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c3940"/><stop offset=".7" stop-color="#0a2b31"/><stop offset="1" stop-color="#2a2a22"/></linearGradient>` +
      `<pattern id="oStar" width="50" height="50" patternUnits="userSpaceOnUse"><g transform="translate(25,25)" fill="none" stroke="${gold}" stroke-width=".7"><rect x="-11" y="-11" width="22" height="22"/><rect x="-11" y="-11" width="22" height="22" transform="rotate(45)"/><circle r="4"/></g><path d="M0,25 H6 M44,25 H50 M25,0 V6 M25,44 V50" stroke="${gold}" stroke-width=".7"/></pattern>` +
      `<linearGradient id="oGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1dca3"/><stop offset=".5" stop-color="#c49a4c"/><stop offset="1" stop-color="#ecd291"/></linearGradient>` +
      `<radialGradient id="oGlow"><stop offset="0" stop-color="#ffd98a" stop-opacity=".9"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>` +
      `<linearGradient id="oSand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8c39a"/><stop offset="1" stop-color="#b89d6c"/></linearGradient></defs>` +
      `<rect width="${W}" height="${H}" fill="url(#oBg)"/><rect width="${W}" height="${H}" fill="url(#oStar)" opacity=".13"/>`;
    // fort crenellations (شرفات)
    let cren = 'M0,0 H400 V54 ';
    for (let x = 400; x > 0; x -= 40) cren += `H${x - 6} V54 L${x - 10},44 V30 L${x - 20},20 L${x - 30},30 V44 L${x - 34},54 H${x - 40} `;
    s += `<path d="${cren}V0Z" fill="url(#oSand)"/><rect y="54" width="400" height="8" fill="#a88c5c"/>`;
    // pointed Omani arch doorway
    s += `<path d="M58,760 L58,330 Q58,200 200,130 Q342,200 342,330 L342,760" fill="none" stroke="url(#oGold)" stroke-width="2.2"/>` +
      `<path d="M72,760 L72,334 Q72,214 200,148 Q328,214 328,334 L328,760" fill="none" stroke="url(#oGold)" stroke-width=".8" stroke-dasharray="2 5"/>` +
      `<path d="M84,760 L84,338 Q84,226 200,164 Q316,226 316,338 L316,760" fill="none" stroke="url(#oGold)" stroke-width="1"/>`;
    // hanging lanterns
    const lantern = (x, len) => `<line x1="${x}" y1="62" x2="${x}" y2="${62 + len}" stroke="${gold}" stroke-width=".8"/>` +
      `<circle cx="${x}" cy="${62 + len + 26}" r="46" fill="url(#oGlow)" opacity=".55"/>` +
      `<g transform="translate(${x},${62 + len})" fill="none" stroke="url(#oGold)" stroke-width="1.3"><path d="M-6,0 H6 L10,8 H-10Z" fill="#c49a4c"/><path d="M-10,8 L-14,20 L-10,44 H10 L14,20 L10,8" fill="rgba(255,214,140,.35)"/><path d="M0,8 V44 M-12,20 H12"/><path d="M-10,44 L-6,52 H6 L10,44" fill="#c49a4c"/></g>`;
    s += lantern(112, 70) + lantern(288, 70) + lantern(200, 20);
    s += `<rect y="740" width="${W}" height="60" fill="url(#oSand)" opacity=".9"/><g fill="#0c3940" opacity=".5">${[20, 380].map(x => `<path d="M${x},740 c-4,-60 -2,-120 0,-150 M${x},600 c-30,4 -44,20 -50,30 M${x},600 c30,4 44,20 50,30 M${x},596 c-20,-14 -40,-12 -50,-4 M${x},596 c20,-14 40,-12 50,-4" stroke="#0c3940" stroke-width="5" fill="none"/>`).join('')}</g>`;
    return svg(s);
  }

  function heroNight() {
    let s = `<defs><linearGradient id="nBg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1330"/><stop offset=".6" stop-color="#18275a"/><stop offset="1" stop-color="#2d3a72"/></linearGradient>` +
      `<radialGradient id="nMoon"><stop offset="0" stop-color="#fff6d6" stop-opacity=".55"/><stop offset="1" stop-color="#fff6d6" stop-opacity="0"/></radialGradient>` +
      `<mask id="nCres"><rect width="400" height="800" fill="#fff"/><circle cx="318" cy="112" r="38" fill="#000"/></mask>` +
      `<linearGradient id="nGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f6e3a9"/><stop offset="1" stop-color="#c8a75b"/></linearGradient></defs>` +
      `<rect width="${W}" height="${H}" fill="url(#nBg)"/>` + stars(110, 41, W, H * .8, '#fff') +
      `<circle cx="300" cy="125" r="110" fill="url(#nMoon)"/><circle cx="300" cy="125" r="42" fill="#f8ecc3" mask="url(#nCres)"/>` +
      `<g class="shoot"><line x1="60" y1="80" x2="120" y2="110" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/></g>` +
      `<path d="M50,730 L50,280 Q50,170 200,120 Q350,170 350,280 L350,730" fill="none" stroke="url(#nGold)" stroke-width="1.1" opacity=".8"/>` +
      corners('url(#nGold)', 1, W, H, 22) +
      `<g fill="#3b4a86" opacity=".9">${cloud(-30, 760, 2.2, '#3a4884', 1)}${cloud(120, 780, 2.4, '#33417a', 1)}${cloud(270, 765, 2.2, '#3a4884', 1)}</g>`;
    return svg(s);
  }

  function heroBlossom() {
    const P = ['#f7b9cc', '#e7c6f2', '#ffffff', '#fbd5c9'];
    const fl = (x, y, R) => flower5(x, y, 6 + R() * 6, P[Math.floor(R() * 4)], '#f6d27a');
    const L = ['#b8d5b0', '#a6c99f', '#cde2c4'];
    let s = `<defs><linearGradient id="kBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fde6ef"/><stop offset=".5" stop-color="#f6eafb"/><stop offset="1" stop-color="#e6eefc"/></linearGradient></defs>` +
      `<rect width="${W}" height="${H}" fill="url(#kBg)"/>` +
      cloud(-20, 120, 1.4, '#fff', .8) + cloud(290, 70, 1.2, '#fff', .8) + cloud(250, 700, 1.8, '#fff', .9) + cloud(-30, 730, 1.6, '#fff', .9) +
      garland([-20, 40], [80, 140], [10, 300], { n: 26, leaf: 13, leaves: L, flowers: fl, fn: 9, seed: 51 }) +
      garland([420, 40], [320, 140], [390, 300], { n: 26, leaf: 13, leaves: L, flowers: fl, fn: 9, seed: 53 }) +
      garland([-20, 800], [200, 660], [420, 800], { n: 50, leaf: 14, leaves: L, flowers: fl, fn: 18, seed: 55 });
    const R = rng(57);
    for (let i = 0; i < 14; i++) s += `<path transform="translate(${(40 + R() * 320).toFixed(0)},${(140 + R() * 480).toFixed(0)}) scale(${(.4 + R() * .5).toFixed(2)})" d="M0,6 C-8,-4 -16,4 0,16 C16,4 8,-4 0,6Z" fill="${P[i % 2]}" opacity=".7"/>`;
    return svg(s);
  }

  /* ---------- theme catalogue ---------- */
  const Themes = {
    pearl: {
      name: 'لؤلؤي بختم الشمع', note: 'أقواس وورد وبجع — يتلوّن عند الفتح',
      hero: heroPearl, bloom: 'emboss', particles: 'petals', music: 'musicbox', glow: false,
      envelope: { base: '#efe7da', flap: '#f6f0e6', flap2: '#e9dfcf', line: 'rgba(160,130,100,.35)', pattern: 'damask', patternColor: '#e2d6c4', closer: 'seal', seal: ['#e3aaa2', '#c4827b', '#a5655f'], sealText: '#f9e4df' },
      vars: { ink: '#5d4037', accent: '#b5776f', soft: '#8d6e63', heroInk: '#5b3f36', secBg: '#f8f2ea', card: '#fffaf4', line: '#e5d5c3', btn: '#b5776f', btnInk: '#fff' },
      fonts: { names: 'Aref Ruqaa', title: 'IBM Plex Sans Arabic', body: 'IBM Plex Sans Arabic' }
    },
    bordeaux: {
      name: 'عنابي وذهبي', note: 'ظرف داكن يفتح بتوهّج ذهبي',
      hero: heroBordeaux, bloom: 'dim', particles: 'gold', music: 'calm', glow: true,
      envelope: { base: '#3d0b13', flap: '#55121d', flap2: '#47101a', line: 'rgba(230,195,120,.75)', pattern: 'damask', patternColor: '#8a2c3a', closer: 'seal', seal: ['#f4ead9', '#ddcdb4', '#bba98d'], sealText: '#8a6f4e' },
      vars: { ink: '#4a1018', accent: '#9b2232', soft: '#7d5a4f', heroInk: '#f5e7cc', secBg: '#f7f0e6', card: '#fffaf2', line: '#e6d3b8', btn: '#7a1422', btnInk: '#f8ead0', gold: 1 },
      fonts: { names: 'Aref Ruqaa', title: 'IBM Plex Sans Arabic', body: 'IBM Plex Sans Arabic' }
    },
    sage: {
      name: 'أخضر نباتي بفيونكة', note: 'أوراق الأوكالبتوس وفيونكة وردية',
      hero: heroSage, bloom: 'emboss', particles: 'leaves', music: 'musicbox', glow: false,
      envelope: { base: '#e9e3d6', flap: '#f1ece2', flap2: '#e5ddcd', line: 'rgba(120,130,100,.3)', pattern: 'linen', patternColor: '#d6ccb9', closer: 'bow', bow: ['#f6d3cf', '#e7b3ad', '#d39890'] },
      vars: { ink: '#3f5a3c', accent: '#5f7d5a', soft: '#7c8b76', heroInk: '#3f5a3c', secBg: '#fbf8f3', card: '#ffffff', line: '#dfe6d8', btn: '#56724f', btnInk: '#fff' },
      fonts: { names: 'Aref Ruqaa', title: 'IBM Plex Sans Arabic', body: 'IBM Plex Sans Arabic' }
    },
    omani: {
      name: 'تراث عماني', note: 'شرفات القلعة ونقوش ذهبية وفوانيس',
      hero: heroOmani, bloom: 'dim', particles: 'gold', music: 'hijaz', glow: true,
      envelope: { base: '#0d3a41', flap: '#12474f', flap2: '#0f3f47', line: 'rgba(217,184,114,.8)', pattern: 'star', patternColor: '#d9b872', closer: 'seal', seal: ['#e6c67e', '#c49a4c', '#9c7535'], sealText: '#5e4317' },
      vars: { ink: '#0d3a41', accent: '#a57d35', soft: '#5d6f6c', heroInk: '#f0dca8', secBg: '#f5eddd', card: '#fffaf0', line: '#e4d3ae', btn: '#0d3a41', btnInk: '#f0dca8', gold: 1 },
      fonts: { names: 'Aref Ruqaa', title: 'IBM Plex Sans Arabic', body: 'IBM Plex Sans Arabic' }
    },
    night: {
      name: 'ليلة النجوم', note: 'سماء كحلية وهلال ونجوم تلمع',
      hero: heroNight, bloom: 'dim', particles: 'sparkle', music: 'calm', glow: true,
      envelope: { base: '#111d42', flap: '#1a2856', flap2: '#16234c', line: 'rgba(230,214,160,.6)', pattern: 'dots', patternColor: '#c8b56f', closer: 'seal', seal: ['#e9dcae', '#c9b06a', '#9e8642'], sealText: '#4a3c12' },
      vars: { ink: '#1b2754', accent: '#a88a3c', soft: '#5f6688', heroInk: '#f4e8c4', secBg: '#f3f1ea', card: '#ffffff', line: '#dcd8c8', btn: '#1b2754', btnInk: '#f4e8c4', gold: 1 },
      fonts: { names: 'Aref Ruqaa', title: 'IBM Plex Sans Arabic', body: 'IBM Plex Sans Arabic' }
    },
    blossom: {
      name: 'زهري ناعم', note: 'ألوان باستيل وغيوم وزهور — للمواليد والأفراح',
      hero: heroBlossom, bloom: 'emboss', particles: 'petals2', music: 'musicbox', glow: false,
      envelope: { base: '#f6dbe5', flap: '#fbe7ee', flap2: '#f3d3df', line: 'rgba(200,120,150,.3)', pattern: 'dots', patternColor: '#eab8c9', closer: 'bow', bow: ['#ffffff', '#f1e4ec', '#e2c9d6'] },
      vars: { ink: '#7a4766', accent: '#c46b94', soft: '#9a7a8c', heroInk: '#7a4766', secBg: '#fdf6f9', card: '#ffffff', line: '#f0d9e3', btn: '#c46b94', btnInk: '#fff' },
      fonts: { names: 'Aref Ruqaa', title: 'IBM Plex Sans Arabic', body: 'IBM Plex Sans Arabic' }
    }
  };

  /* envelope paper patterns as data-URI backgrounds */
  function patternCss(kind, col) {
    const c = encodeURIComponent(col);
    const p = {
      damask: `<svg xmlns='http://www.w3.org/2000/svg' width='70' height='90'><path d='M35 8 C46 24 58 28 62 45 C58 62 46 66 35 82 C24 66 12 62 8 45 C12 28 24 24 35 8Z M35 28 C40 36 44 40 44 45 C44 50 40 54 35 62 C30 54 26 50 26 45 C26 40 30 36 35 28Z' fill='none' stroke='${c}' stroke-width='1'/></svg>`,
      linen: `<svg xmlns='http://www.w3.org/2000/svg' width='6' height='6'><path d='M0 0H6M0 3H6' stroke='${c}' stroke-width='.5' opacity='.6'/><path d='M0 0V6M3 0V6' stroke='${c}' stroke-width='.4' opacity='.4'/></svg>`,
      star: `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56'><g transform='translate(28 28)' fill='none' stroke='${c}' stroke-width='.8'><rect x='-12' y='-12' width='24' height='24'/><rect x='-12' y='-12' width='24' height='24' transform='rotate(45)'/><circle r='4'/></g></svg>`,
      dots: `<svg xmlns='http://www.w3.org/2000/svg' width='22' height='22'><circle cx='11' cy='11' r='1.3' fill='${c}'/></svg>`
    }[kind] || '';
    return p ? `url('data:image/svg+xml,${p.replace(/"/g, "'").replace(/'/g, '%27').replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E').replace(/ /g, '%20')}')` : 'none';
  }

  /* ---------- occasion types ---------- */
  const Occasions = {
    wedding: { name: 'زفاف', two: true, l1: 'اسم العريس', l2: 'اسم العروس', theme: 'pearl', b: 1,
      ay: 'وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً',
      m: 'بكل الحب والفرح\nنتشرّف بدعوتكم لحضور حفل زفاف', h: 'عائلة … وعائلة …', cl: 'حضوركم يُكمل فرحتنا', title: 'حفل زفاف' },
    milka: { name: 'ملكة / عقد قران', two: true, l1: 'اسم العريس', l2: 'اسم العروس', theme: 'sage', b: 1,
      m: 'بقلوب ملؤها السعادة\nنتشرّف بدعوتكم لحضور عقد قران', h: 'عائلة … وعائلة …', cl: 'بارك الله لهما وبارك عليهما', title: 'عقد قران' },
    engagement: { name: 'خطوبة', two: true, l1: 'اسم الخاطب', l2: 'اسم المخطوبة', theme: 'blossom', b: 1,
      m: 'يسعدنا دعوتكم لمشاركتنا فرحة خطوبة', h: '', cl: 'بانتظار تشريفكم', title: 'حفل خطوبة' },
    birth: { name: 'مولود', two: false, l1: 'اسم المولود', theme: 'blossom', b: 1,
      m: 'الحمد لله الذي وهبنا\nيسعدنا دعوتكم لحفل استقبال مولودنا', h: '', cl: 'جعله الله من مواليد السعادة', title: 'استقبال مولود' },
    graduation: { name: 'تخرج', two: false, l1: 'اسم الخريج / الخريجة', theme: 'night', b: 0,
      m: 'بكل فخر واعتزاز\nيسعدنا دعوتكم لحضور حفل تخرج', h: '', cl: 'وما نيل المطالب بالتمني', title: 'حفل تخرج' },
    birthday: { name: 'عيد ميلاد', two: false, l1: 'اسم صاحب المناسبة', theme: 'blossom', b: 0,
      m: 'شاركونا الفرحة بحفل عيد ميلاد', h: '', cl: 'وجودكم أجمل هدية', title: 'عيد ميلاد' },
    feast: { name: 'عزيمة / مأدبة', two: false, l1: 'اسم الداعي (اسمك أنت)', theme: 'omani', b: 0,
      m: 'يتشرّف', h: 'بدعوتكم لتناول طعام العشاء', cl: 'حيّاكم الله', title: 'دعوة عشاء' },
    opening: { name: 'افتتاح', two: false, l1: 'اسم المشروع', theme: 'bordeaux', b: 0,
      m: 'يسعدنا دعوتكم لحضور حفل افتتاح', h: '', cl: 'بانتظار تشريفكم', title: 'حفل افتتاح' },
    other: { name: 'مناسبة أخرى', two: false, l1: 'عنوان المناسبة', theme: 'night', b: 0,
      m: 'يسعدنا دعوتكم لحضور', h: '', cl: 'بانتظار تشريفكم', title: 'دعوة' }
  };

  g.Themes = Themes; g.Occasions = Occasions; g.patternCss = patternCss;
})(window);
