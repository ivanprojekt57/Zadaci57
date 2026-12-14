/* Izmjera 57 — v3.45: 📏 kote na fotografiji
   Povučeš crtu po slici (prstom ili olovkom) i daš joj mjeru – brojčanikom ili laserom.
   Crte se spremaju uz fotku (o.kote: a, b u omjeru 0–1 širine/visine slike, t = mjera),
   vide se u pregledu fotke, u PDF-u skice i na JPG-u s kotama u mapi projekta. */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = v => String(Math.round(v * 10) / 10).replace('.', ',');
const ORANGE = '#f97316';
let ED = null;
const toast = m => { try { if (window.IzmjeraTeren && IzmjeraTeren.toast) { IzmjeraTeren.toast(m); return; } } catch (e) { } alert(m); };

/* ---------- crtanje kota (zajedničko: uređivač i JPG) ---------- */
function drawKote(g, kote, W, H, px, sel) {
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  (kote || []).forEach((k, i) => { if (!k || !k.a || !k.b) return; const ax = k.a.x * W, ay = k.a.y * H, bx = k.b.x * W, by = k.b.y * H, dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, tk = 9 * px, on = i === sel;
    g.strokeStyle = '#fff'; g.lineWidth = 6 * px; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); for (const [x, y] of [[ax, ay], [bx, by]]) { g.moveTo(x + nx * tk, y + ny * tk); g.lineTo(x - nx * tk, y - ny * tk); } g.stroke();
    g.strokeStyle = on ? '#2563eb' : ORANGE; g.lineWidth = 3 * px; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); for (const [x, y] of [[ax, ay], [bx, by]]) { g.moveTo(x + nx * tk, y + ny * tk); g.lineTo(x - nx * tk, y - ny * tk); } g.stroke();
    const t = k.t ? String(k.t) : '?', fs = 18 * px; g.font = '700 ' + fs + 'px Arial'; const tw = g.measureText(t).width, mx = (ax + bx) / 2, my = (ay + by) / 2, pad = 4 * px, bw = tw + 2 * pad, bh = fs + 2 * pad;
    g.fillStyle = on ? '#2563eb' : (k.t ? '#fff' : ORANGE); g.strokeStyle = on ? '#2563eb' : ORANGE; g.lineWidth = 2 * px; rr(g, mx - bw / 2, my - bh / 2, bw, bh, 5 * px); g.fill(); g.stroke();
    g.fillStyle = on || !k.t ? '#fff' : '#9a3412'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, mx, my + px); });
  g.restore();
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath(); }

/* ---------- pregled fotke: SVG preko slike (postotci – ne ovisi o veličini) ---------- */
function svg(o) {
  const K = (o && o.kote || []).filter(k => k && k.a && k.b); if (!K.length) return '';
  const P = v => (Math.round(v * 10000) / 100) + '%';
  return '<svg class="fk-svg" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible">' + K.map(k => {
    const mx = (k.a.x + k.b.x) / 2, my = (k.a.y + k.b.y) / 2, t = esc(k.t || '?');
    return '<line x1="' + P(k.a.x) + '" y1="' + P(k.a.y) + '" x2="' + P(k.b.x) + '" y2="' + P(k.b.y) + '" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' +
      '<line x1="' + P(k.a.x) + '" y1="' + P(k.a.y) + '" x2="' + P(k.b.x) + '" y2="' + P(k.b.y) + '" stroke="' + ORANGE + '" stroke-width="2.5" stroke-linecap="round"/>' +
      '<circle cx="' + P(k.a.x) + '" cy="' + P(k.a.y) + '" r="3.5" fill="' + ORANGE + '" stroke="#fff"/><circle cx="' + P(k.b.x) + '" cy="' + P(k.b.y) + '" r="3.5" fill="' + ORANGE + '" stroke="#fff"/>' +
      '<text x="' + P(mx) + '" y="' + P(my) + '" text-anchor="middle" dominant-baseline="central" font-family="Arial" font-weight="700" font-size="15" fill="#9a3412" stroke="#fff" stroke-width="4" paint-order="stroke">' + t + '</text>';
  }).join('') + '</svg>';
}

