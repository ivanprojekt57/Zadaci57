/* v3.35: 📓 Bilježnica sastanka – papir na kvadratiće za pisanje olovkom (samo tablet).
   Stranice, tri boje + marker, gumica, fotke, zaglavlje (datum, s kim), veza na upit/projekt/zadatak,
   zaokruži → rukopis u tekst (u upit ili u zadatak), PDF svih stranica.
   Podaci: popis u localStorage, stranice u datoteci aplikacije (bilj-<id>), fotke kao i fotke izmjere. */
(function () {
'use strict';
const LS_IX = 'izmjera-biljeznice', LS_D = 'izmjera-bilj-', PW = 1000, PH = 1414, GRID = 1000 / 42; /* A4: 210 mm / 5 mm */
const COL = { k: '#1f2937', b: '#1d4ed8', r: '#dc2626', m: 'rgba(250,204,21,.45)' };
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pad = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const addD = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-' + pad(x.getDate()); };
const DAN = ['nedjelja', 'ponedjeljak', 'utorak', 'srijeda', 'četvrtak', 'petak', 'subota'];
const dTxt = d => { if (!d) return ''; const x = new Date(d + 'T12:00:00'); return DAN[x.getDay()] + ' ' + x.getDate() + '. ' + (x.getMonth() + 1) + '. ' + x.getFullYear() + '.'; };
const nat = () => !!(window.AndroidApp && window.AndroidApp.saveProject);
const R = () => window.IzmjeraRegistar || null;
const H = () => window.IzmjeraKartice || {};
const toast = m => { try { if (window.AndroidApp && AndroidApp.toast) { AndroidApp.toast(m); return; } } catch (e) { } let t = $('bjToast'); if (!t) { t = document.createElement('div'); t.id = 'bjToast'; t.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:#23292f;color:#fff;padding:10px 16px;border-radius:8px;font:700 15px Arial;z-index:9600'; document.body.appendChild(t); } t.textContent = m; t.style.display = ''; clearTimeout(t._t); t._t = setTimeout(() => t.style.display = 'none', 2600); };
const on = () => !!(window.AndroidApp || localStorage.getItem('izmjera-bilj-test'));

/* ---------- spremanje ---------- */
function ix() { try { return JSON.parse(localStorage.getItem(LS_IX) || '[]'); } catch (e) { return []; } }
function setIx(a) { try { localStorage.setItem(LS_IX, JSON.stringify(a)); } catch (e) { } }
function load(id) { let d = null; try { const n = window.AndroidApp && AndroidApp.loadProject ? AndroidApp.loadProject('bilj-' + id) : ''; if (n) d = JSON.parse(n); } catch (e) { }
  if (!d) try { d = JSON.parse(localStorage.getItem(LS_D + id) || 'null'); } catch (e) { } return d; }
function save(nb) { nb.mod = Date.now(); const raw = JSON.stringify(nb); if (nat()) { try { AndroidApp.saveProject('bilj-' + nb.id, raw); } catch (e) { } try { localStorage.removeItem(LS_D + nb.id); } catch (e) { } } else { try { localStorage.setItem(LS_D + nb.id, raw); } catch (e) { toast('⚠ Nema mjesta za spremanje bilježnice'); } }
  const a = ix().filter(x => x.id !== nb.id); a.unshift({ id: nb.id, t: nb.t, at: nb.at, mod: nb.mod, rid: nb.rid || '', tid: nb.tid || '', n: nb.pages.length, d: (nb.head || {}).d || '', ko: (nb.head || {}).ko || '', adr: (nb.head || {}).adr || '' }); setIx(a); }
function del(id) { setIx(ix().filter(x => x.id !== id)); try { localStorage.removeItem(LS_D + id); } catch (e) { } try { if (window.AndroidApp && AndroidApp.deleteProject) AndroidApp.deleteProject('bilj-' + id); } catch (e) { } }
function encS(p) { let o = '', lx = 0, ly = 0; for (let i = 0; i < p.length; i += 2) { const x = Math.round(p[i] * 2), y = Math.round(p[i + 1] * 2); o += (i ? ',' : '') + (x - lx) + ',' + (y - ly); lx = x; ly = y; } return o; }
function decS(s) { const a = String(s || '').split(',').map(Number), o = []; let x = 0, y = 0; for (let i = 0; i + 1 < a.length; i += 2) { x += a[i]; y += a[i + 1]; o.push(x / 2, y / 2); } return o; }
function simplify(p, tol) { if (p.length <= 4) return p; const pts = []; for (let i = 0; i < p.length; i += 2) pts.push([p[i], p[i + 1]]); const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const st = [[0, pts.length - 1]]; while (st.length) { const [a, b] = st.pop(); let md = 0, mi = -1; const [ax, ay] = pts[a], [bx, by] = pts[b], dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1;
    for (let i = a + 1; i < b; i++) { const d = Math.abs((pts[i][0] - ax) * dy - (pts[i][1] - ay) * dx) / L; if (d > md) { md = d; mi = i; } } if (md > tol && mi > 0) { keep[mi] = 1; st.push([a, mi], [mi, b]); } }
  const o = []; pts.forEach((q, i) => { if (keep[i]) o.push(Math.round(q[0] * 2) / 2, Math.round(q[1] * 2) / 2); }); return o; }
const newNb = o => Object.assign({ id: 'b' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t: 'Sastanak', at: Date.now(), mod: Date.now(), rid: '', tid: '', head: { d: today(), h: pad(new Date().getHours()) + ':' + pad(new Date().getMinutes()), ko: '', adr: '' }, pages: [{ s: [], f: [] }] }, o || {});
const itName = it => it ? [it.broj, [it.inv, it.opis].filter(Boolean).join(' – ')].filter(Boolean).join(' ') || 'Projekt' : '';

/* ---------- crtanje stranice ---------- */
const IMG = {};
function img(id, cb) { if (IMG[id]) return IMG[id].complete ? IMG[id] : null; let src = ''; try { src = window.IzmjeraFoto ? IzmjeraFoto.get(id) : ''; } catch (e) { } if (!src) return null; const im = new Image(); im.onload = () => cb && cb(); im.src = src; IMG[id] = im; return null; }
function drawPage(ctx, nb, pi, k, redraw, sel) { const pg = nb.pages[pi]; ctx.save(); ctx.setTransform(k, 0, 0, k, 0, 0); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, PW, PH);
  ctx.lineWidth = 0.8; ctx.strokeStyle = '#d6e4f0'; ctx.beginPath(); for (let x = GRID; x < PW; x += GRID) { ctx.moveTo(x, 0); ctx.lineTo(x, PH); } for (let y = GRID; y < PH; y += GRID) { ctx.moveTo(0, y); ctx.lineTo(PW, y); } ctx.stroke();
  if (pi === 0) { const h = nb.head || {}; ctx.fillStyle = '#23292f'; ctx.font = '700 26px Arial'; ctx.fillText((nb.t || 'Sastanak') + (h.d ? ' · ' + dTxt(h.d) : '') + (h.h ? ' ' + h.h : ''), GRID * 2, GRID * 2.2); ctx.font = '600 20px Arial'; ctx.fillStyle = '#5b646d'; const l2 = [h.ko, h.adr].filter(Boolean).join(' · '); if (l2) ctx.fillText(l2, GRID * 2, GRID * 3.4); ctx.strokeStyle = '#e2c08a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(GRID * 2, GRID * 4); ctx.lineTo(PW - GRID * 2, GRID * 4); ctx.stroke(); }
  for (const f of pg.f || []) { const im = img(f.id, redraw); if (im) ctx.drawImage(im, f.x, f.y, f.w, f.h); else { ctx.fillStyle = '#eef2f5'; ctx.fillRect(f.x, f.y, f.w, f.h); ctx.fillStyle = '#69727b'; ctx.font = '600 20px Arial'; ctx.fillText('📷 fotka', f.x + 14, f.y + 34); } if (sel && sel.f && sel.f.includes(f)) { ctx.strokeStyle = '#2563eb'; ctx.lineWidth = 3; ctx.setLineDash([10, 6]); ctx.strokeRect(f.x, f.y, f.w, f.h); ctx.setLineDash([]); } }
  const draw = s => { const p = s._p || (s._p = decS(s.p)); if (p.length < 2) return; ctx.strokeStyle = sel && sel.s && sel.s.includes(s) ? '#2563eb' : COL[s.c] || COL.k; ctx.lineWidth = s.c === 'm' ? 22 : (s.w || 2.6); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(p[0], p[1]);
    if (p.length === 2) ctx.lineTo(p[0] + 0.1, p[1]); for (let i = 2; i < p.length - 2; i += 2) { const mx = (p[i] + p[i + 2]) / 2, my = (p[i + 1] + p[i + 3]) / 2; ctx.quadraticCurveTo(p[i], p[i + 1], mx, my); } if (p.length > 2) ctx.lineTo(p[p.length - 2], p[p.length - 1]); ctx.stroke(); };
  (pg.s || []).filter(s => s.c === 'm').forEach(draw); (pg.s || []).filter(s => s.c !== 'm').forEach(draw);
  ctx.restore(); }

/* ---------- prepoznavanje rukopisa (ML Kit na tabletu) ---------- */
const INK = { cb: {}, seq: 0 };
function inkRun(strokes) { return new Promise(res => { if (!(window.AndroidApp && AndroidApp.recognizeInk)) { res([]); return; }
  const I = window.IzmjeraInk = window.IzmjeraInk || {}; if (!I._bj) { const o = I.result; I.result = (id, json) => { if (INK.cb[id]) { const f = INK.cb[id]; delete INK.cb[id]; let a = []; try { a = JSON.parse(json || '[]'); } catch (e) { } f(Array.isArray(a) ? a : []); return; } if (o) o.call(I, id, json); }; I._bj = 1; }
  const id = 'bj' + (++INK.seq); INK.cb[id] = res; setTimeout(() => { if (INK.cb[id]) { delete INK.cb[id]; res([]); } }, 15000);
  try { AndroidApp.recognizeInk(id, JSON.stringify(strokes)); } catch (e) { delete INK.cb[id]; res([]); } }); }

/* ---------- urednik ---------- */
let E = null;
function css() { if ($('bjCss')) return; const s = document.createElement('style'); s.id = 'bjCss'; s.textContent = `
#bjOv{position:fixed;inset:0;z-index:9000;background:#e7e9eb;display:flex;flex-direction:column;font:15px Arial;color:#23292f}
#bjOv .tb{display:flex;align-items:center;gap:6px;background:#23292f;padding:8px 10px;flex-wrap:wrap}
#bjOv .tb button,#bjOv .tb .chip{border:1.5px solid #5b646d;background:transparent;color:#fff;border-radius:6px;padding:8px 9px;font:700 15px Arial;white-space:nowrap}
#bjOv .tb button.on{background:#e2c08a;border-color:#e2c08a;color:#23292f}#bjOv .tb .sep{width:1px;height:28px;background:#5b646d;margin:0 3px}
#bjOv .tb input{background:#2f363d;border:1.5px solid #5b646d;color:#fff;border-radius:6px;padding:8px 10px;font:700 16px Arial;width:150px}
#bjOv .tb .dot{width:22px;height:22px;border-radius:50%;display:inline-block;vertical-align:-5px;box-shadow:0 0 0 2px #ffffffaa}
#bjSc{flex:1;overflow:auto;padding:18px 0 60px;touch-action:none}#bjSc canvas{display:block;margin:0 auto;box-shadow:0 2px 12px #0003;touch-action:none}
#bjOv .pg{color:#e1e4e7;font:700 15px Arial;padding:0 4px}
.bjSh{position:fixed;inset:0;z-index:9500;background:#0007;display:flex;align-items:center;justify-content:center}.bjSh>div{background:#fff;border-radius:10px;padding:16px;max-width:560px;width:calc(100% - 40px);max-height:86vh;overflow:auto;font:15px Arial;color:#23292f}
.bjSh h3{margin:0 0 10px;font:800 18px Arial}.bjSh .row{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.bjSh button{border:1.5px solid #23292f;background:#fff;border-radius:6px;padding:9px 12px;font:700 15px Arial}.bjSh button.p{background:#e2c08a;border-color:#e2c08a}.bjSh input{width:100%;box-sizing:border-box;border:1.5px solid #cfd4d8;border-radius:6px;padding:10px;font:600 16px Arial}
.bjSh .it{display:flex;gap:8px;align-items:center;border-bottom:1px solid #eceef0;padding:9px 2px;cursor:pointer}.bjSh .it b{flex:1}.bjSh small{color:#69727b}
#bjMenu{position:fixed;z-index:9200;background:#23292f;border-radius:8px;padding:6px;display:flex;gap:6px;box-shadow:0 4px 16px #0005}#bjMenu button{border:0;background:#2f363d;color:#fff;border-radius:6px;padding:9px 12px;font:700 15px Arial}#bjMenu button.p{background:#e2c08a;color:#23292f}`; document.head.appendChild(s); }
function sheet(html) { css(); const d = document.createElement('div'); d.className = 'bjSh'; d.innerHTML = '<div>' + html + '</div>'; d.onclick = e => { if (e.target === d) d.remove(); }; document.body.appendChild(d); return d; }

function open(nb) { css(); if (E) close(); try { if (window.AndroidApp && AndroidApp.prepareInk) AndroidApp.prepareInk(); } catch (e) { }
  E = { nb, pi: 0, tool: 'pen', col: 'k', undo: [], redo: [], sel: null };
  const ov = document.createElement('div'); ov.id = 'bjOv'; document.body.appendChild(ov); ov.innerHTML = '<div class="tb" id="bjTb"></div><div id="bjSc"><canvas id="bjCv"></canvas></div>';
  bar(); size(); bindCanvas(); addEventListener('resize', size); }
function close() { if (!E) return; save(E.nb); { const nb0 = E.nb; setTimeout(() => { backup(nb0).catch(() => { }); }, 400); } removeEventListener('resize', size); const ov = $('bjOv'); if (ov) ov.remove(); const m = $('bjMenu'); if (m) m.remove(); const cb = E.onClose; E = null; try { H().render && H().render(); } catch (e) { } if (cb) cb(); }
function linkName() { const r = R(), it = E.nb.rid && r && r.item(E.nb.rid); return it ? itName(it) : ''; }
function bar() { const tb = $('bjTb'), nb = E.nb, T = (k, l, t) => '<button type="button" data-t="' + k + '" class="' + (E.tool === k && (k !== 'pen' || true) ? 'on' : '') + '" title="' + t + '">' + l + '</button>';
  const C = (k, t) => '<button type="button" data-c="' + k + '" class="' + (E.tool === 'pen' && E.col === k ? 'on' : '') + '" title="' + t + '"><span class="dot" style="background:' + COL[k] + '"></span></button>';
  const ln = linkName();
  tb.innerHTML = '<button type="button" data-a="x" title="Zatvori i spremi">✕</button><input id="bjT" value="' + esc(nb.t) + '" placeholder="Naslov">' + '<span class="chip" data-a="link" style="cursor:pointer;border-color:' + (ln ? '#e2c08a' : '#5b646d') + ';max-width:210px;overflow:hidden;text-overflow:ellipsis">🔗 ' + esc(ln || 'Poveži s upitom') + '</span><span class="sep"></span>' +
    C('k', 'Crna') + C('b', 'Plava') + C('r', 'Crvena') + T('marker', '🖍', 'Žuti marker') + T('eraser', '⌫', 'Gumica') + T('lasso', '◯ Označi', 'Zaokruži rukopis ili fotku') + T('move', '✋', 'Pomakni ili povećaj fotku') + '<span class="sep"></span>' +
    '<button type="button" data-a="undo" title="Poništi">↶</button><button type="button" data-a="redo" title="Vrati">↷</button><button type="button" data-a="foto" title="Fotka">📷</button><span class="sep"></span>' +
    '<button type="button" data-a="prev">‹</button><span class="pg">' + (E.pi + 1) + ' / ' + nb.pages.length + '</span><button type="button" data-a="next">›</button><button type="button" data-a="add" title="Nova stranica">＋ Str.</button><button type="button" data-a="pdf">📄 PDF</button><button type="button" data-a="more">⋯</button>';
  tb.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { E.tool = 'pen'; E.col = b.dataset.c; clearSel(); bar(); });
  tb.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { E.tool = b.dataset.t; clearSel(); bar(); });
  tb.querySelectorAll('[data-a]').forEach(b => b.onclick = () => act(b.dataset.a));
  $('bjT').onchange = e => { nb.t = e.target.value.trim() || 'Sastanak'; save(nb); paint(); }; }
function act(a) { const nb = E.nb;
  if (a === 'x') return close();
  if (a === 'undo' || a === 'redo') { const from = a === 'undo' ? E.undo : E.redo, to = a === 'undo' ? E.redo : E.undo, op = from.pop(); if (!op) return; const pg = nb.pages[op.pi];
    const rev = a === 'undo'; if (op.k === 'add') { if (rev) pg[op.w] = pg[op.w].filter(z => !op.o.includes(z)); else pg[op.w].push(...op.o); } else if (op.k === 'del') { if (rev) pg[op.w].push(...op.o); else pg[op.w] = pg[op.w].filter(z => !op.o.includes(z)); } else if (op.k === 'mv') { const v = rev ? op.a : op.b; Object.assign(op.o, v); }
    to.push(op); if (E.pi !== op.pi) { E.pi = op.pi; bar(); } save(nb); paint(); return; }
  if (a === 'prev' || a === 'next') { const n = E.pi + (a === 'prev' ? -1 : 1); if (n < 0 || n >= nb.pages.length) return; E.pi = n; clearSel(); bar(); paint(); $('bjSc').scrollTop = 0; return; }
  if (a === 'add') { nb.pages.splice(E.pi + 1, 0, { s: [], f: [] }); E.pi++; save(nb); bar(); paint(); $('bjSc').scrollTop = 0; return; }
  if (a === 'pdf') return pdf(nb);
  if (a === 'foto') return foto();
  if (a === 'link') return linkPick();
  if (a === 'more') { const h = nb.head || {}, d = sheet('<h3>Bilježnica</h3><label>Datum<input id="bjHd" type="date" value="' + esc(h.d || '') + '"></label><label>Sat<input id="bjHh" type="time" value="' + esc(h.h || '') + '"></label><label>S kim<input id="bjHk" value="' + esc(h.ko || '') + '" placeholder="npr. Ivan Horvat – kuća Zaprešić"></label><label>Adresa<input id="bjHa" value="' + esc(h.adr || '') + '"></label><div class="row"><button class="p" data-b="ok">Spremi</button><button data-b="delpg">🗑 Obriši ovu stranicu</button><button data-b="del" style="color:#b91c1c">🗑 Obriši bilježnicu</button></div>');
    d.querySelector('[data-b="ok"]').onclick = () => { nb.head = { d: $('bjHd').value, h: $('bjHh').value, ko: $('bjHk').value.trim(), adr: $('bjHa').value.trim() }; save(nb); d.remove(); paint(); };
    d.querySelector('[data-b="delpg"]').onclick = () => { if (nb.pages.length < 2) { toast('Bilježnica ima samo jednu stranicu'); return; } if (!confirm('Obrisati stranicu ' + (E.pi + 1) + '?')) return; nb.pages.splice(E.pi, 1); E.pi = Math.min(E.pi, nb.pages.length - 1); E.undo = []; E.redo = []; save(nb); d.remove(); bar(); paint(); };
    d.querySelector('[data-b="del"]').onclick = () => { if (!confirm('Trajno obrisati bilježnicu „' + nb.t + '”?')) return; d.remove(); const id = nb.id; E.onClose = null; close(); del(id); toast('Bilježnica obrisana'); }; } }
let cv, cx, K = 1;
function size() { if (!E) return; cv = $('bjCv'); const sc = $('bjSc'), w = Math.min(sc.clientWidth - 24, 1100), dpr = window.devicePixelRatio || 1; K = w / PW; cv.style.width = w + 'px'; cv.style.height = Math.round(w * PH / PW) + 'px'; cv.width = Math.round(w * dpr); cv.height = Math.round(w * PH / PW * dpr); cx = cv.getContext('2d'); paint(); }
function paint() { if (!E || !cx) return; const dpr = window.devicePixelRatio || 1; drawPage(cx, E.nb, E.pi, K * dpr, paint, E.sel); }
const pt = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / K, y: (e.clientY - r.top) / K }; };
function clearSel() { E.sel = null; const m = $('bjMenu'); if (m) m.remove(); }
function bindCanvas() { const sc = $('bjSc'); let cur = null, penAt = 0, pan = null;
  sc.addEventListener('pointerdown', e => { if (e.target !== cv) { if (e.pointerType === 'touch') pan = { y: e.clientY, t: sc.scrollTop, id: e.pointerId }; return; }
    if (e.pointerType === 'touch') { if (Date.now() - penAt < 700) return; pan = { y: e.clientY, t: sc.scrollTop, id: e.pointerId }; return; }
    penAt = Date.now(); e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (er) { } const p = pt(e), pg = E.nb.pages[E.pi]; let tool = E.tool; if (e.buttons & 32) tool = 'eraser';
    if (E.sel && tool !== 'lasso') clearSel();
    if (tool === 'move') { const f = [...(pg.f || [])].reverse().find(f => p.x >= f.x - 20 && p.x <= f.x + f.w + 20 && p.y >= f.y - 20 && p.y <= f.y + f.h + 20); if (!f) return; const rz = Math.hypot(p.x - (f.x + f.w), p.y - (f.y + f.h)) < 50; cur = { k: 'mv', f, rz, p0: p, a: { x: f.x, y: f.y, w: f.w, h: f.h } }; return; }
    if (tool === 'eraser') { cur = { k: 'er', del: [] }; erase(p, cur); return; }
    cur = { k: tool === 'lasso' ? 'la' : 'pen', p: [p.x, p.y], c: tool === 'marker' ? 'm' : E.col }; if (tool === 'lasso') clearSel(); }, { passive: false });
  sc.addEventListener('pointermove', e => { if (pan && e.pointerId === pan.id) { sc.scrollTop = pan.t - (e.clientY - pan.y); return; } if (!cur || e.pointerType === 'touch') return; penAt = Date.now(); const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const q of ev) { const p = pt(q); if (cur.k === 'er') erase(p, cur); else if (cur.k === 'mv') { const f = cur.f; if (cur.rz) { const w = Math.max(80, cur.a.w + (p.x - cur.p0.x)); f.w = w; f.h = cur.a.h * w / cur.a.w; } else { f.x = cur.a.x + p.x - cur.p0.x; f.y = cur.a.y + p.y - cur.p0.y; } }
      else { const n = cur.p.length, lx = cur.p[n - 2], ly = cur.p[n - 1]; if (Math.hypot(p.x - lx, p.y - ly) < 0.6) continue; cur.p.push(p.x, p.y); const dpr = window.devicePixelRatio || 1; cx.save(); cx.setTransform(K * dpr, 0, 0, K * dpr, 0, 0); cx.lineCap = 'round'; cx.lineJoin = 'round';
        if (cur.k === 'la') { cx.setLineDash([8, 6]); cx.strokeStyle = '#2563eb'; cx.lineWidth = 2; } else { cx.strokeStyle = COL[cur.c]; cx.lineWidth = cur.c === 'm' ? 22 : 2.6; } cx.beginPath(); cx.moveTo(lx, ly); cx.lineTo(p.x, p.y); cx.stroke(); cx.restore(); } }
    if (cur.k === 'mv') paint(); });
  const up = e => { if (pan && e.pointerId === pan.id) { pan = null; return; } if (!cur || e.pointerType === 'touch') return; const c = cur; cur = null; const nb = E.nb, pg = nb.pages[E.pi];
    if (c.k === 'pen') { const s = { c: c.c, p: '' }; const sp = simplify(c.p, c.c === 'm' ? 1.5 : 0.7); s.p = encS(sp); s._p = decS(s.p); pg.s.push(s); E.undo.push({ k: 'add', pi: E.pi, w: 's', o: [s] }); E.redo = []; save(nb); paint(); }
    else if (c.k === 'er') { if (c.del.length) { E.undo.push({ k: 'del', pi: E.pi, w: 's', o: c.del }); E.redo = []; save(nb); } }
    else if (c.k === 'mv') { E.undo.push({ k: 'mv', pi: E.pi, o: c.f, a: c.a, b: { x: c.f.x, y: c.f.y, w: c.f.w, h: c.f.h } }); E.redo = []; save(nb); paint(); }
    else if (c.k === 'la') lasso(c.p); };
  sc.addEventListener('pointerup', up); sc.addEventListener('pointercancel', up); }
