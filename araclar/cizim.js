// Animasyon cizimleri. Her kare yalniz zamana baglidir (rastgelelik yok), boylece paralel islenebilir.
const c = document.getElementById('c').getContext('2d'), W = 1080, HH = 1920, FPS = 30, CIZGI = '#0a1420', TURUNCU = '#ff6a1f';
const TIP = {}, ARKA = {};               // tarifteki "js" dosyalari yeni sahne tipi ve arka plan ekleyebilir: TIP.adi=(s,t,L)=>{...}
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, k) => a + (b - a) * k;
const yay = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.70158 * (x - 1) ** 3 + 1.70158 * (x - 1) ** 2;   // hafif tasip oturan giris
const yum = x => (x = cl(x), 1 - (1 - x) ** 3), rnd = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s) };
function rr(x, y, w, h, r, d, k = 0) { c.beginPath(); c.roundRect(x, y, w, h, r); if (d) { c.fillStyle = d; c.fill() } if (k) { c.lineWidth = k; c.strokeStyle = CIZGI; c.stroke() } }
function el(x, y, a, b, d, k = 0, r = 0) { c.beginPath(); c.ellipse(x, y, a, b, r, 0, 7); if (d) { c.fillStyle = d; c.fill() } if (k) { c.lineWidth = k; c.strokeStyle = CIZGI; c.stroke() } }
function yol(p, d, k = 0) { const q = new Path2D(p); if (d) { c.fillStyle = d; c.fill(q) } if (k) { c.lineWidth = k; c.strokeStyle = CIZGI; c.lineJoin = c.lineCap = 'round'; c.stroke(q) } }
function don(x, y, s, a, f) { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); f(); c.restore() }
const font = (b, w = 800) => c.font = `${w} ${b}px "Inter Display",Inter,sans-serif`;

// Altyazi: kelime kelime patlar, okunan kelime turuncu olur. kutu: {x,y,w,boy,hiza}
function altyazi(s, t, k) {
  if (!s.yazi) return;
  const kel = [], sat = s.yazi.split('\n').map(l => l.split(' ').filter(Boolean)); let top = 0;
  let b = k.boy, satir; const olc = () => { font(b); satir = []; for (const l of sat) { let cur = [], g = 0; for (const w of l) { const q = c.measureText(w + ' ').width; if (cur.length && g + q - c.measureText(' ').width > k.w) { satir.push(cur); cur = []; g = 0 } cur.push([w, q]); g += q } satir.push(cur) } };
  for (olc(); b > 40 && (satir.length > (k.satir || 2) || satir.some(l => l.reduce((a, w) => a + w[1], 0) > k.w + b * .3)); b -= 4) olc();
  font(b); c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  satir.forEach(l => l.forEach(w => { kel.push(w[0]); top += w[0].length + 1.5 }));
  let i = 0, z = 0; satir.forEach((l, r) => {
    const g = l.reduce((a, w) => a + w[1], 0) - c.measureText(' ').width; let x = k.hiza == 'sol' ? k.x : k.x - g / 2; const y = k.y + (r - (satir.length - 1) / 2) * b * 1.14;
    for (const [w, q] of l) { const p0 = s.on + z / top * s.okuma, p1 = p0 + (w.length + 1.5) / top * s.okuma; z += w.length + 1.5; const o = yay((t - p0 + .08) / .2);
      if (o > 0) { c.save(); c.translate(x + (q - c.measureText(' ').width) / 2, y); c.scale(o, o); c.textAlign = 'center'; c.lineWidth = b * .19; c.strokeStyle = CIZGI; c.strokeText(w, 0, 0); c.fillStyle = s.agiz.length && t >= p0 && t < p1 ? '#ffb02e' : '#fff'; c.fillText(w, 0, 0); c.restore() }
      x += q; i++ } });
}

