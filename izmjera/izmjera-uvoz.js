/* Izmjera 57 — uvoz nacrta u skicu (v3.18): DXF (slojevi → etaža → skica) i sken/fotka (kutovi → mjerilo → zidovi → skica).
   Kote iz nacrta ostaju sive s ≈ dok se na terenu ne provjere (dodir na kotu → ✓ Odgovara ili upiši izmjereno). */
(function () {
'use strict';
const C = window.IzmjeraUvozCore, app = window.IzmjeraApp; if (!C || !app) return;
const $ = id => document.getElementById(id), esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TR = () => window.IzmjeraTeren;
const RL = { zid: 'Zidovi', otvor: 'Otvori', kota: 'Kote', prostor: 'Prostorije', ne: 'Ne uvozi' }, RC = { zid: '#23292f', otvor: '#0f7c8c', kota: '#2f6fd6', prostor: '#8a6a2e', ne: '#c9ced3' }, RO = ['zid', 'otvor', 'kota', 'prostor', 'ne'];
const K = 0.6; /* jedinica skice po cm (kao ručno crtana skica) */
const ls = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
const TOL = 2; /* razlika do 2 cm = ista mjera */
let S = null;

/* ---------------- stil ---------------- */
function css() { if ($('uvCss')) return; const s = document.createElement('style'); s.id = 'uvCss'; s.textContent = `
#uvWiz{position:fixed;inset:0;z-index:65;display:flex;flex-direction:column;background:#f4f4f2;color:#23292f;font-family:Barlow,Arial,sans-serif}
#uvWiz[hidden]{display:none}
#uvWiz .tl-head #uvFile{color:#a3abb3;font:500 14px Barlow,Arial;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#uvWiz .tl-view{position:relative;overflow:hidden;touch-action:none;background:#fff}
#uvWiz canvas{position:absolute;inset:0;width:100%;height:100%}
#uvWiz .tl-panel{overflow:auto}
.uv-lyr{display:flex;align-items:center;gap:10px;padding:8px 2px;border-top:1px solid #e3e6e8}
.uv-lyr i{width:14px;height:14px;border-radius:3px;flex:none}.uv-lyr div{flex:1;min-width:0}
.uv-lyr b{display:block;font:600 15px "Barlow Semi Condensed",Arial;color:#23292f;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.uv-lyr small{font:500 12.5px Barlow,Arial;color:#69727b}
.uv-lyr .tl-chip{min-height:34px!important;padding:0 10px!important;font-size:14.5px!important;white-space:nowrap;flex:none}
.uv-lyr.off b{color:#8a929a}
.uv-pl{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1.5px solid #c9ced3;border-radius:8px;background:#fff;margin:6px 0;cursor:pointer}
.uv-pl.on{border-color:#e2c08a;background:#fbf6ec}.uv-pl .ck{width:22px;height:22px;border-radius:5px;border:2px solid #23292f;flex:none;display:grid;place-items:center;font:700 15px Arial}
.uv-pl.on .ck{background:#23292f;color:#fff}.uv-pl div{flex:1;min-width:0}.uv-pl b{display:block;font:700 17px "Barlow Semi Condensed",Arial}.uv-pl small{font:500 13px Barlow,Arial;color:#69727b}
.uv-kv{display:flex;justify-content:space-between;align-items:center;padding:9px 2px;border-top:1px solid #e3e6e8;font:500 14.5px Barlow,Arial}.uv-kv b{font:600 14.5px Barlow,Arial}
.uv-seg{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}
.uv-hint{position:absolute;left:12px;top:12px;right:12px;background:rgba(35,41,47,.88);color:#fff;border-radius:8px;padding:9px 12px;font:500 14px Barlow,Arial;pointer-events:none}
.uv-hint b{color:#e2c08a}
#uvBan{position:fixed;z-index:58;left:50%;transform:translateX(-50%);top:148px;max-width:min(760px,calc(100vw - 120px));display:flex;align-items:center;gap:12px;background:#fbf6ec;border:1.5px solid #e2c08a;border-radius:8px;padding:9px 12px;font:500 14px Barlow,Arial;color:#23292f;box-shadow:0 4px 16px rgba(35,41,47,.14)}
#uvBan b{font:700 15.5px "Barlow Semi Condensed",Arial}#uvBan button{height:34px;padding:0 12px;border-radius:6px;border:1.5px solid #c9ced3;background:#fff;font:600 14.5px "Barlow Semi Condensed",Arial;color:#23292f;flex:none}
.uv-tb{display:flex;align-items:center;gap:6px;flex-basis:100%;order:9;margin-top:4px;font:500 13px Barlow,Arial;color:#5b646d}
.uv-tb button{background:#e2c08a!important;border-color:#e2c08a!important;color:#23292f!important;font:700 15px "Barlow Semi Condensed",Arial!important;white-space:nowrap}
`; document.head.appendChild(s); }

/* ---------------- čarobnjak (okvir) ---------------- */
function wiz(title, file, steps) {
  css(); close(); const d = document.createElement('div'); d.id = 'uvWiz';
  d.innerHTML = '<div class="tl-head"><b>' + esc(title) + '</b><span id="uvFile">' + esc(file || '') + '</span><div class="tl-steps" id="uvSteps"></div><button class="tl-btn" id="uvClose">✕ Zatvori</button></div><div class="tl-body"><div class="tl-view" id="uvView"><canvas id="uvCv"></canvas></div><div class="tl-panel" id="uvPanel"></div></div>';
  document.body.appendChild(d); $('uvClose').onclick = close; S.steps = steps; view(); return d;
}
function close() { const d = $('uvWiz'); if (d) d.remove(); }
function setStep(i) { S.step = i; const st = $('uvSteps'); if (st) st.innerHTML = S.steps.map((t, k) => '<span class="' + (k === i ? 'on' : k < i ? 'done' : '') + '">' + (k + 1) + '. ' + esc(t) + '</span>').join(''); }

/* ---------------- pregled (platno s pomicanjem i zumom) ---------------- */
function view() {
  const cv = $('uvCv'), box = $('uvView'); S.V = { s: 1, x: 0, y: 0 }; const P = new Map(); let pinch = null, moved = false, down = null;
  const rs = () => { const r = box.getBoundingClientRect(), dpr = window.devicePixelRatio || 1; cv.width = Math.max(1, r.width * dpr); cv.height = Math.max(1, r.height * dpr); draw(); };
  S.resize = rs; window.addEventListener('resize', rs);
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = false; down = { x: e.clientX, y: e.clientY, t: Date.now() }; if (P.size === 2) { const [a, b] = [...P.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: S.V.s, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, x: S.V.x, y: S.V.y }; } });
  cv.addEventListener('pointermove', e => { if (!P.has(e.pointerId)) return; const o = P.get(e.pointerId); const dx = e.clientX - o.x, dy = e.clientY - o.y; P.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) moved = true;
    if (P.size === 2 && pinch) { const [a, b] = [...P.values()], d = Math.hypot(a.x - b.x, a.y - b.y), f = d / pinch.d, r = cv.getBoundingClientRect(), mx = pinch.mx - r.left, my = pinch.my - r.top; S.V.s = pinch.s * f; S.V.x = mx - (mx - pinch.x) * f; S.V.y = my - (my - pinch.y) * f; draw(); return; }
    if (P.size === 1 && moved && !(S.drag && S.drag(e, true))) { S.V.x += dx; S.V.y += dy; draw(); } });
  const up = e => { const was = P.has(e.pointerId); P.delete(e.pointerId); if (P.size < 2) pinch = null; if (was && !moved && down && Date.now() - down.t < 600 && S.tap) { const r = cv.getBoundingClientRect(); S.tap(inv(e.clientX - r.left, e.clientY - r.top), e); } if (S.drag) S.drag(e, false); down = null; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); const r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, f = Math.exp(-e.deltaY * 0.0015); S.V.s *= f; S.V.x = mx - (mx - S.V.x) * f; S.V.y = my - (my - S.V.y) * f; draw(); }, { passive: false });
  setTimeout(rs, 0);
}
/* svijet (crtež, y gore) ↔ zaslon */
const scr = (x, y) => [S.V.x + x * S.V.s, S.V.y - y * S.V.s];
const inv = (sx, sy) => [(sx - S.V.x) / S.V.s, (S.V.y - sy) / S.V.s];
function fit(bb, pad) { const cv = $('uvCv'); if (!cv) return; const r = cv.getBoundingClientRect(), w = bb[2] - bb[0], h = bb[3] - bb[1], p = pad == null ? 30 : pad; const s = Math.min((r.width - 2 * p) / (w || 1), (r.height - 2 * p) / (h || 1)); S.V.s = s; S.V.x = p + (r.width - 2 * p - w * s) / 2 - bb[0] * s; S.V.y = r.height - p - (r.height - 2 * p - h * s) / 2 + bb[1] * s; }
function draw() { const cv = $('uvCv'); if (!cv || !S) return; const c = cv.getContext('2d'), dpr = window.devicePixelRatio || 1; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, cv.width, cv.height); if (S.paint) S.paint(c); }