function erase(p, cur) { const pg = E.nb.pages[E.pi], r = 12; const hit = pg.s.filter(s => { const q = s._p || (s._p = decS(s.p)); for (let i = 0; i < q.length; i += 2) if (Math.abs(q[i] - p.x) < r + (s.c === 'm' ? 10 : 0) && Math.abs(q[i + 1] - p.y) < r + (s.c === 'm' ? 10 : 0)) return true; for (let i = 2; i < q.length; i += 2) { const ax = q[i - 2], ay = q[i - 1], bx = q[i], by = q[i + 1], dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p.x - ax) * dx + (p.y - ay) * dy) / L2)); if (Math.hypot(ax + t * dx - p.x, ay + t * dy - p.y) < r) return true; } return false; });
  if (hit.length) { pg.s = pg.s.filter(s => !hit.includes(s)); cur.del.push(...hit); paint(); } }
function inPoly(x, y, P) { let c = false; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) { const xi = P[i], yi = P[i + 1], xj = P[j], yj = P[j + 1]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
function lasso(P) { const pg = E.nb.pages[E.pi]; if (P.length < 8) { paint(); return; }
  const s = pg.s.filter(st => { const q = st._p || (st._p = decS(st.p)); let n = 0; for (let i = 0; i < q.length; i += 2) if (inPoly(q[i], q[i + 1], P)) n++; return n >= Math.max(1, q.length / 2 * 0.6); }), f = (pg.f || []).filter(o => inPoly(o.x + o.w / 2, o.y + o.h / 2, P));
  if (!s.length && !f.length) { paint(); toast('Unutra nema ničega – zaokruži rukopis ili fotku'); return; }
  E.sel = { s, f }; paint(); let x0 = 1e9, y1 = -1e9, x1 = -1e9; for (let i = 0; i < P.length; i += 2) { x0 = Math.min(x0, P[i]); x1 = Math.max(x1, P[i]); y1 = Math.max(y1, P[i + 1]); }
  const r = cv.getBoundingClientRect(), m = document.createElement('div'); m.id = 'bjMenu'; m.innerHTML = (s.length ? '<button class="p" data-m="txt">🔤 U tekst / upit</button><button data-m="zad">✅ U zadatak</button>' : '') + '<button data-m="del">🗑 Obriši</button><button data-m="x">✕</button>'; document.body.appendChild(m);
  m.style.left = Math.max(8, Math.min(innerWidth - m.offsetWidth - 8, r.left + x0 * K)) + 'px'; m.style.top = Math.min(innerHeight - 60, r.top + y1 * K + 10) + 'px';
  m.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const k = b.dataset.m, sel = E.sel; m.remove(); if (k === 'x') { clearSel(); paint(); return; }
    if (k === 'del') { pg.s = pg.s.filter(z => !sel.s.includes(z)); pg.f = (pg.f || []).filter(z => !sel.f.includes(z)); if (sel.s.length) E.undo.push({ k: 'del', pi: E.pi, w: 's', o: sel.s }); if (sel.f.length) E.undo.push({ k: 'del', pi: E.pi, w: 'f', o: sel.f }); E.redo = []; E.sel = null; save(E.nb); paint(); return; }
    recog(sel.s).then(c => { E.sel = null; paint(); if (k === 'txt') toUpit(c); else toZad(c); }); }); }