// Karakter: orijin boyun hizasi, kafa yaklasik 300px. tur: kulaklik | kask | sorfcu ; duygu: normal | saskin | kizgin | rahat | bezgin
function karakter(K, duygu, ag, t, yalnizBas) {
  const ten = K.ten || '#f0b98d', koyu = K.golge || '#d99a6c', sac = K.sac || '#3b2417', renk = K.renk || TURUNCU, kir = (t * 1.0 + (K.ad || '').length * .37) % 2.7 < .11;
  const sal = Math.sin(t * 2.4) * 5, bak = Math.sin(t * .9) * 6;
  if (!yalnizBas) { yol('M-330 420 C-330 190 -210 120 -90 100 L90 100 C210 120 330 190 330 420 L330 900 L-330 900Z', renk, 12);
    yol('M-95 98 L0 240 L95 98 L60 80 L-60 80Z', '#fff', 10); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(-324, 420, 90, 480); c.fillRect(234, 420, 90, 480);
    if (K.numara) { font(120, 900); c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(K.numara, 0, 400) } }
  c.save(); c.translate(0, sal); c.rotate((duygu == 'bezgin' ? .07 : 0) + Math.sin(t * 1.7) * .02 + ag * .025);
  rr(-52, 20, 104, 100, 20, koyu, 10);
  const goz = (ex, ey, b, gz) => { for (const y of [-1, 1]) { if (kir) { c.lineWidth = 10; c.strokeStyle = CIZGI; c.beginPath(); c.moveTo(y * ex - b, ey); c.lineTo(y * ex + b, ey); c.stroke(); continue }
      const s = duygu == 'saskin' ? 1.25 : 1; el(y * ex, ey, b * s, b * 1.15 * s, '#fff', 8); el(y * ex + bak, ey + (duygu == 'bezgin' ? -8 : 2), b * (duygu == 'saskin' ? .36 : .5), b * (duygu == 'saskin' ? .36 : .5), CIZGI); el(y * ex + bak + 5, ey - 6, 6, 6, '#fff');
      if (duygu == 'rahat' || duygu == 'bezgin') { c.save(); c.beginPath(); c.ellipse(y * ex, ey, b * s + 5, b * 1.15 * s + 5, 0, 0, 7); c.clip(); c.fillStyle = gz; c.fillRect(y * ex - b * 2, ey - b * 2, b * 4, b * (duygu == 'bezgin' ? 2 : 1.75)); c.restore(); c.lineWidth = 9; c.strokeStyle = CIZGI; c.beginPath(); c.moveTo(y * ex - b - 4, ey - (duygu == 'bezgin' ? 0 : b * .25)); c.lineTo(y * ex + b + 4, ey - (duygu == 'bezgin' ? 0 : b * .25)); c.stroke() } } };
  if (K.tur == 'kask') {
    yol('M-190 -60 C-200 -300 -90 -370 10 -370 C130 -370 205 -270 195 -70 C192 20 150 72 90 80 L-90 80 C-150 72 -186 20 -190 -60Z', renk, 13);
    yol('M-30 -366 C-14 -372 34 -372 50 -364 L44 -232 L-24 -232Z', '#fff'); 
    yol('M-160 -205 C-90 -245 90 -245 162 -205 C176 -150 172 -85 150 -50 C80 -22 -80 -22 -150 -50 C-170 -85 -174 -150 -160 -205Z', '#1b2a3c', 12);
    c.save(); c.beginPath(); c.clip(new Path2D('M-160 -205 C-90 -245 90 -245 162 -205 C176 -150 172 -85 150 -50 C80 -22 -80 -22 -150 -50 C-170 -85 -174 -150 -160 -205Z')); c.globalAlpha = .96; el(0, -110, 158, 100, ten); c.globalAlpha = 1; goz(66, -130, 36, ten);
    c.fillStyle = 'rgba(255,255,255,.16)'; const p = ((t * .35) % 1.6 - .3) * 420 - 160; c.beginPath(); c.moveTo(p, -260); c.lineTo(p + 60, -260); c.lineTo(p, 0); c.lineTo(p - 60, 0); c.fill(); c.restore();
    kas(66, -192); for (const x of [-46, 0, 46]) rr(x - 14, 18 - ag * 6, 28, 12 + ag * 12, 6, CIZGI);
  } else {
    el(-158, -110, 34, 46, ten, 11); el(158, -110, 34, 46, ten, 11);
    yol('M-155 -150 C-165 -310 -80 -340 0 -340 C80 -340 165 -310 155 -150 C155 -20 90 62 0 62 C-90 62 -155 -20 -155 -150Z', ten, 12);
    if (K.sakal) yol('M-151 -95 C-120 -50 -80 -62 0 -62 C80 -62 120 -50 151 -95 C146 0 84 62 0 62 C-84 62 -146 0 -151 -95Z', sac);
    if (K.tur == 'kulaklik') { yol('M-166 -190 C-160 -350 -70 -375 0 -375 C70 -375 160 -350 166 -190 C90 -232 -90 -232 -166 -190Z', renk, 12); yol('M-172 -192 C-90 -236 90 -236 172 -192 C190 -176 120 -196 0 -200 C-120 -196 -190 -176 -172 -192Z', CIZGI, 8) }
    else yol('M-160 -150 C-190 -330 -80 -385 10 -375 C120 -385 185 -300 160 -150 C140 -230 90 -262 30 -250 C-30 -225 -120 -250 -160 -150Z', sac, 11);
    goz(62, -128, 34, ten); kas(62, -184);
    yol('M-6 -100 C-26 -64 -16 -52 12 -56', null, 9);
    const m = cl(ag * 1.25); if (m > .12) { c.save(); el(0, -8, 34 + m * 14, 8 + m * 32, '#5a1420', 9); c.clip(); el(0, 14 + m * 20, 26, 16, '#ff7a7a'); c.fillStyle = '#fff'; c.fillRect(-30, -12 - m * 32, 60, 12); c.restore() }
    else yol({ rahat: 'M-40 -14 C-10 10 26 6 44 -22', saskin: 'M-20 -4 C-20 -26 20 -26 20 -4 C20 16 -20 16 -20 -4', kizgin: 'M-38 4 C-14 -20 14 -20 38 4', bezgin: 'M-36 0 L36 -4' }[duygu] || 'M-34 -10 C-14 6 14 6 34 -10', K.sakal ? '#8a3a34' : null, 10);
    if (K.tur == 'kulaklik') { c.lineWidth = 24; c.strokeStyle = CIZGI; c.beginPath(); c.arc(0, -150, 186, Math.PI * 1.04, -Math.PI * .04); c.stroke(); for (const y of [-1, 1]) { rr(y * 178 - 38, -178, 76, 122, 30, '#2b3b4f', 11); rr(y * 178 - 14, -150, 28, 66, 12, TURUNCU) } c.lineWidth = 13; c.beginPath(); c.moveTo(-176, -66); c.quadraticCurveTo(-160, 34, -74, 22); c.stroke(); el(-68, 20, 24, 16, CIZGI) }
  }
  if (duygu == 'kizgin') for (let i = 0; i < 3; i++) { const p = (t * 1.3 + i / 3) % 1; c.globalAlpha = 1 - p; el(-120 + i * 120, -400 - p * 130, 20 + p * 34, 20 + p * 28, '#fff', 6); c.globalAlpha = 1 }
  if (duygu == 'saskin') { const p = (t * .9) % 1; c.globalAlpha = 1 - p * p; don(196, -290 + p * 150, 1, 0, () => yol('M0 -40 C30 0 26 30 0 30 C-26 30 -30 0 0 -40Z', '#7fd4ff', 8)); c.globalAlpha = 1 }
  c.restore();
  function kas(x, y) { const e = { kizgin: .36, saskin: -.2, bezgin: -.22, rahat: 0 }[duygu] || 0, u = duygu == 'saskin' ? -26 : 0; for (const s of [-1, 1]) don(s * x, y + u - ag * 8 + (duygu == 'rahat' && s > 0 ? -18 : 0), 1, s * e * -1, () => rr(-40, -9, 80, 19, 9, K.tur == 'kask' ? CIZGI : sac)) }
}
const T_ = s => (T.karakterler || {})[s.kim] || {};
const agiz = (s, t) => { const k = Math.floor((t - s.on) * FPS); return ((s.agiz[k] || 0) + (s.agiz[k - 1] || 0)) / 2 };

