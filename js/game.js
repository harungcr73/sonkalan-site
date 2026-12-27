/* Son Kalan tadımlık: oyunun kuralları, haritaları ve sesleriyle üç tur. */
(() => {
  "use strict";
  const C = 40, W = 18, H = 26, WALK = 34, RUN = 190, PR = 13, TAU = Math.PI * 2, DEFUSE = 5;
  const PLAN = [
    "##################|#.....#....#.....#|#.....#....#.....#|#..A..........B..#|#................#|#.....#....#.....#|###..###..###..###|#................#|#................#|#..##..####..##..#|#..#..........#..#|#.....#....#.....#|#..#..#....#..#..#|#..#..........#..#|#..##..####..##..#|#................#|#................#|####..##..##..####|#.....#....#.....#|#.....#....#.....#|#................#|#.....#....#.....#|###..###..###..###|#................#|#.......S........#|##################",
    "##################|#................#|#..A..........B..#|#................#|####..######..####|#................#|#..##..#..#..##..#|#..##..#..#..##..#|#................#|#.......##.......#|###..##.##.##..###|#................#|#.##..######..##.#|#................#|###..##.##.##..###|#.......##.......#|#................#|#..##..#..#..##..#|#..##..#..#..##..#|#................#|######..##..######|#................#|#...##......##...#|#................#|#.......S........#|##################",
    "##################|#......##........#|#..A...##.....B..#|#......##........#|#................#|#......##........#|##..#####..####..#|#................#|#................#|####..##..##..####|#.....#....#.....#|#.....#....#.....#|#.....#....#.....#|#................#|#.....#....#.....#|####..##..##..####|#................#|#................#|#..#######..###..#|#..#.....#....#..#|#........#.......#|#..#..........#..#|#..####..######..#|#................#|#.......S........#|##################"
  ].map(s => s.split("|"));
  const METAL = [[[1, 1, 5, 5], [11, 1, 6, 5]], [[1, 11, 16, 3]], []];
  const COL = [[255, 89, 89], [140, 255, 102], [255, 153, 51], [230, 115, 255]], IZ = [58, 46, 84, 40], BOY = [70, 70, 84, 66], RES = ["dusman", "pusucu", "zirhli", "kopek"];
  const TUR = [{ r: 1, k: [0, 0], m: 0 }, { r: 3, k: [0, 0, 1], m: 1 }, { r: 5, k: [0, 0, 1, 2], m: 2 }];
  const SES = { step: 4, metal: 4, cough: ["telsiz_1", "telsiz_2", "telsiz_3", "sarjor_1", "sarjor_2"], shot: 4, rifle: 4, breath: 2, armor: 2, hit: 3, grunt: 4, growl: 3, shell: 3, click: 2 };
  const ADS = { step: "adim", metal: "metal", shot: "tabanca", rifle: "tufek", breath: "nefes", armor: "zirh", hit: "dusus", grunt: "inleme", growl: "hirla", shell: "kovan", click: "bos" };
  const TEK = { alert: "alarm", boom: "patlama_1", flash: "patlama_2", ring: "cinlama", smoke: "sis_1", pin: "pim_1", win: "kazan_1", beep: "bip", heart: "kalp_1", ui: "ui_1" };
  const VOL = { beep: .5, cough: .8, shell: .4, grunt: .6, heart: .6, step: .9, alert: .7, boom: 1, ring: .4 };
  const $ = i => document.getElementById(i), cv = $("harita"), x = cv.getContext("2d"), en = () => document.documentElement.lang === "en", T = (a, b) => (en() ? b : a);
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, rnd = (a, b) => a + Math.random() * (b - a), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.floor(Math.random() * a.length)];

  /* ---- ses ---- */
  let ac, out, buf = {}, rev, amb;
  const A = {
    on: true,
    wake() { if (!ac) { const K = window.AudioContext || window.webkitAudioContext; if (!K) return; ac = new K(); out = ac.createDynamicsCompressor(); A.g = ac.createGain(); out.connect(A.g).connect(ac.destination); const n = ac.sampleRate * 1.1, b = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2); } rev = ac.createConvolver(); rev.buffer = b; const rg = ac.createGain(); rg.gain.value = .22; rev.connect(rg).connect(out); } if (ac.state === "suspended") ac.resume(); A.g.gain.value = A.on ? 1 : 0; },
    mute(m) { A.on = !m; if (A.g) A.g.gain.value = m ? 0 : 1; },
    load(n) { return buf[n] || (buf[n] = fetch(`assets/ses/${n}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).catch(() => null)); },
    warm() { Object.values(TEK).forEach(A.load); for (const k in SES) (Array.isArray(SES[k]) ? SES[k] : Array.from({ length: SES[k] }, (_, i) => `${ADS[k]}_${i + 1}`)).forEach(A.load); },
    /* pan -1..1, vol 0..1, boguk: duvar arkası */
    async play(ol, pan = 0, vol = 1, boguk = false) {
      if (!ac || vol < .01) return; const n = TEK[ol] || (Array.isArray(SES[ol]) ? pick(SES[ol]) : `${ADS[ol]}_${1 + Math.floor(Math.random() * SES[ol])}`), b = await A.load(n); if (!b) return;
      const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; if (/step|metal|cough|grunt|breath|growl|shot|rifle/.test(ol)) s.playbackRate.value = rnd(.92, 1.08); g.gain.value = vol * (VOL[ol] || .8);
      let last = s; if (boguk) { const f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 950; last.connect(f); last = f; } last.connect(g); last = g;
      if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); g.connect(p); last = p; } last.connect(out); last.connect(rev); s.start();
    },
    async ortam() { if (!ac || amb) return; amb = 1; const b = await A.load("ortam"); if (!b) return; amb = ac.createBufferSource(); amb.buffer = b; amb.loop = true; const g = ac.createGain(); g.gain.value = .3; A.amb = g; amb.connect(g).connect(out); amb.start(); }
  };
  window.SK_SES = A;

  /* ---- görseller ---- */
  const IM = {}, img = n => IM[n] || (IM[n] = Object.assign(new Image(), { src: `assets/img/${n}.webp`, decoding: "async" }));
  ["dusman", "dusman_olu", "kiyafet_0", "kiyafet_0_olu", "bomba", "bina_0"].forEach(img);
  const ok = i => i.complete && i.naturalWidth;

  /* ---- durum ---- */
  let lv = 0, map = PLAN[0], state = "menu", p, face, rot = 0, move = { x: 0, y: 0 }, running = false, enemies = [], bomb, left, sure, clock, beepT, mask, defuse, ammo, ammoMax, inv, armed = "", ripples = [], lamps = [], tracers = [], decoys = [], smokes = [], parca = [], blood = [], cool, kills, why, last, shake = 0, flas = 0, stride, adim = 0, kalp = 0, menuT = 0, stT = 0, warned = 0, heardBy = null, zor = 1;
  const solid = (a, b) => { const i = Math.floor(a / C), j = Math.floor(b / C); return i < 0 || j < 0 || i >= W || j >= H || map[j][i] === "#"; };
  const blocked = (a, b) => solid(a + PR, b + PR) || solid(a - PR, b + PR) || solid(a + PR, b - PR) || solid(a - PR, b - PR);
  const ray = (a, d, m = 2000) => { let t = 0; while (t < m) { if (solid(a.x + d.x * t, a.y + d.y * t)) { t = Math.max(t - 4, 0); return { x: a.x + d.x * t, y: a.y + d.y * t }; } t += 4; } return { x: a.x + d.x * m, y: a.y + d.y * m }; };
  const los = (a, b) => { const d = dist(a, b); if (d < 1) return true; const q = ray(a, { x: (b.x - a.x) / d, y: (b.y - a.y) / d }, d); return dist(q, a) >= d - .5; };
  const segD = (q, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, l = dx * dx + dy * dy, t = l ? clamp(((q.x - a.x) * dx + (q.y - a.y) * dy) / l, 0, 1) : 0; return Math.hypot(q.x - a.x - dx * t, q.y - a.y - dy * t); };
  const find = ch => { for (let j = 0; j < H; j++) { const i = map[j].indexOf(ch); if (i >= 0) return { x: (i + .5) * C, y: (j + .5) * C }; } };
  const cell = (c, r) => { for (let i = 0; i < 400; i++) { const q = { x: (1 + Math.floor(Math.random() * (W - 2)) + .5) * C, y: (1 + Math.floor(Math.random() * (H - 2)) + .5) * C }; if (!solid(q.x, q.y) && (!c || dist(q, c) < r)) return q; } return find("S"); };
  function path(a, b) {
    const s = [Math.floor(a.x / C), Math.floor(a.y / C)], e = [Math.floor(b.x / C), Math.floor(b.y / C)], id = (i, j) => j * W + i, D = new Float32Array(W * H).fill(1e9), from = new Int16Array(W * H).fill(-1), Q = [[0, ...s]]; if (solid(b.x, b.y)) return []; D[id(...s)] = 0;
    const F = (i, j) => i < 0 || j < 0 || i >= W || j >= H || map[j][i] === "#";
    while (Q.length) { let m = 0; for (let i = 1; i < Q.length; i++) if (Q[i][0] < Q[m][0]) m = i; const [, i, j] = Q.splice(m, 1)[0], g = D[id(i, j)]; if (i === e[0] && j === e[1]) break; for (let dx = -1; dx < 2; dx++) for (let dy = -1; dy < 2; dy++) { if (!dx && !dy) continue; const a2 = i + dx, b2 = j + dy; if (F(a2, b2) || (dx && dy && (F(a2, j) || F(i, b2)))) continue; const n = g + (dx && dy ? 1.414 : 1); if (n < D[id(a2, b2)] - .001) { D[id(a2, b2)] = n; from[id(a2, b2)] = id(i, j); Q.push([n + Math.hypot(a2 - e[0], b2 - e[1]) * .001, a2, b2]); } } }
    const r = []; let k = id(...e); while (k >= 0 && k !== id(...s)) { r.unshift({ x: (k % W + .5) * C, y: (Math.floor(k / W) + .5) * C }); k = from[k]; } return r;
  }

  /* ---- ışık: sesin ulaştığı görüş çokgeni ---- */
  let kose = [];
  function koseler() { kose = []; const F = (i, j) => (map[j][i] === "#" ? 1 : 0); for (let j = 1; j < H; j++) for (let i = 1; i < W; i++) { const n = F(i - 1, j - 1) + F(i, j - 1) + F(i - 1, j) + F(i, j); if (n === 1 || n === 3) kose.push([i * C, j * C]); } }
  function isin(o, dx, dy, m) { let i = Math.floor(o.x / C), j = Math.floor(o.y / C); const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1, ax = Math.abs(C / dx) || 1e9, ay = Math.abs(C / dy) || 1e9; let tx = Math.abs(dx) > 1e-6 ? ((i + (sx > 0)) * C - o.x) / dx : 1e9, ty = Math.abs(dy) > 1e-6 ? ((j + (sy > 0)) * C - o.y) / dy : 1e9; for (let n = 0; n < 80; n++) { let t; if (tx < ty) { t = tx; tx += ax; i += sx; } else { t = ty; ty += ay; j += sy; } if (t >= m) return m; if (i < 0 || j < 0 || i >= W || j >= H || map[j][i] === "#") return Math.min(t + 15, m); } return m; }
  function poly(o, r) { const a = []; for (let i = 0; i < 32; i++) a.push(-Math.PI + TAU * i / 32); for (const [kx, ky] of kose) if ((kx - o.x) ** 2 + (ky - o.y) ** 2 < r * r) { const q = Math.atan2(ky - o.y, kx - o.x); a.push(q - .0008, q + .0008); } a.sort((m, n) => m - n); return a.map(q => { const c = Math.cos(q), s = Math.sin(q), d = isin(o, c, s, r); return [o.x + c * d, o.y + s * d]; }); }

  function ripple(at, r, c, a = 1, l = .7) { ripples.push({ p: { ...at }, r, lr: Math.max(r, 150), c, a, t: 0, l }); }
  const lamp = (at, r, c, a, l) => lamps.push({ p: { ...at }, r, c, a, t: l, l });
  function sac(at, d, n, c, v) { for (let i = 0; i < n; i++) { const q = Math.atan2(d.y, d.x) + rnd(-1, 1), s = v * rnd(.2, 1); parca.push({ x: at.x, y: at.y, vx: Math.cos(q) * s, vy: Math.sin(q) * s, c, t: rnd(.2, .6), s: rnd(1, 2.6) }); } }
  function ses(ol, at, k = 1) { if (ol === "step" && at && METAL[TUR[lv].m].some(r => at.x / C >= r[0] && at.y / C >= r[1] && at.x / C < r[0] + r[2] && at.y / C < r[1] + r[3])) ol = "metal"; if (!at || state === "menu") return A.play(ol, 0, k); const d = dist(at, p), far = /beep|boom|shot|rifle|flash/.test(ol) ? 2600 : 760; A.play(ol, (at.x - p.x) / 260, k * Math.pow(clamp(1 - d / far, 0, 1), 1.1), ol !== "beep" && d > 5 && !los(at, p)); }

  function setMap(i) { map = PLAN[i]; koseler(); img("bina_" + i); bombPoly = null; hesapP = null; }
  function basla(n = lv) {
    lv = n; const t = TUR[lv]; setMap(t.m); t.k.forEach(k => { img(RES[k]); img(RES[k] + "_olu"); });
    state = "play"; stT = 0; sure = left = 40 - t.r; clock = 0; beepT = 1; mask = 0; defuse = 0; cool = .3; kills = 0; why = last = ""; heardBy = null; armed = ""; ripples = []; lamps = []; tracers = []; decoys = []; smokes = []; parca = []; blood = []; stride = 0; move = { x: 0, y: 0 }; keys.clear(); stick = null; warned = 0;
    p = find("S"); face = { x: 0, y: -1 }; rot = 0; bomb = find(pick(["A", "B"])); inv = { decoy: 1, smoke: 1, flash: 1 }; ammo = 1; enemies = t.k.map((k, i) => { let q; do q = i ? cell() : cell(bomb, 170); while (dist(q, p) < 330); ammo += k === 2 ? 2 : 1; return { tur: k, can: k === 2 ? 2 : 1, x: q.x, y: q.y, guard: !i, st: "pause", t: rnd(.2, 1.5), idle: rnd(1, 3), path: [], stride: 0, stun: 0, alive: true, glow: 0, rot: rnd(-3, 3), adim: 0, yuru: false, heard: { x: 0, y: 0 } }; }); ammoMax = ammo;
    A.wake(); A.warm(); A.ortam(); ui(); const q = $("sahne").getBoundingClientRect(); if (q.bottom > innerHeight || q.top < 0) $("sahne").scrollIntoView({ block: "end", behavior: "instant" });
  }
  const period = () => .6 + .9 * clamp(left / sure, 0, 1), hearR = () => 230 + 14 * (TUR[lv].r - 1), windup = e => Math.max(.45, 1.1 - .05 * (TUR[lv].r - 1)) * (e.tur === 1 ? .75 : 1), maskK = () => clamp(mask / (period() * .5), 0, 1), inSmoke = q => smokes.some(s => dist(q, s) < 95);
  function hear(e, at) { e.heard = { ...at }; if (los(e, at)) { if (e.st !== "aim") { e.st = "aim"; e.t = windup(e); ses("alert", e); } } else if (e.st !== "aim") { e.st = "hunt"; e.path = path(e, at); } }
  function alarm(at, r) { for (const e of enemies) if (e.alive && e.stun <= 0 && dist(e, at) < r) hear(e, at); }
  function noise(e, ol) { const d = dist(e, p), er = e.tur === 2 ? 620 : 480; if (mask > 0 || d > er) return; ripple(e, IZ[e.tur], ol === "cough" ? [255, 191, 102] : COL[e.tur], clamp(1.15 - d / (er * 1.17), .3, 1), .9); ses(ol, e, e.tur === 2 ? 1.4 : 1); }
  function oldu(r, s, e) { state = "dead"; stT = 0; why = r; heardBy = e || null; shake = 18; if (s === "hit") ses("grunt", p); ses(s, p); blood.push({ x: p.x, y: p.y, a: rnd(0, 6), s: 80, t: 0 }); if (navigator.vibrate) try { navigator.vibrate(120); } catch {} ui(); }

  function sim(dt) {
    clock += dt; left -= dt; cool -= dt; mask -= dt; beepT -= dt;
    if (beepT <= 0) { beepT += period(); mask = period() * .5; ripple(bomb, 560, [255, 41, 36], .8, .85); ses("beep", bomb); }
    if (left <= 0) { ripple(bomb, 1100, [255, 128, 38], 1, 1.4); lamp(bomb, 900, [255, 179, 89], 1.4, 1.2); sac(bomb, { x: 0, y: -1 }, 60, [255, 153, 51], 700); flas = calm ? 0 : .7; return oldu(T("Süre bitti, bomba patladı.", "Time ran out and the bomb went off."), "boom"); }
    if (move.x || move.y) {
      face = { ...move }; const v = (running ? RUN : WALK) * dt, bx = p.x, by = p.y; if (!blocked(p.x + move.x * v, p.y)) p.x += move.x * v; if (!blocked(p.x, p.y + move.y * v)) p.y += move.y * v; stride += Math.hypot(p.x - bx, p.y - by); adim += dt * (running ? 15 : 6);
      if (stride > 44) { stride = 0; if (running) { if (mask > -.1 || inSmoke(p)) ripple(p, 34, [77, 255, 153], .45); else { ripple(p, hearR(), [255, 153, 38], 1, .5); last = T("Bip sesi yokken koştun, adımını duydular.", "You ran without the beep, and they heard your steps."); alarm(p, hearR()); warned++; } ses("step", p, .45); } else ses("step", p, .08); }
    } else if (dist(p, bomb) < 40) { defuse += dt; if (defuse >= DEFUSE) { state = "won"; stT = 0; ses("win", null); ui(); return; } }
    smokes = smokes.filter(s => (s.t -= dt) > 0);
    for (const d of decoys) { d.t -= dt; d.n -= dt; if (d.n <= 0) { d.n = .35; ripple(d, 90, [179, 128, 255]); ses("step", d); alarm(d, 420); } } decoys = decoys.filter(d => d.t > 0);
    for (const e of enemies) if (e.alive && state === "play") dusman(e, dt);
  }
  function dusman(e, dt) {
    if (e.stun > 0) { e.stun -= dt; return; } e.yuru = false;
    if (dist(e, p) < 52 && los(e, p)) { if (e.st !== "aim") last = T("Dibine kadar girdin, nefesini duydu.", "You got too close and they heard you breathe."); hear(e, p); }
    if (e.st === "aim") { e.t -= dt; const h = Math.atan2(e.heard.y - e.y, e.heard.x - e.x) + Math.PI / 2; e.rot = don(e.rot, h, dt * 10); if (e.t <= 0) ates(e); }
    else if (e.st === "patrol" || e.st === "hunt") {
      let sp = e.st === "hunt" ? 100 : 48 + 3 * Math.min(TUR[lv].r - 1, 10); if (e.tur === 2) sp *= .72;
      if (!e.path.length) { e.st = e.st === "hunt" ? "search" : "pause"; e.t = rnd(1, 2.8); }
      else { const q = e.path[0], d = dist(e, q), m = Math.min(sp * dt, d); if (d > .01) { e.rot = don(e.rot, Math.atan2(q.y - e.y, q.x - e.x) + Math.PI / 2, dt * 10); e.x += (q.x - e.x) / d * m; e.y += (q.y - e.y) / d * m; } e.yuru = true; e.adim += dt * (e.st === "hunt" ? 11 : 7); e.stride += m; if (d - m < 1) e.path.shift(); if (e.stride > 38) { e.stride = 0; noise(e, "step"); } }
    } else {
      e.t -= dt; e.idle -= dt; if (e.idle <= 0) { e.idle = e.tur === 1 ? rnd(2.6, 4.2) : rnd(1.6, 3); noise(e, e.tur === 1 ? "breath" : "cough"); }
      if (e.t <= 0) { if (e.tur === 1) e.st = "pause"; else { e.st = "patrol"; e.path = path(e, e.guard ? cell(bomb, 190) : cell()); } }
    }
  }
  const don = (a, b, k) => { let d = (b - a + Math.PI) % TAU; if (d < 0) d += TAU; return a + (d - Math.PI) * Math.min(1, k); };
  function namlu(at, d, end) { lamp(at, 310, [255, 217, 140], 1.3, .12); sac(at, d, 6, [255, 217, 140], 300); sac(end, { x: -d.x, y: -d.y }, 8, [255, 200, 140], 180); }
  function ates(e) {
    let dx = e.heard.x - e.x, dy = e.heard.y - e.y, l = Math.hypot(dx, dy); const d = l ? { x: dx / l, y: dy / l } : { x: 0, y: -1 }, end = ray(e, d); tracers.push({ a: { x: e.x, y: e.y }, b: end, t: .25, c: [255, 102, 77] }); ses("rifle", e); e.glow = .4; namlu(e, d, end);
    if (segD(p, e, end) < 19) return oldu(last || T("Kurşun yoluna girdin.", "You walked into the line of fire."), "hit", e);
    e.st = "hunt"; e.path = path(e, e.heard);
  }
  function vur(t) {
    if (state !== "play") return; if (cool > 0 || ammo <= 0) { if (ammo <= 0) ses("click", null); return; }
    cool = .35; ammo--; shake = 6; let l = dist(p, t); face = l ? { x: (t.x - p.x) / l, y: (t.y - p.y) / l } : { x: 0, y: -1 }; let end = ray(p, face), h = null;
    for (const e of enemies) if (e.alive && segD(e, p, end) < 28 && (!h || dist(p, e) < dist(p, h))) h = e;
    const zirh = h && h.can > 1;
    if (h) { end = { x: h.x, y: h.y }; h.can--; if (zirh) { ripple(end, 80, COL[2], 1, .6); ses("armor", end); h.glow = .7; } else { h.alive = false; kills++; ripple(end, 80, [102, 255, 255], .55, .6); ses("hit", end); ses("grunt", end); h.rot = Math.atan2(face.y, face.x) + Math.PI / 2; blood.push({ x: end.x + face.x * 16, y: end.y + face.y * 16, a: rnd(0, 6), s: rnd(52, 74), t: 0 }); sac(end, face, 18, [178, 15, 20], 260); } }
    tracers.push({ a: { ...p }, b: end, t: .2, c: [128, 255, 255] }); ses("shot", p, .7); setTimeout(() => ses("shell", null, .4), 260); namlu(p, face, end); for (const e of enemies) if (e.alive && dist(e, p) < 300 && los(p, e)) e.glow = Math.max(e.glow, .4);
    if (h) { last = zirh ? T("Zırhı kırdın ama yerini öğrendi.", "You broke the armour, but gave yourself away.") : T("Silah sesini yakındaki duydu.", "Someone close heard the shot."); alarm(p, 200); if (zirh) hear(h, p); }
    else { last = T("Iskaladın, herkes yerini öğrendi.", "You missed, and everyone knows where you are."); ripple(p, 700, [255, 153, 38], 1, .7); alarm(p, 5000); }
    ui();
  }
  function firlat(id, t) {
    if (inv[id] <= 0 || state !== "play") return; inv[id]--; const l = dist(p, t), d = Math.min(l, 380), at = d > 1 ? ray(p, { x: (t.x - p.x) / l, y: (t.y - p.y) / l }, d) : { ...p }; ses("pin", null, .6);
    if (id === "decoy") decoys.push({ ...at, t: 4, n: .3 }); else if (id === "smoke") { smokes.push({ ...at, t: 7 }); ses("smoke", at); }
    else { ripple(at, 320, [255, 255, 255], 1, .5); ses("flash", at); ses("ring", null); lamp(at, 420, [255, 255, 255], 1.6, .7); if (!calm) flas = .28; for (const e of enemies) if (e.alive && dist(e, at) < 320 && los(at, e)) { e.stun = 3; e.st = "pause"; e.t = .5; } } armed = ""; ui();
  }

  /* ---- girdi: basılı tut + sürükle yürür, uzağa sürükle koşar, dokun ateş eder ---- */
  const keys = new Set(); let stick = null, sc = 1, ox = 0, oy = 0, CW = 0, CH = 0;
  const yer = e => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }, dun = q => ({ x: (q.x - ox) / sc, y: (q.y - oy) / sc });
  const at = q => { const t = dun(q); armed ? firlat(armed, t) : vur(t); };
  cv.addEventListener("pointerdown", e => { if (state !== "play") return; A.wake(); e.preventDefault(); const q = yer(e); if (e.pointerType === "mouse") { if (e.button === 0) at(q); return; } if (!stick) { stick = { id: e.pointerId, o: q, s: q, t: performance.now() }; try { cv.setPointerCapture(e.pointerId); } catch {} } else at(q); });
  cv.addEventListener("pointermove", e => { if (!stick || e.pointerId !== stick.id) return; const q = yer(e); let dx = q.x - stick.o.x, dy = q.y - stick.o.y, l = Math.hypot(dx, dy); if (l > 80) { stick.o = { x: q.x - dx / l * 80, y: q.y - dy / l * 80 }; } stick.p = q; if (l > 10) { stick.yurudu = true; move = { x: dx / l, y: dy / l }; running = l > 42; } else move = { x: 0, y: 0 }; });
  const birak = e => { if (!stick || e.pointerId !== stick.id) return; const s = stick; stick = null; move = { x: 0, y: 0 }; if (e.type === "pointerup" && performance.now() - s.t < 260 && !s.yurudu) at(s.s); };
  cv.addEventListener("pointerup", birak); cv.addEventListener("pointercancel", birak); cv.addEventListener("contextmenu", e => state === "play" && e.preventDefault());
  cv.addEventListener("touchmove", e => state === "play" && e.preventDefault(), { passive: false });
  const YON = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
  function tus() { let a = 0, b = 0; for (const k of keys) if (YON[k]) { a += YON[k][0]; b += YON[k][1]; } const l = Math.hypot(a, b); move = l ? { x: a / l, y: b / l } : { x: 0, y: 0 }; running = !(keys.has("ShiftLeft") || keys.has("ShiftRight")); }
  addEventListener("keydown", e => { if (state !== "play" || e.ctrlKey || e.metaKey || e.altKey) return; if (YON[e.code] || e.code.startsWith("Shift")) { if (YON[e.code]) e.preventDefault(); keys.add(e.code); tus(); } else if (/^Digit[123]$/.test(e.code)) sec(["decoy", "smoke", "flash"][e.code[5] - 1]); else if (e.code === "Escape") birakOyun(); });
  addEventListener("keyup", e => { if (keys.delete(e.code)) tus(); }); addEventListener("blur", () => { keys.clear(); if (state === "play") tus(); });
  const sec = id => { if (state === "play" && inv[id] > 0) { armed = armed === id ? "" : id; ui(); } };
  function birakOyun() { state = "menu"; ripples = []; ui(); }
  document.querySelectorAll("[data-it]").forEach(b => (b.onclick = () => sec(b.dataset.it))); $("basla").onclick = () => { basla(0); cv.focus({ preventScroll: true }); }; $("sonra").onclick = () => { basla(state === "won" && lv < 2 ? lv + 1 : lv); cv.focus({ preventScroll: true }); }; $("sessiz").onclick = e => { A.wake(); A.mute(A.on); e.currentTarget.setAttribute("aria-pressed", String(!A.on)); };
  document.querySelectorAll("[data-tur]").forEach((b, i) => (b.onclick = () => { basla(i); $("top").scrollIntoView({ block: "start" }); }));

  function ui() {
    const s = $("sahne"); s.dataset.st = state; $("giris").hidden = state !== "menu"; $("bitti").hidden = state !== "dead" && state !== "won"; $("gosterge").hidden = $("cephane").hidden = state === "menu"; $("esya").hidden = state !== "play";
    document.querySelectorAll("[data-it]").forEach(b => { b.disabled = !inv || !inv[b.dataset.it]; b.setAttribute("aria-pressed", String(armed === b.dataset.it)); });
    if (enemies.length) { $("kisi").innerHTML = enemies.map(e => `<i class="${e.alive ? "" : "x"}" style="--c:rgb(${COL[e.tur]})"></i>`).join(""); $("mermi").innerHTML = "<i></i>".repeat(Math.max(0, ammo)) + "<i class='x'></i>".repeat(Math.max(0, ammoMax - ammo)); $("cephane").setAttribute("aria-label", T(`${ammo} mermi, ${enemies.filter(e => e.alive).length} düşman`, `${ammo} bullets, ${enemies.filter(e => e.alive).length} enemies`)); }
    if (state === "won") { $("bitti-t").textContent = T("Tur senin", "Round won"); $("bitti-p").textContent = T(`${clock.toFixed(2).replace(".", ",")} saniye, ${kills} düşman. ${lv < 2 ? "Sıradaki daha kalabalık." : "Oyunda beş düşman ve köpek de var."}`, `${clock.toFixed(2)} seconds, ${kills} down. ${lv < 2 ? "The next one is more crowded." : "The full game brings five enemies, and a dog."}`); $("sonra").textContent = lv < 2 ? T(`${lv + 2}. tura geç`, `Go to round ${lv + 2}`) : T("Son turu yine oyna", "Play the last round again"); }
    else if (state === "dead") { $("bitti-t").textContent = T("Öldün", "You died"); $("bitti-p").textContent = why; $("sonra").textContent = T("Bir daha dene", "Try again"); }
  }
  window.SK_REFRESH = ui;

  /* ---- çizim ---- */
  const LB = document.createElement("canvas"), l = LB.getContext("2d"); LB.width = 360; LB.height = 520; let bombPoly = null, hesapP = null, hesapV = null, taze = 0;
  function isikP(o, r, c, a, pts, halka) {
    if (a <= 0) return; pts = pts || poly(o, r); l.save(); l.beginPath(); pts.forEach((q, i) => (i ? l.lineTo(q[0], q[1]) : l.moveTo(q[0], q[1]))); l.closePath(); l.clip();
    const g = l.createRadialGradient(o.x, o.y, 0, o.x, o.y, r), K = v => `rgba(${c[0]},${c[1]},${c[2]},${clamp(v, 0, 1)})`;
    if (halka === undefined) { for (let i = 0; i <= 5; i++) g.addColorStop(i / 5, K(Math.pow(1 - i / 5, 1.6) * a)); }
    else { const f = Math.sqrt(halka), k = (1 - halka) * a; g.addColorStop(0, K(k * .42 * clamp(1 - f * 1.5, 0, 1))); g.addColorStop(clamp(f - .15, 0.001, 1), K(k * .42)); g.addColorStop(clamp(f - .02, .002, 1), K(k)); g.addColorStop(clamp(f, .003, 1), K(0)); g.addColorStop(1, K(0)); }
    l.fillStyle = g; l.fillRect(o.x - r, o.y - r, r * 2, r * 2); l.restore();
  }
  const spr = (n, at, r, s, a = 1, parlak = 0) => { const i = img(n); if (!ok(i)) return; x.save(); x.translate(at.x, at.y); x.rotate(r); x.globalAlpha = a; const h = s * i.naturalHeight / i.naturalWidth; x.drawImage(i, -s / 2, -h / 2, s, h); if (parlak) { x.globalCompositeOperation = "lighter"; x.globalAlpha = a * parlak; x.drawImage(i, -s / 2, -h / 2, s, h); } x.restore(); };
  const halka = (at, r, c, a, w = 3, a0 = 0, a1 = TAU) => { x.beginPath(); x.arc(at.x, at.y, Math.max(0, r), a0, a1); x.strokeStyle = `rgba(${c},${a * .22})`; x.lineWidth = w * 2.6; x.stroke(); x.strokeStyle = `rgba(${c},${a})`; x.lineWidth = w; x.stroke(); };
  function asker(n, at, r, ad, yuru, a, s) { x.save(); x.globalAlpha = a * .4; x.fillStyle = "#000"; x.beginPath(); x.arc(at.x + 3, at.y + 8, 17, 0, TAU); x.fill(); x.restore(); const q = r + (yuru ? Math.sin(ad) * .05 : 0); spr(n, { x: at.x + Math.sin(q) * 9, y: at.y - Math.cos(q) * 9 }, q, s, a, .7); }

  function boyut() { const d = Math.min(2, devicePixelRatio || 1); CW = cv.clientWidth; CH = cv.clientHeight; if (cv.width !== Math.round(CW * d)) cv.width = Math.round(CW * d); if (cv.height !== Math.round(CH * d)) cv.height = Math.round(CH * d); sc = Math.min(CW / 720, CH / 1156); ox = (CW - 720 * sc) / 2; oy = 0; x.setTransform(d, 0, 0, d, 0, 0); }
  function draw() {
    const oy1 = state === "play", mk = state === "menu" ? 0 : oy1 ? maskK() : 0, sh = calm ? 0 : shake; x.fillStyle = "#04060b"; x.fillRect(0, 0, CW, CH); x.save(); x.translate(ox + rnd(-sh, sh) * .5, oy + rnd(-sh, sh) * .5); x.scale(sc, sc);
    const b = img("bina_" + (state === "menu" ? menuM : TUR[lv].m)); if (ok(b)) { x.globalAlpha = .2 + mk * .06; x.drawImage(b, 0, 0, 720, 1040); x.globalAlpha = 1; if (mk > 0) { x.fillStyle = `rgba(120,10,20,${mk * .1})`; x.fillRect(0, 0, 720, 1040); } }
    /* ışık tamponu */
    l.setTransform(.5, 0, 0, .5, 0, 0); l.globalCompositeOperation = "source-over"; l.fillStyle = "#000"; l.fillRect(0, 0, 720, 1040); l.globalCompositeOperation = "lighter";
    for (const r of ripples) { if (!r.g) r.g = r.p.x === (bomb || {}).x && bombDalga && bombDalga.k === r.lr && bombDalga.x === r.p.x ? bombDalga.g : poly(r.p, r.lr); if (bomb && r.p.x === bomb.x && r.p.y === bomb.y) bombDalga = { k: r.lr, x: r.p.x, g: r.g }; isikP(r.p, r.lr, r.c, r.a, r.g, clamp(r.t / r.l, 0, 1)); }
    if (state !== "menu") { if (!hesapP || hesapV.x !== p.x || hesapV.y !== p.y) { hesapP = poly(p, 135); hesapV = { ...p }; } isikP(p, 135, state === "dead" ? [255, 64, 51] : [140, 217, 255], .75, hesapP); if (!bombPoly) bombPoly = poly(bomb, 230); isikP(bomb, 230, [255, 41, 31], .3 + .7 * mk, bombPoly); }
    for (const q of lamps) { if (!q.g) q.g = poly(q.p, q.r); isikP(q.p, q.r, q.c, q.a * q.t / q.l, q.g); }
    if (state !== "menu") for (const e of enemies) if (e.alive && (e.st === "aim" || state === "dead")) isikP(e, 95, [255, 64, 51], .6);
    if (ok(b)) { l.globalCompositeOperation = "multiply"; l.drawImage(b, 0, 0, 720, 1040); }
    x.globalCompositeOperation = "lighter"; x.imageSmoothingEnabled = true; for (let i = 0; i < 3; i++) x.drawImage(LB, 0, 0, 720, 1040); x.globalCompositeOperation = "source-over";
    if (state !== "menu") sahne(oy1, mk);
    x.restore();
    /* köşe karartma ve bip kızarması */
    if (state !== "menu") { const R = Math.max(CW, CH), g = x.createRadialGradient(CW / 2, CH / 2, R * .3, CW / 2, CH / 2, R * .64), k = state === "dead" ? .5 : mk * .3; g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, `rgba(${state === "dead" || mk ? "150,8,14" : "0,0,0"},${Math.max(k, .12)})`); x.fillStyle = g; x.fillRect(0, 0, CW, CH); }
    if (flas > 0) { x.fillStyle = `rgba(255,255,255,${flas})`; x.fillRect(0, 0, CW, CH); }
    if (stick && stick.yurudu && stick.p) { x.strokeStyle = "rgba(255,255,255,.25)"; x.lineWidth = 2; x.beginPath(); x.arc(stick.o.x, stick.o.y, 42, 0, TAU); x.stroke(); x.fillStyle = running ? "rgba(255,170,60,.6)" : "rgba(255,255,255,.45)"; x.beginPath(); x.arc(stick.p.x, stick.p.y, 16, 0, TAU); x.fill(); }
  }
  let bombDalga = null, menuM = 0;
  function sahne(oyn, mk) {
    for (const k of blood) spr("kan", k, k.a, k.s * Math.min(1, .4 + k.t * 1.6), .8);
    for (const e of enemies) if (!e.alive) spr(RES[e.tur] + "_olu", e, e.rot + .6, 68, 1, .3);
    spr("bomba", bomb, 0, 46, 1, mk * .5); x.fillStyle = `rgba(255,38,26,${.35 + .65 * mk})`; x.beginPath(); x.arc(bomb.x - 13, bomb.y - 10, 3 + mk * 2, 0, TAU); x.fill();
    if (defuse > 0) { halka(bomb, 36, "0,0,0", .6); halka(bomb, 36, "77,255,153", 1, 6, -Math.PI / 2, -Math.PI / 2 + TAU * defuse / DEFUSE); }
    for (const d of decoys) { x.fillStyle = "#b380ff"; x.beginPath(); x.arc(d.x, d.y, 6, 0, TAU); x.fill(); halka(d, 11, "179,128,255", .6, 2); }
    for (const r of ripples) if (r.r < 100) { const k = r.t / r.l, a = r.a * (1 - k); halka(r.p, r.r * Math.sqrt(k), r.c, a, 2.5); x.fillStyle = `rgba(${r.c},${a})`; x.beginPath(); x.arc(r.p.x, r.p.y, 5, 0, TAU); x.fill(); }
    for (const e of enemies) if (e.alive) {
      let a = 0; if (!oyn || e.st === "aim" || e.stun > 0) a = 1; else if (dist(e, p) < 95 && los(e, p)) a = .85; a = Math.max(a, clamp(e.glow * 4, 0, 1)); if (a > 0) asker(RES[e.tur], e, e.rot, e.adim, e.yuru, a, BOY[e.tur]);
      if (e.stun > 0) for (let i = 0; i < 3; i++) { x.fillStyle = "#ffffb3"; x.beginPath(); x.arc(e.x + Math.cos(clock * 5 + i * 2.1) * 22, e.y + Math.sin(clock * 5 + i * 2.1) * 22, 3, 0, TAU); x.fill(); }
      if (e.st === "aim" && oyn) { x.strokeStyle = "rgba(255,51,38,.9)"; x.lineWidth = 1.6; x.beginPath(); x.moveTo(e.x + Math.sin(e.rot) * 26, e.y - Math.cos(e.rot) * 26); x.lineTo(e.heard.x, e.heard.y); x.stroke(); halka(e.heard, 7 + 34 * Math.max(e.t, 0) / windup(e), "255,77,64", 1, 2.5); }
      if (heardBy === e) halka(e, 34, "255,77,64", .9, 3);
    }
    if (state === "dead") spr("kiyafet_0_olu", p, rot + .7, 68, 1, .7); else asker("kiyafet_0", p, rot, adim, move.x || move.y, 1, 70);
    if (oyn) { if (running && (move.x || move.y) && mask <= 0 && !inSmoke(p)) { x.setLineDash([10, 12]); halka(p, hearR(), "255,153,38", .35, 2); x.setLineDash([]); } if (mask > 0) halka(p, 32, "77,255,140", 1, 5, -Math.PI / 2, -Math.PI / 2 + TAU * mk); else halka(p, 32, "255,255,255", .13); }
    for (const m of smokes) { const a = Math.min(Math.min(m.t, 1), (7 - m.t) * 3) * .5; for (let i = 0; i < 4; i++) spr("duman", { x: m.x + Math.cos(i * 1.7 + clock * .25) * 34, y: m.y + Math.sin(i * 1.7 + clock * .25) * 34 }, i + clock * (i % 2 ? .2 : -.15), 210, clamp(a, 0, 1)); }
    for (const t of tracers) { const a = clamp(t.t * 5, 0, 1); x.lineCap = "round"; for (const [w, k] of [[10, .2], [2.5, 1]]) { x.strokeStyle = `rgba(${t.c},${a * k})`; x.lineWidth = w; x.beginPath(); x.moveTo(t.a.x, t.a.y); x.lineTo(t.b.x, t.b.y); x.stroke(); } x.lineCap = "butt"; }
    for (const q of parca) { x.fillStyle = `rgba(${q.c},${clamp(q.t * 3, 0, 1)})`; x.fillRect(q.x - q.s, q.y - q.s, q.s * 2, q.s * 2); }
  }

  let sonT = 0, acc = 0, gorunur = true; const say = $("sayac"); let yazili = "";
  function adimla(dt) {
    stT += dt; shake = Math.max(0, shake - dt * 40); flas = Math.max(0, flas - dt * .9);
    if (state === "play") { sim(dt); kalp -= dt; if (kalp <= 0 && state === "play") { let g = clamp(1 - left / 14, 0, 1); for (const e of enemies) if (e.alive) g = Math.max(g, e.st === "aim" ? 1 : clamp(1 - dist(e, p) / 260, 0, .85)); kalp = 1.25 - .83 * g; if (g > .15) A.play("heart", 0, .15 + g * .8); } }
    if (state === "menu") { menuT -= dt; if (menuT <= 0) { menuT = calm ? 1.4 : rnd(.3, .65); ripple(cell(), rnd(190, 360), pick([[255, 89, 89], [255, 191, 102], [102, 204, 255], [255, 153, 51]]), 1, calm ? 2.6 : 1.4); } }
    if (state !== "menu") rot = don(rot, Math.atan2(face.y, face.x) + Math.PI / 2, dt * 16);
    for (const r of ripples) r.t += dt; ripples = ripples.filter(r => r.t < r.l); for (const a of [lamps, tracers, parca]) for (const q of a) q.t -= dt; lamps = lamps.filter(q => q.t > 0); tracers = tracers.filter(q => q.t > 0); parca = parca.filter(q => q.t > 0);
    for (const q of parca) { q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= .92; q.vy *= .92; } for (const k of blood) k.t += dt; for (const e of enemies) e.glow = Math.max(0, e.glow - dt);
  }
  function dongu(t) {
    const dt = Math.min(.1, (t - sonT) / 1000); sonT = t; if (gorunur && !document.hidden) { acc += dt; let n = 0; while (acc >= 1 / 60 && n++ < 6) { acc -= 1 / 60; adimla(1 / 60); } if (n >= 6) acc = 0; boyut(); draw(); if (state !== "menu") { const s = "0:" + String(Math.max(0, Math.ceil(left))).padStart(2, "0"); if (s !== yazili) { say.textContent = yazili = s; say.classList.toggle("az", left < 10); } } }
    requestAnimationFrame(dongu);
  }
  new IntersectionObserver(e => { gorunur = e[0].isIntersecting; if (A.amb) A.amb.gain.value = gorunur ? .3 : 0; }).observe(cv);
  setMap(0); ui(); requestAnimationFrame(dongu);
  /* deneme için */
  window.SK_T = { st: () => ({ state, lv, left, ammo, kills, defuse, why, p, bomb, mask, move, inv, enemies: enemies.map(e => ({ x: e.x, y: e.y, alive: e.alive, st: e.st, glow: e.glow, tur: e.tur })) }), basla, ff: s => { for (let i = 0; i < s * 60; i++) adimla(1 / 60); }, vur, firlat,
    bot(kor) { /* bipte koş, gördüğünü vur, bombayı çöz */
      if (state !== "play") return; const g = enemies.filter(e => e.alive && los(p, e) && dist(e, p) < 420 && (e.st === "aim" || dist(e, p) < 300 || ripples.some(r => dist(r.p, e) < 30))).sort((a, b) => dist(a, p) - dist(b, p))[0]; if (!kor && g && cool <= 0 && ammo > 0) vur(g);
      const y = path(p, bomb), q = y[0]; if (dist(p, bomb) < 30) { move = { x: 0, y: 0 }; return; } if ((kor || mask > .05) && q) { const h = y.length > 1 || dist(p, q) > 4 ? q : bomb, d = dist(p, h) || 1; move = { x: (h.x - p.x) / d, y: (h.y - p.y) / d }; running = true; } else move = { x: 0, y: 0 };
    } };
})();