function recog(ss) { const st = [...ss].sort((a, b) => { const qa = a._p, qb = b._p; return (Math.round(qa[1] / 40) - Math.round(qb[1] / 40)) || qa[0] - qb[0]; }).map(s => s._p.map(v => Math.round(v * 10) / 10)); if (!(window.AndroidApp && AndroidApp.recognizeInk)) return Promise.resolve([]); toast('🔤 Čitam rukopis…'); return inkRun(st); }
const cands = (c, id) => c.length > 1 ? '<div class="row">' + c.slice(0, 5).map(t => '<button data-cd="' + esc(t) + '" data-for="' + id + '">' + esc(t) + '</button>').join('') + '</div>' : '';
const bindC = d => d.querySelectorAll('[data-cd]').forEach(b => b.onclick = () => { $(b.dataset.for).value = b.dataset.cd; });
const F_UP = [['tel', '📞 Telefon'], ['mail', '✉ E-mail'], ['adresa', '📍 Adresa'], ['iznos', '€ Iznos'], ['inv', '👤 Investitor'], ['opis', '🏠 Opis'], ['nap', '📝 Bilješke']];
function toUpit(c) { const r = R(), it = E.nb.rid && r && r.item(E.nb.rid);
  const d = sheet('<h3>Rukopis u tekst</h3><input id="bjRt" value="' + esc(c[0] || '') + '" placeholder="' + (window.AndroidApp && AndroidApp.recognizeInk ? 'Nije prepoznato – upiši' : 'Upiši tekst') + '">' + cands(c, 'bjRt') +
    (it ? '<p style="margin:10px 0 4px">Upiši u <b>' + esc(itName(it)) + '</b> kao:</p><div class="row">' + F_UP.map(([k, l]) => '<button data-f="' + k + '">' + l + '</button>').join('') + '</div>' : '<p style="margin:10px 0 4px">Bilježnica nije povezana s upitom.</p><div class="row"><button class="p" data-b="link">🔗 Poveži / novi upit</button></div>') + '<div class="row"><button data-b="copy">Kopiraj</button><button data-b="x">Zatvori</button></div>'); bindC(d);
  d.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { const k = b.dataset.f, v = $('bjRt').value.trim(); if (!v) return; const x = r.item(E.nb.rid); if (!x) return;
    if (k === 'tel') x.tel = v.replace(/[^\d+ /-]/g, '').trim(); else if (k === 'iznos') { const n = parseFloat(v.replace(/[^\d,.-]/g, '').replace(/\.(?=\d{3}\b)/g, '').replace(',', '.')); if (!isFinite(n)) { toast('Iznos nije broj'); return; } x.iznos = n; } else if (k === 'nap') x.nap = [x.nap, v].filter(Boolean).join('\n'); else x[k] = v;
    r.saveItem(x); d.remove(); toast('✓ Upisano: ' + (F_UP.find(f => f[0] === k) || [, k])[1].replace(/^\S+ /, '')); bar(); });
  const lb = d.querySelector('[data-b="link"]'); if (lb) lb.onclick = () => { d.remove(); linkPick(() => toUpit(c)); };
  d.querySelector('[data-b="copy"]').onclick = () => { try { navigator.clipboard.writeText($('bjRt').value); toast('Kopirano'); } catch (e) { } };
  d.querySelector('[data-b="x"]').onclick = () => d.remove(); }