/* ================= DXF ================= */
async function openDxf(file) {
  let buf; try { buf = await file.arrayBuffer(); } catch (e) { alert('Datoteku nije moguće pročitati.'); return; }
  let doc, F; try { doc = C.parseDxf(new Uint8Array(buf)); F = C.flatten(doc); } catch (e) { alert('Ovo ne izgleda kao DXF datoteka (spremi crtež kao DXF u ZWCAD-u ili AutoCAD-u).'); return; }
  const st = C.layerStats(F).filter(L => L.segs + L.texts + L.dims + L.arcs > 0), saved = ls.get('izmjera-uvoz-slojevi', {}), g = C.guessRoles(st), roles = {};
  for (const L of st) roles[L.name] = saved[L.name] || g[L.name];
  S = { kind: 'dxf', file: file.name, doc, F, st, roles, remember: true, sel: [], kote: true, pod: true };
  F.bb = (() => { /* pregled: samo tlocrti (bez sastavnice i dalekih ostataka); inače 2.–98. percentil točaka */
    try { const u = C.guessUnit(F, roles, doc), G = C.planGroups(F, roles, u.f); if (G.length) return G.reduce((b, g) => [Math.min(b[0], g.bb[0]), Math.min(b[1], g.bb[1]), Math.max(b[2], g.bb[2]), Math.max(b[3], g.bb[3])], [Infinity, Infinity, -Infinity, -Infinity]); } catch (e) { }
    const X = [], Y = []; for (const s of F.segs) { X.push(s.a[0], s.b[0]); Y.push(s.a[1], s.b[1]); } if (!X.length) return [0, 0, 100, 100]; X.sort((a, b) => a - b); Y.sort((a, b) => a - b); const q = (A, t) => A[Math.floor((A.length - 1) * t)]; return [q(X, 0.02), q(Y, 0.02), q(X, 0.98), q(Y, 0.98)]; })();
  wiz('Uvoz nacrta', file.name, ['Slojevi', 'Etaža', 'Skica']); dxfLayers();
}
/* crtež s bojama po ulozi sloja */
function paintDxf(c, hl) {
  const R = S.roles, F = S.F; c.lineCap = 'round';
  const order = ['ne', 'prostor', 'kota', 'otvor', 'zid'];
  for (const r of order) { c.strokeStyle = r === 'ne' ? '#d5d9dd' : RC[r]; c.lineWidth = r === 'zid' ? 1.6 : 1; c.beginPath(); let n = 0;
    for (const s of F.segs) { if ((R[s.layer] || 'ne') !== r) continue; const a = scr(s.a[0], s.a[1]), b = scr(s.b[0], s.b[1]); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); if (++n > 60000) break; }
    for (const a of F.arcs) { if ((R[a.layer] || 'ne') !== r) continue; const q = scr(a.c[0], a.c[1]), rr = a.r * S.V.s; if (rr < 0.5) continue; if (a.full) { c.moveTo(q[0] + rr, q[1]); c.arc(q[0], q[1], rr, 0, 7); } else { const a0 = Math.atan2(a.p0[1] - a.c[1], a.p0[0] - a.c[0]), a1 = Math.atan2(a.p1[1] - a.c[1], a.p1[0] - a.c[0]); const p0 = scr(a.p0[0], a.p0[1]); c.moveTo(p0[0], p0[1]); c.arc(q[0], q[1], rr, -a0, -a1, true); } }
    c.stroke(); }
  if (S.V.s > 0.25) { c.fillStyle = RC.prostor; c.font = '500 ' + Math.max(9, Math.min(16, 22 * S.V.s)) + 'px Barlow,Arial'; for (const t of F.texts) { if (R[t.layer] !== 'prostor') continue; const q = scr(t.p[0], t.p[1]); c.fillText(t.s.split('\n')[0].slice(0, 30), q[0], q[1]); } }
}
function dxfLayers() {
  setStep(0); fit(S.F.bb); S.tap = null; S.drag = null; S.paint = c => paintDxf(c); draw();
  const P = $('uvPanel'); const rowsH = () => S.st.slice().sort((a, b) => RO.indexOf(S.roles[a.name]) - RO.indexOf(S.roles[b.name]) || (b.segs + b.texts + b.dims) - (a.segs + a.texts + a.dims)).map(L => { const r = S.roles[L.name], n = []; if (L.segs) n.push(L.segs + ' crta'); if (L.arcs) n.push(L.arcs + ' lukova'); if (L.texts) n.push(L.texts + ' tekstova'); if (L.dims) n.push(L.dims + ' kota');
    return '<div class="uv-lyr' + (r === 'ne' ? ' off' : '') + '"><i style="background:' + RC[r] + '"></i><div><b>' + esc(L.name) + '</b><small>' + esc(n.join(', ')) + '</small></div><button type="button" class="tl-chip' + (r === 'ne' ? '' : ' on') + '" data-l="' + esc(L.name) + '">' + RL[r] + ' ▾</button></div>'; }).join('');
  const render = () => { P.innerHTML = '<h3>Što je što u nacrtu</h3><div class="tl-note">Za svaki sloj odaberi što je (dodir mijenja). Uvozim samo zidove, otvore, kote i nazive prostorija – namještaj, šrafure i ostalo preskačem.</div>' + rowsH() +
    '<label class="tl-check" style="margin-top:12px"><input type="checkbox" id="uvRem"' + (S.remember ? ' checked' : '') + '> Zapamti za nacrte s istim slojevima</label><div class="tl-actions sticky" style="margin-top:14px"><button type="button" class="tl-btn primary" id="uvNext" style="width:100%">Dalje: odaberi etažu ›</button></div>';
    P.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { const L = b.dataset.l, r = S.roles[L]; S.roles[L] = RO[(RO.indexOf(r) + 1) % RO.length]; render(); draw(); });
    $('uvRem').onchange = e => { S.remember = e.target.checked; };
    $('uvNext').onclick = () => { if (!Object.values(S.roles).includes('zid')) { alert('Označi barem jedan sloj kao Zidovi.'); return; } if (S.remember) { const sv = ls.get('izmjera-uvoz-slojevi', {}); Object.assign(sv, S.roles); ls.set('izmjera-uvoz-slojevi', sv); } dxfFloors(); }; };
  render();
}
function dxfFloors() {
  setStep(1); S.unit = S.unit || C.guessUnit(S.F, S.roles, S.doc); S.groups = C.planGroups(S.F, S.roles, S.unit.f);
  if (!S.groups.length) { alert('U slojevima označenima kao Zidovi nisam našao tlocrt. Provjeri slojeve.'); dxfLayers(); return; }
  if (!S.sel.length || S.sel.some(i => i >= S.groups.length)) S.sel = [0];
  const bbAll = S.groups.reduce((b, g) => [Math.min(b[0], g.bb[0]), Math.min(b[1], g.bb[1]), Math.max(b[2], g.bb[2]), Math.max(b[3], g.bb[3])], [Infinity, Infinity, -Infinity, -Infinity]); fit(bbAll, 40);
  S.paint = c => { paintDxf(c); S.groups.forEach((g, i) => { const a = scr(g.bb[0], g.bb[3]), b = scr(g.bb[2], g.bb[1]), on = S.sel.includes(i); c.save(); c.lineWidth = on ? 3 : 1.5; c.strokeStyle = on ? '#c9a56a' : '#a3abb3'; c.setLineDash(on ? [] : [8, 6]); c.strokeRect(a[0] - 8, a[1] - 8, b[0] - a[0] + 16, b[1] - a[1] + 16); c.setLineDash([]); c.font = '700 16px "Barlow Semi Condensed",Arial'; const tw = c.measureText(g.name).width + 16; c.fillStyle = on ? '#e2c08a' : '#eceef0'; c.fillRect(a[0] - 8, a[1] - 34, tw, 26); c.fillStyle = '#23292f'; c.fillText(g.name, a[0], a[1] - 15); c.restore(); }); };
  S.tap = q => { const i = S.groups.findIndex(g => q[0] >= g.bb[0] && q[0] <= g.bb[2] && q[1] >= g.bb[1] && q[1] <= g.bb[3]); if (i >= 0) { tog(i); } };
  const tog = i => { const k = S.sel.indexOf(i); if (k >= 0) { if (S.sel.length > 1) S.sel.splice(k, 1); } else S.sel.push(i); S.sel.sort((a, b) => a - b); render(); draw(); };
  const cur = app.currentFloor(), empty = !(cur.items || []).some(o => o.layer === 'nacrt');
  const render = () => { const P = $('uvPanel'), f = S.unit.f;
    P.innerHTML = '<h3>Koji tlocrt?</h3><div class="tl-note">Našao sam ' + S.groups.length + (S.groups.length === 1 ? ' tlocrt' : S.groups.length < 5 ? ' tlocrta' : ' tlocrta') + '. Označi što uvoziš – svaki tlocrt postaje svoja etaža.</div>' +
      S.groups.map((g, i) => { const on = S.sel.includes(i), w = ((g.bb[2] - g.bb[0]) * f / 100).toFixed(2).replace('.', ','), h = ((g.bb[3] - g.bb[1]) * f / 100).toFixed(2).replace('.', ','), ord = S.sel.indexOf(i);
        const tgt = !on ? '' : ord === 0 && empty ? (!(cur.items || []).length && !/^Tlocrt \d+$/.test(g.name) ? ' → etaža ' + g.name : ' → u etažu ' + (cur.name || '')) : ' → nova etaža ' + g.name; return '<div class="uv-pl' + (on ? ' on' : '') + '" data-g="' + i + '"><span class="ck">' + (on ? '✓' : '') + '</span><div><b>' + esc(g.name) + '</b><small>' + w + ' × ' + h + ' m' + esc(tgt) + '</small></div></div>'; }).join('') +
      '<div class="uv-kv" style="margin-top:10px"><span>Jedinica crteža</span><div class="uv-seg">' + ['cm', 'mm', 'm'].map(u => '<button type="button" class="tl-chip' + (S.unit.unit === u ? ' on' : '') + '" data-u="' + u + '">' + u + '</button>').join('') + '</div></div>' +
      '<div class="tl-note" style="margin-top:6px">Prepoznao sam ' + S.unit.unit + ' po debljini zidova. Ako mjere ispadnu 10× krive, promijeni.</div>' +
      '<div class="tl-actions sticky" style="margin-top:14px;display:flex;gap:8px"><button type="button" class="tl-btn" id="uvBack" style="flex:1">‹ Natrag</button><button type="button" class="tl-btn primary" id="uvNext" style="flex:1.6">Dalje: pregled ›</button></div>';
    P.querySelectorAll('[data-g]').forEach(b => b.onclick = () => tog(+b.dataset.g));
    P.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { const u = b.dataset.u; S.unit = { unit: u, f: { cm: 1, mm: 0.1, m: 100 }[u] }; dxfFloors(); });
    $('uvBack').onclick = dxfLayers; $('uvNext').onclick = dxfPreview; };
  render(); draw();
}
function dxfPreview() {
  setStep(2); const busy = $('uvPanel'); busy.innerHTML = '<h3>Crtam skicu…</h3>';
  setTimeout(() => { try { S.res = S.sel.map(i => { const g = S.groups[i], X = C.analyzeDxf(S.doc, S.F, S.roles, g, S.unit); return { g, X, sk: C.toSketch(X, { k: K }) }; }); } catch (e) { busy.innerHTML = '<h3>Nije uspjelo</h3><div class="tl-note">' + esc(e && e.message) + '</div>'; return; }
    S.pv = 0; render(); }, 30);
  const render = () => { const R = S.res[S.pv], sk = R.sk, X = R.X; const nW = X.walls.length, nP = X.ops.filter(o => o.type === 'prozor').length, nV = X.ops.filter(o => o.type === 'vrata').length, nR = X.rooms.length, nK = sk.items.filter(o => o.nac != null).length;
    fit([0, -sk.size.h, sk.size.w, 0].map(v => v), 40);
    S.paint = c => paintSk(c, sk); S.tap = null; draw();
    const P = $('uvPanel'); P.innerHTML = '<h3>Skica iz nacrta</h3>' + (S.res.length > 1 ? '<div class="uv-seg">' + S.res.map((r, i) => '<button type="button" class="tl-chip' + (i === S.pv ? ' on' : '') + '" data-p="' + i + '">' + esc(r.g.name) + '</button>').join('') + '</div>' : '') +
      '<div class="tl-note">Ovako će izgledati u skici. Sve se poslije može popraviti kao i inače.</div>' +
      [['Zidovi', nW], ['Prozori', nP], ['Vrata', nV], ['Prostorije', nR], ['Kote iz nacrta', nK]].map(([a, b]) => '<div class="uv-kv"><span>' + a + '</span><b>' + b + '</b></div>').join('') +
      '<label class="tl-check" style="margin-top:12px"><input type="checkbox" id="uvK"' + (S.kote ? ' checked' : '') + '> Kote iz nacrta (sive, provjeriš ih na terenu)</label>' +
      '<label class="tl-check" style="margin-top:6px"><input type="checkbox" id="uvPod"' + (S.pod ? ' checked' : '') + '> Podloga: zidovi iz nacrta (svijetlo sivo)</label>' +
      '<div class="tl-actions sticky" style="margin-top:14px;display:flex;gap:8px"><button type="button" class="tl-btn" id="uvBack" style="flex:1">‹ Natrag</button><button type="button" class="tl-btn primary" id="uvGo" style="flex:1.6">Nacrtaj skicu</button></div>';
    P.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { S.pv = +b.dataset.p; render(); });
    $('uvK').onchange = e => { S.kote = e.target.checked; draw(); }; $('uvPod').onchange = e => { S.pod = e.target.checked; draw(); };
    $('uvBack').onclick = dxfFloors; $('uvGo').onclick = () => apply(S.res.map(r => ({ name: r.g.name, sk: r.sk })), { src: S.file }); };
}
/* pregled skice: koordinate skice (y dolje) → crtamo s y = -y */
function paintSk(c, sk) {
  if (S.pod && sk.pod) { c.strokeStyle = '#d5d9dd'; c.lineWidth = 1; c.beginPath(); for (const p of sk.pod) { const a = scr(p[0], -p[1]), b = scr(p[2], -p[3]); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); } c.stroke(); }

  c.strokeStyle = '#000'; c.lineWidth = 2; c.beginPath(); for (const o of sk.items) { if (o.type !== 'line') continue; const a = scr(o.pts[0].x, -o.pts[0].y), b = scr(o.pts[1].x, -o.pts[1].y); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); } c.stroke();
  for (const o of sk.ops || []) { const a = scr(o.u0.x, -o.u0.y), b = scr(o.u1.x, -o.u1.y); c.strokeStyle = o.t === 'vrata' ? '#d97706' : '#15803d'; c.lineWidth = 5; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
  const fs = Math.max(8, 18 * S.V.s); c.font = fs + 'px Arial';
  for (const o of sk.items) { if (o.type !== 'text') continue; if (o.nac != null && !S.kote) continue; const fk = (o.fs || 18) / 18; c.fillStyle = o.layer === 'kote' ? '#8a929a' : '#64748b'; const tx = (o.nac != null ? '≈' : '') + o.text;
    if (o.dir === 'V') { const w = String(o.text).length * 10 * fk, q = scr(o.x + w / 2, -(o.y - 7 * fk)); c.save(); c.translate(q[0], q[1]); c.rotate(-Math.PI / 2); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(tx, 0, 0); c.restore(); } else { const q = scr(o.x, -o.y); c.fillText(tx, q[0], q[1]); } }
}