ARKA.sade = (s, t) => { const g = c.createLinearGradient(0, 0, 0, HH); g.addColorStop(0, s.renk1 || '#16304d'); g.addColorStop(1, s.renk2 || '#0a1420'); c.fillStyle = g; c.fillRect(0, 0, W, HH); don(540, 1050, 1, t * .12, () => { c.fillStyle = 'rgba(255,255,255,.045)'; for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(1500, -190); c.lineTo(1500, 190); c.fill() } }) };
ARKA.pit = (s, t) => { c.fillStyle = '#22344a'; c.fillRect(0, 0, W, HH); c.fillStyle = '#1a2a3d'; for (let x = -100; x < W; x += 180) c.fillRect(x, 0, 90, HH);
  for (let i = 0; i < 4; i++) { const x = 40 + (i % 2) * 520, y = 620 + (i >> 1) * 330; rr(x, y, 480, 290, 22, '#0c1622', 10); c.save(); c.beginPath(); c.roundRect(x + 10, y + 10, 460, 270, 14); c.clip(); c.strokeStyle = ['#3ddc84', '#ffb02e', '#4fb4ff', '#ff5a5a'][i]; c.lineWidth = 7; c.beginPath();
      for (let q = 0; q <= 46; q++) { const v = Math.sin(q * .5 + t * 5 + i * 2) * 42 + Math.sin(q * 1.3 + t * 8) * 22; c[q ? 'lineTo' : 'moveTo'](x + 10 + q * 10, y + 160 + v) } c.stroke(); c.fillStyle = 'rgba(255,255,255,.25)'; for (let q = 0; q < 5; q++) c.fillRect(x + 28, y + 28 + q * 0, 90 + rnd(i) * 80, 14); c.restore() }
  if (s.alarm) { c.fillStyle = `rgba(255,40,40,${.16 + .16 * Math.sin(t * 12)})`; c.fillRect(0, 0, W, HH) } };