function toZad(c) { const t0 = today(), D = [['Danas', t0], ['Sutra', addD(t0, 1)], ['Za 2 dana', addD(t0, 2)], ['Za tjedan', addD(t0, 7)], ['Bez datuma', '']]; let dd = addD(t0, 1);
  const r = R(), it = E.nb.rid && r && r.item(E.nb.rid);
  const d = sheet('<h3>Rukopis u zadatak</h3><input id="bjZt" value="' + esc(c[0] || '') + '" placeholder="Što treba napraviti">' + cands(c, 'bjZt') + '<div class="row" id="bjZd">' + D.map(([l, v]) => '<button data-d="' + v + '" class="' + (v === dd ? 'p' : '') + '">' + l + '</button>').join('') + '</div><label>Sat (po želji)<input id="bjZh" type="time"></label>' +
    (it ? '<p style="margin:8px 0"><small>Zadatak se veže uz: ' + esc(itName(it)) + '</small></p>' : '') + '<div class="row"><button class="p" data-b="ok">✅ Dodaj zadatak</button><button data-b="x">Odustani</button></div>'); bindC(d);
  d.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { dd = b.dataset.d; d.querySelectorAll('[data-d]').forEach(q => q.classList.toggle('p', q === b)); });
  d.querySelector('[data-b="x"]').onclick = () => d.remove();
  d.querySelector('[data-b="ok"]').onclick = () => { const t = $('bjZt').value.trim(); if (!t) { toast('Upiši zadatak'); return; } const h = H(); if (!h.zSave) { toast('Zadaci nisu dostupni'); return; }
    const x = { id: h.zid(), t, v: h.guessV ? h.guessV(t) : 'ostalo', d: dd, h: /^\d\d:\d\d$/.test($('bjZh').value) ? $('bjZh').value : '', b: it ? (it.broj || it.id) : '', n: 'iz bilježnice „' + E.nb.t + '”', done: false }; h.zSave(x); d.remove(); toast('✅ Zadatak dodan: ' + t); }; }