/* ================= u skicu ================= */
function apply(list, meta) {
  if (!list.length) return; const cur = app.currentFloor(), empty = !(cur.items || []).some(o => o.layer === 'nacrt');
  try { app.snapshot && app.snapshot(); } catch (e) { }
  const done = []; let first = true;
  for (const L of list) {
    if (first && empty) { const nm = L.name || ''; if (!(cur.items || []).length && nm && !/^Tlocrt \d+$/.test(nm) && nm !== cur.name) cur.name = uniqueName(nm); }
    else { const f = app.addFloor ? app.addFloor(uniqueName(L.name || 'Etaža')) : null; if (!f) { alert('Nova etaža se ne može dodati.'); break; } }
    first = false;
    const sk = L.sk, it = app.items(), uid = 'u' + Date.now().toString(36);
    for (const o of sk.items) { if (o.nac != null && !S.kote) continue; it.push(Object.assign({}, o, { uv: uid })); }
    const F2 = app.currentFloor(); F2.uvoz = { id: uid, src: meta.src || '', at: Date.now(), k: sk.k }; if (S.pod && sk.pod) F2.uvoz.pod = sk.pod; if (sk.img) F2.uvoz.img = sk.img;
    app.save(); try { app.redraw(); } catch (e) { }
    try { thick(); } catch (e) { }
    try { if (S.kote) gaps(); } catch (e) { }
    let nOp = 0; try { nOp = blocks(sk.ops || []); } catch (e) { }
    done.push({ name: F2.name, n: sk.items.filter(o => o.type === 'line').length, k: S.kote ? sk.items.filter(o => o.nac != null).length : 0, op: nOp });
  }
  close(); try { app.switchFloor(app.floorIndex()); } catch (e) { } try { app.fit && app.fit(); } catch (e) { } try { app.redraw(); } catch (e) { }
  const nk = done.reduce((s2, d) => s2 + d.k, 0);
  banner('Skica je nacrtana iz nacrta' + (done.length > 1 ? ' (' + done.map(d => d.name).join(', ') + ')' : ''), nk ? nk + ' kota iz nacrta je sivo s ≈ – na terenu dodirni kotu i potvrdi ili upiši izmjereno.' : 'Mjere upiši na terenu kao i inače.');
  S = null; return done;
}
function uniqueName(n) { const names = (app.allFloors() || []).map(f => f.name); let s = n, i = 2; while (names.includes(s)) s = n + ' ' + (i++); return s; }
/* debljine zidova iz nacrta → stanje tlocrta (ključ zida iz analize skice) */
function thick() {
  const T = TR(), TC = window.IzmjeraTlocrtCore; if (!T || !T.geoM || !TC) return 0; const m = T.geoM(); if (!m || !m.walls) return 0;
  const f = app.currentFloor(), S0 = T.tl ? T.tl(f) : (f.tlocrt = f.tlocrt || {}), wt = S0.wallT = S0.wallT || {}; const th = m.theta || 0, E = m.E || 5;
  const L = (f.items || []).filter(o => o.uv && o.type === 'line' && o.t > 0).map(o => { const a = TC.rotP(o.pts[0], -th), b = TC.rotP(o.pts[1], -th); return { a, b, t: o.t }; });
  let n = 0; for (const w of m.walls) { if (w.view || w.obj) continue; let best = null, bo = 0;
    for (const l of L) { const H = Math.abs(l.b.y - l.a.y) < Math.abs(l.b.x - l.a.x); if ((w.o === 'H') !== H) continue; const c = H ? (l.a.y + l.b.y) / 2 : (l.a.x + l.b.x) / 2; if (Math.abs(c - w.c) > 1.5 * E) continue; const u0 = Math.min(H ? l.a.x : l.a.y, H ? l.b.x : l.b.y), u1 = Math.max(H ? l.a.x : l.a.y, H ? l.b.x : l.b.y), ov = Math.min(u1, w.e1) - Math.max(u0, w.e0); if (ov > bo) { bo = ov; best = l; } }
    if (best && bo > 0.3 * (w.e1 - w.e0)) { wt[TC.wallKey ? TC.wallKey(w) : w.o + ':' + Math.round(w.c) + ':' + Math.round(w.e0) + ':' + Math.round(w.e1)] = Math.round(best.t); n++; } }
  try { app.save(); } catch (e) { } return n;
}
/* približni okvir natpisa u skici (kao ga crta aplikacija: središte x + duljina·5, y − 7) */
function tbox(o) { const fk = (o.fs || 18) / 18, w = String(o.text).length * 10 * fk, h = 15 * fk, cx = o.x + w / 2, cy = o.y - 7 * fk; return o.dir === 'V' ? [cx - h / 2, cy - w / 2, cx + h / 2, cy + w / 2] : [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2]; }
/* razmaci između zidova koje kote prostorija ne pokrivaju (hodnik, stubište, pomaci zidova): iz nacrta kao sive kote; pomaci ispod 10 cm samo kao odgovor */
function gaps() {
  const T = TR(), TC = window.IzmjeraTlocrtCore; if (!T || !T.geoM || !TC || !TC.nextQuestion) return 0; const f = app.currentFloor(); let n = 0; const seen = new Set();
  for (let it = 0; it < 60; it++) { const m = T.geoM(); if (!m) break; const st = T.stateOf(f); let q = null; try { q = TC.nextQuestion(m, st); } catch (e) { break; } if (!q || q.type !== 'gap' || seen.has(q.key)) break; seen.add(q.key);
    const v = Math.round(q.est); if (!(v > 0)) break;
    if (v < 10) { (T.tl(f).answers)[q.key] = { ax: q.ax, si: q.si, sj: q.sj, value: v, uv: 1 }; continue; }
    /* položaj: na sredini razmaka, uzduž zida gdje se oba zida preklapaju */
    const o2 = q.ax === 'X' ? 'V' : 'H', Wi = m.walls.filter(w => w.o === o2 && Math.abs(w.c - q.si) < 2 * m.E), Wj = m.walls.filter(w => w.o === o2 && Math.abs(w.c - q.sj) < 2 * m.E);
    let best = null; for (const a of Wi) for (const b of Wj) { const lo = Math.max(a.e0, b.e0), hi = Math.min(a.e1, b.e1); if (!best || hi - lo > best[1] - best[0]) best = [lo, hi]; }
    const along = best ? (best[1] > best[0] ? (best[0] + best[1]) / 2 : (best[0] + best[1]) / 2) : 0, mid = (q.si + q.sj) / 2, th = m.theta || 0;
    const dir = q.ax === 'X' ? 'H' : 'V', tx = String(v), fk = 1, lo = best ? Math.min(best[0], best[1]) + 14 : along, hi = best ? Math.max(best[0], best[1]) - 14 : along;
    /* ne preko drugih natpisa: pomakni uzduž zida dok ne bude slobodno */
    const boxes = app.items().filter(o => o.type === 'text').map(tbox), mine = c => tbox({ x: c.x - tx.length * 5, y: c.y + 7, text: tx, dir, fs: 18 });
    let P = null; for (const dd of [0, 22, -22, 44, -44, 66, -66, 90, -90, 120, -120, 160, -160]) { const a2 = along + dd; if (dd && (a2 < lo || a2 > hi)) continue; const c = TC.rotP(q.ax === 'X' ? { x: mid, y: a2 } : { x: a2, y: mid }, th), b = mine(c); if (!boxes.some(x => x[0] < b[2] + 3 && x[2] > b[0] - 3 && x[1] < b[3] + 3 && x[3] > b[1] - 3)) { P = c; break; } }
    if (!P) P = TC.rotP(q.ax === 'X' ? { x: mid, y: along } : { x: along, y: mid }, th);
    app.items().push({ type: 'text', layer: 'kote', color: '#8a929a', x: Math.round((P.x - tx.length * 5 * fk) * 10) / 10, y: Math.round((P.y + 7 * fk) * 10) / 10, text: tx, dir, fs: 18, nac: v, room: '', smj: q.ax === 'X' ? 'vodoravni razmak' : 'okomiti razmak', gap: { ax: q.ax, si: Math.round(q.si * 100) / 100, sj: Math.round(q.sj * 100) / 100 }, uv: f.uvoz ? f.uvoz.id : 1 }); n++; }
  try { app.save(); } catch (e) { } return n;
}
function blocks(ops) {
  const T = TR(); if (!T || !T.blkBuild || !T.blkWall) return 0; let n = 0; const s = Math.round(1000 / K) / 1000; /* cm po jedinici skice – poznato iz uvoza */
  for (const o of ops) { let W0 = null; try { W0 = T.blkWall(o.p); } catch (e) { } if (!W0) continue;
    const id = 'b' + Date.now().toString(36) + (n++).toString(36), B = { id, t: o.t, c: { x: Math.round(o.p.x * 10) / 10, y: Math.round(o.p.y * 10) / 10 }, dv: W0.dv, nv: W0.nv, E: W0.E, e0: W0.e0, e1: W0.e1, sw: W0.side, ls: -W0.side, hg: 0, w: Math.round(o.w), s, uv: 1 };
    if (o.t === 'vrata' && o.dr) { const c = B.c, h = o.dr.hp, q = o.dr.sp; B.hg = (h.x - c.x) * B.dv.x + (h.y - c.y) * B.dv.y > 0 ? 1 : 0; const sd = (q.x - c.x) * B.nv.x + (q.y - c.y) * B.nv.y; if (Math.abs(sd) > 0.5) { B.sw = Math.sign(sd); B.ls = -B.sw; } }
    if (o.t === 'vrata' && !o.dr) B.bk = true; /* razmak bez luka = otvor bez krila */
    if (o.bk) B.bk = true; B.uvNac = 1;
    try { T.blkBuild(B, false); } catch (e) { n--; } }
  try { if (S && S.kote !== false) blockOd(); } catch (e) { }
  try { app.save(); app.redraw(); } catch (e) { } return n;
}
/* udaljenost otvora od ugla iz nacrta (od lica poprečnog zida do ruba otvora, bliži ugao) */
function blockOd() {
  const T = TR(), TC = window.IzmjeraTlocrtCore; if (!T || !T.blkCorner || !TC) return; const m = T.geoM(); if (!m) return; const th = m.theta || 0, f = app.currentFloor(), WT = (T.tl ? T.tl(f).wallT : {}) || {};
  const Ms = app.items().filter(o => o.blk && o.blk.main && o.blk.uvNac && !(typeof o.blk.od === 'number'));
  for (const M of Ms) { const B = Object.assign({}, M.blk); delete B.main; delete B.v; delete B.dW; const W = (B.w || 0) * K; if (!(W > 0)) continue; let best = null;
    for (const sd of [-1, 1]) { let P; try { P = T.blkCorner(B, sd, 0); } catch (e) { P = null; } if (!P) continue; const ed = { x: B.c.x + B.dv.x * sd * W / 2, y: B.c.y + B.dv.y * sd * W / 2 }, d = ((P.x - ed.x) * B.dv.x + (P.y - ed.y) * B.dv.y) * sd; if (!(d > -1)) continue;
      /* debljina poprečnog zida u tom uglu */ const q = TC.rotP(P, -th), o = Math.abs(TC.rotP(B.dv, -th).x) > 0.7 ? 'H' : 'V', uc = o === 'H' ? q.x : q.y; let t = 0; for (const x of m.walls) { if (x.view || x.o === o || Math.abs(x.c - uc) > 1.5 * m.E) continue; const k = TC.wallKey(x); if (WT[k]) { t = WT[k]; break; } }
      const od = Math.round(d / K - t / 2); if (od >= 0 && od < 2000 && (!best || od < best.od)) best = { od, sd, P }; }
    if (!best) continue; B.od = best.od; B.end = best.sd; B.odNac = best.od; B.odP = { x: Math.round(best.P.x * 10) / 10, y: Math.round(best.P.y * 10) / 10 }; try { T.blkBuild(B, false); } catch (e) { } }
}