ARKA.kokpit = (s, t) => { const g = c.createLinearGradient(0, 0, 0, 1100); g.addColorStop(0, '#59b8f2'); g.addColorStop(1, '#d3f0ff'); c.fillStyle = g; c.fillRect(0, 0, W, HH); c.fillStyle = '#3f9440'; c.fillRect(0, 980, W, HH);
  yol('M400 980 L680 980 L1500 1920 L-420 1920Z', '#30343c'); for (let i = 0; i < 9; i++) { const p = ((i / 9 + t * 1.7) % 1) ** 2.4, y = 980 + p * 940, q = 980 + Math.min(1, p * 1.25 + .004) * 940; for (const k of [-1, 1]) { const X = v => 540 + k * (140 + (v - 980) * .87); c.fillStyle = i % 2 ? '#e3222c' : '#fff'; c.beginPath(); c.moveTo(X(y), y); c.lineTo(X(q), q); c.lineTo(X(q) + k * (q - 960) * .2, q); c.lineTo(X(y) + k * (y - 960) * .2, y); c.fill() } }
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 8; for (let i = 0; i < 16; i++) { const a = rnd(i) * 6.28, p = (rnd(i + 40) + t * 2.6) % 1, r = 420 + p * 900; c.globalAlpha = p; c.beginPath(); c.moveTo(540 + Math.cos(a) * r, 950 + Math.sin(a) * r); c.lineTo(540 + Math.cos(a) * (r + 130 * p), 950 + Math.sin(a) * (r + 130 * p)); c.stroke() } c.globalAlpha = 1 };
ARKA.deniz = (s, t) => { const g = c.createLinearGradient(0, 0, 0, 1100); g.addColorStop(0, '#22384f'); g.addColorStop(1, '#7c98ad'); c.fillStyle = g; c.fillRect(0, 0, W, HH);
  for (let k = 0; k < 5; k++) { c.fillStyle = ['#2d5f7d', '#235270', '#1b4460', '#14374f', '#0e2a3e'][k]; c.beginPath(); c.moveTo(0, HH); for (let x = 0; x <= W; x += 20) c.lineTo(x, 960 + k * 165 + Math.sin(x * .007 + t * (1.4 + k * .35) + k * 2) * (26 + k * 9)); c.lineTo(W, HH); c.fill(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 7; c.stroke() }
  c.strokeStyle = 'rgba(220,240,255,.35)'; c.lineWidth = 4; for (let i = 0; i < 60; i++) { const p = (rnd(i) + t * 1.9) % 1, x = rnd(i + 99) * 1300; c.beginPath(); c.moveTo(x - p * 190, p * HH); c.lineTo(x - p * 190 - 12, p * HH + 70); c.stroke() } };

// Tek karakter tam ekran konusur
TIP.karakter = (s, t, L) => {
  const K = T_(s), g = yay(t / .32), ag = agiz(s, t), z = 1 + t / L * .06; c.save(); c.translate(540, 1000); c.scale(z, z); c.translate(-540, -1000); (ARKA[s.arka || 'sade'])(s, s.dur ? 0 : t); c.restore();
  const tit = s.arka == 'kokpit' && !s.dur ? Math.sin(t * 70) * 3 : 0; don(540 + tit, lerp(2300, 1180, g), 1.36 * z, 0, () => karakter(s.arka == 'kokpit' ? { ...K, numara: '' } : K, s.duygu || 'normal', ag, t));
  if (s.arka == 'kokpit') don(540, lerp(2500, 1800, g) + tit * 2, 1.25, Math.sin(t * 3) * .12, () => { rr(-290, -120, 580, 250, 90, '#1d2632', 13); rr(-120, -84, 240, 130, 18, '#0b1a12', 8); font(84, 900); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#3ddc84'; c.fillText(s.gosterge || '335', 0, -16); for (const y of [-1, 1]) { el(y * 205, -40, 30, 30, y < 0 ? '#e3222c' : '#ffb02e', 8); el(y * 292, 20, 52, 92, '#f0b98d', 0); rr(y * 300 - 52, -70, 104, 180, 44, K.renk || TURUNCU, 12) } });
  altyazi(s, t, { x: 540, y: 400, w: 900, boy: 104 });
};

// Oyun goruntusu penceresi + ustte telsiz paneli. isaret: {x,y,r,yazi,bas} kirpilmis goruntuye oranla 0-1
TIP.klip = (s, t, L, im) => {
  if (im) { const b = Math.max(W / im.width, HH / im.height) * 1.15; c.save(); c.filter = 'blur(30px) brightness(.45)'; c.drawImage(im, 540 - im.width * b / 2, 960 - im.height * b / 2, im.width * b, im.height * b); c.restore() }
  const w = 1000, h = im ? Math.min(1100, w * im.height / im.width) : 1000, x = 40, y = 520, g = yay(t / .28), z = 1 + (s.yakinlas || .05) * t / L;
  if (im) { c.save(); c.translate(540, y + h / 2); c.scale(.86 + .14 * g, .86 + .14 * g); c.translate(-540, -y - h / 2); rr(x, y, w, h, 46, CIZGI); c.save(); c.clip(); const f = s.isaret || { x: .5, y: .5 }, ox = x + f.x * w, oy = y + f.y * h; c.translate(ox, oy); c.scale(z, z); c.translate(-ox, -oy); const H2 = w * im.height / im.width; c.drawImage(im, x, y - (H2 - h) / 2, w, H2); c.restore(); c.beginPath(); c.roundRect(x, y, w, h, 46); c.lineWidth = 12; c.strokeStyle = '#fff'; c.stroke();
    if (s.isaret) { const i = s.isaret, q = yay((t - (i.bas ?? .3)) / .3); if (q > 0) { const X = x + i.x * w, Y = y + i.y * h, r = (i.r || .12) * w * (1 + Math.sin(t * 9) * .05) * q; c.lineWidth = 24; c.strokeStyle = CIZGI; c.beginPath(); c.arc(X, Y, r, 0, 7); c.stroke(); c.lineWidth = 13; c.strokeStyle = '#ffd23e'; c.stroke();
        const a = i.aci ?? -.9, d = r + 40 + Math.abs(Math.sin(t * 7)) * 34; don(X + Math.cos(a) * d, Y + Math.sin(a) * d, q * 1.25, a, () => yol('M0 0 L70 -58 L70 -26 L170 -26 L170 26 L70 26 L70 58Z', '#ffd23e', 12));
        if (i.yazi) { font(66, 900); c.textAlign = 'center'; c.textBaseline = 'middle'; const tx = X + Math.cos(a) * (d + 300), ty = Y + Math.sin(a) * (d + 270); c.lineWidth = 16; c.lineJoin = 'round'; c.strokeStyle = CIZGI; c.strokeText(i.yazi, tx, ty); c.fillStyle = '#ffd23e'; c.fillText(i.yazi, tx, ty) } } }
    c.restore() }
  if (s.sira) { const a = s.sira.filter(q => q[0] <= t).pop() || s.sira[0], ilk = s.sira[0] == a, o = ilk ? 1 : 1 + .45 * (1 - yum((t - a[0]) / .22)), n = +a[1].slice(1);   // yaris sirasi rozeti
    don(880, y + 95, g * o, 0, () => { rr(-130, -72, 260, 144, 34, n == 1 ? '#ffd23e' : n > 9 ? '#e3222c' : '#fff', 12); font(104, 900); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = n > 9 ? '#fff' : CIZGI; c.fillText(a[1], 0, 5) }) }
  if (s.kim) { const K = T_(s), ag = agiz(s, t), p = yum(t / .25); c.save(); c.translate((1 - p) * -1000, 0); rr(40, 225, 1000, 262, 40, '#101c2b', 10); c.save(); rr(40, 225, 250, 262, [40, 0, 0, 40], K.renk || TURUNCU); c.clip(); don(165, 432, .52, 0, () => karakter(K, s.duygu || 'normal', ag, t)); c.restore();
    font(34, 800); c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillStyle = '#ffb02e'; c.fillText(K.ad || '', 324, 266); for (let i = 0; i < 22; i++) { const v = 6 + (s.agiz.length ? ag : 0) * 34 * (.4 + .6 * Math.abs(Math.sin(i * 1.7 + t * 17))); c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(740 + i * 12, 266 - v / 2, 6, v) }
    altyazi(s, t, { x: 324, y: 385, w: 685, boy: 74, hiza: 'sol' }); c.restore() } else altyazi(s, t, { x: 540, y: 370, w: 940, boy: 92 });
};

// Yalniz buyuk hareketli yazi
TIP.yazi = (s, t) => { (ARKA[s.arka || 'sade'])(s, t); altyazi(s, t, { x: 540, y: 900, w: 940, boy: s.boy || 170, satir: 4 }) };

// Kapanis: buyuk ad, alt satir, turuncu rozet, konfeti
TIP.kapanis = (s, t) => { (ARKA[s.arka || 'sade'])(s, t);
  for (let i = 0; i < 46; i++) { const p = t * (.5 + rnd(i) * .5); don(rnd(i + 7) * W + Math.sin(t * 3 + i) * 30, -60 + p * 1500 * (.4 + rnd(i + 3) * .8), 1, t * 4 + i, () => { c.fillStyle = ['#ff6a1f', '#ffd23e', '#4fb4ff', '#fff', '#e3222c'][i % 5]; c.fillRect(-12, -7, 24, 14) }) }
  if (s.kim) don(540, lerp(2300, 1330, yay((t - .1) / .4)), .8, 0, () => karakter(T_(s), s.duygu || 'rahat', agiz(s, t), t));
  don(540, 560, yay(t / .35), 0, () => { font(230, 900); font(Math.min(s.boy || 230, 230 * 900 / c.measureText(s.ad).width), 900); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 34; c.lineJoin = 'round'; c.strokeStyle = CIZGI; c.strokeText(s.ad, 0, 0); c.fillStyle = '#fff'; c.fillText(s.ad, 0, 0) });
  don(540, 745, yay((t - .22) / .3), 0, () => { font(58); c.textAlign = 'center'; c.textBaseline = 'middle'; const g = c.measureText(s.rozet).width + 90; rr(-g / 2, -56, g, 112, 56, TURUNCU, 9); c.fillStyle = '#fff'; c.fillText(s.rozet, 0, 3) });
  altyazi(s, t, { x: 540, y: 345, w: 900, boy: 84 }) };

let hazirIm = {};
async function hazirla() { await Promise.all([800, 900].map(w => document.fonts.load(`${w} 80px "Inter Display"`))); for (const s of T.sahneler) if (!TIP[s.tip]) throw Error('Bilinmeyen sahne tipi: ' + s.tip) }
async function kare(f) {
  const i = T.sahneler.findLastIndex(s => s.bas_kare <= f), s = T.sahneler[i], n = f - s.bas_kare, t = n / FPS, L = s.kare / FPS; let im = null;
  if (s.klip_kare) { im = new Image(); im.src = `k${i}/${Math.min(n + 1, s.klip_kare)}.jpg`; await im.decode() }
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.fillStyle = CIZGI; c.fillRect(0, 0, W, HH); c.save();
  if (s.sarsinti) { const [b, g] = s.sarsinti, a = t < b ? 0 : g * Math.exp(-(t - b) * 5); c.translate(540 + Math.sin(t * 91) * a, 960 + Math.cos(t * 77) * a); c.scale(1 + a / 500, 1 + a / 500); c.translate(-540, -960) }
  TIP[s.tip](s, t, L, im); c.restore();
  if (i && t < .1 && s.gecis != 'yok') { c.fillStyle = `rgba(255,255,255,${.55 * (1 - t / .1)})`; c.fillRect(0, 0, W, HH) }
}