function linkPick(after, nb0) { const NB = nb0 || E.nb, SET = nb0 ? rid => { const r1 = R(), it = r1 && r1.item(rid); NB.rid = rid; if (it) { const h = NB.head = NB.head || {}; if (!h.ko) h.ko = [it.inv, it.opis].filter(Boolean).join(' – '); if (!h.adr && it.adresa) h.adr = it.adresa; } save(NB); toast('🔗 Povezano: ' + (it ? itName(it) : '')); } : setLink; /* v3.37: i iz popisa bilježnica */
  const r = R(), L = r && r.on && r.on() ? r.items().filter(it => !/Račun poslan|Obavljeno|Odbijeno/.test(it.status || '')).sort((a, b) => (b.mod || 0) - (a.mod || 0)) : [];
  const d = sheet('<h3>Poveži bilježnicu</h3><input id="bjLq" placeholder="Traži upit ili projekt…"><div class="row"><button class="p" data-b="new">＋ Novi upit iz bilježnice</button>' + (NB.rid ? '<button data-b="un">Ukloni vezu</button>' : '') + '</div><div id="bjLl"></div>');
  const list = () => { const q = $('bjLq').value.toLowerCase().trim(), A = L.filter(it => !q || itName(it).toLowerCase().includes(q) || String(it.adresa || '').toLowerCase().includes(q)).slice(0, 40);
    $('bjLl').innerHTML = A.length ? A.map(it => '<div class="it" data-id="' + esc(it.id) + '"><b>' + esc(itName(it)) + '</b><small>' + esc(it.status || '') + '</small></div>').join('') : '<p><small>' + (L.length ? 'Ništa ne odgovara.' : 'Registar nije povezan ili je prazan.') + '</small></p>';
    $('bjLl').querySelectorAll('[data-id]').forEach(x => x.onclick = () => { SET(x.dataset.id); d.remove(); if (after) after(); }); };
  $('bjLq').oninput = list; list();
  d.querySelector('[data-b="new"]').onclick = () => { if (!r || !r.saveItem) { toast('Registar nije povezan'); return; } const h = NB.head || {}, parts = String(h.ko || NB.t || '').split(/\s+[–-]\s+/), it = { id: r.newId(), broj: '', inv: parts[0] || '', opis: parts.slice(1).join(' – '), adresa: h.adr || '', vrsta: [], status: 'Treba ponuda', fod: today() }; r.saveItem(it); SET(it.id); d.remove(); toast('📁 Novi upit napravljen – dopuni ga poslije u Projektima'); if (after) after(); };
  const un = d.querySelector('[data-b="un"]'); if (un) un.onclick = () => { NB.rid = ''; save(NB); if (!nb0) bar(); d.remove(); if (nb0 && after) after(); }; }