/* ================= kote iz nacrta na terenu ================= */
const isNac = o => o && o.type === 'text' && o.layer === 'kote' && o.nac != null;
const num = t => { const v = parseFloat(String(t).replace(',', '.').replace(/[^\d.\-]/g, '')); return Number.isFinite(v) ? v : null; };
function stOf(o) { const v = num(o.text); if (!o.chk && String(o.text) === String(o.nac)) return 'n'; if (v == null) return 'n'; return Math.abs(v - o.nac) <= TOL ? 'ok' : 'raz'; }
function colorOf(o) { const s = stOf(o); return s === 'n' ? '#8a929a' : s === 'ok' ? '#0000ff' : '#c2570c'; }
function blkUnchecked(o) { return o && o.blk && o.blk.main && o.blk.uvNac && !o.blk.uvChk; }
function unchecked() { const out = []; try { const f = app.currentFloor(); let hNeed = true; try { hNeed = TR().hRule().need; } catch (e) { }
    for (const o of f.items || []) if (blkUnchecked(o)) { const B = o.blk; if (hNeed && !(B.h > 0)) continue; /* ionako ga se otvara zbog visine */ out.push({ t: (B.t === 'vrata' ? 'Vrata ' : 'Prozor ') + (B.w || ''), sub: 'iz nacrta – provjeri širinu' + (typeof B.od === 'number' ? ' i od ugla ' + B.od : ''), p: { x: B.c.x, y: B.c.y }, o }); }
    for (const o of f.items || []) if (isNac(o) && stOf(o) === 'n') { const fk = (o.fs || 18) / 18, w = String(o.text).length * 10 * fk; out.push({ t: (o.room || 'Kota') + (o.smj ? ' – ' + o.smj : ''), sub: 'iz nacrta ' + o.nac + ' – nije provjereno', p: o.dir === 'V' ? { x: o.x + w / 2, y: o.y - 7 * fk } : { x: o.x + w / 2, y: o.y - 7 * fk }, o }); } } catch (e) { } return out; }
