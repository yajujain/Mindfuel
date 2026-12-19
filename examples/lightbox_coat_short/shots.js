const G0 = GY + 4, TT = G0 - 150, TCX = 620, TW = 400, NX = 290, BX = 515;   // the ground; the table top; the table; Nasruddin's seat; his bowl
const NO = { hat: 'turban', beard: true }, HO = { hat: 'cap', belly: true, robe: true };
const kick = (list, t) => { let k = 0; for (const s of list) if (t >= s) k = Math.max(k, clamp(1 - (t - s) * 5)); return k; };
const lamps = (e, t) => { e.strokeStyle = 'rgba(255,226,160,.55)'; e.lineWidth = 3; e.beginPath(); for (let px = -160; px <= 1240; px += 20) { const y = 610 + 64 * Math.sin((px + 160) / 1400 * Math.PI); px === -160 ? e.moveTo(px, y) : e.lineTo(px, y); } e.stroke();
  for (let px = -100, i = 0; px <= 1200; px += 130, i++) { const y = 610 + 64 * Math.sin((px + 160) / 1400 * Math.PI) + 26, f = .8 + .2 * Math.sin(t * 6 + i * 2.1); glowAt(e, px, y, 90, 'rgba(255,200,90,A)', .55 * f); e.fillStyle = `rgba(255,222,140,${f})`; e.beginPath(); e.ellipse(px, y, 15, 20, 0, 0, TAU); e.fill(); } };
const steam = (e, t, k) => { if (k <= 0) return; e.lineCap = 'round'; e.lineWidth = 8; for (const d of [-1, 0, 1]) { e.strokeStyle = `rgba(255,248,226,${.5 * k})`; e.beginPath(); for (let u = 0; u <= 1.001; u += .08) { const x = BX + d * 20 + Math.sin(u * 6 + t * 3 + d * 2) * 13 * u, y = TT - 52 - u * 120; u ? e.lineTo(x, y) : e.moveTo(x, y); } e.stroke(); } };
// the world's options for one frame. o: n (Nasruddin: x and pose), host (standing in front), hostBack (standing behind the table), gl / gb (the guests rock back / bow), bowlK, steam, lamps, spark
const wo = (t, o) => ({ sun: o.sun, heat: o.heat,
  mid: c2 => { hodja(c2, 545, DY + 40, 1.4, { sit: true, robe: true, hat: 'turban', lean: o.gl, bow: o.gb }); hodja(c2, 770, DY + 40, 1.4, { dir: -1, sit: true, robe: true, hat: 'small', lean: o.gl, bow: o.gb }); if (o.hostBack) hodja(c2, 660, DY + 44, 1.5, { ...HO, ...o.hostBack }); },
  em2: e => { if (o.lamps) lamps(e, t); },
  figs: c3 => { feastTable(c3, TCX, TT, G0, TW); jug(c3, 690, TT, 110); fruit(c3, 780, TT, 20); bowl(c3, BX, TT, 40, o.bowlK ?? 0);
    hodja(c3, 915, G0, MS, { dir: -1, sit: true, robe: true, hat: 'small', lean: o.gl, bow: o.gb });
    if (o.host) hodja(c3, o.host.x, G0, MS, { ...HO, ...o.host }); if (o.n) hodja(c3, o.n.x, G0, MS, { ...NO, ...o.n }); },
  em3: e => { if (o.n && o.n.coat) { e.fillStyle = 'rgba(255,206,90,1)'; hodja(e, o.n.x, G0, MS, { ...NO, ...o.n, only: 'trim' }); glowAt(e, o.n.x + 10, G0 - (o.n.sit ? 150 : 300), 230, 'rgba(255,200,80,A)', .28); }
    steam(e, t, o.steam || 0); if (o.spark && o.n) sparkle(e, t, o.n.x, G0 - 260, 18, o.spark, 300, 9); } });
// ---------- the shots ----------
const SHOTS = [], EV = [], FL = [];
const shot = (a, cam, draw, xf = 0) => SHOTS.push({ a, cam, draw, xf });
const ev = (t, type, o = {}) => EV.push({ t, type, ...o });
// --- the hook: a man in a fine coat feeds it his soup, and the table stares ---
{ const hk = t => wo(t, { n: { x: NX, sit: true, coat: true, reach: .86 + .14 * Math.sin(t * 7), nod: .07 * Math.sin(t * 7) }, bowlK: 1, steam: 1, lamps: 1, hostBack: { dir: -1, lean: .7 }, gl: .75 });
  shot(0, [[2.1, 470, 1060], [2.3, 480, 1052]], (c, t, camX) => world(c, t, 'feast', camX, hk(t)));
  shot(1.45, [[1.42, 560, 975], [1.55, 550, 970]], (c, t, camX) => world(c, t, 'feast', camX, hk(t))); ev(.05, 'hook'); ev(.55, 'dip'); }