function setLink(rid) { const r = R(), it = r && r.item(rid); E.nb.rid = rid; if (it) { const h = E.nb.head = E.nb.head || {}; if (!h.ko) h.ko = [it.inv, it.opis].filter(Boolean).join(' – '); if (!h.adr && it.adresa) h.adr = it.adresa; } save(E.nb); bar(); paint(); toast('🔗 Povezano: ' + itName(it)); }
function foto() { const id = 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), d = sheet('<h3>Fotka u bilježnicu</h3><div class="row"><button class="p" data-m="camera">📷 Kamera</button><button data-m="gallery">🖼 Galerija</button><button data-m="x">Odustani</button></div>');
  const place = () => { const src = window.IzmjeraFoto ? IzmjeraFoto.get(id) : ''; if (!src || !E) return; const im = new Image(); im.onload = () => { const pg = E.nb.pages[E.pi], sc = $('bjSc'), w = 560, h = w * im.naturalHeight / Math.max(1, im.naturalWidth), y = Math.max(GRID * 5, Math.min(PH - h - 20, sc.scrollTop / K + 60)), f = { id, x: (PW - w) / 2, y, w, h }; (pg.f = pg.f || []).push(f); IMG[id] = im; E.undo.push({ k: 'add', pi: E.pi, w: 'f', o: [f] }); E.redo = []; save(E.nb); paint(); toast('📷 Fotka dodana – ✋ je pomiče i povećava'); }; im.src = src; };
  d.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { d.remove(); const mode = b.dataset.m; if (mode === 'x') return;
    if (window.AndroidApp && AndroidApp.takePhoto && window.IzmjeraFoto) { IzmjeraFoto.pending = { id, cb: place }; AndroidApp.takePhoto(id, mode); return; }
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; if (mode === 'camera') inp.setAttribute('capture', 'environment');
    inp.onchange = async () => { const fl = inp.files && inp.files[0]; if (!fl) return; try { const dd = await window.IzmjeraPdf.imageToJpeg(fl); localStorage.setItem('izmjera-foto-' + id, dd); place(); } catch (e) { toast(e.message || String(e)); } }; inp.click(); }); }