function hookDraw() {
  if (!app.hooks || !app.hooks.draw) return;
  app.hooks.draw.push((ctx, s) => { const f = app.currentFloor(); if (!f) return; const U = f.uvoz;
    // podloga ispod svega
    if (U && U.pod && U.show !== false) { ctx.save(); ctx.globalCompositeOperation = 'destination-over'; ctx.strokeStyle = '#cfd4d9'; ctx.lineWidth = Math.max(0.6, 1.2 / s); ctx.beginPath(); for (const p of U.pod) { ctx.moveTo(p[0], p[1]); ctx.lineTo(p[2], p[3]); } ctx.stroke(); ctx.restore(); }
    if (U && U.img && U.img.m && U.show !== false) { const im = imgCache(U.img); if (im && im.complete && im.naturalWidth) { ctx.save(); ctx.globalCompositeOperation = 'destination-over'; ctx.globalAlpha = U.img.op || 0.35; ctx.transform(...U.img.m); ctx.drawImage(im, 0, 0); ctx.restore(); } }
    { const un = new Set(); for (const o of f.items || []) if (blkUnchecked(o)) un.add(o.blk.id);
      if (un.size) for (const o of f.items || []) { if (o.type !== 'text' || !o.blk || !un.has(o.blk.id)) continue; const fk = (o.fs || 18) / 18; ctx.save(); ctx.fillStyle = '#8a929a'; ctx.font = 'bold ' + Math.round(16 * fk) + 'px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        if (o.arch) { const A = o.arch, dx = A.x1 - A.x0, dy = A.y1 - A.y0, L = Math.hypot(dx, dy) || 1; ctx.fillText('≈', A.x1 + dx / L * 9 * fk, A.y1 + dy / L * 9 * fk); }
        else { const w = String(o.text).length * 10 * fk, cx = o.x + w / 2, cy = o.y - 7 * fk; ctx.translate(cx, cy); if (o.dir === 'V') ctx.rotate(-Math.PI / 2); ctx.fillText('≈', -w / 2 - 7 * fk, 0); } ctx.restore(); } }
    for (const o of f.items || []) { if (!isNac(o)) continue; const st = stOf(o), want = colorOf(o); if (o.color !== want) o.color = want; const fk = (o.fs || 18) / 18, w = String(o.text).length * 10 * fk, cx = o.x + w / 2, cy = o.y - 7 * fk;
      ctx.save(); ctx.translate(cx, cy); if (o.dir === 'V') ctx.rotate(-Math.PI / 2); ctx.textBaseline = 'middle';
      if (st === 'n') { ctx.fillStyle = '#8a929a'; ctx.font = (o.fs || 18) + 'px Arial'; ctx.textAlign = 'right'; ctx.fillText('≈', -w / 2 - 1, 0); }
      else if (st === 'ok') { ctx.fillStyle = '#0f7c8c'; ctx.font = 'bold ' + Math.round(15 * fk) + 'px Arial'; ctx.textAlign = 'left'; ctx.fillText('✓', w / 2 + 3 * fk, 0); }
      else { ctx.fillStyle = '#c2570c'; ctx.font = Math.round(12 * fk) + 'px Arial'; ctx.textAlign = 'left'; ctx.fillText('nacrt ' + o.nac, w / 2 + 4 * fk, 1); }
      ctx.restore(); } });
}
const IMC = new Map(); function imgCache(I) { if (!I || !I.src) return null; let im = IMC.get(I.src); if (!im) { im = new Image(); im.onload = () => { try { app.redraw(); } catch (e) { } }; im.src = I.src; IMC.set(I.src, im); } return im; }
/* polje za upis kote: kod kote iz nacrta dodaj „✓ Odgovara” */
function hookTyped() {
  let watch = null;
  new MutationObserver(() => { const d = $('typedBox');
    if (d && !d.dataset.uv) { d.dataset.uv = '1'; const eo = window.__editKota; if (!isNac(eo)) return; const it = app.items(), idx = it.indexOf(eo); watch = { idx, eo };
      const b = document.createElement('button'); b.type = 'button'; b.innerHTML = '✓ Odgovara nacrtu <span style="font-weight:600;opacity:.75">(' + esc(eo.nac) + ')</span>'; b.title = 'Izmjereno je isto kao u nacrtu'; b.style.cssText = 'flex-basis:100%;order:-1;min-height:44px;border-radius:8px;border:1.5px solid #e2c08a;background:#e2c08a;color:#23292f;font:700 16px Arial;padding:0 12px;margin-bottom:2px'; b.onpointerdown = e => e.preventDefault();
      b.onclick = () => { const inp = $('typedIn'); if (inp) inp.value = String(eo.nac); const okb = d.querySelector('[data-k="ok"]'); if (okb) okb.click(); };
      d.style.flexWrap = 'wrap'; d.style.maxWidth = 'min(560px, calc(100vw - 16px))'; d.insertBefore(b, d.firstChild); return; }
    if (!d && watch) { const it = app.items(), o = it[watch.idx]; if (o && o !== watch.eo && isNac(o)) { o.chk = 1; o.color = colorOf(o); try { app.save(); app.redraw(); } catch (e) { } } watch = null; } }).observe(document.body, { childList: true });
}
/* brojač „još N” uključuje i neprovjerene kote iz nacrta */
function hookCount() { const V = window.IzmjeraVodic; if (!V || !V.left || V.left.__uv) return; const o = V.left; V.left = function () { const n = o.apply(this, arguments); if (n < 0) return n; return n + unchecked().length; }; V.left.__uv = 1; }

