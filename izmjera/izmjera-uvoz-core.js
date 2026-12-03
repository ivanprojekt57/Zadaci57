/* Izmjera 57 — uvoz nacrta (DXF i sken) u skicu: jezgra bez sučelja.
   Isti kod radi u aplikaciji i u testovima (Node). Sve mjere u cm, os y prema gore (kao u DXF-u). */
(function uvCore(root) {
'use strict';
const hyp = Math.hypot, DEG = Math.PI / 180;

/* ================= DXF čitač ================= */
function decode(buf) {
  if (typeof buf === 'string') return buf;
  let t = ''; try { t = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (e) { try { t = new TextDecoder('windows-1250').decode(buf); } catch (e2) { t = new TextDecoder('latin1').decode(buf); } }
  return t;
}
function uniEsc(s) { return String(s).replace(/\\U\+([0-9A-Fa-f]{4})/g, (m, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\M\+[0-9A-Fa-f](\w{4})/g, ''); }
/* MTEXT oznake → čisti tekst (\P = novi red) */
function mtextPlain(s) {
  let t = uniEsc(s);
  t = t.replace(/\\P/g, '\n').replace(/\\~/g, ' ').replace(/\\[ACcFfHhQqTtWwpLlOoKk][^;\\{}]*;/g, '').replace(/\\[LlOoKk]/g, '').replace(/\\S([^;]*);/g, (m, a) => a.replace(/[#^\/]/, '/').replace(/^\s*\/?\s*$/, '')).replace(/[{}]/g, '').replace(/%%[cC]/g, 'Ø').replace(/%%[dD]/g, '°').replace(/%%[pP]/g, '±').replace(/%%[uUoO]/g, '');
  return t.split('\n').map(x => x.trim()).filter(Boolean).join('\n');
}
function parseDxf(input) {
  const text = decode(input), lines = text.split(/\r?\n/); const n = lines.length - 1;
  const P = []; for (let i = 0; i + 1 < lines.length; i += 2) P.push([parseInt(lines[i], 10), lines[i + 1].replace(/\s+$/, '')]);
  const doc = { header: {}, layers: {}, blocks: {}, ents: [], layouts: [] };
  let i = 0;
  const readEnt = () => { const e = { type: P[i][1], g: [] }; i++; while (i < P.length && P[i][0] !== 0) { e.g.push(P[i]); i++; } return e; };
  const val = (e, c, d) => { for (const [k, v] of e.g) if (k === c) return v; return d; };
  const num = (e, c, d) => { const v = val(e, c, null); return v == null ? (d == null ? 0 : d) : parseFloat(v); };
  const conv = e => {
    const T = e.type, L = val(e, 8, '0'), o = { t: T, layer: uniEsc(L), color: parseInt(val(e, 62, '256'), 10), inv: parseInt(val(e, 60, '0'), 10) === 1 };
    if (T === 'LINE') { o.a = [num(e, 10), num(e, 20)]; o.b = [num(e, 11), num(e, 21)]; }
    else if (T === 'LWPOLYLINE') { o.pts = []; o.bul = []; o.closed = (parseInt(val(e, 70, '0'), 10) & 1) === 1; let cur = null; for (const [k, v] of e.g) { if (k === 10) { cur = [parseFloat(v), 0]; o.pts.push(cur); o.bul.push(0); } else if (k === 20 && cur) cur[1] = parseFloat(v); else if (k === 42 && o.bul.length) o.bul[o.bul.length - 1] = parseFloat(v); } }
    else if (T === 'ARC' || T === 'CIRCLE') { o.c = [num(e, 10), num(e, 20)]; o.r = num(e, 40); if (T === 'ARC') { o.a0 = num(e, 50); o.a1 = num(e, 51); } }
    else if (T === 'TEXT' || T === 'MTEXT' || T === 'ATTRIB') { o.p = [num(e, 10), num(e, 20)]; o.h = num(e, 40, 10); o.rot = num(e, 50); let s = ''; if (T === 'MTEXT') { for (const [k, v] of e.g) if (k === 3) s += v; s += val(e, 1, ''); s = mtextPlain(s); const dx = num(e, 11, null); if (dx != null && val(e, 50, null) == null) o.rot = Math.atan2(num(e, 21), dx) / DEG; } else s = mtextPlain(val(e, 1, '')); o.s = s; o.t = 'TEXT';
      /* središte natpisa (poravnanje): MTEXT 71 = 1…9 (gore/sredina/dolje × lijevo/sredina/desno), TEXT 72/73 s drugom točkom 11/21 */
      { const L = s.split('\n'), h = o.h || 10, w = Math.max(...L.map(x => x.length)) * 0.62 * h; let dx = 0, dy = 0, P = o.p;
        if (T === 'MTEXT') { const at = parseInt(val(e, 71, '1'), 10) || 1, col = (at - 1) % 3, row = Math.floor((at - 1) / 3), H = L.length * h * 1.35, ww = num(e, 41, 0) > 0 ? Math.min(num(e, 41, 0), w) : w; dx = col === 0 ? ww / 2 : col === 2 ? -ww / 2 : 0; dy = row === 0 ? -H / 2 : row === 2 ? H / 2 : 0; }
        else { const ha = parseInt(val(e, 72, '0'), 10) || 0, va = parseInt(val(e, 73, '0'), 10) || 0; if (ha || va) { const q = [num(e, 11, o.p[0]), num(e, 21, o.p[1])]; if (ha === 3 || ha === 5) { P = [(o.p[0] + q[0]) / 2, (o.p[1] + q[1]) / 2]; } else { P = q; dx = ha === 0 ? w / 2 : ha === 2 ? -w / 2 : 0; dy = ha === 4 || va === 2 ? 0 : va === 3 ? -h / 2 : h / 2; } } else { dx = w / 2; dy = h / 2; } }
        const r = (o.rot || 0) * DEG; o.c = [P[0] + dx * Math.cos(r) - dy * Math.sin(r), P[1] + dx * Math.sin(r) + dy * Math.cos(r)]; } }
    else if (T === 'INSERT') { o.name = uniEsc(val(e, 2, '')); o.p = [num(e, 10), num(e, 20)]; o.sx = num(e, 41, 1); o.sy = num(e, 42, 1); o.rot = num(e, 50); o.nc = parseInt(val(e, 70, '1'), 10) || 1; o.nr = parseInt(val(e, 71, '1'), 10) || 1; o.dc = num(e, 44); o.dr = num(e, 45); }
    else if (T === 'DIMENSION') { o.blk = uniEsc(val(e, 2, '')); o.p1 = [num(e, 13), num(e, 23)]; o.p2 = [num(e, 14), num(e, 24)]; o.dp = [num(e, 10), num(e, 20)]; o.m = num(e, 42, NaN); o.txt = mtextPlain(val(e, 1, '')); o.dt = parseInt(val(e, 70, '0'), 10) & 7; }
    else if (T === 'POLYLINE') { o.pts = []; o.bul = []; o.closed = (parseInt(val(e, 70, '0'), 10) & 1) === 1; o.t = 'LWPOLYLINE'; }
    else if (T === 'VERTEX') { o.v = [num(e, 10), num(e, 20)]; o.bu = num(e, 42); }
    else if (T === 'SOLID' || T === 'HATCH' || T === 'POINT' || T === 'SPLINE' || T === 'ELLIPSE') { /* ne trebaju */ }
    return o;
  };
  const readList = (stopAt) => { const out = []; let poly = null;
    while (i < P.length && !(P[i][0] === 0 && stopAt.includes(P[i][1]))) { if (P[i][0] !== 0) { i++; continue; } const e = readEnt(), o = conv(e);
      if (e.type === 'POLYLINE') { poly = o; out.push(o); continue; } if (e.type === 'VERTEX') { if (poly) { poly.pts.push(o.v); poly.bul.push(o.bu || 0); } continue; } if (e.type === 'SEQEND') { poly = null; continue; }
      if (o.inv) continue; /* nevidljivo (druga stanja dinamičkog bloka) */
      if (['LINE', 'LWPOLYLINE', 'ARC', 'CIRCLE', 'TEXT', 'MTEXT', 'INSERT', 'DIMENSION', 'ATTRIB'].includes(e.type)) out.push(o); }
    return out; };
  while (i < P.length) {
    if (P[i][0] === 0 && P[i][1] === 'SECTION') { const nm = P[i + 1] && P[i + 1][1]; i += 2;
      if (nm === 'HEADER') { let key = null; while (i < P.length && !(P[i][0] === 0 && P[i][1] === 'ENDSEC')) { const [k, v] = P[i]; if (k === 9) key = v; else if (key && (k === 70 || k === 1 || k === 3 || k === 40)) doc.header[key] = v; else if (key && k === 10) doc.header[key] = [parseFloat(v)]; else if (key && k === 20 && Array.isArray(doc.header[key])) doc.header[key].push(parseFloat(v)); i++; } }
      else if (nm === 'TABLES') { while (i < P.length && !(P[i][0] === 0 && P[i][1] === 'ENDSEC')) { if (P[i][0] === 0 && P[i][1] === 'LAYER') { const e = readEnt(); const nmL = uniEsc(val(e, 2, '')); if (nmL) doc.layers[nmL] = { color: Math.abs(parseInt(val(e, 62, '7'), 10)) || 7, off: parseInt(val(e, 62, '7'), 10) < 0, frozen: (parseInt(val(e, 70, '0'), 10) & 1) === 1 }; } else i++; } }
      else if (nm === 'BLOCKS') { while (i < P.length && !(P[i][0] === 0 && P[i][1] === 'ENDSEC')) { if (P[i][0] === 0 && P[i][1] === 'BLOCK') { const e = readEnt(); const b = { name: uniEsc(val(e, 2, '')), base: [num(e, 10), num(e, 20)], flags: parseInt(val(e, 70, '0'), 10) }; b.ents = readList(['ENDBLK']); if (P[i] && P[i][1] === 'ENDBLK') readEnt(); doc.blocks[b.name] = b; } else i++; } }
      else if (nm === 'ENTITIES') { doc.ents = readList(['ENDSEC']); }
      else if (nm === 'OBJECTS') { while (i < P.length && !(P[i][0] === 0 && P[i][1] === 'ENDSEC')) { if (P[i][0] === 0 && P[i][1] === 'LAYOUT') { const e = readEnt(); doc.layouts.push({ name: uniEsc(val(e, 1, '')) }); } else i++; } }
      else { while (i < P.length && !(P[i][0] === 0 && P[i][1] === 'ENDSEC')) i++; }
      i++; continue; }
    i++;
  }
  return doc;
}

/* ================= razlaganje blokova → primitivi u svjetskim koordinatama ================= */
function mat(ins, base) { const r = (ins.rot || 0) * DEG, c = Math.cos(r), s = Math.sin(r), sx = ins.sx || 1, sy = ins.sy || 1;
  return p => { const x = (p[0] - base[0]) * sx, y = (p[1] - base[1]) * sy; return [ins.p[0] + x * c - y * s, ins.p[1] + x * s + y * c]; }; }
function bulgePts(a, b, bu, n) { const out = []; const th = 4 * Math.atan(bu), dx = b[0] - a[0], dy = b[1] - a[1], ch = hyp(dx, dy); if (ch < 1e-9) return out; const r = ch / (2 * Math.sin(th / 2)), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, h = r * Math.cos(th / 2), nx = -dy / ch, ny = dx / ch, cx = mx + nx * h, cy = my + ny * h, a0 = Math.atan2(a[1] - cy, a[0] - cx); for (let k = 1; k < n; k++) { const t = a0 + th * k / n; out.push([cx + Math.abs(r) * Math.cos(t) * Math.sign(r || 1), cy + Math.abs(r) * Math.sin(t) * Math.sign(r || 1)]); } return out; }
/* vraća { segs:[{a,b,layer,src}], arcs:[{c,r,a0,a1,layer}], texts:[{p,s,h,rot,layer}], dims:[{p1,p2,m,layer}], inserts:[{name,layer,bb,p,rot,depth}] } */
function flatten(doc, opt) {
  const O = { segs: [], arcs: [], texts: [], dims: [], inserts: [] }, maxD = (opt && opt.depth) || 6, skipBlk = /^\*(D|T)\d/i;
  const lay = (e, parent) => (e.layer === '0' && parent) ? parent : e.layer;
  const walk = (ents, T, parent, depth, scl, insRef) => {
    for (const e of ents) { const L = lay(e, parent);
      if (e.t === 'LINE') O.segs.push({ a: T(e.a), b: T(e.b), layer: L, ins: insRef });
      else if (e.t === 'LWPOLYLINE') { const p = e.pts, nn = p.length; if (nn < 2) continue; const m = e.closed ? nn : nn - 1; for (let k = 0; k < m; k++) { const a = p[k], b = p[(k + 1) % nn], bu = e.bul[k] || 0; if (Math.abs(bu) > 1e-6) { const q = [a].concat(bulgePts(a, b, bu, 8), [b]); for (let j = 1; j < q.length; j++) O.segs.push({ a: T(q[j - 1]), b: T(q[j]), layer: L, arc: true, ins: insRef }); } else O.segs.push({ a: T(a), b: T(b), layer: L, ins: insRef }); } }
      else if (e.t === 'ARC' || e.t === 'CIRCLE') { const c = T(e.c), q = T([e.c[0] + e.r, e.c[1]]), r = hyp(q[0] - c[0], q[1] - c[1]); const z = T([e.c[0] + Math.cos((e.a0 || 0) * DEG) * e.r, e.c[1] + Math.sin((e.a0 || 0) * DEG) * e.r]), z1 = T([e.c[0] + Math.cos((e.a1 || 360) * DEG) * e.r, e.c[1] + Math.sin((e.a1 || 360) * DEG) * e.r]); O.arcs.push({ c, r, p0: z, p1: z1, full: e.t === 'CIRCLE', layer: L, ins: insRef }); }
      else if (e.t === 'TEXT') { if (e.s) O.texts.push({ p: T(e.p), c: T(e.c || e.p), s: e.s, h: e.h * scl, rot: e.rot, layer: L, ins: insRef }); }
      else if (e.t === 'DIMENSION') { if (depth === 0) O.dims.push({ p1: T(e.p1), p2: T(e.p2), m: e.m, txt: e.txt, layer: L }); }
      else if (e.t === 'INSERT') { const B = doc.blocks[e.name]; if (!B || depth >= maxD || skipBlk.test(e.name)) continue;
        for (let r = 0; r < Math.min(e.nr, 50); r++) for (let c = 0; c < Math.min(e.nc, 50); c++) {
          const ins = Object.assign({}, e, { p: [e.p[0] + c * (e.dc || 0), e.p[1] + r * (e.dr || 0)] }), t0 = mat(ins, B.base), T2 = p => T(t0(p));
          const ref = { name: e.name, layer: L, depth, id: O.inserts.length }; O.inserts.push(ref);
          const n0 = O.segs.length, a0 = O.arcs.length; walk(B.ents, T2, L, depth + 1, scl * Math.abs(e.sy || 1), depth === 0 ? ref : insRef);
          let bx = [Infinity, Infinity, -Infinity, -Infinity]; for (let k = n0; k < O.segs.length; k++) for (const q of [O.segs[k].a, O.segs[k].b]) { bx = [Math.min(bx[0], q[0]), Math.min(bx[1], q[1]), Math.max(bx[2], q[0]), Math.max(bx[3], q[1])]; }
          for (let k = a0; k < O.arcs.length; k++) { const A = O.arcs[k]; bx = [Math.min(bx[0], A.c[0] - A.r), Math.min(bx[1], A.c[1] - A.r), Math.max(bx[2], A.c[0] + A.r), Math.max(bx[3], A.c[1] + A.r)]; }
          ref.bb = bx; ref.p = T(e.p); ref.rot = e.rot; ref.nArcs = O.arcs.length - a0; } } }
  };
  walk(doc.ents, p => [p[0], p[1]], null, 0, 1, null);
  return O;
}

/* ================= slojevi: što je što ================= */
const ROLES = ['zid', 'otvor', 'kota', 'prostor', 'ne'];
function layerStats(F) { const S = {}; const g = L => S[L] || (S[L] = { name: L, segs: 0, len: 0, arcs: 0, texts: 0, dims: 0, ins: 0, sample: '' });
  for (const s of F.segs) { const x = g(s.layer); x.segs++; x.len += hyp(s.b[0] - s.a[0], s.b[1] - s.a[1]); }
  for (const a of F.arcs) g(a.layer).arcs++; for (const t of F.texts) { const x = g(t.layer); x.texts++; if (!x.sample) x.sample = t.s.split('\n')[0].slice(0, 30); } for (const d of F.dims) g(d.layer).dims++; for (const n of F.inserts) if (n.depth === 0) g(n.layer).ins++;
  return Object.values(S); }
function guessRoles(stats) { const R = {};
  for (const L of stats) { const n = L.name.toLowerCase(); let r = 'ne';
    if (/oznak|simbol|sraf|šraf|hatch|crtkan|namje|furn|sanit|teren|okolis|okoliš|parcel/.test(n) && !/prostor|room|naziv/.test(n)) r = 'ne'; /* oznaka presjeka, šrafura… nisu zidovi */
    else if (L.dims > 0 && L.dims >= L.segs) r = 'kota';
    else if (/zid|wall|debelo|presjek|cut|konstr|nosiv|zidovi|a-wall|mur/.test(n) && L.segs > 0) r = 'zid';
    else if (/stolar|prozor|vrata|window|door|otvor|okn|a-door|a-glaz/.test(n)) r = 'otvor';
    else if (/tekst|text|prostor|room|naziv|povr[sš]|natpis|oznak/.test(n) && L.texts > 0) r = 'prostor';
    else if (/kot|dim/.test(n)) r = 'kota';
    R[L.name] = r; }
  if (!Object.values(R).includes('zid')) { const best = stats.filter(L => L.segs > 20 && !/namj|furn|sraf|hatch|isp|tanko|kot|dim|tekst|text/.test(L.name.toLowerCase())).sort((a, b) => b.len - a.len)[0]; if (best) R[best.name] = 'zid'; }
  if (!Object.values(R).includes('prostor')) { const best = stats.filter(L => L.texts > 2 && R[L.name] === 'ne').sort((a, b) => b.texts - a.texts)[0]; if (best) R[best.name] = 'prostor'; }
  return R; }

/* ================= tlocrti u crtežu (grupe zidova) ================= */
function planGroups(F, roles, unit) {
  const W = F.segs.filter(s => roles[s.layer] === 'zid'); if (!W.length) return [];
  const gap = 400 / (unit || 1); // 4 m razmaka = druga grupa
  const cell = gap, grid = new Map(), key = (x, y) => Math.floor(x / cell) + ',' + Math.floor(y / cell);
  const uf = []; const find = a => uf[a] === a ? a : (uf[a] = find(uf[a])); W.forEach((s, k) => uf[k] = k);
  const bb = W.map(s => [Math.min(s.a[0], s.b[0]), Math.min(s.a[1], s.b[1]), Math.max(s.a[0], s.b[0]), Math.max(s.a[1], s.b[1])]);
  W.forEach((s, k) => { const b = bb[k]; for (let gx = Math.floor((b[0] - gap) / cell); gx <= Math.floor((b[2] + gap) / cell); gx++) for (let gy = Math.floor((b[1] - gap) / cell); gy <= Math.floor((b[3] + gap) / cell); gy++) { const kk = gx + ',' + gy; const L = grid.get(kk); if (L) for (const j of L) { const c = bb[j]; if (b[0] - gap <= c[2] && c[0] <= b[2] + gap && b[1] - gap <= c[3] && c[1] <= b[3] + gap) { const ra = find(k), rb = find(j); if (ra !== rb) uf[ra] = rb; } } }
    const k0 = key(b[0], b[1]); if (!grid.has(k0)) grid.set(k0, []); grid.get(k0).push(k); });
  const G = new Map(); W.forEach((s, k) => { const r = find(k); if (!G.has(r)) G.set(r, { n: 0, len: 0, bb: [Infinity, Infinity, -Infinity, -Infinity] }); const g = G.get(r), b = bb[k]; g.n++; g.len += hyp(s.b[0] - s.a[0], s.b[1] - s.a[1]); g.bb = [Math.min(g.bb[0], b[0]), Math.min(g.bb[1], b[1]), Math.max(g.bb[2], b[2]), Math.max(g.bb[3], b[3])]; });
  let out = [...G.values()].filter(g => g.n >= 8 && (g.bb[2] - g.bb[0]) * (unit || 1) > 250 && (g.bb[3] - g.bb[1]) * (unit || 1) > 250);
  // naziv: tekst "TLOCRT …" iznad/u blizini
  for (const g of out) { const w = g.bb[2] - g.bb[0], h = g.bb[3] - g.bb[1]; let best = null, bd = Infinity;
    for (const t of F.texts) { if (!/tlocrt|prizem|kat\b|suteren|podrum|potkrov|etaž|floor|plan/i.test(t.s)) continue; const s = t.s.split('\n')[0]; if (s.length > 60) continue; const x = t.p[0], y = t.p[1]; if (x < g.bb[0] - 2 * w || x > g.bb[2] + w || y < g.bb[1] - h || y > g.bb[3] + 1.5 * h) continue; const d = hyp(x - g.bb[0], y - g.bb[3]) + (/tlocrt/i.test(s) ? 0 : 2 * w); if (d < bd) { bd = d; best = s; } }
    g.title = best ? best.replace(/\s*M\s*1\s*:\s*\d+.*$/i, '').trim() : ''; g.name = floorName(g.title); }
  out.sort((a, b) => (b.bb[3] - a.bb[3]) > (b.bb[2] - b.bb[0]) ? -1 : a.bb[0] - b.bb[0] || b.bb[1] - a.bb[1]);
  out.forEach((g, k) => { if (!g.name) g.name = 'Tlocrt ' + (k + 1); });
  return out;
}
/* „TLOCRT PRIZEMLJA” → „Prizemlje”, „TLOCRT 1. KATA” → „1. kat” */
function floorName(t) { if (!t) return ''; let s = String(t).replace(/^tlocrt\s+/i, '').trim().toLowerCase(); const M = [[/suterena$/, 'suteren'], [/prizemlja$/, 'prizemlje'], [/podruma$/, 'podrum'], [/potkrovlja$/, 'potkrovlje'], [/kata$/, 'kat'], [/krova$/, 'krov'], [/galerije$/, 'galerija'], [/mansarde$/, 'mansarda']]; for (const [re, r] of M) s = s.replace(re, r); return s.charAt(0).toUpperCase() + s.slice(1); }
/* jedinica crteža → cm: iz debljina zidova (najčešći razmak usporednih lica) */
function guessUnit(F, roles, doc) {
  /* za svako lice najbliže usporedno lice koje ga preklapa – to je gotovo uvijek drugo lice istog zida */
  const W = F.segs.filter(s => roles[s.layer] === 'zid' && !s.arc), byAng = {};
  for (const s of W) { const dx = s.b[0] - s.a[0], dy = s.b[1] - s.a[1], L = hyp(dx, dy); if (L <= 0) continue; let a = Math.atan2(dy, dx) / DEG; a = ((a % 180) + 180) % 180; const k = Math.round(a) % 180, ux = dx / L, uy = dy / L; const u0 = Math.min(s.a[0] * ux + s.a[1] * uy, s.b[0] * ux + s.b[1] * uy), u1 = u0 + L; (byAng[k] = byAng[k] || []).push({ L, ux, uy, nx: -uy, ny: ux, v: s.a[0] * -uy + s.a[1] * ux, u0, u1 }); }
  const H = new Map();
  for (const k in byAng) { const A = byAng[k].slice(0, 1500); for (const a of A) { let bd = Infinity; for (const b of A) { if (a === b) continue; const ub0 = b.u0 * (a.ux * b.ux + a.uy * b.uy), ov = Math.min(a.u1, b.u1) - Math.max(a.u0, b.u0); if (ov < 0.3 * Math.min(a.L, b.L)) continue; const d = Math.abs(b.v - a.v); if (d > 1e-6 && d < bd) bd = d; } if (bd < Infinity) { const kk = Math.round(Math.log10(bd) * 20); H.set(kk, (H.get(kk) || 0) + a.L); } } }
  const score = (lo, hi) => { let s = 0; for (const [k, v] of H) { const d = Math.pow(10, k / 20); if (d >= lo && d <= hi) s += v; } return s; };
  const c = { cm: score(6, 60), mm: score(60, 600), m: score(0.06, 0.6), dm: score(0.6, 6) };
  const ins = doc && doc.header && parseInt(doc.header.$INSUNITS, 10), pri = { 4: 'mm', 5: 'cm', 6: 'm', 14: 'dm' }[ins];
  const best = Object.keys(c).sort((a, b) => c[b] - c[a] + (b === pri ? 0.05 * c[b] : 0) - (a === pri ? 0.05 * c[a] : 0))[0];
  return { unit: best, f: { cm: 1, mm: 0.1, m: 100, dm: 10 }[best], scores: c, ins };
}

/* ================= zidovi iz lica: parovi usporednih crta ================= */
function extract(F, roles, box, f, opt) {
  opt = opt || {}; const TMIN = opt.tmin || 7, TMAX = opt.tmax || 65, VT = opt.vtol || 0.6, TT = opt.ttol || 1.2; /* sken: crte nisu savršeno ravne → veće tolerancije */
  const inB = p => p[0] >= box[0] && p[0] <= box[2] && p[1] >= box[1] && p[1] <= box[3];
  const sc = p => [(p[0] - box[0]) * f, (p[1] - box[1]) * f];
  const faces0 = F.segs.filter(s => roles[s.layer] === 'zid' && (inB(s.a) || inB(s.b))).map(s => ({ a: sc(s.a), b: sc(s.b) })).filter(s => hyp(s.b[0] - s.a[0], s.b[1] - s.a[1]) > 1.5);
  // prevladavajući kut (mod 90)
  const hist = new Float64Array(90); for (const s of faces0) { const a = ((Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0]) / DEG) % 90 + 90) % 90; hist[Math.round(a) % 90] += hyp(s.b[0] - s.a[0], s.b[1] - s.a[1]); }
  let th0 = 0, bv = -1; for (let k = 0; k < 90; k++) { const v = hist[k] + 0.5 * (hist[(k + 1) % 90] + hist[(k + 89) % 90]); if (v > bv) { bv = v; th0 = k; } }
  // fino: srednji kut segmenata unutar ±1.5°
  let sw = 0, sa = 0; for (const s of faces0) { let a = ((Math.atan2(s.b[1] - s.a[1], s.b[0] - s.a[0]) / DEG) % 90 + 90) % 90; let d = a - th0; if (d > 45) d -= 90; if (d < -45) d += 90; if (Math.abs(d) < 1.5) { const L = hyp(s.b[0] - s.a[0], s.b[1] - s.a[1]); if (L < (opt.fineMin || 0)) continue; sw += L; sa += L * d; } }
  let theta = (th0 + (sw ? sa / sw : 0)) * DEG; if (theta > 45 * DEG) theta -= 90 * DEG; /* malo zakrenut sken: −0,2°, ne 89,8° */
  const R = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
  // u zakrenutom okviru: svaka crta → kut, u (uzduž), v (okomito)
  const B = new Map(); const faces = [];
  for (const s0 of faces0) { const a = R(s0.a, -theta), b = R(s0.b, -theta); let ang = Math.atan2(b[1] - a[1], b[0] - a[0]) / DEG; ang = ((ang % 180) + 180) % 180; let k = Math.round(ang * 2) / 2; if (k >= 180) k -= 180; const SN = opt.snap || 1; if (Math.abs(ang - 0) < SN || Math.abs(ang - 180) < SN) k = 0; if (Math.abs(ang - 90) < SN) k = 90;
    const r = k * DEG, ux = Math.cos(r), uy = Math.sin(r), nx = -uy, ny = ux; const ua = a[0] * ux + a[1] * uy, ub = b[0] * ux + b[1] * uy, v = ((a[0] + b[0]) / 2) * nx + ((a[1] + b[1]) / 2) * ny;
    const F2 = { k, u0: Math.min(ua, ub), u1: Math.max(ua, ub), v }; faces.push(F2); if (!B.has(k)) B.set(k, []); B.get(k).push(F2); }
  // spoji kolinearne komade iste crte
  for (const [k, L] of B) { L.sort((p, q) => p.v - q.v || p.u0 - q.u0); const out = []; for (const s of L) { const o = out.find(x => Math.abs(x.v - s.v) < VT && s.u0 <= x.u1 + 1 && s.u1 >= x.u0 - 1); if (o) { o.u0 = Math.min(o.u0, s.u0); o.u1 = Math.max(o.u1, s.u1); } else out.push(Object.assign({}, s)); } B.set(k, out); }
  // parovi po elementarnim intervalima (DP: lica i prostori se izmjenjuju)
  const pieces = [];
  for (const [k, L] of B) { const cuts = [...new Set(L.flatMap(s => [s.u0, s.u1]).map(x => Math.round(x * 10) / 10))].sort((a, b) => a - b);
    for (let c = 0; c + 1 < cuts.length; c++) { const u0 = cuts[c], u1 = cuts[c + 1]; if (u1 - u0 < 0.5) continue; const um = (u0 + u1) / 2; const S = L.filter(s => s.u0 <= um && s.u1 >= um).sort((p, q) => p.v - q.v); if (S.length < 2) continue;
      const n = S.length, best = new Array(n + 1).fill(0), take = new Array(n + 1).fill(false);
      const scr = d => d < TMIN || d > TMAX ? -1 : 1 + 0.002 * (TMAX - d);
      for (let j = 2; j <= n; j++) { const d = S[j - 1].v - S[j - 2].v, s2 = scr(d); best[j] = best[j - 1]; if (s2 > 0 && best[j - 2] + s2 > best[j]) { best[j] = best[j - 2] + s2; take[j] = true; } }
      for (let j = n; j >= 2;) { if (take[j]) { pieces.push({ k, u0, u1, v: (S[j - 1].v + S[j - 2].v) / 2, t: S[j - 1].v - S[j - 2].v }); j -= 2; } else j--; } } }
  // komadi iste osi i debljine u jedan zid
  pieces.sort((p, q) => p.k - q.k || p.v - q.v || p.u0 - q.u0);
  let walls = []; for (const p of pieces) { const w = walls.find(x => x.k === p.k && Math.abs(x.v - p.v) < VT && Math.abs(x.t - p.t) < TT * (VT > 1 ? 2 : 1) && p.u0 <= x.u1 + 0.6); if (w && VT > 1) { const L1 = w.u1 - w.u0, L2 = p.u1 - p.u0; w.v = (w.v * L1 + p.v * L2) / (L1 + L2); w.t = (w.t * L1 + p.t * L2) / (L1 + L2); } if (w) { w.u1 = Math.max(w.u1, p.u1); w.u0 = Math.min(w.u0, p.u0); } else walls.push(Object.assign({}, p)); }
  /* kratki komadi: zadrži skok zida (spaja dva zida), odbaci par špaleta usred drugog zida */
  const inBand = w => walls.some(q => { if (q === w) return false; let dk = Math.abs(((q.k - w.k) % 180 + 180) % 180); if (dk > 90) dk = 180 - dk; if (dk < 60) return false; const r1 = w.k * DEG, r2 = q.k * DEG, nq = [-Math.sin(r2), Math.cos(r2)], pq = [Math.cos(r2), Math.sin(r2)]; return [w.u0, w.u1].every(uu => { const P2 = [uu * Math.cos(r1) - w.v * Math.sin(r1), uu * Math.sin(r1) + w.v * Math.cos(r1)]; const vq = P2[0] * nq[0] + P2[1] * nq[1], uq = P2[0] * pq[0] + P2[1] * pq[1]; return Math.abs(vq - q.v) <= q.t / 2 + 2 && uq >= q.u0 - 2 && uq <= q.u1 + 2; }); });
  walls = walls.filter(w => w.u1 - w.u0 >= Math.max(8, 1.15 * w.t) || (w.u1 - w.u0 >= Math.max(8, 0.6 * w.t) && !inBand(w)));
  /* crta presjeka i slično na sloju zidova: tanka „zid” koji prolazi kroz dva ili više zidova (pravi zidovi se spajaju, ne križaju) */
  const crossN = w => { let n = 0; for (const q of walls) { if (q === w) continue; let dk = Math.abs(((q.k - w.k) % 180 + 180) % 180); if (dk > 90) dk = 180 - dk; if (dk < 60) continue; const r1 = w.k * DEG, r2 = q.k * DEG; const pw = [Math.cos(r1), Math.sin(r1)], nw = [-Math.sin(r1), Math.cos(r1)], pq = [Math.cos(r2), Math.sin(r2)], nq = [-Math.sin(r2), Math.cos(r2)];
      const den = pw[0] * pq[1] - pw[1] * pq[0]; if (Math.abs(den) < 1e-6) continue; const P0 = [w.u0 * pw[0] + w.v * nw[0], w.u0 * pw[1] + w.v * nw[1]], Q0 = [q.u0 * pq[0] + q.v * nq[0], q.u0 * pq[1] + q.v * nq[1]]; const tt = ((Q0[0] - P0[0]) * pq[1] - (Q0[1] - P0[1]) * pq[0]) / den, X0 = [P0[0] + tt * pw[0], P0[1] + tt * pw[1]];
      const uw = X0[0] * pw[0] + X0[1] * pw[1], uq = X0[0] * pq[0] + X0[1] * pq[1]; if (uw > w.u0 + q.t && uw < w.u1 - q.t && uq > q.u0 + w.t && uq < q.u1 - w.t) n++; } return n; };
  walls = walls.filter(w => !(w.t <= 14 && crossN(w) >= 2));
  /* tanki „zid” unutar trake debljeg usporednog zida (okvir prozora, crta žbuke) nije zid */
  walls = walls.filter(w => !walls.some(q => q !== w && q.k === w.k && q.t > w.t + 3 && Math.abs(w.v - q.v) + w.t / 2 <= q.t / 2 + 2 && Math.min(q.u1, w.u1) - Math.max(q.u0, w.u0) > 0.5 * (w.u1 - w.u0)));
  return { theta, R, B, walls, faces, box, f };
}
/* otvori: razmaci između kolinearnih zidova iste debljine; tip iz luka/bloka sloja otvora */
function openings(X, F, roles) {
  const { theta, R, box, f } = X; const W = X.walls; const ops = [];
  const sc = p => R([(p[0] - box[0]) * f, (p[1] - box[1]) * f], -theta);
  const arcs = F.arcs.filter(a => roles[a.layer] === 'otvor' || roles[a.layer] === 'zid').map(a => ({ c: sc(a.c), r: a.r * f, p0: sc(a.p0), p1: sc(a.p1), full: a.full }));
  const osegs = F.segs.filter(s => roles[s.layer] === 'otvor').map(s => ({ a: sc(s.a), b: sc(s.b) }));
  const cross = (k, v, u0, u1) => W.some(x => x.k !== k && Math.abs(((x.k - k) % 180 + 180) % 180 - 90) < 5 && (() => { const r = x.k * DEG; return false; })());
  const used = new Set();
  const byK = new Map(); W.forEach((w, i) => { if (!byK.has(w.k)) byK.set(w.k, []); byK.get(w.k).push(i); });
  for (const [k, idx] of byK) { idx.sort((a, b) => W[a].v - W[b].v || W[a].u0 - W[b].u0);
    for (let a = 0; a < idx.length; a++) { const A = W[idx[a]]; if (A._dead) continue; let bi = -1, bg = Infinity;
      for (let b = 0; b < idx.length; b++) { if (a === b) continue; const Bw = W[idx[b]]; if (Bw._dead || Math.abs(Bw.v - A.v) > (X.scan ? 2.5 : 1) || Math.abs(Bw.t - A.t) > (X.scan ? 5 : 2)) continue; const g = Bw.u0 - A.u1; if (g > 30 && g < 320 && g < bg) { bg = g; bi = idx[b]; } }
      if (bi < 0) continue; const Bw = W[bi], u0 = A.u1, u1 = Bw.u0;
      // poprečni zid u razmaku → nije otvor
      const r = k * DEG, ux = Math.cos(r), uy = Math.sin(r), nx = -uy, ny = ux; const toW = (u, v) => [u * ux + v * nx, u * uy + v * ny];
      const P0 = toW(u0, A.v), P1 = toW(u1, A.v);
      const blocked = W.some(x => { if (x === A || x === Bw || x.k === k) return false; const rr = x.k * DEG, qx = Math.cos(rr), qy = Math.sin(rr), mx = -qy, my = qx; const va = P0[0] * mx + P0[1] * my, vb = P1[0] * mx + P1[1] * my; if ((va - x.v) * (vb - x.v) > 0) return false; const ua = P0[0] * qx + P0[1] * qy, ub = P1[0] * qx + P1[1] * qy, um = ua + (ub - ua) * (x.v - va) / ((vb - va) || 1e-9); return um >= x.u0 - A.t && um <= x.u1 + A.t; });
      if (blocked) continue;
      if (W.some(x => x !== A && x !== Bw && !x._dead && x.k === k && Math.abs(x.v - A.v) < A.t / 2 && Math.min(x.u1, u1) - Math.max(x.u0, u0) > 0.5 * (u1 - u0))) continue; /* razmak pokriva usporedni komad istog zida */
      // što je u razmaku
      const inGap = p => { const u = p[0] * ux + p[1] * uy, v = p[0] * nx + p[1] * ny; return u >= u0 - 3 && u <= u1 + 3 && Math.abs(v - A.v) <= A.t / 2 + 4; };
      let door = null; for (const c of arcs) { if (c.full || c.r < 0.4 * (u1 - u0) || c.r > 1.25 * (u1 - u0)) continue; const cu = c.c[0] * ux + c.c[1] * uy, cv = c.c[0] * nx + c.c[1] * ny; if (Math.abs(cv - A.v) > A.t / 2 + 6) continue; const atA = Math.abs(cu - u0) < 12, atB = Math.abs(cu - u1) < 12; if (!atA && !atB) continue; const mid = [(c.p0[0] + c.p1[0]) / 2, (c.p0[1] + c.p1[1]) / 2], mv = mid[0] * nx + mid[1] * ny; door = { hinge: atA ? 0 : 1, side: Math.sign(mv - A.v) || 1, r: c.r }; break; }
      const hasWin = osegs.some(s => inGap(s.a) && inGap(s.b));
      let type = door ? 'vrata' : hasWin ? 'prozor' : 'prolaz', bk = false;
      /* sken: nema slojeva ni lukova – razmak u vanjskom zidu je prozor, u unutarnjem otvor (vrata bez krila; na terenu se promijeni) */
      if (type === 'prolaz' && X.scan) { const um = (u0 + u1) / 2, pm = toW(um, A.v), q = R(pm, 0), dn = [nx, ny], hit = d => { const L = W.filter(x => x !== A && x !== Bw && !x._dead); return Number.isFinite(ray(L, q, d)); };
        const ax = Math.abs(dn[0]) > Math.abs(dn[1]) ? [Math.sign(dn[0]), 0] : [0, Math.sign(dn[1])]; const g = u1 - u0, ext = !hit(ax) || !hit([-ax[0], -ax[1]]);
        let fr = 0; if (X.inkAt) { let n = 0, k2 = 0; for (let uu = u0 + 4; uu <= u1 - 4; uu += X.f0 || 1.27) { n++; if (X.inkAt(toW(uu, A.v))) k2++; } fr = n ? k2 / n : 0; } /* ima li stakla/crta po sredini trake */
        if (g < 45) type = 'spoj'; else if (ext && fr >= 0.25 && (g <= 200 || fr >= 0.7)) type = 'prozor'; else if (g <= 140) { type = 'vrata'; bk = true; } else continue; }
      if (type === 'spoj') { A.u1 = Bw.u1; Bw._dead = true; continue; } /* sken: prekid crte, ne otvor */
      ops.push({ k, v: A.v, t: A.t, u0, u1, w: Math.round((u1 - u0) * 10) / 10, type, door, bk, A: idx[a] === undefined ? null : A, B: Bw });
      if (type !== 'prolaz') { A.u1 = Bw.u1; Bw._dead = true; A._merged = (A._merged || 0) + 1; }
    } }
  X.walls = W.filter(w => !w._dead);
  /* otvori unutar cijelog zida: špalete (poprečne crte lica preko cijele debljine zida) dvije po dvije */
  const toW = (k, u, v) => { const r = k * DEG; return [u * Math.cos(r) - v * Math.sin(r), u * Math.sin(r) + v * Math.cos(r)]; };
  for (const w of X.walls) { const kp = (w.k + 90) % 180, L = X.B.get(kp) || [], r = w.k * DEG, ux = Math.cos(r), uy = Math.sin(r), nx = -uy, ny = ux; const J = [];
    for (const f2 of L) { const a2 = toW(kp, f2.u0, f2.v), b2 = toW(kp, f2.u1, f2.v); const ua = a2[0] * ux + a2[1] * uy, ub = b2[0] * ux + b2[1] * uy, va = a2[0] * nx + a2[1] * ny, vb = b2[0] * nx + b2[1] * ny; if (Math.abs(ua - ub) > 1) continue; const lo = Math.min(va, vb), hi = Math.max(va, vb), u = (ua + ub) / 2; if (u <= w.u0 + 3 || u >= w.u1 - 3) continue; const fLo = w.v - w.t / 2, fHi = w.v + w.t / 2; const jamb = !(lo > fLo + 3 || hi < fHi - 3 || hi - lo > w.t + 6), tee = (Math.abs(lo - fHi) < 3 && hi > fHi + 5) || (Math.abs(hi - fLo) < 3 && lo < fLo - 5); if (!jamb && !tee) continue; if (!J.some(x => Math.abs(x - u) < 2)) J.push(u); }
    J.sort((a3, b3) => a3 - b3);
    const strad = (u0, u1) => X.walls.some(x => { if (x === w) return false; let dk = Math.abs(((x.k - w.k) % 180 + 180) % 180); if (dk > 90) dk = 180 - dk; if (dk < 60) return false; const rr = x.k * DEG, qx = Math.cos(rr), qy = Math.sin(rr), mx = -qy, my = qx; for (const uu of [x.u0, x.u1]) { const P2 = [uu * qx + x.v * mx, uu * qy + x.v * my], pu = P2[0] * ux + P2[1] * uy, pv = P2[0] * nx + P2[1] * ny; if (pu > u0 + 2 && pu < u1 - 2 && Math.abs(pv - w.v) < w.t / 2 + x.t + 4) return true; } return false; });
    for (let j = 0; j + 1 < J.length; j++) { const u0 = J[j], u1 = J[j + 1], g = u1 - u0; if (g < 30 || g > 320 || strad(u0, u1)) continue;
      const inGap = p2 => { const u = p2[0] * ux + p2[1] * uy, v = p2[0] * nx + p2[1] * ny; return u >= u0 - 3 && u <= u1 + 3 && Math.abs(v - w.v) <= w.t / 2 + 4; };
      let door = null; for (const c of arcs) { if (c.full || c.r < 0.4 * g || c.r > 1.25 * g) continue; const cu = c.c[0] * ux + c.c[1] * uy, cv = c.c[0] * nx + c.c[1] * ny; if (Math.abs(cv - w.v) > w.t / 2 + 6) continue; const atA = Math.abs(cu - u0) < 12, atB = Math.abs(cu - u1) < 12; if (!atA && !atB) continue; const mid = [(c.p0[0] + c.p1[0]) / 2, (c.p0[1] + c.p1[1]) / 2], mv = mid[0] * nx + mid[1] * ny; door = { hinge: atA ? 0 : 1, side: Math.sign(mv - w.v) || 1, r: c.r }; break; }
      const win = osegs.some(s2 => inGap(s2.a) && inGap(s2.b));
      if (!door && !win) continue;
      if (ops.some(o => o.k === w.k && Math.abs(o.v - w.v) < 2 && o.u0 < u1 && o.u1 > u0)) continue;
      ops.push({ k: w.k, v: w.v, t: w.t, u0, u1, w: Math.round(g * 10) / 10, type: door ? 'vrata' : 'prozor', door, inWall: true }); j++; } }
  /* vrata iz luka: središte (šarka) u traci zida, jedan kraj luka uz zid */
  for (const c of arcs) { if (c.full || c.r < 45 || c.r > 140) continue;
    for (const w of X.walls) { const r = w.k * DEG, ux = Math.cos(r), uy = Math.sin(r), nx = -uy, ny = ux; const cu = c.c[0] * ux + c.c[1] * uy, cv = c.c[0] * nx + c.c[1] * ny; if (Math.abs(cv - w.v) > w.t / 2 + 6) continue; if (cu < w.u0 - c.r - 40 || cu > w.u1 + c.r + 40) continue;
      const E = [c.p0, c.p1].map(q => ({ u: q[0] * ux + q[1] * uy, v: q[0] * nx + q[1] * ny })); const al = E.find(q => Math.abs(q.v - cv) < 8 && Math.abs(Math.abs(q.u - cu) - c.r) < 8); if (!al) continue; const op = E.find(q => q !== al);
      const u0 = Math.min(cu, al.u), u1 = Math.max(cu, al.u); if (ops.some(o => o.k === w.k && Math.abs(o.v - w.v) < 3 && o.u0 < u1 - 5 && o.u1 > u0 + 5 && o.type !== 'prolaz')) break;
      const old = ops.findIndex(o => o.type === 'prolaz' && o.k === w.k && Math.abs(o.v - w.v) < 3 && o.u0 < u1 && o.u1 > u0); if (old >= 0) ops.splice(old, 1);
      ops.push({ k: w.k, v: w.v, t: w.t, u0, u1, w: Math.round(c.r), type: 'vrata', door: { hinge: cu <= al.u ? 0 : 1, side: Math.sign(op.v - w.v) || 1, r: c.r }, arc: true }); break; } }
  /* zid ide neprekinuto preko vrata i prozora (kao na skici) */
  for (const o of ops) { if (o.type === 'prolaz') continue; const C2 = X.walls.filter(w => !w._dead && w.k === o.k && Math.abs(w.v - o.v) <= Math.max(2, Math.abs(w.t - o.t) / 2 + 2));
    const A = C2.filter(w => w.u1 >= o.u0 - 40 && w.u1 <= o.u1 + 2 && w.u0 < o.u0).sort((p2, q2) => q2.u1 - p2.u1)[0], Bw = C2.filter(w => w.u0 <= o.u1 + 40 && w.u0 >= o.u0 - 2 && w.u1 > o.u1).sort((p2, q2) => p2.u0 - q2.u0)[0];
    if (C2.some(w => w.u0 <= o.u0 + 1 && w.u1 >= o.u1 - 1)) continue;
    if (A && Bw && A !== Bw) { A.u1 = Bw.u1; Bw._dead = true; } else if (A) A.u1 = Math.max(A.u1, o.u1); else if (Bw) Bw.u0 = Math.min(Bw.u0, o.u0); else X.walls.push({ k: o.k, v: o.v, t: o.t, u0: o.u0, u1: o.u1 }); }
  X.walls = X.walls.filter(w => !w._dead);
  X.ops = ops; return ops;
}
/* spojevi: krajevi osi do sjecišta s poprečnim zidom */
function joints(X) {
  const W = X.walls, D = w => { const r = w.k * DEG; return { ux: Math.cos(r), uy: Math.sin(r), nx: -Math.sin(r), ny: Math.cos(r) }; };
  const pt = (w, u) => { const d = D(w); return [u * d.ux + w.v * d.nx, u * d.uy + w.v * d.ny]; };
  for (let pass = 0; pass < 2; pass++) for (const A of W) for (const end of [0, 1]) { const dA = D(A), uE = end ? A.u1 : A.u0, E = pt(A, uE); let best = null, bd = Infinity;
    for (const Bw of W) { if (Bw === A) continue; let dk = Math.abs(((Bw.k - A.k) % 180 + 180) % 180); if (dk > 90) dk = 180 - dk; if (dk < 30) continue; const dB = D(Bw);
      // sjecište osi
      const den = dA.ux * dB.uy - dA.uy * dB.ux; if (Math.abs(den) < 1e-6) continue; const P0 = pt(A, A.u0), Q0 = pt(Bw, Bw.u0); const tt = ((Q0[0] - P0[0]) * dB.uy - (Q0[1] - P0[1]) * dB.ux) / den; const X0 = [P0[0] + tt * dA.ux, P0[1] + tt * dA.uy];
      const uA = X0[0] * dA.ux + X0[1] * dA.uy, uB = X0[0] * dB.ux + X0[1] * dB.uy; const ext = end ? uA - A.u1 : A.u0 - uA; // >0 produženje
      const lim = Bw.t / 2 + 4, inB = uB >= Bw.u0 - (A.t / 2 + 4) && uB <= Bw.u1 + (A.t / 2 + 4);
      if (ext > lim || ext < -(Bw.t / 2 + 4) || !inB) continue; const d = Math.abs(ext); if (d < bd) { bd = d; best = { Bw, uA, uB }; } }
    if (best) { if (end) A.u1 = best.uA; else A.u0 = best.uA; const Bw = best.Bw; if (best.uB < Bw.u0) Bw.u0 = best.uB; if (best.uB > Bw.u1) Bw.u1 = best.uB; } }
  return W;
}
/* prostorije: natpisi iz sloja prostorija; mjere zrakama do lica zidova */
function roomName(s) { const L = String(s).split('\n').map(x => x.trim()).filter(Boolean); const nm = (L[0] || '').replace(/\s+/g, ' '); const ar = L.slice(1).join(' ').match(/(?:A|P|Pk|Pn)\s*=\s*([\d.,]+)/i); const nice = nm === nm.toUpperCase() ? nm.charAt(0) + nm.slice(1).toLowerCase() : nm; return { name: nice, area: ar ? ar[1] : '' }; }
function rooms(X, F, roles) {
  const { theta, R, box, f } = X; const sc = p => R([(p[0] - box[0]) * f, (p[1] - box[1]) * f], -theta);
  const out = []; const W = X.walls;
  const isName = s => { const t = s.split('\n')[0].trim(); if (/^\d+\s*[x×X]\s*\d+/.test(t)) return false; return t.length >= 2 && t.length <= 40 && /[a-zčćžšđ]/i.test(t) && !/^(tlocrt|presjek|pročelje|m\s*1\s*:|±|\+|-)/i.test(t) && !/^[\d.,\s=+\-]+$/.test(t); };
  for (const t of F.texts) { if (roles[t.layer] !== 'prostor' || !isName(t.s)) continue; const p = sc(t.c || t.p); if (p[0] < -50 || p[1] < -50 || p[0] > (box[2] - box[0]) * f + 50 || p[1] > (box[3] - box[1]) * f + 50) continue; const nm = roomName(t.s); out.push({ name: nm.name, area: nm.area, p }); }
  // za tekst je točka umetanja često lijevo dolje – pomakni prema sredini po visini/duljini
  return out;
}
/* zraka iz točke u smjeru (dx,dy) ∈ {±x,±y} do najbližeg lica zida (os ± t/2) */
function ray(W, p, dir) {
  let best = Infinity; for (const w of W) { const r = w.k * DEG, ux = Math.cos(r), uy = Math.sin(r), nx = -uy, ny = ux; const dn = dir[0] * nx + dir[1] * ny; if (Math.abs(dn) < 0.98) continue; const pu = p[0] * ux + p[1] * uy, pv = p[0] * nx + p[1] * ny; if (pu < w.u0 - 0.5 || pu > w.u1 + 0.5) continue; const face = w.v - Math.sign(dn) * w.t / 2, d = (face - pv) / dn; if (d > 0.5 && d < best) { best = d; ray.w = w; } } return best; }
function roomDims(X, rm) {
  const W = X.walls, p = rm.p; ray.w = null; const L0 = ray(W, p, [-1, 0]), wL = ray.w; ray.w = null; const R0 = ray(W, p, [1, 0]), wR = ray.w; ray.w = null; const D0 = ray(W, p, [0, -1]), wD = ray.w; ray.w = null; const U0 = ray(W, p, [0, 1]), wU = ray.w;
  if (![L0, R0, D0, U0].every(Number.isFinite)) return null;
  const x0 = p[0] - L0, x1 = p[0] + R0, y0 = p[1] - D0, y1 = p[1] + U0, w0 = x1 - x0, h0 = y1 - y0;
  if (w0 < 40 || h0 < 40 || w0 > 3000 || h0 > 3000) return null;
  /* kota se daje samo kad je prostorija u tom smjeru „pravokutna” (ista mjera na 30 % i 70 % – inače je nepravilna i mjeri se na licu mjesta) */
  const wAt = y => { const a = ray(W, [p[0], y], [-1, 0]), b = ray(W, [p[0], y], [1, 0]); return Number.isFinite(a + b) ? { v: a + b, x0: p[0] - a } : null; };
  const hAt = x => { const a = ray(W, [x, p[1]], [0, -1]), b = ray(W, [x, p[1]], [0, 1]); return Number.isFinite(a + b) ? { v: a + b, y0: p[1] - a } : null; };
  const wa = wAt(y0 + 0.3 * h0), wb = wAt(y0 + 0.7 * h0), ha = hAt(x0 + 0.3 * w0), hb = hAt(x0 + 0.7 * w0);
  const okW = wa && wb && Math.abs(wa.v - wb.v) <= 3 && Math.abs(wa.v - w0) <= 3, okH = ha && hb && Math.abs(ha.v - hb.v) <= 3 && Math.abs(ha.v - h0) <= 3;
  /* položaj brojeva: širina iznad naziva (sredina prostorije), dužina uz lijevi zid ali odmaknuta od njega */
  const yh = Math.min(y1 - 22, p[1] + Math.min(45, 0.3 * h0)), xv = x0 + Math.max(30, Math.min(60, 0.15 * w0));
  /* osi zidova koje kota mjeri (za analizu skice: kota „između ta dva zida”) */
  const axV = w => w ? (Math.abs(w.k - 90) < 1 ? w.v : null) : null, axH = w => w ? (Math.abs(w.k) < 1 || Math.abs(w.k - 180) < 1 ? w.v : null) : null;
  /* zid s k = 90 ide uzduž y, os mu je x = −v (n = (−1, 0)); zid s k = 0 ide uzduž x, os mu je y = v */
  const gx = [wL, wR].map(w => { const v = axV(w); return v == null ? null : -v; }), gy = [wD, wU].map(axH);
  return { x0, x1, y0, y1, w: okW ? Math.round(w0 * 10) / 10 : null, h: okH ? Math.round(h0 * 10) / 10 : null, hp: [(x0 + x1) / 2, yh], vp: [xv, (y0 + y1) / 2], gx: gx.every(v => v != null) ? gx : null, gy: gy.every(v => v != null) ? gy : null };
}

/* ================= sve zajedno ================= */
function analyzeDxf(doc, F, roles, group, unit) {
  const f = unit.f, pad = 120 / f, box = [group.bb[0] - pad, group.bb[1] - pad, group.bb[2] + pad, group.bb[3] + pad];
  const X = extract(F, roles, box, f); openings(X, F, roles); joints(X);
  const RM = rooms(X, F, roles).map(r => Object.assign(r, { d: roomDims(X, r) }));
  X.rooms = RM; return X;
}
/* u stavke skice (jedinice skice = cm·k, y prema dolje) */
function toSketch(X, opt) {
  opt = opt || {}; const k = opt.k || 0.6, W = X.walls; const pts = [];
  const D = w => { const r = w.k * DEG; return { ux: Math.cos(r), uy: Math.sin(r), nx: -Math.sin(r), ny: Math.cos(r) }; };
  const P = (w, u, v) => { const d = D(w); return [u * d.ux + (v == null ? w.v : v) * d.nx, u * d.uy + (v == null ? w.v : v) * d.ny]; };
  // granice crteža
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const w of W) for (const u of [w.u0, w.u1]) { const q = P(w, u); x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
  const S = q => ({ x: Math.round((q[0] - x0) * k * 10) / 10, y: Math.round((y1 - q[1]) * k * 10) / 10 });
  const items = [], kote = [], ops = [];
  for (const w of W) items.push({ type: 'line', layer: 'nacrt', color: '#000000', width: 2, pts: [S(P(w, w.u0)), S(P(w, w.u1))], uv: 1, t: Math.round(w.t * 10) / 10 });
  const FS = opt.fs || 18, seen = [];
  const r2 = v => Math.round(v * 100) / 100;
  for (const r of X.rooms || []) { const c = S(r.p), d0 = r.d; let nx = c.x - r.name.length * 4.5;
    /* naziv ne smije prekriti broj dužine uz lijevi zid */ if (d0 && d0.h && opt.kote !== false) { const lim = (d0.vp[0] - x0) * k + 16, right = (d0.x1 - x0) * k - 6 - r.name.length * 9; if (nx < lim && lim <= right) nx = lim; }
    items.push({ type: 'text', layer: 'opisi', color: '#64748b', x: Math.round(nx * 10) / 10, y: c.y, text: r.name, dir: 'H', fs: FS, uv: 1 });
    if (r.d && opt.kote !== false) { const d = r.d, dup = seen.some(q => Math.abs(q.x0 - d.x0) < 3 && Math.abs(q.x1 - d.x1) < 3 && Math.abs(q.y0 - d.y0) < 3 && Math.abs(q.y1 - d.y1) < 3); seen.push(d); if (dup) continue;
      const H = S(d.hp), V = S(d.vp); const fk = FS / 18;
      if (d.w) { const tw = String(Math.round(d.w)); const o = { type: 'text', layer: 'kote', color: '#8a929a', x: Math.round((H.x - tw.length * 5 * fk) * 10) / 10, y: Math.round((H.y + 7 * fk) * 10) / 10, text: tw, dir: 'H', fs: FS, nac: Math.round(d.w), room: r.name, smj: 'širina' }; if (d.gx) o.gap = { ax: 'X', si: r2((d.gx[0] - x0) * k), sj: r2((d.gx[1] - x0) * k) }; kote.push(o); }
      if (d.h) { const thh = String(Math.round(d.h)); const o = { type: 'text', layer: 'kote', color: '#8a929a', x: Math.round((V.x - thh.length * 5 * fk) * 10) / 10, y: Math.round((V.y + 7 * fk) * 10) / 10, text: thh, dir: 'V', fs: FS, nac: Math.round(d.h), room: r.name, smj: 'dužina' }; if (d.gy) o.gap = { ax: 'Y', si: r2((y1 - d.gy[0]) * k), sj: r2((y1 - d.gy[1]) * k) }; kote.push(o); } } }
  for (const o of X.ops || []) { if (o.type === 'prolaz') continue; const w = { k: o.k, v: o.v }; const c = S(P(w, (o.u0 + o.u1) / 2)); const dr = o.door ? { hp: S(P(w, o.door.hinge ? o.u1 : o.u0)), sp: S(P(w, (o.u0 + o.u1) / 2, o.v + (o.door.side || 1) * Math.max(30, o.t))) } : null; ops.push({ t: o.type, p: c, w: o.w, k: o.k, door: o.door, dr, bk: !!o.bk, u0: S(P(w, o.u0)), u1: S(P(w, o.u1)) }); }
  // podloga: lica zidova (sive crte)
  const pod = []; for (const [kk, L] of X.B) for (const s of L) { const w = { k: kk, v: s.v }; const a = S(P(w, s.u0)), b = S(P(w, s.u1)); pod.push([a.x, a.y, b.x, b.y]); }
  return { items: items.concat(kote), ops, pod, k, org: { x0, y1 }, size: { w: (x1 - x0) * k, h: (y1 - y0) * k } };
}

/* ================= SKEN / FOTKA: zidovi iz boje crta ================= */
function hsv(r, g, b) { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), c = mx - mn; let h = 0; if (c > 0) { if (mx === r) h = ((g - b) / c) % 6; else if (mx === g) h = (b - r) / c + 2; else h = (r - g) / c + 4; h *= 60; if (h < 0) h += 360; } return [h, c, mx, (r + g + b) / 3]; }
/* boja crte oko dodira: najizraženiji piksel u krugu R (tamno ili zasićeno), pa medijan ne-bijelih piksela oko njega */
function scanPick(data, W, H, x, y, R) { R = Math.max(3, Math.round(R || 6)); let bx = -1, by = -1, bs = -1;
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { if (dx * dx + dy * dy > R * R) continue; const xx = Math.round(x + dx), yy = Math.round(y + dy); if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const j = (yy * W + xx) * 4, a = data[j], b = data[j + 1], c = data[j + 2], sc = 765 - a - b - c + 2 * (Math.max(a, b, c) - Math.min(a, b, c)) - 0.5 * Math.hypot(dx, dy); if (sc > bs) { bs = sc; bx = xx; by = yy; } }
  if (bx < 0 || bs < 60) return null; const Rr = [], G = [], B = []; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const xx = bx + dx, yy = by + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const j = (yy * W + xx) * 4, a = data[j], b = data[j + 1], c = data[j + 2]; if (a + b + c > 690) continue; Rr.push(a); G.push(b); B.push(c); }
  if (Rr.length < 2) return null; const md = A => A.sort((p, q) => p - q)[A.length >> 1]; return [md(Rr), md(G), md(B)]; }
/* maska piksela „iste boje”: kod obojenih crta po tonu (sken mijenja svjetlinu), kod crnih po tami */
function scanMask(data, W, H, col, sens) { const M = new Uint8Array(W * H), [h0, c0, , a0] = hsv(col[0], col[1], col[2]), k = sens || 1; const colored = c0 >= 30;
  const tH = 24 * k, cMin = Math.max(20, 0.3 * c0 / k), aMax = Math.min(175, a0 + 55 * k);
  for (let i = 0, j = 0; i < M.length; i++, j += 4) { const r = data[j], g = data[j + 1], b = data[j + 2];
    if (colored) { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), c = mx - mn; if (c < cMin) continue; let h; if (mx === r) h = ((g - b) / c) % 6; else if (mx === g) h = (b - r) / c + 2; else h = (r - g) / c + 4; h *= 60; if (h < 0) h += 360; let d = Math.abs(h - h0); if (d > 180) d = 360 - d; if (d <= tH) M[i] = 1; }
    else { const a = (r + g + b) / 3, c = Math.max(r, g, b) - Math.min(r, g, b); if (a <= aMax && c < 60) M[i] = 1; } }
  return M; }
/* vodoravni i okomiti nizovi maske → crte (tanke crte = jedna crta po sredini; pune trake = dva ruba) */
function scanSegs(M0, W, H, minLen) { const segs = [];
  /* zatvori sitne rupe u crti skena (proširi za 1 piksel) */
  const M = new Uint8Array(W * H); for (let y = 0; y < H; y++) { const o = y * W; for (let x = 0; x < W; x++) { if (!M0[o + x]) continue; for (let dy = -1; dy <= 1; dy++) { const yy = y + dy; if (yy < 0 || yy >= H) continue; const p = yy * W + x; M[p] = 1; if (x > 0) M[p - 1] = 1; if (x + 1 < W) M[p + 1] = 1; } } }
  const runsH = []; for (let y = 0; y < H; y++) { let x = 0; const o = y * W; while (x < W) { if (!M[o + x]) { x++; continue; } let e = x, gap = 0; while (e + 1 < W) { if (M[o + e + 1]) { gap = 0; e++; } else if (gap < 3 && e + 2 < W && (M[o + e + 2] || (e + 3 < W && M[o + e + 3]) || (e + 4 < W && M[o + e + 4]))) { gap++; e++; } else break; } if (e - x + 1 >= minLen) runsH.push([y, x, e]); x = e + 1; } }
  const runsV = []; for (let x = 0; x < W; x++) { let y = 0; while (y < H) { if (!M[y * W + x]) { y++; continue; } let e = y, gap = 0; while (e + 1 < H) { if (M[(e + 1) * W + x]) { gap = 0; e++; } else if (gap < 3 && e + 2 < H && (M[(e + 2) * W + x] || (e + 3 < H && M[(e + 3) * W + x]) || (e + 4 < H && M[(e + 4) * W + x]))) { gap++; e++; } else break; } if (e - y + 1 >= minLen) runsV.push([x, y, e]); y = e + 1; } }
  /* nizovi susjednih stupaca/redaka u jednu crtu; sken je često malo zakrenut → središte crte pravcem (najmanji kvadrati) */
  const merge = (R, hor) => { R.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const open = []; const out = [];
    for (const r of R) { let o = null; const lr = r[2] - r[1] + 1;
      /* nastavak crte: preklapa se s nizom u prethodnom retku i slične je duljine (kratki komadić ne smije spojiti dvije crte) */
      for (const q of open) { if (r[0] - q.c1 > 1 || q.cr === r[0]) continue; /* jedna crta = jedan niz po retku (inače bi preskočila razmak) */ const rs = q.cs, re = q.ce; const lq = re - rs + 1, ov = Math.min(re, r[2]) - Math.max(rs, r[1]) + 1; if (ov > 0.5 * Math.min(lr, lq) && Math.min(lr, lq) >= 0.25 * Math.max(lr, lq)) { o = q; break; } }
      const L = lr, tm = (r[1] + r[2]) / 2, c = r[0] + 0.5;
      if (!o) { o = { c0: r[0], c1: r[0], s: r[1], e: r[2], w: 0, sc: 0, st: 0, stt: 0, sct: 0, cr: r[0], cs: r[1], ce: r[2], ps: null, pe: null }; open.push(o); out.push(o); }
      else { o.cr = r[0]; o.cs = r[1]; o.ce = r[2]; }
      o.c1 = Math.max(o.c1, r[0]); o.s = Math.min(o.s, r[1]); o.e = Math.max(o.e, r[2]); o.w += L; o.sc += L * c; o.st += L * tm; o.stt += L * (tm * tm + (L * L - 1) / 12); o.sct += L * c * tm;
      for (let k = open.length - 1; k >= 0; k--) if (r[0] - open[k].c1 > 1) open.splice(k, 1); }
    for (const o of out) { const mc = o.sc / o.w, mt = o.st / o.w, vt = o.stt / o.w - mt * mt, b = vt > 1 ? (o.sct / o.w - mc * mt) / vt : 0, span = o.e - o.s + 1, cov = o.w / span; /* cov ≈ debljina crte u pikselima */
      if (span < Math.max(minLen, 1.5 * (o.c1 - o.c0 + 1)) || Math.abs(b) > 0.05) continue; /* nije crta uzduž tog smjera (križanje, ugao, tekst) */
      const at = t => mc + b * (t - mt), add = (d) => { const a0 = at(o.s) + d, a1 = at(o.e + 1) + d; segs.push(hor ? { a: [o.s, a0], b: [o.e + 1, a1] } : { a: [a0, o.s], b: [a1, o.e + 1] }); };
      if (cov > 10 && cov / (o.c1 - o.c0 + 1) > 0.7) { add(-cov / 2); add(cov / 2); } /* puna traka (zid ispunjen bojom) → dva lica */
      else add(0); } };
  merge(runsH, true); merge(runsV, false); return segs; }
/* crte skena (pikseli, y dolje) → zidovi, otvori i spojevi kao kod DXF-a */
function analyzeScan(segs, W, H, cmPx, opt) { opt = opt || {}; const f = cmPx;
  const F = { segs: segs.map(s => ({ a: [s.a[0] * f, (H - s.a[1]) * f], b: [s.b[0] * f, (H - s.b[1]) * f], layer: 'zid' })), arcs: [], texts: [], dims: [], inserts: [] };
  const roles = { zid: 'zid' }, X = extract(F, roles, [0, 0, W * f, H * f], 1, { tmin: opt.tmin || 6, tmax: opt.tmax || 70, vtol: 2.2, ttol: 2.5, snap: 3, fineMin: 150 }); X.scan = true; X.f0 = f; if (opt.ink1 || opt.ink) { const ik = opt.ink1 || opt.ink; X.inkAt = p => { const q = X.R(p, X.theta); return ik(q[0] / f, H - q[1] / f); }; } openings(X, F, roles);
  /* prozori nacrtani unutar zida (crte/ispuna po sredini trake zida): na skenu u vanjskom zidu, gdje je sredina trake inače prazna */
  if (opt.ink) { const toPx = p => { const q = X.R(p, X.theta); return [q[0] / f, H - q[1] / f]; }, ink1 = opt.ink1 || opt.ink;
    for (const w of X.walls) { const len = w.u1 - w.u0; if (len < 60) continue; const r = w.k * DEG, ux = Math.cos(r), uy = Math.sin(r), nx = -uy, ny = ux, st = f, N = Math.floor(len / st); if (N < 10) continue;
      const pm = [((w.u0 + w.u1) / 2) * ux + w.v * nx, ((w.u0 + w.u1) / 2) * uy + w.v * ny], L = X.walls.filter(x => x !== w), ax = Math.abs(nx) > Math.abs(ny) ? [Math.sign(nx), 0] : [0, Math.sign(ny)];
      if (Number.isFinite(ray(L, pm, ax)) && Number.isFinite(ray(L, pm, [-ax[0], -ax[1]]))) continue; /* unutarnji zid */
      const on = []; let tot = 0; for (let i = 0; i <= N; i++) { const uu = w.u0 + i * st, P = toPx([uu * ux + w.v * nx, uu * uy + w.v * ny]), v = ink1(P[0], P[1]); on.push(v); if (v) tot++; }
      if (tot > 0.6 * on.length) continue; /* puna traka – nije crtež s obrisom zida */
      let i = 0; while (i < on.length) { if (!on[i]) { i++; continue; } let e = i, gap = 0; while (e + 1 < on.length && (on[e + 1] || gap < 3)) { gap = on[e + 1] ? 0 : gap + 1; e++; } while (e > i && !on[e]) e--; const u0 = w.u0 + i * st, u1 = w.u0 + (e + 1) * st; i = e + 1;
        if (u1 - u0 < 40 || u1 - u0 > 320 || u0 < w.u0 + 8 || u1 > w.u1 - 8) continue;
        const cross = X.walls.some(x => { if (x === w) return false; let dk = Math.abs(((x.k - w.k) % 180 + 180) % 180); if (dk > 90) dk = 180 - dk; if (dk < 60) return false; const rr = x.k * DEG, qx = Math.cos(rr), qy = Math.sin(rr), mx = -qy, my = qx; for (const uu of [x.u0, x.u1]) { const P2 = [uu * qx + x.v * mx, uu * qy + x.v * my], pu = P2[0] * ux + P2[1] * uy, pv = P2[0] * nx + P2[1] * ny; if (pu > u0 - 4 && pu < u1 + 4 && Math.abs(pv - w.v) < w.t / 2 + x.t + 4) return true; } return false; });
        if (cross || X.ops.some(o => o.k === w.k && Math.abs(o.v - w.v) < 3 && o.u0 < u1 && o.u1 > u0)) continue;
        X.ops.push({ k: w.k, v: w.v, t: w.t, u0, u1, w: Math.round((u1 - u0) * 10) / 10, type: 'prozor', door: null, inWall: true, band: true }); } } }
  /* krilo vrata na skenu (luk bilo koje boje): četvrt kruga polumjera širine otvora iz jednog kraja, na jednu stranu */
  if (opt.ink) { const toPx = p => { const q = X.R(p, X.theta); return [q[0] / f, H - q[1] / f]; };
    for (const o of X.ops) { if (o.type === 'prolaz' || o.door) continue; const g = o.u1 - o.u0; if (g < 55 || g > 130) continue; const r = o.k * DEG, ux = Math.cos(r), uy = Math.sin(r), nx = -uy, ny = ux; let best = null;
      for (const hg of [0, 1]) for (const sd of [1, -1]) { const hu = hg ? o.u1 : o.u0, dir = hg ? -1 : 1, v0 = o.v + sd * o.t / 2; let n = 0, ok = 0;
        for (let i = 3; i <= 21; i++) { const a = i / 24 * Math.PI / 2, uu = hu + dir * g * Math.cos(a), vv = v0 + sd * g * Math.sin(a), P = toPx([uu * ux + vv * nx, uu * uy + vv * ny]); n++; if (opt.ink(P[0], P[1])) ok++; }
        const sc = ok / n; if (sc > 0.6 && (!best || sc > best.sc)) best = { sc, hinge: hg, side: sd }; }
      if (best) { o.type = 'vrata'; o.bk = false; o.door = { hinge: best.hinge, side: best.side, r: g }; } } }
  joints(X);
  /* osamljeni kratki komadi (oznake presjeka, crtice kota iste boje) */
  const near = (w, P) => X.walls.some(q => { if (q === w) return false; const r = q.k * DEG, ux = Math.cos(r), uy = Math.sin(r), nx = -uy, ny = ux, pu = P[0] * ux + P[1] * uy, pv = P[0] * nx + P[1] * ny; return Math.abs(pv - q.v) <= q.t / 2 + w.t / 2 + 6 && pu >= q.u0 - w.t - 6 && pu <= q.u1 + w.t + 6; });
  const endP = (w, u) => { const r = w.k * DEG; return [u * Math.cos(r) - w.v * Math.sin(r), u * Math.sin(r) + w.v * Math.cos(r)]; };
  X.walls = X.walls.filter(w => w.u1 - w.u0 >= 80 || near(w, endP(w, w.u0)) || near(w, endP(w, w.u1)));
  /* zid mora imati crte lica na skenu (barem pola duljine) – inače je ostatak spajanja ili produljenja */
  if (opt.ink) { const ik = opt.ink, at = p => { const q = X.R(p, X.theta); return ik(q[0] / f, H - q[1] / f); };
    X.walls = X.walls.filter(w => { const r = w.k * DEG, ux = Math.cos(r), uy = Math.sin(r), nx = -uy, ny = ux; let n = 0, a1 = 0, a2 = 0; const st = Math.max(f, (w.u1 - w.u0) / 80);
      for (let uu = w.u0 + 2; uu <= w.u1 - 2; uu += st) { n++; for (const [sg, inc] of [[-1, 0], [1, 1]]) { const vv = w.v + sg * w.t / 2; if (at([uu * ux + vv * nx, uu * uy + vv * ny])) { if (inc) a2++; else a1++; } } }
      return !n || Math.min(a1, a2) / n >= 0.45; }); }
  X.rooms = []; return X; }
/* „ima li tinte” oko piksela (za lukove vrata na skenu) */
function scanInk(data, W, H, r) { r = r == null ? 2 : r; return (x, y) => { x = Math.round(x); y = Math.round(y); for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const j = (yy * W + xx) * 4; const a = data[j], b = data[j + 1], c = data[j + 2]; if (a + b + c < 715 || Math.min(a, b, c) < 228) return true; } return false; }; }

/* ================= PDF iz skenera: JPEG slike stranica, redom stranica ================= */
function pdfImages(u8) {
  const s = new TextDecoder('latin1').decode(u8), objs = new Map(), re = /(\d+)\s+0\s+obj\b/g; let m; while ((m = re.exec(s))) objs.set(+m[1], m.index + m[0].length);
  const body = n => { const a = objs.get(n); if (a == null) return ''; const e = s.indexOf('endobj', a), st = s.indexOf('stream', a); return s.slice(a, Math.min(e < 0 ? a + 4000 : e, st > 0 ? st : Infinity)); };
  const refs = t => { const out = [], r2 = /(\d+)\s+0\s+R/g; let q; while ((q = r2.exec(t))) out.push(+q[1]); return out; };
  const dictAt = (t, key) => { const i = t.indexOf(key); if (i < 0) return null; let j = i + key.length; while (t[j] === ' ' || t[j] === '\n' || t[j] === '\r') j++; if (t.startsWith('<<', j)) { let d = 0, k = j; for (; k < t.length; k++) { if (t.startsWith('<<', k)) { d++; k++; } else if (t.startsWith('>>', k)) { d--; k++; if (!d) break; } } return t.slice(j, k + 1); } const r = /^(\d+)\s+0\s+R/.exec(t.slice(j)); return r ? body(+r[1]) : null; };
  const image = n => { const a = objs.get(n), b = body(n); if (a == null || !/\/DCTDecode/.test(b) || !/\/Subtype\s*\/Image/.test(b)) return null; let st = s.indexOf('stream', a); st += 6; if (s[st] === '\r') st++; if (s[st] === '\n') st++;
    const lm = /\/Length\s+(\d+)(?!\s+\d+\s+R)/.exec(b); let en = lm ? st + parseInt(lm[1], 10) : -1; if (!(en > st) || s.slice(en, en + 30).indexOf('endstream') < 0) en = s.indexOf('endstream', st); const w = /\/Width\s+(\d+)/.exec(b), h = /\/Height\s+(\d+)/.exec(b); return { bytes: u8.slice(st, en), w: w ? +w[1] : 0, h: h ? +h[1] : 0 }; };
  const out = [], seen = new Set();
  /* stablo stranica */ let root = null; for (const [n] of objs) { const b = body(n); if (/\/Type\s*\/Pages\b/.test(b) && !/\/Parent\s+\d+/.test(b)) { root = n; break; } }
  const walk = (n, mb, depth) => { if (depth > 20) return; const b = body(n); const mbx = /\/MediaBox\s*\[\s*([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s+([-\d.]+)\s*\]/.exec(b), MB = mbx ? [+mbx[1], +mbx[2], +mbx[3], +mbx[4]] : mb;
    if (/\/Type\s*\/Pages\b/.test(b)) { const k = /\/Kids\s*\[([^\]]*)\]/.exec(b); if (k) for (const c of refs(k[1])) walk(c, MB, depth + 1); return; }
    const res = dictAt(b, '/Resources'), xo = res ? dictAt(res, '/XObject') : null; if (!xo) return; let best = null; for (const r of refs(xo)) { if (seen.has(r)) continue; const im = image(r); if (im && (!best || im.w * im.h > best.w * best.h)) { best = im; best.n = r; } }
    if (best) { seen.add(best.n); const pw = MB ? (MB[2] - MB[0]) / 72 : 0, ph = MB ? (MB[3] - MB[1]) / 72 : 0; best.dpi = pw && best.w ? Math.round(best.w / (best.w > best.h === pw > ph ? pw : ph)) : 0; out.push(best); } };
  if (root != null) try { walk(root, null, 0); } catch (e) { }
  if (!out.length) for (const [n] of objs) { const im = image(n); if (im) { im.dpi = 0; out.push(im); } }
  return out; }

const API = { pdfImages, scanPick, scanMask, scanSegs, analyzeScan, scanInk, hsv, floorName, parseDxf, flatten, layerStats, guessRoles, planGroups, guessUnit, extract, openings, joints, rooms, roomDims, analyzeDxf, toSketch, mtextPlain, roomName, ROLES };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.IzmjeraUvozCore = API;
})(typeof window !== 'undefined' ? window : globalThis);