async function pdf(nb) { const P = window.IzmjeraPdf; if (!P) { toast('PDF nije dostupan'); return; } toast('📄 Slažem PDF…'); const by = await pdfBytes(nb); P.save(by, P.fileName('Biljeznica ' + (nb.t || '') + ' ' + ((nb.head || {}).d || '')) + '.pdf'); }
async function pdfBytes(nb) { const P = window.IzmjeraPdf;
  const ids = new Set(nb.pages.flatMap(p => (p.f || []).map(f => f.id))); await Promise.all([...ids].map(id => new Promise(res => { const im = img(id, res); if (im || !IMG[id]) res(); setTimeout(res, 3000); })));
  const doc = new P.Doc(), W = 595.28, Hh = 841.89, c = document.createElement('canvas'); c.width = 1240; c.height = Math.round(1240 * PH / PW); const g = c.getContext('2d');
  nb.pages.forEach((p, i) => { drawPage(g, nb, i, c.width / PW, null, null); const im = doc.jpeg(c.toDataURL('image/jpeg', 0.85)); if (!im) return; doc.page(W, Hh, 'q ' + P.f(W) + ' 0 0 ' + P.f(Hh) + ' 0 0 cm ' + im.name + ' Do Q\n'); });
  return doc.bytes(); }
/* v3.38: kopija bilježnice (PDF) pri zatvaranju – u mapu projekta na Disku (ako je povezana s projektom iz registra) i u stalnu mapu na tabletu; samo ako se nešto promijenilo */
function hsh(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return String(h); }
async function backup(nb) { const A = window.AndroidApp, S = window.IzmjeraSpremi, r = R(), it = nb.rid && r && r.item(nb.rid), loc = !!(A && A.saveToFolder && S && S.folder() && S.cfg().auto), broj = it && it.broj ? it.broj : '';
  if (!loc && !broj) return; if (!(nb.pages || []).some(p => (p.s || []).length || (p.f || []).length || (p.tx || []).length)) return; const h = hsh(JSON.stringify([nb.t, nb.head, nb.pages, nb.rid])); if (h === nb.bkH) return;
  const by = await pdfBytes(nb), b64 = S ? S.b64(by) : '', name = (S ? S.clean : (x => x))('Bilježnica ' + (nb.t || 'sastanak') + ' ' + ((nb.head || {}).d || '')) + '.pdf'; if (!b64) return;
  if (broj) try { r.upload(name, 'application/pdf', b64, { broj, quiet: true }); } catch (e) { }
  if (loc) { const lz = it && r.linkedIzm ? r.linkedIzm(it.id) : null, sub = S.cfg().sub === 'nema' ? '' : S.clean(lz ? lz.name : 'Bilježnice'); try { A.saveToFolder(sub, name, 'application/pdf', b64); } catch (e) { } }
  nb.bkH = h; const m0 = nb.mod; save(nb); nb.mod = m0; }