/* ================= banner ================= */
function banner(t, sub) { const old = $('uvBan'); if (old) old.remove(); const d = document.createElement('div'); d.id = 'uvBan';
  d.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8a6a2e" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" style="flex:none"><path d="M12 3v11M7 9l5 5 5-5"/><path d="M4 15v5h16v-5"/></svg><div><b>' + esc(t) + '</b><br>' + esc(sub) + '</div><button type="button" id="uvBanPod">Podloga</button><button type="button" id="uvBanX">✕</button>';
  document.body.appendChild(d); const top = $('appTop'); if (top) d.style.top = (top.getBoundingClientRect().bottom + 10) + 'px';
  $('uvBanX').onclick = () => d.remove(); $('uvBanPod').onclick = () => { const f = app.currentFloor(); if (f.uvoz) { f.uvoz.show = f.uvoz.show === false; app.save(); app.redraw(); } };
  setTimeout(() => { if (d.isConnected) d.remove(); }, 20000); }

/* ================= ulaz: gumb ================= */
function pickFile() { const i = document.createElement('input'); i.type = 'file'; i.accept = window.AndroidApp ? '*/*' : '.dxf,.DXF,.pdf,application/pdf,image/*'; /* tablet: birač svih datoteka (uz image/* bi pokazao samo galeriju) */ i.style.display = 'none'; document.body.appendChild(i);
  i.onchange = () => { const f = i.files && i.files[0]; i.remove(); if (!f) return; const n = f.name.toLowerCase(); if (/\.dxf$/.test(n)) openDxf(f); else if (/\.(pdf|jpe?g|png|webp|heic|bmp|gif)$/.test(n) || /^image\//.test(f.type) || f.type === 'application/pdf') openScan(f); else if (/\.dwg$/.test(n)) alert('DWG se ne može izravno – u ZWCAD-u spremi crtež kao DXF (Spremi kao → DXF).'); else openDxf(f); };
  i.click(); }
function addButton() {
  const go = e => { e.stopPropagation(); try { document.querySelectorAll('.ui2-pop').forEach(x => x.hidden = true); } catch (e2) { } pickFile(); };
  /* Više → Brzo: uz „Kopiraj s druge etaže” */
  const ob = $('terenObris'); let b = $('uvozNacrt'); if (ob && ob.parentElement && (!b || b.previousElementSibling !== ob)) { if (!b) { b = document.createElement('button'); b.id = 'uvozNacrt'; b.type = 'button'; b.title = 'Nacrtaj skicu iz DXF-a ili skena/fotke tlocrta – na terenu samo provjeriš mjere'; b.textContent = '📐 Skica iz nacrta'; b.onclick = go; } ob.after(b); }
  /* podloga iz nacrta (sivi zidovi / sken ispod skice): uključi-isključi, samo na etaži koja je uvezena */
  if (b) { let t = $('uvozPod'); const f = app.currentFloor(), U = f && f.uvoz, has = !!(U && (U.pod || U.img)); if (!t) { t = document.createElement('button'); t.id = 'uvozPod'; t.type = 'button'; t.title = 'Nacrt ispod skice (sivo)'; t.onclick = e => { e.stopPropagation(); const F = app.currentFloor(); if (F && F.uvoz) { F.uvoz.show = F.uvoz.show === false; app.save(); app.redraw(); addButton(); } }; }
    if (t.previousElementSibling !== b) b.after(t); t.style.display = has ? '' : 'none'; const tx = '◐ Podloga: ' + (U && U.show === false ? 'skrivena' : 'vidljiva'); if (t.textContent !== tx) t.textContent = tx; }
  /* ⋯ → Datoteke: uz „Spremi / kopija / otvori” */
  const pf = $('putFiles'); if (pf && !$('uvozNacrt2')) { const c = document.createElement('button'); c.id = 'uvozNacrt2'; c.type = 'button'; c.textContent = '📐 Uvezi nacrt (DXF, sken)'; c.title = b ? b.title : ''; c.onclick = go; pf.after(c); }
}

/* ================= SKEN / FOTKA ================= */
async function openScan(file) {
  let src = null, pages = [], dpi = 0;
  if (/pdf$/i.test(file.name) || file.type === 'application/pdf') { const u8 = new Uint8Array(await file.arrayBuffer()); pages = C.pdfImages(u8).map(o => ({ blob: new Blob([o.bytes], { type: 'image/jpeg' }), w: o.w, h: o.h, dpi: o.dpi })); if (!pages.length) { alert('U ovom PDF-u nema skenirane slike (vjerojatno je izvezen iz CAD-a). Pošalji ga kao DXF ili sliku.'); return; } }
  else pages = [{ blob: file, w: 0, h: 0, dpi: 0 }];
  S = { kind: 'scan', file: file.name, pages, page: 0, corners: null, scale: null, color: null };
  wiz('Uvoz skena ili fotke', file.name, ['Stranica', 'Kutovi', 'Mjerilo', 'Zidovi']); scanPage();
}
function loadImg(blob) { return new Promise((res, rej) => { const u = URL.createObjectURL(blob), im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = u; }); }
async function scanPage() {
  setStep(0); const P = $('uvPanel');
  if (S.pages.length === 1) { await usePage(0); return; }
  P.innerHTML = '<h3>Koja stranica?</h3><div class="tl-note">Dokument ima ' + S.pages.length + ' stranice. Odaberi tlocrt koji uvoziš (ostale možeš poslije u drugu etažu).</div>' + S.pages.map((p, i) => '<div class="uv-pl' + (i === S.page ? ' on' : '') + '" data-pg="' + i + '"><span class="ck">' + (i === S.page ? '✓' : '') + '</span><div><b>Stranica ' + (i + 1) + '</b><small>' + (p.w ? p.w + ' × ' + p.h + ' px' : '') + (p.dpi ? ' · ' + p.dpi + ' dpi' : '') + '</small></div></div>').join('') + '<div class="tl-actions sticky" style="margin-top:14px"><button type="button" class="tl-btn primary" id="uvNext" style="width:100%">Dalje ›</button></div>';
  const show = async i => { S.page = i; const im = await loadImg(S.pages[i].blob); S.imgEl = im; fit([0, -im.naturalHeight, im.naturalWidth, 0], 20); S.paint = c => paintImg(c); draw(); P.querySelectorAll('[data-pg]').forEach(b => { const on = +b.dataset.pg === i; b.classList.toggle('on', on); b.querySelector('.ck').textContent = on ? '✓' : ''; }); };
  P.querySelectorAll('[data-pg]').forEach(b => b.onclick = () => show(+b.dataset.pg)); $('uvNext').onclick = () => usePage(S.page); show(S.page);
}
function paintImg(c, im) { im = im || S.imgEl; if (!im) return; const a = scr(0, 0); c.imageSmoothingEnabled = true; c.drawImage(im, a[0], a[1], im.naturalWidth * S.V.s, im.naturalHeight * S.V.s); }
/* slika u „svijetu”: x desno, y dolje = −y (crtamo s scr(x, −y)) */
async function usePage(i) { S.page = i; const pg = S.pages[i]; S.imgEl = await loadImg(pg.blob); S.dpi = pg.dpi; const im = S.imgEl, W = im.naturalWidth, H = im.naturalHeight;
  if (!S.corners) S.corners = [[0, 0], [W, 0], [W, H], [0, H]]; scanCorners(); }
function scanCorners() {
  setStep(1); const im = S.imgEl, W = im.naturalWidth, H = im.naturalHeight; fit([0, -H, W, 0], 24);
  let drag = -1; const hit = q => { let bi = -1, bd = 40 / S.V.s; S.corners.forEach((p, k) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < bd) { bd = d; bi = k; } }); return bi; };
  S.paint = c => { paintImg(c); c.save(); c.strokeStyle = '#e2c08a'; c.lineWidth = 2.5; c.beginPath(); S.corners.forEach((p, k) => { const a = scr(p[0], -p[1]); k ? c.lineTo(a[0], a[1]) : c.moveTo(a[0], a[1]); }); c.closePath(); c.stroke(); S.corners.forEach(p => { const a = scr(p[0], -p[1]); c.beginPath(); c.arc(a[0], a[1], 11, 0, 7); c.fillStyle = '#e2c08a'; c.fill(); c.lineWidth = 2; c.strokeStyle = '#23292f'; c.stroke(); }); c.restore(); };
  S.drag = (e, mv) => { const cv = $('uvCv'), r = cv.getBoundingClientRect(), q = inv(e.clientX - r.left, e.clientY - r.top); q[1] = -q[1]; if (!mv) { drag = -1; return false; } if (drag < 0) drag = hit(q); if (drag < 0) return false; S.corners[drag] = [Math.max(0, Math.min(W, q[0])), Math.max(0, Math.min(H, q[1]))]; draw(); return true; };
  S.tap = null;
  const P = $('uvPanel'); P.innerHTML = '<h3>Kutovi tlocrta</h3><div class="tl-note">Povuci 4 žute točke na kutove lista (ili okvira tlocrta) – aplikacija ispravi kosu fotku. Za sken koji je već ravan samo nastavi.</div>' +
    '<div class="uv-seg"><button type="button" class="tl-chip" id="uvFull">Cijela slika</button></div>' +
    '<div class="tl-actions sticky" style="margin-top:14px;display:flex;gap:8px">' + (S.pages.length > 1 ? '<button type="button" class="tl-btn" id="uvBack" style="flex:1">‹ Natrag</button>' : '') + '<button type="button" class="tl-btn primary" id="uvNext" style="flex:1.6">Dalje: mjerilo ›</button></div>';
  $('uvFull').onclick = () => { S.corners = [[0, 0], [W, 0], [W, H], [0, H]]; draw(); }; if ($('uvBack')) $('uvBack').onclick = scanPage;
  $('uvNext').onclick = () => { S.drag = null; rectify(); scanScale(); }; draw();
}
/* homografija: 4 kuta → pravokutnik; nova slika na platnu */
function homog(src, dst) { const A = [], b = []; for (let k = 0; k < 4; k++) { const [x, y] = src[k], [u, v] = dst[k]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u); A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v); }
  const n = 8, M = A.map((r, i) => r.concat([b[i]])); for (let c = 0; c < n; c++) { let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]]; for (let r = 0; r < n; r++) { if (r === c) continue; const f = M[r][c] / M[c][c]; for (let k = c; k <= n; k++) M[r][k] -= f * M[c][k]; } }
  const h = M.map((r, i) => r[n] / r[i]); return [h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7], 1]; }