// --- he comes in his work clothes; nobody greets him, nobody gives him a seat ---
{ const a1 = tm('a1'), a2 = tm('a2'), stop = a1 + 2.5, wx = t => lerp(-60, 140, eo(seg(t, S[1], stop))), seat = a2 + 1.78;
  const arr = t => wo(t, { n: { x: wx(t), walk: t < stop ? t * 7 : null }, host: { x: 480, dir: 1 } });
  shot(S[1], [[1.22, 480, 962], [1.3, 470, 956]], (c, t, camX) => world(c, t, 'gold', camX, arr(t))); ev(S[1], 'walk');
  shot(a1 + 1.7, [[2.0, 170, 905], [2.2, 180, 898]], (c, t, camX) => world(c, t, 'gold', camX, arr(t)));
  const turn = a2 + .6, snub = t => wo(t, { n: { x: 140, bow: .3 * eio(seg(t, a2 + .5, a2 + 1.6)) }, host: { x: 480, dir: t < turn ? -1 : 1, raise: t < turn ? 0 : .28 * eio(seg(t, turn, turn + .4)) } });
  shot(a2 - .12, [[1.7, 320, 915], [1.85, 330, 910]], (c, t, camX) => mix2(c, t, camX, 'gold', 'cold', seg(t, a2 - .1, a2 + 1.2), snub(t))); ev(a2 - .1, 'cold'); ev(turn, 'turn');
  shot(seat, [[1.22, 450, 962], [1.3, 440, 956]], (c, t, camX) => world(c, t, 'cold', camX, snub(t))); }
// --- he goes home and comes back in a fine coat; now the host bows ---
{ const b1 = tm('b1'), b2 = tm('b2'), b3 = tm('b3'), bk = b1 + 1.62, inn = bk + 1.3;
  shot(S[2], [[1.5, 280, 930], [1.6, 240, 930]], (c, t, camX) => mix2(c, t, camX, 'cold', 'gold', seg(t, S[2], S[2] + .8), wo(t, { n: { x: lerp(140, -170, seg(t, S[2], bk)), dir: -1, walk: t * 8 }, host: { x: 480, dir: 1 } }))); ev(S[2], 'leave');
  FL.push(bk); ev(bk, 'shimmer');
  shot(bk, [[2.1, 210, 905], [1.85, 235, 915]], (c, t, camX) => world(c, t, 'heat', camX, wo(t, { n: { x: lerp(30, 215, eo(seg(t, bk, inn))), coat: true, walk: t < inn ? t * 7 : null }, spark: 1, heat: .5, lamps: 1 })));
  const bw = t => .8 * eio(seg(t, b2 + .25, b2 + 1.1)), meet = t => wo(t, { n: { x: 215, coat: true }, host: { x: 540, dir: -1, bow: bw(t) + (t > b3 ? .04 * Math.sin((t - b3) * 6) : 0), raise: t > b3 ? .22 * eio(seg(t, b3, b3 + .4)) : 0 }, lamps: 1, gb: .35 * seg(t, b2 + .5, b2 + 1.2), spark: .4 });
  shot(b2 - .12, [[1.5, 370, 942], [1.62, 375, 946]], (c, t, camX) => world(c, t, 'feast', camX, meet(t))); ev(b2 + .25, 'bow');
  shot(b3 - .1, [[2.0, 450, 950], [2.2, 440, 955]], (c, t, camX) => world(c, t, 'feast', camX, meet(t))); ev(b3, 'welcome'); }
// --- the soup comes; he dips his sleeve: "Eat, my coat, eat! It is you they invited. Not me." ---
{ const c1 = tm('c1'), c2 = tm('c2'), c3 = tm('c3'), dip = c1 + 1.5, nm = c3 + 1.2;
  const rc = t => t < c2 - .1 ? eio(seg(t, dip + .15, dip + .85)) : t < nm ? .86 + .14 * Math.sin((t - c2) * 9) : 1 - eio(seg(t, nm, nm + .4));
  const fe = t => wo(t, { n: { x: NX, sit: true, coat: true, reach: rc(t), nod: t > c2 && t < nm ? .07 * Math.sin((t - c2) * 9) : 0, raise: .5 * eio(seg(t, nm, nm + .45)) }, bowlK: back(seg(t, c1 + .15, c1 + .55), 2.2), steam: seg(t, c1 + .4, c1 + 1), lamps: 1,
    hostBack: { dir: -1, bow: .2 * (1 - seg(t, c3 - .05, c3 + .2)), lean: .8 * eo(seg(t, c3 - .05, c3 + .3)) }, gl: .8 * eo(seg(t, c3 - .05, c3 + .3)) });
  shot(S[3], [[1.42, 560, 975], [1.55, 540, 975]], (c, t, camX) => world(c, t, 'feast', camX, fe(t))); ev(c1 + .15, 'soup');
  shot(dip - .1, [[2.3, 480, 1080], [2.5, 490, 1086]], (c, t, camX) => world(c, t, 'feast', camX, fe(t))); ev(dip + .8, 'dip');
  shot(c2 - .1, [[1.9, 420, 1010], [2.05, 430, 1012]], (c, t, camX) => world(c, t, 'feast', camX, fe(t))); ev(c2, 'eat');
  shot(c3 - .1, [[1.42, 570, 975], [1.52, 575, 970]], (c, t, camX) => world(c, t, 'feast', camX, fe(t))); ev(c3 - .05, 'gasp'); ev(nm, 'notme'); }
// --- the moral: the wise man at the table, the proud ones with their heads down ---
const tM = S[4], T = { m1: tm('m1') - .05, m1b: tm('m1') + 1.5, m2: tm('m2') - .05, end: te('m2') };
{ shot(tM, [[1.75, 420, 965], [1.55, 450, 970]], (c, t, camX) => world(c, t, 'heat', camX, wo(t, { n: { x: NX, sit: true, coat: true, nod: .04 * Math.sin(t * 2.5), raise: .5 * (1 - eio(seg(t, tM, tM + .6))) }, bowlK: 1, steam: 1, lamps: 1, heat: .5, gb: .32, hostBack: { dir: -1, bow: .45 }, spark: .5 })), .35);
  ev(T.m1, 'strip'); ev(T.m1b, 'strip'); ev(T.m2, 'strip'); ev(T.end + .05, 'end'); }