/* ---------- popis, okvir u projektu, otvaranje iz zadatka ---------- */
function thumb(nb) { const c = document.createElement('canvas'); c.width = 120; c.height = Math.round(120 * PH / PW); drawPage(c.getContext('2d'), nb, 0, c.width / PW, null, null); return c.toDataURL('image/png'); }
function rowH(x) { const r = R(), it = x.rid && r && r.item(x.rid); return '<div class="it" data-bo="' + esc(x.id) + '"><span style="font-size:22px">📓</span><b>' + esc(x.t || 'Sastanak') + '<br><small>' + esc(dTxt(x.d) || '') + ' · ' + x.n + ' str.' + (it ? ' · 🔗 ' + esc(itName(it)) : '') + '</small></b><span style="color:#69727b">›</span></div>'; }
function list() { css(); const A = ix(), d = sheet('<h3>📓 Bilježnice sastanaka</h3><div class="row"><button class="p" data-b="new">＋ Nova bilježnica</button></div>' + (A.length ? A.map(rowH).join('') : '<p><small>Još nema bilježnica. Otvori novu ili je pokreni iz zadatka Sastanak (✍ Bilježnica) ili iz kartice projekta.</small></p>'));
  d.querySelector('[data-b="new"]').onclick = () => { d.remove(); const nb = newNb(); save(nb); open(nb); };
  d.querySelectorAll('[data-bo]').forEach(x => x.onclick = () => { d.remove(); openId(x.dataset.bo); }); }
function openId(id) { const nb = load(id); if (!nb) { toast('Bilježnica nije pronađena'); return; } (nb.pages || []).forEach(p => { p.s = p.s || []; p.f = p.f || []; }); open(nb); }
function openForTask(tid) { const h = H(), z = h.zGet ? h.zGet().find(q => q.id === tid) : null; const ex = ix().find(x => x.tid === tid); if (ex) return openId(ex.id);
  const r = R(); let rid = ''; if (z && z.b && r && r.items) { const it = r.items().find(it => it.broj === z.b || it.id === z.b); if (it) rid = it.id; }
  const it = rid && r.item(rid), nb = newNb({ t: z ? String(z.t || 'Sastanak').replace(/^📅\s*/, '') : 'Sastanak', tid, rid, head: { d: (z && z.d) || today(), h: (z && z.h) || '', ko: it ? [it.inv, it.opis].filter(Boolean).join(' – ') : (z && z.ime) || '', adr: (z && z.adr) || (it && it.adresa) || '' } }); save(nb); open(nb); }
function openForItem(rid) { const r = R(), it = r && r.item(rid), nb = newNb({ rid, t: 'Sastanak' + (it && it.inv ? ' – ' + it.inv : ''), head: { d: today(), h: pad(new Date().getHours()) + ':' + pad(new Date().getMinutes()), ko: it ? [it.inv, it.opis].filter(Boolean).join(' – ') : '', adr: it ? it.adresa || '' : '' } }); save(nb); open(nb); }
function boxHtml(rid) { if (!on()) return ''; const A = ix().filter(x => x.rid === rid); return '<div class="ip-box" id="bjBox"><div class="h">📓 Bilježnice sastanka' + (A.length ? ' · ' + A.length : '') + '</div>' + A.map(x => '<div data-bo="' + esc(x.id) + '" style="display:flex;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid #eceef0;cursor:pointer"><span>📓</span><b style="flex:1;font-size:14px">' + esc(x.t) + '</b><small style="color:#69727b">' + esc(dTxt(x.d).replace(/^\S+ /, '')) + ' · ' + x.n + ' str.</small></div>').join('') + '<button type="button" data-bn="1" style="margin-top:8px;border:1.5px solid #23292f;background:#fff;border-radius:6px;padding:7px 12px;font:700 14px Arial">＋ Nova bilježnica</button></div>'; }
function bind(root, rid, onOpen) { if (!root) return; root.querySelectorAll('#bjBox [data-bo]').forEach(x => x.onclick = () => { if (onOpen) onOpen(); openId(x.dataset.bo); }); const b = root.querySelector('#bjBox [data-bn]'); if (b) b.onclick = () => { if (onOpen) onOpen(); openForItem(rid); }; }

function nova() { const nb = newNb(); save(nb); open(nb); } /* v3.37: kartica Bilježnice na početnom zaslonu */
function linkId(id, after) { const nb = load(id); if (!nb) { toast('Bilježnica nije pronađena'); return; } linkPick(after, nb); }
function delId(id) { del(id); }
window.IzmjeraBilj = { on, list, open: openId, openForTask, openForItem, boxHtml, bind, ix, thumb, nova, linkId, delId, _load: load };
})();