/* ---------- PDF: crte i brojevi preko slike (x0, y0 = donji lijevi kut slike na stranici) ---------- */
function pdf(o, x0, y0, iw, ih, f, P) {
  const K = (o && o.kote || []).filter(k => k && k.a && k.b); if (!K.length) return ''; let c = 'q 1 J 1 j\n';
  const X = u => x0 + u * iw, Y = v => y0 + (1 - v) * ih;
  for (const k of K) { const ax = X(k.a.x), ay = Y(k.a.y), bx = X(k.b.x), by = Y(k.b.y), dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L * 3.2, ny = dx / L * 3.2;
    const seg = w => f(w) + ' w ' + f(ax) + ' ' + f(ay) + ' m ' + f(bx) + ' ' + f(by) + ' l ' + f(ax + nx) + ' ' + f(ay + ny) + ' m ' + f(ax - nx) + ' ' + f(ay - ny) + ' l ' + f(bx + nx) + ' ' + f(by + ny) + ' m ' + f(bx - nx) + ' ' + f(by - ny) + ' l S\n';
    c += '1 1 1 RG ' + seg(3) + '0.976 0.451 0.086 RG ' + seg(1.4);
    const t = String(k.t || '?'), sz = 9, tw = (P.textW ? P.textW(t) : t.length * 0.55) * sz, mx = (ax + bx) / 2, my = (ay + by) / 2, pw = tw + 5, ph = sz + 4;
    c += '1 1 1 rg 0.976 0.451 0.086 RG 0.8 w ' + f(mx - pw / 2) + ' ' + f(my - ph / 2) + ' ' + f(pw) + ' ' + f(ph) + ' re B\n0.604 0.204 0.071 rg\n' + P.text(t, mx - tw / 2, my - sz * 0.35, sz, { bold: true }); }
  return c + 'Q\n';
}

/* ---------- JPG s kotama (za mapu projekta) ---------- */
function render(dataUrl, kote) { return new Promise((res, rej) => { const im = new Image(); im.onload = () => { try { const W = im.naturalWidth, H = im.naturalHeight, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); g.drawImage(im, 0, 0); drawKote(g, kote, W, H, Math.max(1, Math.max(W, H) / 900)); res(cv.toDataURL('image/jpeg', 0.88)); } catch (e) { rej(e); } }; im.onerror = () => rej(new Error('Slika se ne može učitati.')); im.src = dataUrl; }); }
function sig(o) { return JSON.stringify((o && o.kote) || []); }

/* ---------- uređivač ---------- */
const CSS = '#fkOv{position:fixed;inset:0;z-index:90;background:#0f172a;display:flex;flex-direction:column;font:15px Arial;color:#fff;touch-action:none;user-select:none;-webkit-user-select:none}' +
  '#fkOv .fk-top{display:flex;align-items:center;gap:8px;padding:8px 10px;background:#102b52}#fkOv .fk-top b{font-size:16px}#fkOv .fk-top span{flex:1;color:#cbd5e1;font-size:13px}' +
  '#fkOv button{min-height:44px;padding:6px 14px;border-radius:10px;border:1px solid #475569;background:#1e293b;color:#fff;font:700 15px Arial}#fkOv button.pri{background:#f97316;border-color:#f97316}' +
  '#fkOv .fk-wrap{flex:1;position:relative;overflow:hidden}#fkOv canvas{position:absolute;inset:0;width:100%;height:100%}' +
  '#fkPad{position:absolute;right:10px;bottom:10px;width:300px;background:#fff;color:#102b52;border-radius:14px;padding:10px;box-shadow:0 8px 24px #0008}#fkPad[hidden]{display:none}' +
  '#fkPad .fk-v{font:800 28px Arial;text-align:right;border:2px solid #f97316;border-radius:10px;padding:4px 10px;min-height:38px;margin-bottom:8px}' +
  '#fkPad .fk-k{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}#fkPad .fk-k button,#fkPad .fk-r button{background:#f8fafc;color:#102b52;border-color:#b8cde5;font:800 20px Arial;min-height:46px}' +
  '#fkPad .fk-r{display:flex;gap:6px;margin-top:8px}#fkPad .fk-r button{flex:1;font:700 15px Arial}#fkPad .fk-r button.pri{background:#102b52;color:#fff;border-color:#102b52}#fkPad .fk-h{font-size:12px;color:#64748b;margin:-2px 0 6px}';
