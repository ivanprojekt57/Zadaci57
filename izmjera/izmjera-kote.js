/* Izmjera 57 — v3.42: kako se prikazuju upisane kote (na zaslonu i u PDF-u skice)
   ‹412›   puna mjera prostorije (cijela duljina/širina, od krajnjeg do krajnjeg zida)
   •→ 161  lom: točka u unutarnjem kutu, kratka strelica prema zidu do kojeg je mjereno, broj odmah iza strelice
   Broj je uvijek u smjeru mjere: vodoravna mjera vodoravno, okomita okomito (čita se odozdo).
   Narančasto: program nije siguran kojem zidu kota pripada. Crveno „? ”: kota nije pridružena nijednom zidu.
   Mjere prozora (š/v, p=) uvijek s vanjske strane zida.
   Samo prikaz – upisani broj i njegovo mjesto u podacima ostaju kako su. */
(function () {
'use strict';
const C = window.IzmjeraTlocrtCore; if (!C) return;
const TE = () => window.IzmjeraTeren || null;
const OWN = new WeakMap();   // etaža → vlastita analiza (kad Teren nema svježu)
const RES = new WeakMap();   // analiza (m) → rezultat prikaza
let VER = 0; const FORCE = new Map(); /* PDF: svježa analiza svake etaže na nekoliko sekundi */
const COL_UNSURE = '#ea580c', COL_NOLINK = '#dc2626';

const strip = t => String(t == null ? '' : t).trim().replace(/^[<>‹›«»\s]+|[<>‹›«»\s]+$/g, '');
/* v3.44: zbroj dijelova (346+15+167, 120+85−30) – na skici samo ukupno */
const sumOf = t => { const s = String(t == null ? '' : t).replace(/\s+/g, ''); if (!/^\d[\d.,]*([+−]\d[\d.,]*)+$/.test(s)) return null; let v = 0; for (const m of s.matchAll(/([+−]?)(\d[\d.,]*)/g)) v += (m[1] === '−' ? -1 : 1) * parseFloat(m[2].replace(',', '.')); v = Math.round(v * 10) / 10; return v > 0 ? String(v).replace('.', ',') : null; };
const dcore = t => { const c = strip(t); return sumOf(c) || c; };
const numLike = t => /\d/.test(String(t || '')) && !/^\s*[a-zA-Z]/.test(String(t || ''));
const isKota = o => o && o.type === 'text' && o.layer === 'kote' && !o.arch && !o.frac && !o.two && !o.pin && !o.dg && !o.blk && !o.kosi && !o.kdg && numLike(o.text);
const sigOf = o => 't:' + Math.round(o.x) + ',' + Math.round(o.y) + ':' + o.text;
const hasKote = F => (F && F.items || []).some(isKota);

function teSig(F) { const te = TE(); try { return te && te.signature ? te.signature(F) : String((F.items || []).length); } catch (e) { return ''; } }
function geoSig(F) { let s = teSig(F) + '|'; for (const o of F.items || []) { if (o.layer === 'nacrt' && o.pts && o.pts.length) { const a = o.pts[0], b = o.pts[o.pts.length - 1]; s += Math.round(a.x) + ',' + Math.round(a.y) + ',' + Math.round(b.x) + ',' + Math.round(b.y) + ';'; } else if (o.type === 'text' && o.layer === 'kote') s += sigOf(o) + ';'; } return s + JSON.stringify((F.tlocrt && F.tlocrt.wallSplit) || []); }
function stOf(F) { const te = TE(); if (te && te.stateOf) return te.stateOf(F); const t = F.tlocrt || {}; return { settings: { ...C.DEFAULTS }, labels: t.labels || {}, answers: t.answers || {}, decisions: t.decisions || {}, openings: t.openings || {}, rec: t.rec || {}, wallT: t.wallT || {}, wallView: t.wallView || {}, niches: t.niches || {}, nicheKind: t.nicheKind || {}, stairs: t.stairs || {}, columns: t.columns || {}, offPick: t.offPick || {} }; }
function ownAnalysis(F) {
  const g = geoSig(F), c = OWN.get(F); if (c && c.g === g) return c;
  let m = null, st = null, B = null; try { m = C.analyze(F, { splits: (F.tlocrt && F.tlocrt.wallSplit) || [] }); st = stOf(F); B = C.buildConstraints(m, st); } catch (e) { m = null; }
  const r = { g, m, st, B }; OWN.set(F, r); return r;
}
/* analiza etaže: Terenova (svježa, ista etaža) ili vlastita; na zaslonu se vlastita radi samo za manje skice da ne koči */
function mOf(F, fresh) {
  const te = TE(), T = te && te.T;
  if (T && T.floor === F && T.m && T.B && T.st && (!fresh || T.sig === teSig(F))) return { m: T.m, st: T.st, B: T.B };
  if (!hasKote(F)) return null;
  if (!fresh) { const c = OWN.get(F); if (c && c.m) return c; if ((F.items || []).length > 700) return null; }
  const r = ownAnalysis(F); return r.m ? r : null;
}

/* prostorije: ćelije između zidova, spojene gdje nema zida (kao u vodiču) */
function roomsOf(m) {
  const E = m.E || 10, W = m.walls.filter(w => !w.view && !w.obj).map(w => ({ o: w.o, c: w.c, e0: w.e0, e1: w.e1 }));
  for (const K of m.kosi || []) for (const v of K.vw || []) W.push({ o: v.o, c: v.c, e0: v.e0, e1: v.e1 });
  let xs = [], ys = []; for (const w of W) { if (w.o === 'V') { xs.push(w.c); ys.push(w.e0, w.e1); } else { ys.push(w.c); xs.push(w.e0, w.e1); } }
  if (xs.length < 2 || ys.length < 2) return null;
  const uq = a => { a.sort((p, q) => p - q); const r = []; for (const v of a) if (!r.length || v - r[r.length - 1] > 0.05) r.push(v); return r; };
  xs = uq(xs); ys = uq(ys); xs.unshift(xs[0] - 5 * E); xs.push(xs[xs.length - 1] + 5 * E); ys.unshift(ys[0] - 5 * E); ys.push(ys[ys.length - 1] + 5 * E);
  const nx = xs.length - 1, ny = ys.length - 1, near = (a, v) => { let b = 0, bd = Infinity; a.forEach((x, k) => { const d = Math.abs(x - v); if (d < bd) { bd = d; b = k; } }); return b; };
  const bX = new Uint8Array((nx + 1) * ny), bY = new Uint8Array(nx * (ny + 1));
  for (const w of W) {
    if (w.o === 'V') { const i = near(xs, w.c); for (let j = 0; j < ny; j++) { const yc = (ys[j] + ys[j + 1]) / 2; if (yc > w.e0 && yc < w.e1) bX[i * ny + j] = 1; } }
    else { const j = near(ys, w.c); for (let i = 0; i < nx; i++) { const xc = (xs[i] + xs[i + 1]) / 2; if (xc > w.e0 && xc < w.e1) bY[i * (ny + 1) + j] = 1; } }
  }
  const comp = new Int32Array(nx * ny).fill(-1), comps = [];
  for (let i0 = 0; i0 < nx; i0++) for (let j0 = 0; j0 < ny; j0++) {
    if (comp[i0 * ny + j0] >= 0) continue; const id = comps.length, stk = [i0 * ny + j0]; comp[i0 * ny + j0] = id; const R = { id, out: false, x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
    const go = (a, b, wl) => { if (a < 0 || b < 0 || a >= nx || b >= ny || wl) return; const k = a * ny + b; if (comp[k] >= 0) return; comp[k] = id; stk.push(k); };
    while (stk.length) { const k = stk.pop(), i = Math.floor(k / ny), j = k % ny; if (i === 0 || j === 0 || i === nx - 1 || j === ny - 1) R.out = true;
      R.x0 = Math.min(R.x0, xs[i]); R.x1 = Math.max(R.x1, xs[i + 1]); R.y0 = Math.min(R.y0, ys[j]); R.y1 = Math.max(R.y1, ys[j + 1]);
      go(i + 1, j, bX[(i + 1) * ny + j]); go(i - 1, j, bX[i * ny + j]); go(i, j + 1, bY[i * (ny + 1) + j + 1]); go(i, j - 1, bY[i * (ny + 1) + j]); }
    comps.push(R);
  }
  const bs = (a, v) => { let lo = 0, hi = a.length - 2; if (v < a[0] || v >= a[a.length - 1]) return -1; while (lo < hi) { const md = (lo + hi + 1) >> 1; if (a[md] <= v) lo = md; else hi = md - 1; } return lo; };
  const cellOf = p => { const i = bs(xs, p.x), j = bs(ys, p.y); return i < 0 || j < 0 ? -1 : comp[i * ny + j]; };
  const inn = comps.filter(r => !r.out), bb = inn.length ? { x0: Math.min(...inn.map(r => r.x0)), x1: Math.max(...inn.map(r => r.x1)), y0: Math.min(...inn.map(r => r.y0)), y1: Math.max(...inn.map(r => r.y1)) } : null;
  return { cellOf, comps, bb, isOut: id => id < 0 || comps[id].out };
}

/* što kota mjeri: puna mjera, lom (s kutom), obična ili nepridružena */
function classify(m, st, R, l) {
  const I = l.info || {}, ov = (st && st.labels && st.labels[l.sig]) || {};
  if (I.kind !== 'mjera' || (st && st.decisions && st.decisions[l.sig] === 'ignore') || ov.kind === 'zanemari' || l.pin) return null;
  const sp = l.span, E = m.E || 10;
  if (!sp) return I.parsed && I.parsed.v > 0 ? { mode: 'nolink' } : null;
  if (!sp.ax || sp.i == null || sp.j == null || !m.axes[sp.ax][sp.i] || !m.axes[sp.ax][sp.j]) return null;
  const X = sp.ax === 'X', dir = X ? 'H' : 'V', q = l.spanQ;
  const unsure = !!(q && (q.fix ? q.c > 0.7 : (q.c > 0.5 || (q.c2 != null && q.c2 - q.c < 0.12))));
  let lo = m.axes[sp.ax][sp.i].s, hi = m.axes[sp.ax][sp.j].s; if (lo > hi) [lo, hi] = [hi, lo];
  const base = { dir, unsure };
  if (!R || unsure) return Object.assign(base, { mode: 'plain' }); /* nesiguran: narančast broj na svom mjestu, bez zagrada i strelice */
  const cid = R.cellOf({ x: l.cx, y: l.cy });
  if (R.isOut(cid)) { const b = R.bb; if (!b) return Object.assign(base, { mode: 'plain' }); const b0 = X ? b.x0 : b.y0, b1 = X ? b.x1 : b.y1; return Object.assign(base, { mode: Math.abs(lo - b0) < 1.5 * E && Math.abs(hi - b1) < 1.5 * E ? 'full' : 'plain' }); }
  const rc = R.comps[cid], r0 = X ? rc.x0 : rc.y0, r1 = X ? rc.x1 : rc.y1;
  if (lo < r0 - E || hi > r1 + E) return Object.assign(base, { mode: 'plain' }); /* mjera prelazi preko više prostorija */
  const thr = Math.max(2.2 * E, 0.15 * (hi - lo)), lomLo = lo - r0 > thr, lomHi = r1 - hi > thr;
  if (!lomLo && !lomHi) return Object.assign(base, { mode: 'full' });
  if (lomLo && lomHi) return Object.assign(base, { mode: 'plain' });
  const s = lomLo ? lo : hi, tgt = lomLo ? hi : lo, sg = Math.sign(tgt - s) || 1, c = X ? l.cy : l.cx;
  const U = X ? { x: sg, y: 0 } : { x: 0, y: sg }, N = X ? { x: 0, y: 1 } : { x: 1, y: 0 }, along = X ? 'V' : 'H', cands = [];
  for (const w of m.walls) { if (w.view || w.obj) continue;
    if (w.o === along && Math.abs(w.c - s) < 0.6 * E) cands.push(w.e0, w.e1);
    else if (w.o !== along && (Math.abs(w.e0 - s) < 0.6 * E || Math.abs(w.e1 - s) < 0.6 * E)) cands.push(w.c); }
  const d = 0.35 * E, P0 = v => X ? { x: s, y: v } : { x: v, y: s }, inR = p => R.cellOf(p) === cid; let best = null, bd = Infinity;
  for (const v of cands) { const P = P0(v); let n = 0; for (const a of [-1, 1]) for (const b of [-1, 1]) if (inR({ x: P.x + a * d, y: P.y + b * d })) n++;
    if (n < 3) continue; /* unutarnji (izbočeni) kut prostorije */
    if (!inR({ x: P.x + U.x * 2 * d + N.x * d, y: P.y + U.y * 2 * d + N.y * d }) || !inR({ x: P.x + U.x * 2 * d - N.x * d, y: P.y + U.y * 2 * d - N.y * d })) continue;
    const dd = Math.abs(v - c); if (dd < bd) { bd = dd; best = P; } }
  if (!best) return Object.assign(base, { mode: 'plain' });
  /* na koju stranu strelica smije odmaknuti (ako joj smeta natpis otvora): samo kroz prostoriju */
  const side = [1, -1].filter(sn => inR({ x: best.x + U.x * 3 * d + N.x * sn * 3 * d, y: best.y + U.y * 3 * d + N.y * sn * 3 * d }));
  return Object.assign(base, { mode: 'lom', P: best, U, N, avail: Math.abs(tgt - s), side, cid, inR });
}

/* natpisi otvora (zapreke za strelice) i strana prozora */
function textBox(o) { const k = (o.fs || 18) / 18, L = String(o.text == null ? '' : o.text).length, cx = o.x + L * 5 * k, cy = o.y - 7 * k;
  if (o.arch) { const A = o.arch, ex = 26 * k; return { x0: Math.min(A.x0, A.x1) - ex, x1: Math.max(A.x0, A.x1) + ex, y0: Math.min(A.y0, A.y1) - ex, y1: Math.max(A.y0, A.y1) + ex }; }
  const two = o.frac || o.two, w = (two ? Math.max(...String(o.text).split(/[\/ ]+/).map(x => x.length)) : L) * 10 * k / 2 + 3 * k, h = (two ? 32 : 11) * k;
  return o.dir === 'V' ? { x0: cx - h, x1: cx + h, y0: cy - w, y1: cy + w } : { x0: cx - w, x1: cx + w, y0: cy - h, y1: cy + h }; }
const bOv = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;

function result(F, A) {
  const m = A.m, st = A.st; let r = RES.get(m); if (r && r.F === F && r.n === (F.items || []).length && r.B === A.B) return r;
  const R = (() => { try { return roomsOf(m); } catch (e) { return null; } })(), th = m.theta || 0, toRaw = p => C.rotP(p, th), toAn = p => C.rotP(p, -th);
  const bySig = new Map(); for (const l of m.labels) if (l.typed) bySig.set(l.sig, l);
  const map = new Map(), obst = [], flip = new Map(), mains = new Map();
  for (const o of F.items || []) {
    if (o.type === 'text' && o.layer === 'kote' && (o.arch || o.frac || o.two || o.blk)) obst.push(textBox(o));
    if (o.blk && o.blk.main && o.blk.id) mains.set(o.blk.id, o.blk);
    if (!isKota(o)) continue; const l = bySig.get(sigOf(o)); if (!l) continue;
    let K = null; try { K = classify(m, st, R, l); } catch (e) { K = null; } if (!K) continue;
    if (K.mode === 'lom') { K.Pr = toRaw(K.P); K.Ur = toRaw(K.U); K.Nr = toRaw(K.N); }
    else { const k0 = (o.fs || 18) / 18, L0 = String(o.text).length; K.oc = { x: o.x + L0 * 5 * k0, y: o.y - 7 * k0 }; K.dt = K.mode === 'full' ? '‹' + dcore(o.text) + '›' : K.mode === 'nolink' ? '? ' + dcore(o.text) : (sumOf(strip(o.text)) || String(o.text)); }
    map.set(o, K);
  }
  /* prozor: mjere s vanjske strane zida */
  if (R) for (const o of F.items || []) { if (!(o.type === 'text' && o.arch && o.blk && o.blk.id)) continue; const B = mains.get(o.blk.id); if (!B || B.t !== 'prozor' || !B.c || !B.nv) continue;
    const E = m.E || 10, sideOut = sn => { let o1 = null; for (const dk of [1.5, 4, 8]) { const id = R.cellOf(toAn({ x: B.c.x + B.nv.x * sn * dk * E, y: B.c.y + B.nv.y * sn * dk * E })); if (o1 === null) o1 = R.isOut(id); if (!R.isOut(id)) return false; } return o1; };
    const pOut = sideOut(1), nOut = sideOut(-1); if (pOut === nOut) continue; const ext = pOut ? 1 : -1;
    const k = (o.fs || 18) / 18, L = String(o.text).length, cx = o.x + L * 5 * k, cy = o.y - 7 * k, cur = Math.sign((cx - B.c.x) * B.nv.x + (cy - B.c.y) * B.nv.y);
    if (!cur || cur === ext) continue;
    const rf = p => { const t = (p.x - B.c.x) * B.nv.x + (p.y - B.c.y) * B.nv.y; return { x: p.x - 2 * t * B.nv.x, y: p.y - 2 * t * B.nv.y }; };
    const a0 = rf({ x: o.arch.x0, y: o.arch.y0 }), a1 = rf({ x: o.arch.x1, y: o.arch.y1 }), c1 = rf({ x: cx, y: cy });
    flip.set(o, { arch: { x0: a0.x, y0: a0.y, x1: a1.x, y1: a1.y }, cx: c1.x, cy: c1.y }); }
  /* v3.43: udaljenost otvora od ugla – na strani s koje je mjereno, blizu zida */
  const odm = new Map(), archB = new Map();
  for (const o of F.items || []) { if (!(o.type === 'text' && o.layer === 'kote' && o.blk && o.blk.id)) continue;
    if (o.arch) { const fl = flip.get(o), k = (o.fs || 18) / 18, L = String(o.text).length; archB.set(o.blk.id, { A: fl ? fl.arch : o.arch, C: fl ? { x: fl.cx, y: fl.cy } : { x: o.x + L * 5 * k, y: o.y - 7 * k }, text: String(o.text) }); continue; }
    if (!o.pin || o.frac || o.two) continue; const B = mains.get(o.blk.id); if (!B || !(B.od > 0) || !B.c || !B.nv || !B.dv) continue;
    const k0 = (o.fs || 18) / 18, L0 = String(o.text).length, c0 = { x: o.x + L0 * 5 * k0, y: o.y - 7 * k0 }, t = (c0.x - B.c.x) * B.nv.x + (c0.y - B.c.y) * B.nv.y, u = (c0.x - B.c.x) * B.dv.x + (c0.y - B.c.y) * B.dv.y;
    let sg = t < 0 ? -1 : 1; if (B.odWs) { const q = toAn(B.dv), n = toRaw(Math.abs(q.x) > 0.7 ? { x: 0, y: B.odWs } : { x: B.odWs, y: 0 }), d = n.x * B.nv.x + n.y * B.nv.y; if (Math.abs(d) > 0.3) sg = d > 0 ? 1 : -1; }
    odm.set(o, { B, sg, u }); }
  r = { F, n: (F.items || []).length, B: A.B, m, R, map, obst, flip, odm, archB, cache: new Map(), lay: new Map(), toAn }; RES.set(m, r); VER++; return r;
}

/* mjesto broja i strelice za lom (u koordinatama skice): broj odmah iza strelice; ako smeta drugi natpis – dulja strelica, tek onda pomak u stranu */
const txtW = (t, fs) => { let w = 0; for (const ch of String(t)) w += /[‹›,.;:|]/.test(ch) ? 0.3 : ch === ' ' ? 0.28 : /[?]/.test(ch) ? 0.56 : 0.556; return w * fs; }; /* približno kao Arial */
function boxAt(c, dir, len, fs) { const hw = (dir === 'V' ? 1.0 * fs : len) / 2, hh = (dir === 'V' ? len : 1.0 * fs) / 2; return { x0: c.x - hw, x1: c.x + hw, y0: c.y - hh, y1: c.y + hh }; }
const ovA = (a, b) => Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0));
function placeLom(r, K, fs, txt, Lay) {
  const tl = txtW(txt, fs), gap = 0.3 * fs, P = K.Pr, U = K.Ur, N = K.Nr;
  const room = Math.max(fs, K.avail - 0.35 * fs); let La0 = 1.8 * fs; if (La0 + gap + tl > room) La0 = Math.max(0.75 * fs, room - gap - tl);
  const hard = r.obst.slice(), soft = []; for (const p of Lay.pl.values()) hard.push(...p.boxes);
  for (const [o2, K2] of r.map) if (K2 !== K && K2.mode !== 'lom' && K2.oc) soft.push(boxAt(K2.oc, K2.dir || o2.dir || 'H', txtW(K2.dt || '000', fs), fs)); /* pune mjere se mogu malo odmaknuti */
  const offs = [0]; for (const k of [1, 2]) for (const sn of K.side) { const o = sn * k * 1.15 * fs, M = { x: P.x + N.x * o / 2, y: P.y + N.y * o / 2 }, e = 0.2 * fs; /* pomoćna crtica ne smije ići po zidu */ if (K.inR(r.toAn({ x: M.x + U.x * e, y: M.y + U.y * e })) && K.inR(r.toAn({ x: M.x - U.x * e, y: M.y - U.y * e }))) offs.push(o); }
  const cands = [];
  for (const off of offs) for (const add of [0, 1.2, 2.4, 3.6]) {
    const La = La0 + add * fs; if (add && La + gap + tl > room) break;
    const S = { x: P.x + N.x * off, y: P.y + N.y * off }, T = { x: S.x + U.x * La, y: S.y + U.y * La }, c = { x: S.x + U.x * (La + gap + tl / 2), y: S.y + U.y * (La + gap + tl / 2) };
    const nb = boxAt(c, K.dir, tl, fs), ab = { x0: Math.min(S.x, T.x) - 0.12 * fs, x1: Math.max(S.x, T.x) + 0.12 * fs, y0: Math.min(S.y, T.y) - 0.12 * fs, y1: Math.max(S.y, T.y) + 0.12 * fs };
    let sc = 0; for (const b of hard) sc += ovA(b, nb) + 0.3 * ovA(b, ab); for (const b of soft) sc += 0.08 * ovA(b, nb) + 0.03 * ovA(b, ab);
    cands.push({ S, T, c, off, boxes: [nb, ab], sc: sc + (off ? 0.5 * fs * fs * Math.abs(off) / fs : 0) + add * 0.02 * fs * fs });
  }
  /* najmanje preklapanja; uz isto – kraća strelica, bez pomaka u stranu */
  let pick = cands[0]; for (const q of cands) if (q.sc < pick.sc - 1e-6) pick = q;
  pick.fs = fs; return pick;
}
/* raspored za jednu veličinu brojeva: strelice lomova, pa pune mjere malo odmaknute ako ih strelica prekriva */
function layout(r, fs) {
  let L = r.lay.get(fs); if (L) return L; L = { pl: new Map(), nud: new Map() }; r.lay.set(fs, L);
  for (const [o, K] of r.map) if (K.mode === 'lom') L.pl.set(o, placeLom(r, K, fs, dcore(o.text), L));
  const lb = []; for (const p of L.pl.values()) lb.push(...p.boxes);
  const fb = new Map(); for (const [o, K] of r.map) if (K.mode !== 'lom' && K.oc) fb.set(o, boxAt(K.oc, K.dir || o.dir || 'H', txtW(K.dt || '000', fs), fs));
  const fOv = (o, b) => { for (const [o2, b2] of fb) if (o2 !== o && bOv(b2, b)) return true; return false; };
  for (const [o, K] of r.map) { if (K.mode === 'lom' || !K.oc) continue; const dir = K.dir || o.dir || 'H', w = txtW(K.dt || '000', fs), b0 = boxAt(K.oc, dir, w, fs);
    if (!lb.some(b => bOv(b, b0)) && !r.obst.some(b => bOv(b, b0))) continue; /* prekriva ga strelica ili natpis otvora */ const id0 = r.R ? r.R.cellOf(r.toAn(K.oc)) : -1, along = dir === 'V' ? { x: 0, y: 1 } : { x: 1, y: 0 }, perp = { x: along.y, y: along.x };
    let best = null; for (const k of [0.5, 1, 1.5, 2, 2.5]) { for (const [v, f] of [[along, k], [along, -k], [perp, k * 0.8], [perp, -k * 0.8]]) { const d = { x: v.x * f * fs, y: v.y * f * fs }, c = { x: K.oc.x + d.x, y: K.oc.y + d.y }, b = boxAt(c, dir, w, fs);
      if (lb.some(q => bOv(q, b)) || r.obst.some(q => bOv(q, b)) || fOv(o, b)) continue; if (r.R && r.R.cellOf(r.toAn(c)) !== id0) continue; best = d; fb.set(o, b); break; } if (best) break; }
    if (best) L.nud.set(o, best); }
  return L;
}

/* prikaz jednog natpisa: vraća izmjene za prikaznu kopiju ili null */
function disp(o, F, fs) {
  if (!o || o.type !== 'text' || o.layer !== 'kote' || !F) return null;
  const fz = FORCE.get(F), A = fz && Date.now() - fz.t < 8000 ? fz.A : mOf(F, false); if (!A) return null; const r = result(F, A);
  const fl = r.flip.get(o); if (fl) { const k = (o.fs || 18) / 18, L = String(o.text).length; return { o: { arch: fl.arch, x: fl.cx - L * 5 * k, y: fl.cy + 7 * k }, boxes: null }; }
  const od = r.odm.get(o); if (od) return dispOd(r, o, od, fs);
  const K = r.map.get(o); if (!K) { const sm = isKota(o) && sumOf(strip(o.text)); if (!sm) return null; const k0 = (o.fs || 18) / 18, L0 = String(o.text).length, cx = o.x + L0 * 5 * k0, cy = o.y - 7 * k0, k1 = fs / 18; return { o: { text: sm, fs, x: cx - sm.length * 5 * k1, y: cy + 7 * k1 }, boxes: null }; }
  const key = fs + '|' + o.text + '|' + o.x + ',' + o.y + '|' + (o.color || ''), c0 = r.cache.get(o); if (c0 && c0.key === key) return c0.v;
  const core = dcore(o.text), k1 = fs / 18; let text = sumOf(strip(o.text)) || String(o.text), dir = K.dir || o.dir || 'H', color = o.color, c, lom = null, boxes;
  const k0 = (o.fs || 18) / 18, L0 = String(o.text).length, oc = { x: o.x + L0 * 5 * k0, y: o.y - 7 * k0 };
  if (K.mode === 'full') text = '‹' + core + '›';
  else if (K.mode === 'lom') text = core;
  else if (K.mode === 'nolink') { text = '? ' + core; color = COL_NOLINK; dir = o.dir || 'H'; }
  if (K.unsure) color = COL_UNSURE;
  const Lay = layout(r, fs);
  if (K.mode === 'lom') { const p = Lay.pl.get(o) || placeLom(r, K, fs, text, Lay); c = p.c; lom = { P: K.Pr, S: p.S, T: p.T, U: K.Ur, ext: p.off !== 0 }; boxes = p.boxes; }
  else { const nd = Lay.nud.get(o); c = nd ? { x: oc.x + nd.x, y: oc.y + nd.y } : oc; boxes = [boxAt(c, dir, txtW(text, fs) + 4 * k1, fs * 1.1)]; }
  const L = text.length, v = { o: { text, dir, fs, x: c.x - L * 5 * k1, y: c.y + 7 * k1, color, _k: { mode: K.mode, c, lom } }, boxes };
  r.cache.set(o, { key, v }); return v;
}

/* udaljenost od ugla: uz zid, malo odmaknuta (ne lijepi se); ako smeta natpis prozora – pomakne se uzduž zida prema uglu */
function dispOd(r, o, od, fs) {
  const key = 'od|' + fs + '|' + o.text + '|' + o.x + ',' + o.y, c0 = r.cache.get(o); if (c0 && c0.key === key) return c0.v;
  const B = od.B, E = r.m.E || 10, tl = txtW(o.text, fs), half = B.t === 'prozor' || B.bk || B.gar ? 0.62 * E : 0, hw = (B.dW || 0) / 2, dir = o.dir || 'H';
  const near = Math.abs(od.u) - tl / 2 < hw + 0.15 * fs, base = (near ? half : 0) + 0.56 * fs + 1.2;
  const at = u => ({ x: B.c.x + B.dv.x * u + B.nv.x * od.sg * base, y: B.c.y + B.dv.y * u + B.nv.y * od.sg * base }), bx = c => boxAt(c, dir, tl, fs * 0.9);
  let c = at(od.u); const ag = r.archB.get(B.id), ab = ag ? archBoxes(ag, fs) : [], hit = cc => ab.some(b => bOv(b, bx(cc)));
  if (hit(c)) { const su = Math.sign(od.u) || 1; for (const k of [0.4, 0.8, 1.2, 1.6, 2, 2.5, 3]) { const c2 = at(od.u + su * k * fs); if (!hit(c2)) { c = c2; break; } } }
  const L = String(o.text).length, k1 = fs / 18, v = { o: { fs, x: c.x - L * 5 * k1, y: c.y + 7 * k1 }, boxes: [boxAt(c, dir, tl + 4 * k1, fs * 1.1)] };
  r.cache.set(o, { key, v }); return v;
}

/* okvir natpisa otvora (crta + š/v + p=), kako je prikazan – da mu se natpis prostorije makne s puta */
function archBoxes(g, fs) { const k = fs / 18, A = g.A, dx = A.x1 - A.x0, dy = A.y1 - A.y0, L = Math.hypot(dx, dy) || 1, a = { x: dx / L, y: dy / L }, up = { x: a.y, y: -a.x }, mt = /^(\S+?)(?:\/(\S+))?(?:\s+(p=.*))?$/.exec(g.text.trim()), out = [];
  const rb = (c, u, hl, hw) => { const ex = Math.abs(u.x) * hl + Math.abs(u.y) * hw, ey = Math.abs(u.y) * hl + Math.abs(u.x) * hw; return { x0: c.x - ex, x1: c.x + ex, y0: c.y - ey, y1: c.y + ey }; }; /* zakrenuti pravokutnik → okvir */
  out.push({ x0: Math.min(A.x0, A.x1) - 2 * k, x1: Math.max(A.x0, A.x1) + 2 * k, y0: Math.min(A.y0, A.y1) - 2 * k, y1: Math.max(A.y0, A.y1) + 2 * k });
  if (mt) { const w = Math.max(mt[1].length, (mt[2] || '').length) * 5 * k + 2 * k; out.push(rb(g.C, a, w, (mt[2] ? 18 : 11) * k + (mt[2] ? 0 : 7 * k)));
    if (mt[3]) { const q = { x: A.x0 - a.x * 13 * k, y: A.y0 - a.y * 13 * k }; out.push(rb(q, up, mt[3].length * 5 * k + 2 * k, 7 * k)); } }
  return out; }
function archBox(o, F, fs) { try { const fz = FORCE.get(F), A = fz && Date.now() - fz.t < 8000 ? fz.A : mOf(F, false); if (A && o.blk) { const g = result(F, A).archB.get(o.blk.id); if (g) return archBoxes(g, fs || o.fs || 18); } } catch (e) { } return [textBox(o)]; }

/* prije PDF-a: svježa analiza svake etaže */
function prep(list) { for (const F of [].concat(list || [])) { try { if (!hasKote(F)) continue; const A = ownAnalysis(F); if (A && A.m) { FORCE.set(F, { A, t: Date.now() }); RES.delete(A.m); result(F, A); } } catch (e) { } } }
function ver() { const te = TE(), T = te && te.T; return VER + ':' + (T && T.m ? (RES.has(T.m) ? 1 : 0) : 0); }

/* crtanje točke, strelice i (kad je odmaknuta) pomoćne crtice – zaslon */
function drawCanvas(ctx, lom, fs) {
  const { P, S, T, U } = lom, a = 0.55 * fs, b = 0.24 * fs;
  ctx.save(); ctx.lineWidth = Math.max(0.8, 0.085 * fs); ctx.lineCap = 'round'; ctx.setLineDash([]);
  ctx.beginPath(); ctx.arc(P.x, P.y, 0.2 * fs, 0, 7); ctx.fill();
  ctx.beginPath(); if (lom.ext) { ctx.moveTo(P.x, P.y); ctx.lineTo(S.x, S.y); }
  ctx.moveTo(S.x, S.y); ctx.lineTo(T.x - U.x * a * 0.5, T.y - U.y * a * 0.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(T.x, T.y); ctx.lineTo(T.x - U.x * a - U.y * b, T.y - U.y * a + U.x * b); ctx.lineTo(T.x - U.x * a + U.y * b, T.y - U.y * a - U.x * b); ctx.closePath(); ctx.fill();
  ctx.restore();
}
/* isto za PDF (naredbe sadržaja stranice; boja je već postavljena) */
function drawPdf(lom, fs, f) {
  const { P, S, T, U } = lom, a = 0.55 * fs, b = 0.24 * fs, r = 0.2 * fs; let s = f(Math.max(0.3, 0.085 * fs)) + ' w\n';
  s += f(P.x + r) + ' ' + f(P.y) + ' m '; for (let k = 1; k <= 16; k++) { const t = 2 * Math.PI * k / 16; s += f(P.x + r * Math.cos(t)) + ' ' + f(P.y + r * Math.sin(t)) + ' l '; } s += 'f\n';
  if (lom.ext) s += f(P.x) + ' ' + f(P.y) + ' m ' + f(S.x) + ' ' + f(S.y) + ' l S\n';
  s += f(S.x) + ' ' + f(S.y) + ' m ' + f(T.x - U.x * a * 0.5) + ' ' + f(T.y - U.y * a * 0.5) + ' l S\n';
  s += f(T.x) + ' ' + f(T.y) + ' m ' + f(T.x - U.x * a - U.y * b) + ' ' + f(T.y - U.y * a + U.x * b) + ' l ' + f(T.x - U.x * a + U.y * b) + ' ' + f(T.y - U.y * a - U.x * b) + ' l h f\n';
  return s;
}

window.IzmjeraKote = { disp, prep, ver, archBox, drawCanvas, drawPdf, _classify: classify, _rooms: roomsOf, _mOf: mOf };
})();