function rectify() {
  const im = S.imgEl, W = im.naturalWidth, H = im.naturalHeight, Q = S.corners; const full = Q[0][0] === 0 && Q[0][1] === 0 && Q[1][0] === W && Q[2][1] === H && Q[3][0] === 0 && Q[1][1] === 0 && Q[2][0] === W && Q[3][1] === H;
  const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]); const w = Math.round(Math.max(d(Q[0], Q[1]), d(Q[3], Q[2]))), h = Math.round(Math.max(d(Q[0], Q[3]), d(Q[1], Q[2])));
  const sc = Math.min(1, 2600 / Math.max(w, h)), OW = Math.round(w * sc), OH = Math.round(h * sc);
  const src = document.createElement('canvas'); src.width = W; src.height = H; const sx = src.getContext('2d'); sx.drawImage(im, 0, 0); const sd = sx.getImageData(0, 0, W, H).data;
  const out = document.createElement('canvas'); out.width = OW; out.height = OH; const ox = out.getContext('2d'), od = ox.createImageData(OW, OH);
  if (full && sc === 1) { od.data.set(sd); } else { const Hm = homog([[0, 0], [OW, 0], [OW, OH], [0, OH]], Q); for (let y = 0; y < OH; y++) for (let x = 0; x < OW; x++) { const z = Hm[6] * x + Hm[7] * y + 1, u = (Hm[0] * x + Hm[1] * y + Hm[2]) / z, v = (Hm[3] * x + Hm[4] * y + Hm[5]) / z; const o = (y * OW + x) * 4; if (u < 0 || v < 0 || u >= W - 1 || v >= H - 1) { od.data[o] = od.data[o + 1] = od.data[o + 2] = 255; od.data[o + 3] = 255; continue; } const x0 = u | 0, y0 = v | 0, fx = u - x0, fy = v - y0, s00 = (y0 * W + x0) * 4, s10 = s00 + 4, s01 = s00 + W * 4, s11 = s01 + 4; /* dvolinearno – crte ostaju glatke */
    for (let c = 0; c < 3; c++) od.data[o + c] = (sd[s00 + c] * (1 - fx) + sd[s10 + c] * fx) * (1 - fy) + (sd[s01 + c] * (1 - fx) + sd[s11 + c] * fx) * fy; od.data[o + 3] = 255; } }
  ox.putImageData(od, 0, 0); S.rc = out; S.rcData = od; S.rcScale = sc * (full ? 1 : 1);
  const im2 = new Image(); im2.src = out.toDataURL('image/jpeg', 0.85); S.imgEl = im2; S.rcW = OW; S.rcH = OH;
  // dpi skenera vrijedi samo za cijelu, neispravljenu stranicu
  S.dpiOk = full && sc === 1 && S.dpi > 0;
}
function scanScale() {
  setStep(2); const W = S.rcW, H = S.rcH; fit([0, -H, W, 0], 24); S.pts = S.pts || [];
  S.paint = c => { paintImg(c); c.save(); c.strokeStyle = '#d97706'; c.fillStyle = '#d97706'; c.lineWidth = 2.5; if (S.pts.length === 2) { const a = scr(S.pts[0][0], -S.pts[0][1]), b = scr(S.pts[1][0], -S.pts[1][1]); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } S.pts.forEach(p => { const a = scr(p[0], -p[1]); c.beginPath(); c.arc(a[0], a[1], 7, 0, 7); c.fill(); c.beginPath(); c.moveTo(a[0] - 16, a[1]); c.lineTo(a[0] + 16, a[1]); c.moveTo(a[0], a[1] - 16); c.lineTo(a[0], a[1] + 16); c.stroke(); }); c.restore(); };
  S.tap = q => { const p = [q[0], -q[1]]; if (S.pts.length >= 2) S.pts = []; S.pts.push(p); draw(); render(); }; S.drag = null;
  const render = () => { const P = $('uvPanel'); const L = S.pts.length === 2 ? Math.hypot(S.pts[0][0] - S.pts[1][0], S.pts[0][1] - S.pts[1][1]) : 0;
    P.innerHTML = '<h3>Mjerilo</h3>' + (S.dpiOk ? '<div class="tl-note">Sken ima ' + S.dpi + ' dpi. Ako je nacrt u mjerilu, odaberi ga:</div><div class="uv-seg">' + [50, 100, 200].map(m => '<button type="button" class="tl-chip' + (S.mj === m ? ' on' : '') + '" data-m="' + m + '">1:' + m + '</button>').join('') + '</div><div class="tl-note" style="margin-top:8px">Ili kao kod fotke:</div>' : '') +
      '<div class="tl-note">Dodirni dva kraja jedne poznate mjere (npr. ukupna kota zgrade) i upiši koliko je u cm. Što dulja mjera, to točnije.</div>' +
      '<div class="tl-field" style="margin-top:8px">Duljina između točaka (cm)<input id="uvLen" inputmode="decimal" value="' + (S.len || '') + '" placeholder="npr. 1263"' + (L ? '' : ' disabled') + '></div>' +
      (S.cmPx ? '<div class="uv-kv"><span>1 piksel</span><b>' + S.cmPx.toFixed(2).replace('.', ',') + ' cm</b></div>' : '') +
      '<div class="tl-actions sticky" style="margin-top:14px;display:flex;gap:8px"><button type="button" class="tl-btn" id="uvBack" style="flex:1">‹ Natrag</button><button type="button" class="tl-btn primary" id="uvNext" style="flex:1.6"' + (S.cmPx ? '' : ' disabled') + '>Dalje: zidovi ›</button></div>';
    P.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { S.mj = +b.dataset.m; S.cmPx = 2.54 / S.dpi * S.mj; S.len = ''; render(); });
    const li = $('uvLen'); if (li) li.oninput = () => { const v = parseFloat(String(li.value).replace(',', '.')); S.len = li.value; if (v > 0 && L > 0) { S.cmPx = v / L; S.mj = 0; } const nx = $('uvNext'); if (nx) nx.disabled = !S.cmPx; const kv = P.querySelector('.uv-kv b'); if (kv && S.cmPx) kv.textContent = S.cmPx.toFixed(2).replace('.', ',') + ' cm'; };
    $('uvBack').onclick = () => { S.imgEl = null; usePage(S.page); }; $('uvNext').onclick = () => { if (S.cmPx) scanWalls(); }; };
  render(); draw();
}
/* zidovi: dodir na crtu zida → boja crte → maska → crte → zidovi (jezgra, isto kao za DXF) */
function scanWalls() {
  setStep(3); const W = S.rcW, H = S.rcH; fit([0, -H, W, 0], 24); S.sens = S.sens || 1;
  const run = () => { if (!S.color) return; const d = S.rcData.data, M = C.scanMask(d, W, H, S.color, S.sens); S.segs = C.scanSegs(M, W, H, Math.max(8, Math.round(10 / S.cmPx)));
    const X = C.analyzeScan(S.segs, W, H, S.cmPx, { ink: C.scanInk(d, W, H, 2), ink1: C.scanInk(d, W, H, 1) }); const sk = C.toSketch(X, { k: K, kote: false }); S.res = { X, sk }; };
  S.paint = c => { paintImg(c); if (S.res) { const X = S.res.X, f = S.cmPx; c.save(); c.lineCap = 'round';
      const P = (w, u, v) => { const r = w.k * Math.PI / 180, x = u * Math.cos(r) - v * Math.sin(r), y = u * Math.sin(r) + v * Math.cos(r), q = X.R([x, y], X.theta); return scr(q[0] / f, -(H - q[1] / f)); };
      c.strokeStyle = 'rgba(35,41,47,.85)'; for (const w of X.walls) { const a = P(w, w.u0, w.v), b = P(w, w.u1, w.v); c.lineWidth = Math.max(2, w.t / f * S.V.s * 0.45); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
      for (const o of X.ops) { if (o.type === 'prolaz') continue; const a = P(o, o.u0, o.v), b = P(o, o.u1, o.v); c.strokeStyle = o.type === 'vrata' ? '#d97706' : '#15803d'; c.lineWidth = Math.max(4, o.t / f * S.V.s * 0.7); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
      c.restore(); } };
  S.tap = q => { const col = C.scanPick(S.rcData.data, W, H, q[0], -q[1], Math.min(40, 14 / Math.max(0.1, S.V.s))); if (!col) { toastT('Tu nema crte – dodirni točno crtu zida.'); return; } S.color = col; render(true); };
  const render = (go) => { const P = $('uvPanel'), X = S.res && S.res.X; const nP = X ? X.ops.filter(o => o.type === 'prozor').length : 0, nV = X ? X.ops.filter(o => o.type === 'vrata').length : 0;
    P.innerHTML = '<h3>Zidovi</h3><div class="tl-note">Dodirni crtu zida na slici. Aplikacija uzme njezinu boju i nađe sve zidove te boje (kote, tekst i namještaj druge boje preskače).</div>' +
    (S.color ? '<div class="uv-kv"><span>Boja zida</span><b><i style="display:inline-block;width:22px;height:22px;border-radius:4px;vertical-align:middle;border:1px solid #c9ced3;background:rgb(' + S.color.join(',') + ')"></i></b></div>' +
      '<div class="uv-kv"><span>Osjetljivost</span><div class="uv-seg">' + [[0.7, 'Manja'], [1, 'Srednja'], [1.4, 'Veća']].map(([t, l]) => '<button type="button" class="tl-chip' + (S.sens === t ? ' on' : '') + '" data-t="' + t + '">' + l + '</button>').join('') + '</div></div>' : '') +
    (X ? '<div class="uv-kv"><span>Zidovi</span><b>' + X.walls.length + '</b></div><div class="uv-kv"><span>Prozori</span><b>' + nP + '</b></div><div class="uv-kv"><span>Vrata i otvori</span><b>' + nV + '</b></div>' : '') +
    '<label class="tl-check" style="margin-top:12px"><input type="checkbox" id="uvPod2"' + (S.podImg !== false ? ' checked' : '') + '> Sken ostaje kao podloga ispod skice</label>' +
    '<div class="tl-note" style="margin-top:8px">S papira dobiješ zidove i podlogu. Prozore i vrata provjeri, a mjere upisuješ na terenu – brojeve sa skena aplikacija ne čita.</div>' +
    '<div class="tl-actions sticky" style="margin-top:14px;display:flex;gap:8px"><button type="button" class="tl-btn" id="uvBack" style="flex:1">‹ Natrag</button><button type="button" class="tl-btn primary" id="uvGo" style="flex:1.6"' + (X && X.walls.length ? '' : ' disabled') + '>Nacrtaj skicu</button></div>';
    P.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { S.sens = +b.dataset.t; render(true); });
    $('uvPod2').onchange = e => { S.podImg = e.target.checked; };
    $('uvBack').onclick = () => { S.res = null; S.color = null; scanScale(); };
    $('uvGo').onclick = () => { if (!S.res) return; const sk = S.res.sk; sk.pod = null; sk.ops = (sk.ops || []).filter(o => o.t !== 'prolaz'); if (S.podImg !== false) sk.img = scanImgPlacement(sk); S.kote = false; S.pod = false; apply([{ name: '', sk }], { src: S.file }); };
    if (go && S.color) { P.querySelector('h3').textContent = 'Tražim zidove…'; setTimeout(() => { try { run(); } catch (e) { S.res = null; } render(false); draw(); }, 30); } };
  render(false); draw();
}
function toastT(t) { try { TR().toast(t); } catch (e) { alert(t); } }
/* sken ispod skice: piksel slike → skica (afino; isto kao toSketch: zakret θ, ishodište, y prema dolje) */
function scanImgPlacement(sk) { const X = S.res.X, f = S.cmPx, W = S.rcW, H = S.rcH, o = sk.org; if (!o) return null;
  const toS = (px, py) => { const q = X.R([px * f, (H - py) * f], -X.theta); return [(q[0] - o.x0) * K, (o.y1 - q[1]) * K]; };
  const sc = Math.min(1, 1800 / Math.max(W, H)), p0 = toS(0, 0), px1 = toS(1 / sc, 0), py1 = toS(0, 1 / sc); let src = '';
  try { const cv = document.createElement('canvas'); cv.width = Math.round(W * sc); cv.height = Math.round(H * sc); cv.getContext('2d').drawImage(S.rc, 0, 0, cv.width, cv.height); src = cv.toDataURL('image/jpeg', 0.72); } catch (e) { return null; }
  return { src, m: [px1[0] - p0[0], px1[1] - p0[1], py1[0] - p0[0], py1[1] - p0[1], p0[0], p0[1]], op: 0.4 }; }

/* ================= pokretanje ================= */
function init() { css(); hookDraw(); hookTyped(); setInterval(() => { addButton(); hookCount(); }, 1500); addButton(); }
window.IzmjeraUvoz = { open: pickFile, openDxf, openScan, unchecked, apply, stOf, _st: () => S };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else setTimeout(init, 0);
})();