function open(o, onDone) {
  const data = window.IzmjeraFoto && IzmjeraFoto.get(o.id); if (!data) { alert('Slika nije pronađena na ovom uređaju.'); return; }
  if (!$('fkCss')) { const st = document.createElement('style'); st.id = 'fkCss'; st.textContent = CSS; document.head.appendChild(st); }
  close(false);
  const ov = document.createElement('div'); ov.id = 'fkOv';
  ov.innerHTML = '<div class="fk-top"><b>📏 Kote na fotki ' + esc(o.n || '') + '</b><span id="fkHint">Povuci crtu po slici, pa upiši mjeru (ili izmjeri laserom). Dva prsta: povećaj i pomakni.</span><button data-a="undo" title="Poništi zadnju crtu">↶</button><button data-a="done" class="pri">✓ Gotovo</button></div>' +
    '<div class="fk-wrap"><canvas id="fkCv"></canvas><div id="fkPad" hidden><div class="fk-h" id="fkPadH">Mjera ove crte (cm)</div><div class="fk-v" id="fkVal"> </div><div class="fk-k">' + ['7', '8', '9', '4', '5', '6', '1', '2', '3', ',', '0', '⌫'].map(k => '<button data-k="' + k + '">' + k + '</button>').join('') + '</div><div class="fk-r"><button data-a="del">🗑 Obriši</button><button data-a="ok" class="pri">✓ Upiši</button></div></div></div>';
  document.body.appendChild(ov);
  const im = new Image(); ED = { o, im, kote: JSON.parse(JSON.stringify(o.kote || [])), sel: -1, draft: null, val: '', view: null, ptrs: new Map(), onDone, ov };
  im.onload = () => { fit(); paint(); }; im.src = data;
  const cv = $('fkCv');
  window.addEventListener('resize', onResize);
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  ov.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; if (k === '⌫') ED.val = ED.val.slice(0, -1); else ED.val += k; padShow(); });
  ov.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const a = b.dataset.a;
    if (a === 'done') { close(true); return; }
    if (a === 'undo') { if (ED.draft) { ED.draft = null; ED.sel = -1; } else ED.kote.pop(); padHide(); paint(); return; }
    if (a === 'del') { if (ED.sel >= 0 && !ED.draft) ED.kote.splice(ED.sel, 1); ED.draft = null; ED.sel = -1; padHide(); paint(); return; }
    if (a === 'ok') commit(); });
}
function onResize() { if (ED) { fit(); paint(); } }
function fit() { const cv = $('fkCv'); if (!cv || !ED) return; const r = cv.getBoundingClientRect(), dpr = window.devicePixelRatio || 1; cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr); ED.dpr = dpr;
  const W = ED.im.naturalWidth || 1, H = ED.im.naturalHeight || 1, k = Math.min(r.width / W, r.height / H) * 0.96; ED.view = { k, ox: (r.width - W * k) / 2, oy: (r.height - H * k) / 2 }; }
