// Las Vegas pistinin haritasi oturan bir kopege benziyor. evre 0: cizgi cizilir, 1: yuz ve kuyruk gelir, 2: hapsirir.
const PIST = [[628,440],[592,480],[552,489],[412,489],[388,470],[395,275],[402,205],[420,140],[468,60],[508,72],[545,134],[642,138],[638,160],[654,182],[632,212],[574,214],[570,385],[578,415],[598,428],[634,408],[650,418],[628,440]].map(([x, y]) => [(x - 520) * 2.15, (y - 275) * 2.15]);
TIP.kopek = (s, t, L) => {
  ARKA.sade({ renk1: '#2b2350', renk2: '#0d0a20' }, t);
  for (let i = 0; i < 26; i++) el(rnd(i) * W, 560 + rnd(i + 50) * 1300, 5 + 4 * Math.sin(t * 4 + i), 5 + 4 * Math.sin(t * 4 + i), ['#ffd23e', '#ff6ac1', '#4fb4ff'][i % 3]);
  const h = s.evre == 2, ic = h ? Math.sin(cl(t / .7) * Math.PI / 2) * (t < .7 ? 1 : 0) : 0, at = h && t >= .7 ? Math.exp(-(t - .7) * 4) : 0;
  don(540, 1090, 1.12 + ic * .06, -ic * .1 + at * .16, () => {
    c.lineJoin = c.lineCap = 'round'; const yol2 = () => { c.beginPath(); PIST.forEach((p, i) => { const q = PIST[(i + 1) % PIST.length]; i ? c.lineTo(...p) : c.moveTo(...p) }) };
    if (s.evre) { const k = s.evre == 1 ? yay((t - .05) / .3) : 1;
      don(-275, 360, k, Math.sin(t * 17) * .3 - .5, () => yol('M10 26 C-90 40 -170 -40 -150 -120 C-120 -70 -60 -40 20 -40Z', '#c98a4b', 12));
      c.globalAlpha = cl(k); yol2(); c.fillStyle = '#c98a4b'; c.fill(); c.globalAlpha = 1 }
    let top = 0; const u = PIST.slice(1).map((p, i) => Math.hypot(p[0] - PIST[i][0], p[1] - PIST[i][1])); u.forEach(x => top += x);
    const p = s.evre ? 1 : cl(t / (L * .8)); c.setLineDash([top, top]); c.lineDashOffset = top * (1 - p);
    c.lineWidth = 46; c.strokeStyle = '#fff'; yol2(); c.stroke(); c.lineWidth = 32; c.strokeStyle = '#30343c'; yol2(); c.stroke(); c.setLineDash([]);
    let g = ((s.evre ? t * .35 : p) % 1) * top, i = 0; while (i < u.length - 1 && g > u[i]) g -= u[i++]; const a = PIST[i], b = PIST[i + 1], z = cl(g / u[i]);
    if (!h) don(lerp(a[0], b[0], z), lerp(a[1], b[1], z), 1.5, Math.atan2(b[1] - a[1], b[0] - a[0]), () => { rr(-26, -11, 52, 22, 8, '#e3222c', 5); rr(12, -18, 10, 36, 3, '#fff', 4); rr(-26, -18, 10, 36, 3, '#fff', 4) });
    if (s.evre) { const k = (d) => s.evre == 1 ? yay((t - d) / .25) : 1;
      don(20, -262, k(.05), 0, () => { if (h) { c.lineWidth = 15; c.strokeStyle = CIZGI; c.beginPath(); c.moveTo(-34, -20); c.lineTo(24, 4); c.lineTo(-34, 26); c.stroke() } else { el(0, 0, 38, 42, '#fff', 11); el(10, 4, 20, 22, CIZGI); el(17, -5, 7, 7, '#fff') } });
      don(282, -288, k(.2) * (1 + ic * .5), 0, () => { el(0, 0, 50, 40, CIZGI); el(-14, -14, 13, 9, 'rgba(255,255,255,.6)') });
      don(222, -118, k(.35), 0, () => { if (!h || t > .7) yol(`M-26 0 L30 0 L28 ${60 + Math.sin(t * 15) * 10} C24 96 -20 96 -24 ${60 + Math.sin(t * 15) * 10}Z`, '#ff6b81', 10) });
      don(-40, -40, k(.3), 0, () => { rr(-215, -26, 370, 52, 20, '#e3222c', 11); el(110, 50, 34, 34, '#ffd23e', 10) }) }
    if (at) for (let i = 0; i < 26; i++) { const q = (t - .7) * (500 + rnd(i) * 900), A = -.5 + rnd(i + 9) * 1.1; c.globalAlpha = cl(1.2 - (t - .7) * 1.3); el(320 + Math.cos(A) * q, -270 + Math.sin(A) * q, 9 + rnd(i) * 17, 9 + rnd(i) * 17, '#9fe0ff', 5) } c.globalAlpha = 1;
    if (at) don(360 + (t - .7) * 900, -300 - (t - .7) * 500 + (t - .7) ** 2 * 900, 2.2, t * 15, () => { rr(-26, -11, 52, 22, 8, '#e3222c', 5); rr(12, -18, 10, 36, 3, '#fff', 4); rr(-26, -18, 10, 36, 3, '#fff', 4) });
  });
  altyazi(s, h ? t - .55 : t, { x: 540, y: 400, w: 920, boy: h || s.evre == 1 ? 150 : 104 });
};