const toImg = (x, y) => { const v = ED.view, W = ED.im.naturalWidth, H = ED.im.naturalHeight; return { x: (x - v.ox) / v.k / W, y: (y - v.oy) / v.k / H }; };
const toScr = p => { const v = ED.view, W = ED.im.naturalWidth, H = ED.im.naturalHeight; return { x: v.ox + p.x * W * v.k, y: v.oy + p.y * H * v.k }; };
function paint() {
  const cv = $('fkCv'); if (!cv || !ED || !ED.view) return; const g = cv.getContext('2d'), v = ED.view, W = ED.im.naturalWidth, H = ED.im.naturalHeight;
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0f172a'; g.fillRect(0, 0, cv.width, cv.height);
  g.setTransform(ED.dpr * v.k, 0, 0, ED.dpr * v.k, ED.dpr * v.ox, ED.dpr * v.oy); g.drawImage(ED.im, 0, 0, W, H);
  const list = ED.kote.slice(); let sel = ED.sel; if (ED.draft) { list.push({ a: ED.draft.a, b: ED.draft.b, t: ED.val || '' }); sel = list.length - 1; }
  drawKote(g, list, W, H, 1 / v.k, sel);
  if (ED.loupe) { const R = 70, z = 2.5, s = toScr(ED.loupe), cw = cv.width / ED.dpr, left = !(s.x < 2 * R + 40 && s.y < 2 * R + 40), cx = left ? R + 12 : cw - R - 12, cy = R + 12; /* povećalo – da se vidi točan kut ispod prsta */
    g.setTransform(ED.dpr, 0, 0, ED.dpr, 0, 0); g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip(); g.fillStyle = '#0f172a'; g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    g.setTransform(ED.dpr * v.k * z, 0, 0, ED.dpr * v.k * z, ED.dpr * (cx + (v.ox - s.x) * z), ED.dpr * (cy + (v.oy - s.y) * z)); g.drawImage(ED.im, 0, 0, W, H); drawKote(g, list, W, H, 1 / (v.k * z), sel);
    g.restore(); g.setTransform(ED.dpr, 0, 0, ED.dpr, 0, 0); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke(); g.strokeStyle = ORANGE; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx - 10, cy); g.lineTo(cx + 10, cy); g.moveTo(cx, cy - 10); g.lineTo(cx, cy + 10); g.stroke(); }
}
function xy(e) { const r = $('fkCv').getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
function hitLabel(p) { const W = ED.im.naturalWidth, H = ED.im.naturalHeight; for (let i = ED.kote.length - 1; i >= 0; i--) { const k = ED.kote[i], a = toScr(k.a), b = toScr(k.b), m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; if (Math.hypot(p.x - m.x, p.y - m.y) < 26) return i;
  const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2)); if (Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy) < 12) return i; } return -1; }
function down(e) { if (!ED || !ED.view) return; e.preventDefault(); try { e.target.setPointerCapture(e.pointerId); } catch (x) { } ED.ptrs.set(e.pointerId, xy(e));
  if (ED.ptrs.size === 2) { ED.draft = null; ED.loupe = null; const [p1, p2] = [...ED.ptrs.values()]; ED.pinch = { d: Math.hypot(p2.x - p1.x, p2.y - p1.y), c: { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 }, v: Object.assign({}, ED.view) }; paint(); return; }
  if (ED.ptrs.size > 2) return; const p = xy(e), hi = hitLabel(p);
  if (hi >= 0 && !ED.draft) { ED.sel = hi; ED.val = String(ED.kote[hi].t || ''); ED.tap = { p, i: hi }; padShow('Mjera ove crte (cm) – ispravi ili obriši'); paint(); return; }
  if (ED.draft && !ED.draftDone) ED.draft = null;
  const a = toImg(p.x, p.y); if (a.x < 0 || a.y < 0 || a.x > 1 || a.y > 1) return; ED.sel = -1; ED.draftDone = false; ED.draft = { a, b: a, s: p }; ED.val = ''; padHide(); ED.loupe = a; paint(); }
function move(e) { if (!ED || !ED.ptrs.has(e.pointerId)) return; ED.ptrs.set(e.pointerId, xy(e));
  if (ED.pinch && ED.ptrs.size >= 2) { const [p1, p2] = [...ED.ptrs.values()], d = Math.hypot(p2.x - p1.x, p2.y - p1.y), c = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 }, P0 = ED.pinch, z = Math.max(0.3, Math.min(8, d / (P0.d || 1))), k = P0.v.k * z;
    ED.view = { k, ox: c.x - (P0.c.x - P0.v.ox) * z, oy: c.y - (P0.c.y - P0.v.oy) * z }; paint(); return; }
  if (!ED.draft || ED.draftDone) return; let p = xy(e); const s = ED.draft.s, dx = p.x - s.x, dy = p.y - s.y, ang = Math.abs(Math.atan2(dy, dx) * 180 / Math.PI);
  if (ang < 5 || ang > 175) p = { x: p.x, y: s.y }; else if (Math.abs(ang - 90) < 5) p = { x: s.x, y: p.y }; /* vodoravno/okomito se samo izravna */
  const b = toImg(p.x, p.y); ED.draft.b = { x: Math.max(0, Math.min(1, b.x)), y: Math.max(0, Math.min(1, b.y)) }; ED.loupe = ED.draft.b; paint(); }
function up(e) { if (!ED) return; ED.ptrs.delete(e.pointerId); if (ED.pinch) { if (ED.ptrs.size < 2) ED.pinch = null; return; }
  ED.loupe = null; if (ED.draft && !ED.draftDone) { const a = toScr(ED.draft.a), b = toScr(ED.draft.b); if (Math.hypot(b.x - a.x, b.y - a.y) < 14) { ED.draft = null; paint(); return; } ED.draftDone = true; ED.val = ''; padShow('Mjera ove crte (cm) – upiši ili izmjeri laserom'); }
  paint(); }
function padShow(h) { const p = $('fkPad'); if (!p) return; p.hidden = false; if (h) $('fkPadH').textContent = h; $('fkVal').textContent = ED.val || ' '; }
function padHide() { const p = $('fkPad'); if (p) p.hidden = true; }
function commit() { if (!ED) return; const v = String(ED.val || '').trim(); if (!/\d/.test(v)) { toast('Upiši mjeru.'); return; }
  if (ED.draft) { ED.kote.push({ a: rd(ED.draft.a), b: rd(ED.draft.b), t: v }); ED.draft = null; ED.draftDone = false; } else if (ED.sel >= 0) ED.kote[ED.sel].t = v;
  ED.sel = -1; ED.val = ''; padHide(); paint(); }
const rd = p => ({ x: Math.round(p.x * 10000) / 10000, y: Math.round(p.y * 10000) / 10000 });
function laser(cm) { if (!ED) return false; if (ED.draft && ED.draftDone || ED.sel >= 0) { ED.val = fmt(cm); commit(); return true; } toast('📡 ' + fmt(cm) + ' – najprije povuci crtu po slici.'); return true; }
function close(save) { const ov = $('fkOv'); if (!ov) { ED = null; return; } window.removeEventListener('resize', onResize); const e = ED; ov.remove(); ED = null;
  if (save && e) { if (e.draft && e.draftDone && /\d/.test(e.val)) e.kote.push({ a: rd(e.draft.a), b: rd(e.draft.b), t: e.val }); const ch = JSON.stringify(e.kote) !== JSON.stringify(e.o.kote || []);
    if (ch) { try { window.IzmjeraApp && IzmjeraApp.snapshot && IzmjeraApp.snapshot(); } catch (x) { } if (e.kote.length) e.o.kote = e.kote; else delete e.o.kote; try { window.IzmjeraApp && IzmjeraApp.save && IzmjeraApp.save(); } catch (x) { } }
    if (e.onDone) e.onDone(ch); } }
window.IzmjeraFotoK = { open, close, laser, svg, pdf, render, sig, has: o => !!(o && o.kote && o.kote.length), isOpen: () => !!ED };
})();
