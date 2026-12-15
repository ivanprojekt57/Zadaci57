/* Izmjera 57 – v2.78 „put projekta”: koraci u zaglavlju (Skica → Mjere → Provjera → Proračun → Predaja),
   alatna traka prema koraku, mirniji ⋯ i Više, ekran Predaja sa „Sve za predaju” (ZIP). */
(function () {
  'use strict';
  const $ = id => document.getElementById(id), A = () => window.IzmjeraApp, EN = () => window.IzmjeraEnergija, NC = () => window.IzmjeraNacrti, VD = () => window.IzmjeraVodic, TR = () => window.IzmjeraTeren, EX = () => window.IzmjeraEnergijaIzvoz;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };
  const toast = t => { try { TR().toast(t); } catch (e) { } };
  const isLeg = () => { try { return !!EN().isLegal(); } catch (e) { return false; } }, isEn = () => { try { return !!EN().isEnerg(); } catch (e) { return false; } };
  const pname = () => { try { return A().projectName() || ''; } catch (e) { return ''; } };
  const floors = () => { try { return NC().floors() || []; } catch (e) { try { return A().allFloors() || []; } catch (e2) { return []; } } };
  const ui2 = () => document.body.classList.contains('ui2');

  /* ---------- koraci ---------- */
  function steps() {
    /* v3.07: dvije skupine – Na terenu (Podaci EC, Skica, Mjere, Prije odlaska) i U uredu (Tlocrt, Energetika / Pročelja, Predaja) */
    const s = [['skica', '✏️', 'Skica'], ['mjere', '📏', 'Mjere'], ['odlazak', '🔎', 'Prije odlaska'], ['tlocrt', '📐', 'Tlocrt']]; if (isEn()) s.unshift(['ecpod', '⚡', 'Podaci EC']); /* v2.93 */
    if (isLeg() && isEn()) s.push(['racun', '🏠', 'Pročelja, GBP, energ.']); else if (isLeg()) s.push(['racun', '🏠', 'Pročelja i GBP']); else if (isEn()) s.push(['racun', '⚡', 'Energetika']);
    s.push(['predaja', '📄', 'Predaja']); return PC ? s.filter(x => !['skica', 'mjere', 'odlazak'].includes(x[0])) : s; /* v3.38: na računalu samo „U uredu” (skica i mjerenje su na tabletu) */
  }
  const PC = !window.AndroidApp; let pcOpen = null;
  const modeKey = () => 'izmjera-put-mode:' + pname();
  let mode = null, open = null; /* mode: skica | mjere; open: predaja (ekran ispod zaglavlja) */
  const left = () => { try { const n = VD().left(); return n == null ? -1 : n; } catch (e) { return -1; } };
  const hasNacrt = f => (f.items || []).some(o => o.layer === 'nacrt');
  function done() {
    const fs = floors(), sk = fs.length > 0 && fs.every(hasNacrt), n = left(); let pv = false; try { pv = fs.length > 0 && fs.every(f => NC().status(f) === 'ok'); } catch (e) { }
    const I = window.projectInfo || {}; return { ecpod: ecN() === 9, skica: sk, mjere: sk && n === 0, odlazak: sk && odlN() === 0, tlocrt: pv, racun: pv && !!store.get('izmjera-put-racun:' + pname(), ''), predaja: !!I.predaja };
  }
  const ecN = () => { try { return EN().quickCnt(); } catch (e) { return 0; } };
  function provN() { const el = $('ui2ProvN'); return el && !el.hidden ? +el.textContent || 0 : 0; }
  /* v3.07: Prije odlaska = mjere koje nedostaju + crtež + (certifikat: fotografije i podaci) + pitanje o visinama kod izrade tlocrta */
  const hRule = () => { try { return TR().hRule(); } catch (e) { return { need: false }; } };
  const certL = () => { try { return TR().certMissing() || []; } catch (e) { return []; } };
  function vodList() { try { const V = VD().V, P = V && V.on && V.P ? V.P : VD().plan(); return P ? P.rest.concat(...P.per.values()) : []; } catch (e) { return []; } }
  function extraMiss(ml, vl) { const hasVis = vl.some(q => q.type === 'vis'); return (ml || []).filter(it => it.kind === 'kota' || /nedostaje (visina|parapet)/.test(it.text) || (/^Svijetla visina etaže/.test(it.text) && !hasVis)); }
  const OC = { sig: '', n: 0 };
  function odlCalc() { let T0 = null; try { T0 = TR().T; } catch (e) { } if (!T0 || !T0.m) return; let hk = ''; try { hk = JSON.stringify(hRule()); } catch (e) { } const sg = T0.sig + hk + '|' + left(); if (sg === OC.sig) return; OC.sig = sg;
    let ml = []; try { ml = TR().collectMissing(true) || []; } catch (e) { } let pv = 0; try { pv = VD().pvCount(); } catch (e) { } OC.n = extraMiss(ml, vodList()).length + pv; hsig = ''; }
  setInterval(() => { try { if (document.documentElement.classList.contains('ui2-draw') || $('putSteps')) odlCalc(); } catch (e) { } }, 2500);
  function odlN() { const n = left(); return (n > 0 ? n : 0) + OC.n + certL().length + (hRule().ask ? 1 : 0); }

  /* ---------- zaglavlje ---------- */
  function header() {
    if ($('putSteps')) return true; const fl = $('ui2Floor'); if (!fl) return false;
    const d = document.createElement('div'); d.id = 'putSteps'; fl.after(d);
    d.addEventListener('click', e => { if (e.target.closest('[data-pdf]')) { e.stopPropagation(); const o = $('layerpdf'); if (o) o.click(); return; } const b = e.target.closest('[data-st]'); if (!b) return; e.stopPropagation(); go(b.dataset.st, b); });
    return true;
  }
  let hsig = '';
  /* v3.11: ikone koraka (strelice) */
  const SIC = { ecpod: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM8.5 11h7M8.5 15h5"/>', skica: '<path d="M4 20l4-1 11-11-3-3L5 16l-1 4zM14 6l3 3"/>', mjere: '<path d="M3 17L17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/>', odlazak: '<path d="M4 7l2 2 3-3M4 15l2 2 3-3M12 8h8M12 16h8"/>', tlocrt: '<rect x="3" y="4" width="18" height="16"/><path d="M11 4v7H3M11 15v5M15 11h6"/>', racun: '<path d="M13 3L5 14h6l-1 7 8-11h-6l1-7z"/>', predaja: '<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>', teren: '<path d="M12 21s-7-6.5-7-11a7 7 0 0114 0c0 4.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>', ured: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M11 21v-3h2v3"/>' };
  Object.assign(SIC, { dl: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', listovi: '<rect x="7" y="3" width="13" height="16" rx="1"/><path d="M4 7v13a1 1 0 001 1h11"/>', tablica: '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 9h18M3 14h18M9 4v16"/>', dok: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/>' }); /* v3.15: ikone u Predaji */
  const sIc = k => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SIC[k] + '</svg>';
  function renderHeader() {
    const d = $('putSteps'); if (!d) return; const D = done(), n = left(), pv = odlN(), S = steps();
    const act = (open === 'odlazak' ? 'odlazak' : open) || mode; const fsN = floors().length; let okN = 0; try { okN = floors().filter(f => NC().status(f) === 'ok').length; } catch (e) { }
    const ec = isEn() ? ecN() : -1, sig = JSON.stringify([S, D, n, pv, act, okN, fsN, ec]); if (sig === hsig) return; hsig = sig;
    d.innerHTML = S.map(([k, ic, lb], i) => { const dn = D[k] && k !== act; let bd = '';
      if (k === 'ecpod' && ec < 9) bd = '<i>' + ec + '/9</i>'; else if (k === 'mjere' && n > 0) bd = '<i>još ' + n + '</i>'; else if (k === 'odlazak') bd = pv ? '<i>' + pv + '</i>' : ''; else if (k === 'tlocrt' && fsN && okN < fsN) bd = '<i class="g">' + okN + '/' + fsN + '</i>';
      const grp = k === 'tlocrt' ? '<span class="put-grp' + (i ? ' g2' : '') + '">' + sIc('ured') + '<span class="put-t">U uredu</span></span>' : i === 0 ? '<span class="put-grp">' + sIc('teren') + '<span class="put-t">' + (PC ? 'Podaci' : 'Na terenu') + '</span></span>' : '<span class="put-sep">›</span>';
      return grp + '<button type="button" class="put-st' + (k === act ? ' on' : '') + (dn ? ' done' : '') + '" data-st="' + k + '" title="' + esc(lb) + '"><span class="put-n">' + (dn ? '✓' : i + 1) + '</span><span class="put-lb"><span class="put-ic">' + (SIC[k] ? sIc(k) : ic + ' ') + '</span><span class="put-t">' + esc(lb) + '</span></span>' + bd + '</button>'; }).join('') + '<button type="button" class="put-pdf" data-pdf="1" title="PDF skice ove etaže (slojevi, zaglavlje, fotografije)">' + sIc('dok') + '<span>PDF etaže</span></button>'; /* v3.26: PDF skice uvijek pri ruci */
    /* ime projekta umjesto „Izlaz” */
    const bh = $('backhome'); if (bh) { const t = [...bh.childNodes].reverse().find(x => x.nodeType === 3); const nm = ' ' + (pname() || 'Izlaz'); if (t && t.textContent !== nm) t.textContent = nm; bh.title = 'Natrag na popis projekata'; }
  }
  function go(k, anchor) {
    if (k !== 'odlazak') closeOdl();
    if (k === 'ecpod') { closePredaja(); try { EN().quick(); } catch (e) { } return; }
    if (k === 'skica' || k === 'mjere') { closePredaja(); setMode(k, true); return; }
    if (k === 'odlazak') { odlPop(anchor); return; }
    if (k === 'tlocrt') { closePredaja(); try { NC().open(); } catch (e) { toast('Tlocrt se ne može otvoriti.'); } return; }
    if (k === 'racun') { closePredaja(); store.set('izmjera-put-racun:' + pname(), '1'); try { EN().open(); } catch (e) { toast('Proračun se ne može otvoriti.'); } return; }
    if (k === 'predaja') openPredaja();
  }

  /* ---------- način rada: Skica / Mjere ---------- */
  const isOn = el => !!el && (el.classList.contains('active') || el.classList.contains('is-active') || el.getAttribute('aria-pressed') === 'true');
  const qbtn = t => [...document.querySelectorAll('#ui2Quick button')].find(b => (b.dataset.t || b.title || '').split(' (')[0] === t);
  const layer = l => { const L = $('layer'); if (L && L.value === l) return; const o = document.querySelector('[data-activate-layer="' + l + '"]'); if (o) o.click(); };
  function setMode(m, user) {
    if (!ui2()) return; mode = m; store.set(modeKey(), m); document.body.classList.toggle('put-skica', m === 'skica'); document.body.classList.toggle('put-mjere', m === 'mjere');
    if (user) {
      if (m === 'skica') { for (const [id, t] of [['typeBtn', 'Tipkaj'], ['odBtn', 'Od–do'], ['diagBtn', 'Dijagonala']]) if (isOn($(id))) { const b = qbtn(t); if (b) b.click(); }
        if (isOn($('terenDb'))) $('terenDb').click(); if (isOn($('terenMjeri'))) $('terenMjeri').click(); setTimeout(() => layer('nacrt'), 60); }
      else { for (const t of ['Prostorija', 'Prozor', 'Vrata', 'Zub/niša', 'Ostalo']) { const b = qbtn(t); if (b && b.classList.contains('on')) b.click(); } if (isOn($('terenSplit'))) $('terenSplit').click();
        setTimeout(() => { layer('kote'); let cf = null; try { cf = A().currentFloor(); } catch (e) { } if (left() !== 0 && cf && hasNacrt(cf) && !isOn($('terenMjeri')) && $('terenMjeri')) $('terenMjeri').click(); }, 120); }
    }
    applyBar(); hsig = ''; renderHeader();
  }
  /* alatna traka: skupine po koraku, novi gumbi (Razreži, Foto, Debljina, Veze, Brojevi, Laser) */
  const SVG = d => '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  const IC = { cut: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12"/>', foto: '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/>', brick: '<rect x="3" y="5" width="18" height="14"/><path d="M3 12h18M9 5v7M15 12v7"/>', link: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>', num: '<path d="M4 9h16M4 15h16M10 3L8 21M16 3l-2 18"/>', laser: '<rect x="3" y="4" width="9" height="16" rx="2"/><path d="M5.5 7.5h4"/><circle cx="7.5" cy="14.5" r="1.4"/><path d="M15.6 8.2l4.6 4.5-2.3 2.3V5.9l2.3 2.3-4.6 4.5"/>', kompas: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>', stube: '<path d="M3 20h5v-4.5h4.5V11H17V6.5h4"/><path d="M3 20h18"/>' };
  const extra = []; /* [gumb, fnOn, fnShow] */
  function mkBtn(label, ic, onClick, fnOn, fnShow) { const b = document.createElement('button'); b.type = 'button'; b.title = label; b.dataset.t = label; b.className = 'put-qb'; b.innerHTML = '<span style="display:flex;flex-direction:column;align-items:center;gap:1px;line-height:1">' + SVG(IC[ic]) + '<span style="font:600 10px Arial">' + esc(label) + '</span></span>'; b.style.cssText = 'min-width:50px;min-height:50px;padding:3px 2px;flex:none';
    b.onclick = e => { e.stopPropagation(); try { onClick(); } catch (er) { } setTimeout(syncExtra, 60); setTimeout(syncExtra, 300); }; extra.push([b, fnOn, fnShow]); return b; }
  function syncExtra() { for (const [b, on, sh] of extra) { const v = !!(on && on()); b.classList.toggle('on', v); b.style.background = v ? '#17457f' : '#fff'; b.style.color = v ? '#fff' : '#17457f'; if (sh) b.classList.toggle('put-hid', !sh()); } }
  const grpBy = t => [...document.querySelectorAll('#ui2Quick > .ui2-grp')].find(g => { const x = g.querySelector('.ui2-gt'); return x && (x.dataset.t0 || x.textContent.trim()) === t; });
  let barOk = false;
  function buildBar() {
    if (barOk) return true; const qb = $('ui2Quick'); if (!qb) return false; const cr = grpBy('Crtanje'), ur = grpBy('Uređivanje'), bl = grpBy('Blokovi'), mj = grpBy('Mjerenje'), vi = $('ui2More') && $('ui2More').closest('.ui2-grp'); if (!cr || !ur || !bl || !mj) return false; barOk = true;
    cr.dataset.put = 'skica'; bl.dataset.put = 'skica'; mj.dataset.put = 'mjere'; ur.dataset.put = 'oba'; if (vi) vi.dataset.put = 'oba';
    ur.querySelector('.ui2-gt').dataset.t0 = 'Uređivanje';
    ur.querySelector('.ui2-gr').appendChild(mkBtn('Razreži', 'cut', () => $('terenSplit') && $('terenSplit').click(), () => isOn($('terenSplit')), () => mode !== 'mjere'));
    bl.querySelector('.ui2-gr').appendChild(mkBtn('Foto', 'foto', () => $('ui2Foto') && $('ui2Foto').click(), () => isOn(document.querySelector('[data-tool="photo"]'))));
    mj.querySelector('.ui2-gr').appendChild(mkBtn('Debljina zida', 'brick', () => $('terenDb') && $('terenDb').click(), () => isOn($('terenDb'))));
    const pr = document.createElement('div'); pr.className = 'ui2-grp'; pr.dataset.g = mj.dataset.g || '2'; pr.dataset.put = 'mjere'; pr.innerHTML = '<div class="ui2-gt">Prikaz</div><div class="ui2-gr"></div>';
    const g = pr.querySelector('.ui2-gr'); g.appendChild(mkBtn('Veze', 'link', () => $('terenVeze') && $('terenVeze').click(), () => isOn($('terenVeze'))));
    g.appendChild(mkBtn('Brojevi', 'num', () => $('terenKote') && $('terenKote').click(), () => isOn($('terenKote'))));
    g.appendChild(mkBtn('Laser', 'laser', () => { const b = $('laserBtn'); if (b) b.click(); else toast('📡 Laser radi samo u aplikaciji na tabletu.'); }, () => { try { return IzmjeraLaser.L.s === 'on'; } catch (e) { return false; } }, () => !!(window.AndroidApp && AndroidApp.laserConnect)));
    const sp = document.createElement('span'); sp.className = 'put-gsep'; sp.style.cssText = 'width:1px;align-self:stretch;background:#b8cde5;margin:0 2px;flex:none'; mj.after(sp); sp.after(pr);
    { /* v2.95: Energetika – 🧭 Sjever (samo energetski certifikat; narančast dok sjever nije postavljen) */
      const eg = document.createElement('div'); eg.className = 'ui2-grp'; eg.dataset.g = '4'; eg.dataset.put = 'oba'; eg.dataset.ec = '1'; eg.innerHTML = '<div class="ui2-gt">Energetika</div><div class="ui2-gr"></div>';
      const b = document.createElement('button'); b.type = 'button'; b.id = 'putSjever'; b.className = 'put-qb'; b.title = 'Sjever – kompasom tableta'; b.style.cssText = 'min-width:50px;min-height:50px;padding:3px 2px;flex:none';
      b.onclick = e => { e.stopPropagation(); try { EN().sjever(); } catch (er) { } }; eg.querySelector('.ui2-gr').appendChild(b);
      const bs = document.createElement('button'); bs.type = 'button'; bs.id = 'putStub'; bs.className = 'put-qb'; bs.title = 'Negrijano stubište: dodir izvana uz zid prema stubištu ili unutar nacrtanog stubišta'; bs.style.cssText = b.style.cssText; bs.innerHTML = '<span style="display:flex;flex-direction:column;align-items:center;gap:1px;line-height:1">' + SVG(IC.stube) + '<span style="font:600 10px Arial">Stubište</span></span>';
      bs.onclick = e => { e.stopPropagation(); try { VD().nsbToggle(); } catch (er) { } sjSig = ''; sjSync(); }; eg.querySelector('.ui2-gr').appendChild(bs);
      const s2 = document.createElement('span'); s2.className = 'put-gsep'; s2.style.cssText = 'width:1px;align-self:stretch;background:#b8cde5;margin:0 2px;flex:none'; if (vi) { vi.before(s2); s2.after(eg); } else { qb.appendChild(s2); qb.appendChild(eg); } sjSync(); }
    /* Tekst samo u Skici */ const tx = qbtn('Tekst'); if (tx) tx.dataset.putOnly = 'skica';
    setInterval(syncExtra, 1200); syncExtra(); return true;
  }
  let sjSig = '';
  function sjSync() { const b = $('putSjever'); if (!b) return; let lb = '', so = false; try { lb = EN().northLbl() || ''; } catch (e) { } try { so = !!VD().nsbOn(); } catch (e) { } const sig = lb + '|' + isEn() + '|' + so; if (sig === sjSig) return; sjSig = sig; const bs = $('putStub'); if (bs) bs.classList.toggle('on', so);
    b.classList.toggle('sj-n', !lb); b.classList.toggle('sj-ok', !!lb); b.title = lb ? 'Sjever postavljen – gornji zid gleda prema ' + lb + ' (dodir za promjenu)' : 'Sjever nije postavljen – važno za energetski certifikat';
    b.innerHTML = '<span style="display:flex;flex-direction:column;align-items:center;gap:1px;line-height:1">' + SVG(IC.kompas) + '<span style="font:600 10px Arial">' + (lb ? esc(lb) + ' ✓' : 'Sjever') + '</span></span>'; applyBar(); }
  function applyBar() {
    if (!buildBar()) return; const qb = $('ui2Quick'), m = mode || 'skica', kids = [...qb.children]; let first = true;
    for (const el of kids) { if (!el.classList.contains('ui2-grp')) continue; const p = el.dataset.put || 'oba', vis = (p === 'oba' || p === m) && !(el.dataset.ec && !isEn()); el.classList.toggle('put-hid', !vis);
      const prev = el.previousElementSibling; if (prev && prev.tagName === 'SPAN') prev.classList.toggle('put-hid', !vis || first); if (vis) first = false; }
    const t = grpBy('Uređivanje'); if (t) t.querySelector('.ui2-gt').textContent = m === 'mjere' ? 'Ispravak' : 'Uređivanje';
    qb.querySelectorAll('[data-put-only]').forEach(b => b.classList.toggle('put-hid', b.dataset.putOnly !== m));
    document.querySelectorAll('#ui2Lay button').forEach(b => { if ((b.dataset.t || b.title || '').split(' (')[0] === 'Kote') b.classList.toggle('put-hid', m === 'skica'); });
    syncExtra();
  }

  /* ---------- v3.07: Prije odlaska s objekta (popis s „Pokaži”) ---------- */
  const VRN = { etazni: 'Etažni elaborat', legalizacija: 'Legalizacija', energetski: 'Energetski certifikat', tlocrt: 'Izrada tlocrta' };
  function hNote(HR) { const v = ((window.projectInfo || {}).vrsta || []).filter(Boolean), nm = v.map(k => VRN[k] || k).join(', ');
    if (HR.ask) return ''; if (!HR.need) return (nm || 'Ovaj projekt') + ': visine prostorija i otvora se ne traže.';
    if (v.length && v.every(k => k === 'tlocrt')) return 'Izrada tlocrta: visine se traže.';
    return (nm ? nm + ': ' : '') + 'traže se visine prostorija i otvora' + (HR.par ? ' i parapeti' : '') + '.'; }
  function closeOdl() { const P = $('putOdl'); if (P) P.remove(); if (open === 'odlazak') { open = null; hsig = ''; renderHeader(); } }
  function odlShow(p) { try { const T = TR().T, it = { p, text: '', kind: 'gap' }; T.missing = [it]; T.flash = it; A().centerOn(p); A().redraw(); setTimeout(() => { T.flash = null; try { A().redraw(); } catch (e) { } }, 1500); setTimeout(() => { if (T.missing && T.missing[0] === it) { T.missing = null; try { A().redraw(); } catch (e) { } } }, 6000); } catch (e) { } }
  function odlPop(anchor) {
    if ($('putOdl')) { closeOdl(); return; }
    document.querySelectorAll('.ui2-pop').forEach(x => x.hidden = true); closePredaja();
    const P = document.createElement('div'); P.id = 'putOdl'; document.body.appendChild(P); open = 'odlazak'; hsig = ''; renderHeader();
    const draw = () => {
      let miss = null, pvl = []; try { miss = TR().collectMissing(true); } catch (e) { } try { pvl = VD().pvList() || []; } catch (e) { }
      const vl = miss === null ? [] : vodList(), xm = extraMiss(miss, vl), mItems = vl.map(q => { let Q = {}, t = null; try { Q = VD().qText(q) || {}; } catch (e) { } try { t = VD().targetOf(q); } catch (e) { } const rn = q.room && q.room.key !== 'rest' && q.room.text ? String(q.room.text) : ''; return { t: String(Q.t || q.type).replace(/^[^\wčćžšđČĆŽŠĐ]+\s*/, ''), sub: rn && !String(Q.t || '').includes(rn) ? rn : '', p: t && t.p }; })
        .concat(xm.map(it => { const s0 = String(it.text || ''), k = s0.indexOf(':'); return k > 0 && k < 48 ? { t: s0.slice(0, k), sub: s0.slice(k + 1).trim(), p: it.p } : { t: s0, sub: '', p: it.p }; }));
      const HR = hRule(), cert = certL(), fs = (() => { try { return A().zg ? (A().zg.floorsOf(A().zg.cur()) || []) : []; } catch (e) { return []; } })(); let fi = -1; try { fi = A().floorIndex(); } catch (e) { }
      const ml = mItems, uvl = (() => { try { return window.IzmjeraUvoz ? IzmjeraUvoz.unchecked() : []; } catch (e) { return []; } })(), tot = ml.length + uvl.length + pvl.length + cert.length + (HR.ask ? 1 : 0); /* v3.18: kote iz uvezenog nacrta koje još nisu provjerene */
      const sp = t => { const s0 = String(t || '').replace(/^[○✎⚠]\s*/, ''), k = s0.indexOf(':'); return k > 0 && k < 48 ? [s0.slice(0, k), s0.slice(k + 1).trim()] : [s0, '']; };
      const row = (t, sub, i, kind) => '<div class="po-r"><span class="po-d">!</span><div class="po-t"><b>' + esc(t) + '</b>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>' + (kind ? '<button type="button" class="po-b" data-k="' + kind + '" data-i="' + i + '">Pokaži</button>' : '') + '</div>';
      let h = '<div class="po-hd"><div><b>Prije odlaska s objekta</b><small>' + (tot ? tot + (tot === 1 ? ' stvar' : tot < 5 ? ' stvari' : ' stvari') + ' za provjeriti – Pokaži vodi na mjesto u skici' : 'Sve je u redu – možeš otići s objekta.') + '</small></div><button type="button" class="po-x" title="Zatvori">✕</button></div>';
      const fo = cert.filter(t => /fotograf|uslikaj/i.test(t)), po = cert.filter(t => !/fotograf|uslikaj/i.test(t)), mN = miss === null ? 0 : ml.length + uvl.length;
      if (tot) h += '<div class="po-sum">' + [['📏 Mjere', mN, 'poSecM'], ['✏️ Crtež', pvl.length, 'poSecC'], ...(isEn() ? [['📷 Fotke', fo.length, 'poSecF'], ['📋 Podaci', po.length, 'poSecP']] : [])].map(([t, n, id]) => '<button type="button" class="' + (n ? 'on' : 'ok') + '" data-sec="' + id + '">' + t + ' <b>' + (n || '✓') + '</b></button>').join('') + '</div>';
      if (fs.length > 1) h += '<div class="po-fl">' + fs.map((f, i) => '<button type="button" data-f="' + i + '" class="' + (i === fi ? 'on' : '') + '">' + esc(f.name || 'Etaža ' + (i + 1)) + '</button>').join('') + '</div>';
      if (HR.ask) h += '<div class="po-ask"><b>Trebaju li ti visine prostorija i otvora?</b><small>' + (((window.projectInfo || {}).vrsta || []).includes('tlocrt') ? 'Kod izrade tlocrta nekad trebaju, nekad ne.' : 'Vrsta projekta nije odabrana.') + ' Odgovor vrijedi za ovaj projekt.</small><div><button type="button" class="po-b pri" data-h="1">Da, trebam</button><button type="button" class="po-b" data-h="0">Ne trebam</button></div></div>';
      else { const nt = hNote(HR); if (nt) h += '<div class="po-note">' + esc(nt) + (HR.ask === false && (((window.projectInfo || {}).vrsta || []).includes('tlocrt') || !((window.projectInfo || {}).vrsta || []).length) && (window.projectInfo || {}).visine != null ? ' <button type="button" class="po-lk" data-h="x">Promijeni</button>' : '') + '</div>'; }
      if (miss === null) h += '<div class="po-sec">Mjere</div><div class="po-r"><div class="po-t"><small>Nema dovoljno za provjeru – treba nacrtati zidove (Nacrt) i upisati kote.</small></div></div>';
      else if (ml.length) h += '<div class="po-sec" id="poSecM">📏 Mjere koje nedostaju · ' + ml.length + (vl.length ? '<button type="button" class="po-lk po-go">Mjeri redom</button>' : '') + '</div>' + ml.map((it, i) => row(it.t, it.sub, i, it.p ? 'm' : '')).join('');
      if (uvl.length) h += '<div class="po-sec">Kote iz nacrta – nisu provjerene · ' + uvl.length + '</div><div class="po-note" style="padding-top:2px">Dodirni kotu u skici: ✓ Odgovara ili upiši izmjereno.</div>' + uvl.map((it, i) => row(it.t, it.sub, i, 'u')).join('');
      if (pvl.length) h += '<div class="po-sec" id="poSecC">✏️ Crtež · ' + pvl.length + '</div>' + pvl.map((q, i) => { const [t, sub] = sp(q.t); return row(t, sub, i, 'c'); }).join('');
      if (fo.length) h += '<div class="po-sec" id="poSecF">📷 Fotke · ' + fo.length + '</div><ul class="po-c">' + fo.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>'; /* v3.39: fotke i podaci odvojeno */
      if (po.length) h += '<div class="po-sec" id="poSecP">📋 Podaci za certifikat · ' + po.length + '</div><ul class="po-c">' + po.map(t => '<li>' + esc(t) + '</li>').join('') + '</ul>';
      if (!tot && miss !== null) h += '<div class="po-ok">✓ Mjere i crtež su u redu' + (isEn() ? ', a fotografije i podaci za certifikat su na broju' : '') + '.</div>';
      if (fs.length > 1) h += '<div class="po-note">Popis je za odabranu etažu – provjeri i ostale.</div>';
      { const K = window.IzmjeraKartice, st = K && K.izStep ? K.izStep('izm') : null; /* v3.36: izmjera gotova → projekt ide na izradu */
        if (st) h += '<div class="po-sec">Projekt</div><div class="po-r"><div class="po-t"><b>' + esc(st.name) + '</b><small>sad: ' + esc(st.t) + (tot ? ' · ostalo možeš provjeriti i poslije' : '') + '</small></div><button type="button" class="po-b pri" id="poIzmGo">✓ Izmjera gotova</button></div>'; }
      P.innerHTML = h;
      { const g = P.querySelector('#poIzmGo'); if (g) g.onclick = () => { const r = window.IzmjeraKartice.izStepGo('izm'); if (r) toast('✓ ' + r.name + ' → ' + r.next + ' (zadatak u Zadacima)'); draw(); }; }
      P.querySelector('.po-x').onclick = closeOdl; P.querySelectorAll('[data-sec]').forEach(b => b.onclick = () => { const e = P.querySelector('#' + b.dataset.sec); if (e) e.scrollIntoView({ block: 'start', behavior: 'smooth' }); });
      P.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { try { A().switchFloor(+b.dataset.f); } catch (e) { } setTimeout(draw, 250); });
      P.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { const I = window.projectInfo = window.projectInfo || {}; if (b.dataset.h === 'x') delete I.visine; else I.visine = b.dataset.h === '1'; try { A().save && A().save(); } catch (e) { } try { TR().T.sig = ''; TR().schedule && TR().schedule(); } catch (e) { } setTimeout(() => { draw(); hsig = ''; renderHeader(); }, 350); });
      P.querySelectorAll('.po-b[data-k]').forEach(b => b.onclick = () => { const i = +b.dataset.i, it = b.dataset.k === 'm' ? ml[i] : b.dataset.k === 'u' ? uvl[i] : pvl[i]; if (!it || !it.p) return; closeOdl(); odlShow(it.p); });
      const gm = P.querySelector('.po-go'); if (gm) gm.onclick = () => { closeOdl(); setMode('mjere', true); };
      const an = ($('putSteps') && $('putSteps').querySelector('[data-st="odlazak"]')) || anchor || $('putSteps'), r = an.getBoundingClientRect(), th = ($('appTop') && $('appTop').getBoundingClientRect().bottom) || r.bottom, w = Math.min(480, innerWidth - 20);
      P.style.top = (th + 6) + 'px'; P.style.left = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)) + 'px'; P.style.width = w + 'px'; P.style.maxHeight = (innerHeight - th - 18) + 'px';
    };
    draw();
    setTimeout(() => document.addEventListener('click', function cl(e) { const Q = $('putOdl'); if (!Q) { document.removeEventListener('click', cl, true); return; } if (!Q.contains(e.target) && !e.target.closest('[data-st="odlazak"]')) { closeOdl(); document.removeEventListener('click', cl, true); } }, true), 0);
  }

  /* ---------- ⋯ i Više ---------- */
  function sheet(html) { try { return TR().sheet(html); } catch (e) { return null; } }
  function filesSheet() {
    const L = [['save', '💾 Spremi sada'], ['open', '📂 Otvori datoteku (.json)'], ['backup', '⬇ Izvezi kopiju ovog projekta (.json)'], ['terenIzvoz', '📦 Izvezi sve – DXF, PDF, skica, fotografije i projekt (ZIP)'], ['terenKopija', null]].filter(([id]) => $(id));
    const d = sheet('<div class="tp-head"><b>💾 Spremi / kopija / otvori</b><button data-a="x">✕</button></div><div class="tp-row" style="flex-direction:column;align-items:stretch;gap:6px">' + L.map(([id, t]) => '<button data-id="' + id + '" style="min-height:46px;text-align:left;padding:8px 12px">' + esc(t || $(id).textContent.trim()) + '</button>').join('') + '</div>');
    if (!d) return; d.querySelector('[data-a=x]').onclick = () => d.remove(); d.querySelectorAll('[data-id]').forEach(b => b.onclick = () => { d.remove(); const o = $(b.dataset.id); if (o) o.click(); });
  }
  function setSheet() {
    const L = ['penMode', 'terenFsZum'].filter(id => $(id)); const d = sheet('<div class="tp-head"><b>⚙ Postavke crtanja</b><button data-a="x">✕</button></div><div class="tp-row" id="putSetR" style="flex-direction:column;align-items:stretch;gap:6px"></div><div class="tp-note">Debljina i boja olovke: drži prst na gumbu Olovka. Veličina gumice: drži na Gumici.</div>');
    if (!d) return; d.querySelector('[data-a=x]').onclick = () => d.remove(); const R = d.querySelector('#putSetR');
    const draw = () => { R.innerHTML = L.map(id => '<button data-id="' + id + '" style="min-height:46px;text-align:left;padding:8px 12px">' + esc($(id).textContent.trim() || $(id).title) + '</button>').join(''); R.querySelectorAll('[data-id]').forEach(b => b.onclick = () => { const o = $(b.dataset.id); if (o) o.click(); setTimeout(draw, 80); }); }; draw();
  }
  function menuTick() {
    const hr = $('ui2HdrRow'); if (hr && !$('putZad') && $('terenZadatak')) { const b = document.createElement('button'); b.id = 'putZad'; b.type = 'button'; b.textContent = '✅ Zadatak'; b.onclick = e => { e.stopPropagation(); document.querySelectorAll('.ui2-pop').forEach(x => x.hidden = true); $('terenZadatak').click(); }; const ref = $('tjTopBtn'); if (ref && ref.parentNode === hr) ref.after(b); else hr.appendChild(b); }
    const fc = document.querySelector('#ui2Menu .files-group .controls'); if (fc && !$('putFiles')) { const b = document.createElement('button'); b.id = 'putFiles'; b.type = 'button'; b.textContent = '💾 Spremi / kopija / otvori'; b.onclick = e => { e.stopPropagation(); document.querySelectorAll('.ui2-pop').forEach(x => x.hidden = true); filesSheet(); }; fc.insertBefore(b, fc.firstChild); }
    if (fc && !$('putPdfEt') && $('layerpdf')) { const b = document.createElement('button'); b.id = 'putPdfEt'; b.type = 'button'; b.textContent = '📄 PDF skice – ova etaža'; b.title = 'Skica trenutne etaže sa slojevima (Nacrt, Kote, Opisi, Pogled), zaglavljem i fotografijama'; b.onclick = e => { e.stopPropagation(); document.querySelectorAll('.ui2-pop').forEach(x => x.hidden = true); $('layerpdf').click(); }; const ref = $('putFiles'); if (ref && ref.parentNode === fc) ref.after(b); else fc.appendChild(b); } /* v3.25: PDF skice odmah iz skiciranja/mjerenja */
    const zr = document.querySelector('#ui2Menu .ui2-row:not(#ui2HdrRow)'); if (zr && !$('putSet')) { const b = document.createElement('button'); b.id = 'putSet'; b.type = 'button'; b.textContent = '⚙ Postavke crtanja'; b.onclick = e => { e.stopPropagation(); document.querySelectorAll('.ui2-pop').forEach(x => x.hidden = true); setSheet(); }; zr.appendChild(b); }
  }

  /* ---------- Predaja ---------- */
  function closePredaja() { const d = $('putPredaja'); if (d) d.remove(); if (open === 'predaja') { open = null; hsig = ''; renderHeader(); } }
  function openPredaja() {
    let d = $('putPredaja'); if (!d) { d = document.createElement('div'); d.id = 'putPredaja'; document.body.appendChild(d); }
    const th = ($('appTop') && $('appTop').getBoundingClientRect().bottom) || 48; d.style.top = th + 'px';
    open = 'predaja'; hsig = ''; renderHeader(); document.querySelectorAll('.ui2-pop').forEach(x => x.hidden = true);
    d.innerHTML = '<div class="pp-col" style="flex:1.25"><h2>Predaja</h2><p class="pp-sub">Provjeravam što je gotovo…</p></div>'; setTimeout(() => fillPredaja(d), 30);
  }
  const VR = () => { const T = (window.IzmjeraPodaci && IzmjeraPodaci.TYPES) || [], v = (window.projectInfo && projectInfo.vrsta) || []; return v.map(k => (T.find(t => t[0] === k) || [, k])[1]).join(', '); };
  async function fillPredaja(d) {
    let info = { ok: false }; try { info = await EN().predajaInfo(); } catch (e) { }
    let P = { lst: [], warn: [] }; try { P = NC().plan(); } catch (e) { P = { lst: [], warn: ['Nacrti se ne mogu složiti: ' + (e.message || e)] }; }
    if (!$('putPredaja')) return; const fs = floors(); const it = (ok, t, sm, btn, act) => '<div class="pp-it"><span class="pp-ok' + (ok ? '' : ' wa') + '">' + (ok ? '✓' : '!') + '</span><b>' + esc(t) + (sm ? '<br><small>' + esc(sm) + '</small>' : '') + '</b>' + (btn ? '<button class="pp-sb" data-act="' + act + '">' + esc(btn) + '</button>' : '') + '</div>';
    let h = '<div class="pp-col" style="flex:1.25"><h2>Predaja' + (VR() ? ' – ' + esc(VR().toLowerCase()) : '') + '</h2><p class="pp-sub">Sve što ide van na jednom mjestu. Kvačica znači gotovo, uskličnik treba dovršiti.</p>';
    const miss = [];
    h += '<h3>Nacrti (M 1:100)</h3>'; let st = []; try { st = fs.map(f => [f, NC().status(f)]); } catch (e) { }
    for (const [f, s] of st) if (s !== 'ok') { h += it(false, 'Tlocrt – ' + (f.name || 'etaža'), s === 'chg' ? 'mijenjan nakon što je označen gotovim' : 'nije označen kao gotov (korak Tlocrt)', 'Otvori', 'tl'); miss.push('tlocrt ' + (f.name || '')); }
    for (const x of P.lst) h += it(true, x.no + ' ' + x.name, x.fmt + ' · ' + x.sc, '', '');
    for (const w of P.warn || []) { h += it(false, w, '', isLeg() ? 'Otvori' : '', 'racun'); miss.push(w); }
    if (!P.lst.length && !(P.warn || []).length) h += it(false, 'Nema listova', 'nacrtaj i izmjeri tlocrt', '', '');
    if (info.leg) { const L = info.leg;
      h += '<h3>Izračun</h3>' + (L.calc ? it(true, 'GBP i obujam', 'izračunato', 'Otvori', 'gbp') : (miss.push('GBP i obujam'), it(false, 'GBP i obujam', L.err || 'nije izračunato', 'Otvori', 'gbp')));
      h += '<h3>Prilozi</h3>' + (L.kp ? it(true, 'Kopija katastarskog plana', 'odabrana', 'Promijeni', 'gbp') : (miss.push('kopija plana'), it(false, 'Kopija katastarskog plana', 'nije odabrana (PDF ili slika)', 'Odaberi', 'gbp'))) +
        (L.dgu ? it(true, 'Uvjerenje DGU', L.dgu + ' str.', 'Promijeni', 'gbp') : (miss.push('uvjerenje DGU'), it(false, 'Uvjerenje DGU', 'nije odabrano (PDF ili slika)', 'Odaberi', 'gbp'))) +
        it(L.foto > 0, 'Fotografije', L.foto ? L.foto + ' dodanih, redom u okvire' : 'nema dodanih (idu i fotografije sa skice)', 'Uredi', 'gbp');
      h += '<h3>Dokumenti</h3>' + (L.tplS ? it(true, 'Snimka izvedenog stanja', 'tvoj Excel predložak', '', '') : (miss.push('predložak snimke'), it(false, 'Snimka izvedenog stanja', 'učitaj svoj Excel predložak', 'Učitaj', 'gbp'))) +
        (L.tplI ? it(true, 'Izjava statičara', 'tvoj Word predložak', '', '') : (miss.push('predložak izjave'), it(false, 'Izjava statičara', 'učitaj svoj Word predložak', 'Učitaj', 'gbp'))); }
    if (info.en) { const E = info.en; let nl = ''; try { nl = EN().northLbl(); } catch (e) { } if (!nl) miss.push('sjever'); h += '<h3>Energetski certifikat</h3>' + it(!!nl, 'Sjever', nl ? 'gornji zid gleda prema ' + nl : 'nije postavljen – pročelja i prozori nemaju strane svijeta', nl ? 'Promijeni' : '🧭 Postavi', 'sjever') + it(E.tables, 'Površine za KI Expert', E.tables ? 'Excel i PDF' : 'proračun nije složen', 'Otvori', 'racun') + (E.tpl ? it(true, 'Izvješće', 'tvoj Excel predložak', 'Otvori', 'izv') : it(false, 'Izvješće', 'učitaj Excel predložak izvješća (nije obavezno za ZIP)', 'Otvori', 'izv')); if (!E.tables) miss.push('proračun'); }
    if (!info.leg && !info.en) { const rs = povRows(); h += '<h3>Površine prostorija</h3>' + (rs.length ? rs.filter(r => r.tot).map(r => it(true, r.f, r.n + ' prostorija · ' + fmt2(r.tot) + ' m²', '', '')).join('') : it(false, 'Površine', 'tlocrt još nije izrađen', '', '')); }
    h += '</div><div class="pp-col" style="flex:1"><h2 style="display:flex;align-items:center;gap:8px">Izvoz<span style="flex:1"></span><button class="pp-x" title="Zatvori">✕ Zatvori</button></h2><button class="pp-big" id="ppZip">' + sIc('dl') + '<span>Sve za predaju (ZIP)</span><small>' + esc(zipName()) + ' – ' + esc(zipList()) + '</small></button><div id="ppMsg"></div>' +
      '<button class="pp-big sec" data-act="nacrti">' + sIc('listovi') + '<span>Nacrti – PDF / DXF</span><small>pregled listova, odabir i izvoz pojedinačno</small></button>' +
      (info.leg ? '<button class="pp-big sec" data-act="snimka">' + sIc('tablica') + '<span>Snimka izvedenog stanja (Excel)</span></button><button class="pp-big sec" data-act="izjava">' + sIc('dok') + '<span>Izjava statičara (Word)</span></button>' : '') +
      (info.en ? '<button class="pp-big sec" data-act="izvR">' + sIc('tablica') + '<span>Izvješće (Excel)</span></button>' : '') +
      (!info.leg && !info.en ? '<button class="pp-big sec" data-act="pov">' + sIc('tablica') + '<span>Površine prostorija (Excel)</span></button>' : '') +
      '<button class="pp-big sec" data-act="skAll">' + sIc('skica') + '<span>Skica – PDF (sve etaže)</span><small>skica sa slojevima, kako je nacrtana</small></button><button class="pp-big sec" data-act="skOne">' + sIc('skica') + '<span>Skica – PDF (ova etaža)</span></button>' +
      (miss.length ? '<div class="pp-warn"><b>Prije predaje:</b> nedostaje ' + esc(miss.slice(0, 6).join(', ')) + (miss.length > 6 ? '…' : '') + '. ZIP se može složiti i ovako – složi se ono što je spremno.</div>' : '<div class="pp-okbox">✓ Sve je spremno za predaju.</div>') + '</div>';
    d.innerHTML = h;
    d.querySelector('.pp-x').onclick = () => closePredaja();
    d.querySelectorAll('[data-act]').forEach(b => b.onclick = () => act(b.dataset.act, b));
    $('ppZip').onclick = () => zipAll($('ppZip'));
  }
  async function act(a, b) {
    const save = r => { if (r) EX().saveBytes(r.bytes, r.name, r.mime); };
    if (a === 'tl') { closePredaja(); NC().open(); }
    else if (a === 'racun') { closePredaja(); EN().open(); }
    else if (a === 'sjever') { closePredaja(); EN().sjever(); }
    else if (a === 'gbp') { closePredaja(); EN().openTab(9); }
    else if (a === 'izv') { closePredaja(); EN().openTab(8); }
    else if (a === 'nacrti') { NC().showExport(); }
    else if (a === 'snimka' || a === 'izjava' || a === 'izvR') { const t0 = b.innerHTML; b.disabled = true; b.textContent = 'Slažem…'; try { const r = await (a === 'snimka' ? EN().snimkaBytes() : a === 'izjava' ? EN().izjavaBytes() : EN().izvBytes(n => { b.textContent = 'Slažem… slika ' + n; })); if (!r) alert('Prvo učitaj svoj predložak (Pročelja i GBP → GBP i obujam).'); else save(r); } catch (e) { alert('Nije složeno: ' + (e.message || e)); } b.disabled = false; b.innerHTML = t0; }
    else if (a === 'pov') { try { save(povXlsx()); } catch (e) { alert('Površine nisu složene: ' + (e.message || e)); } }
    else if (a === 'skAll') { const o = $('allfloorpdf'); if (o) o.click(); }
    else if (a === 'skOne') { const o = $('layerpdf'); if (o) o.click(); }
  }
  const fmt2 = v => (Math.round(v * 100) / 100).toFixed(2).replace('.', ',');
  const sanit = s => String(s || '').replace(/[^a-z0-9čćžšđ_-]+/gi, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');
  function zipName() { const I = window.projectInfo || {}; if (I.mapa && /^\d{4}_\d{2}_/.test(String(I.mapa).split(/[\\/]/).pop())) return sanit(String(I.mapa).split(/[\\/]/).pop()) + '.zip'; const d = new Date(); return d.getFullYear() + '_' + String(d.getMonth() + 1).padStart(2, '0') + '_' + (sanit(pname()) || 'izmjera') + '.zip'; }
  function zipList() { const l = ['nacrti PDF i DXF']; if (isLeg()) l.push('snimka', 'izjava'); if (isEn()) l.push('površine', 'izvješće'); if (!isLeg() && !isEn()) l.push('površine prostorija'); return l.join(' + '); }
  function povRows() { let D; try { D = EN().nacrtiData(); } catch (e) { return []; } const out = []; (D.floors || []).forEach((f, i) => { const b = D.built && D.built[i], o = b && !b.err && b.out; if (!o) return; const rs = (o.rooms || []).map((r, k) => ({ n: (o.roomNames && o.roomNames[k]) || 'Prostorija ' + (k + 1), a: r.area / 1e4, out: r.outside })).filter(r => !r.out && r.a > 0.05); { const c = {}, k = {}; rs.forEach(r => c[r.n] = (c[r.n] || 0) + 1); rs.forEach(r => { if (c[r.n] > 1) { k[r.n] = (k[r.n] || 0) + 1; r.n = r.n + ' ' + k[r.n]; } }); } /* v3.01: Soba 1, Soba 2 */ out.push({ f: f.name || 'Etaža', rs, n: rs.length, tot: rs.reduce((s, r) => s + r.a, 0) }); }); return out; }
  function povXlsx() { const R = povRows(), B = v => ({ v, b: true }), rows = [[B('Etaža'), B('Prostorija'), B('Površina m²')]]; let all = 0;
    for (const f of R) { for (const r of f.rs) rows.push([f.f, r.n, Math.round(r.a * 100) / 100]); rows.push(['', B('Ukupno ' + f.f), B(Math.round(f.tot * 100) / 100)]); rows.push([]); all += f.tot; }
    if (R.length > 1) rows.push(['', B('UKUPNO'), B(Math.round(all * 100) / 100)]);
    return { name: (sanit(pname()) || 'izmjera') + '_povrsine_prostorija.xlsx', bytes: EX().xlsx([{ name: 'Površine', cols: [18, 34, 14], rows }]), mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }; }
  async function zipAll(btn) {
    const msg = $('ppMsg'), t0 = btn.innerHTML; btn.disabled = true; const pr = t => { btn.textContent = '⏳ Slažem… ' + t; }; const files = [], warn = [];
    try { pr('nacrti'); await new Promise(r => setTimeout(r, 20)); try { const N = NC().files(); files.push(...N.files); (N.warn || []).forEach(w => warn.push('Nacrti: ' + w)); } catch (e) { warn.push('Nacrti: ' + (e.message || e)); }
      if (!isLeg() && !isEn()) { try { const r = povXlsx(); if (povRows().length) files.push(r); } catch (e) { warn.push('Površine: ' + (e.message || e)); } }
      try { const E = await EN().predajaFiles(pr); files.push(...E.files); warn.push(...E.warn); } catch (e) { warn.push(e.message || String(e)); }
      if (!files.length) { alert('Nema ničega za spremiti – prvo izradi tlocrt.'); return; }
      pr('ZIP'); const z = EX().zip(files.map(f => ({ name: f.name, data: f.bytes instanceof Uint8Array ? f.bytes : new Uint8Array(f.bytes) }))), name = zipName(); EX().saveBytes(z, name, 'application/zip');
      try { window.projectInfo = window.projectInfo || {}; projectInfo.predaja = Date.now(); A().save && A().save(); } catch (e) { }
      const K = window.IzmjeraKartice, st = K && K.izStep ? K.izStep('izr') : null; /* v3.36: izrada gotova → projekt ide na slanje */
      if (msg) msg.innerHTML = '<div class="pp-okbox">✓ Spremljeno: <b>' + esc(name) + '</b> – ' + files.length + ' datoteka: ' + esc(files.map(f => f.name).join(', ')) + '</div>' + (warn.length ? '<div class="pp-warn">' + warn.map(esc).join('<br>') + '</div>' : '') +
        (st ? '<div class="pp-okbox" style="display:flex;gap:10px;align-items:center"><span style="flex:1">Projekt <b>' + esc(st.name) + '</b> je na koraku „' + esc(st.t) + '”. Je li izrada gotova?</span><button type="button" id="ppIzrGo" style="border:0;border-radius:6px;background:#e2c08a;color:#23292f;font:800 15px Arial;padding:10px 14px">✓ Izrada gotova</button></div>' : '');
      { const g = msg && msg.querySelector('#ppIzrGo'); if (g) g.onclick = () => { const r = K.izStepGo('izr'); if (r) { g.parentNode.innerHTML = '✓ ' + esc(r.name) + ' → <b>' + esc(r.next) + '</b> – zadatak je u Zadacima.'; } }; }
      hsig = ''; renderHeader();
    } finally { btn.disabled = false; btn.innerHTML = t0; }
  }

  /* ---------- pomoć dolje lijevo samo prvi put ---------- */
  function hintOnce() { const st = $('status'); if (!st) return; const first = !store.get('izmjera-put-hint', ''); if (first) { store.set('izmjera-put-hint', '1'); return; }
    const fix = () => { if (/^Svaka etaža ima zasebne slojeve/.test(st.textContent.trim())) st.textContent = ' '; }; fix(); new MutationObserver(fix).observe(st, { childList: true, characterData: true, subtree: true }); }

  /* ---------- CSS ---------- */
  function css() { const s = document.createElement('style'); s.textContent = `
body.ui2 #enOpen,body.ui2 #ecQuick,body.ui2 #sjBtn,body.ui2 #ui2Left,body.ui2 #ui2Prov,body.ui2 #ui2Dxf,body.ui2 #activeProjectName{display:none!important}
.put-hid{display:none!important}
@media (max-width:980px){html body.ui2 #status#status:not(.hidden)::after{display:none!important}html body.ui2 #ui2Quick#ui2Quick#ui2Quick#ui2Quick{justify-content:flex-end!important;padding-right:6px!important}} /* v2.95: uspravno – znak ne prekriva gumbe */
html body #ui2Quick #putSjever.sj-n{background:#fff7ed!important;color:#9a3412!important;box-shadow:inset 0 0 0 2.5px #f97316!important;position:relative;overflow:visible}
html body #ui2Quick #putSjever.sj-n::after{content:'!';position:absolute;top:-3px;right:-3px;width:16px;height:16px;border-radius:50%;background:#dc2626;color:#fff;font:900 11px/16px Arial;text-align:center}
html body #ui2Quick #putSjever.sj-ok{background:#059669!important;color:#fff!important;box-shadow:inset 0 -3px 0 #a7f3d0!important}
#putSteps{display:flex;align-items:center;gap:3px;margin-left:10px;min-width:0;overflow-x:auto;scrollbar-width:none}#putSteps .put-pdf{flex:none;display:inline-flex;align-items:center;gap:4px;margin-left:8px;padding:4px 10px;border:1px solid rgba(255,255,255,.25);border-radius:8px;background:transparent;color:inherit;font:700 13px Arial;cursor:pointer}#putSteps .put-pdf svg{width:18px;height:18px}#putSteps::-webkit-scrollbar{display:none}
html body #putSteps .put-st{display:flex;align-items:center;gap:6px;height:38px;min-height:38px!important;padding:0 12px 0 6px!important;border-radius:999px!important;border:1px solid rgba(255,255,255,.18)!important;background:rgba(255,255,255,.07)!important;color:#dbe7f6!important;font:700 13px Arial!important;white-space:nowrap;cursor:pointer;min-width:0!important;width:auto!important;flex:none;box-shadow:none!important}
#putSteps .put-n{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;background:rgba(255,255,255,.14);font:800 12px Arial}
#putSteps .put-st i{font-style:normal;font-weight:800;color:#fbbf24;margin-left:2px}#putSteps .put-st i.g{color:#9fb6d3}
html body #putSteps .put-st.on{background:#60a5fa!important;color:#0b2140!important;border-color:#60a5fa!important;box-shadow:0 0 10px rgba(96,165,250,.5)!important}
#putSteps .put-st.on .put-n{background:#0b2140;color:#fff}#putSteps .put-st.on i{color:#7c2d12}
html body #putSteps .put-st.done{color:#86efac!important}#putSteps .put-st.done .put-n{background:#166534;color:#fff}
#putSteps .put-sep{color:#5d7ba0;font:700 16px Arial;margin:0 1px;flex:none}
#putSteps .put-grp{flex:none;color:#9fb6d3;font:600 11px Arial;margin:0 4px 0 8px;white-space:nowrap}
#putOdl{position:fixed;z-index:80;background:#fff;border:1.5px solid #23292f;border-radius:9px;box-shadow:0 10px 30px rgba(20,25,30,.28);overflow:auto;color:#23292f;font:500 14px Barlow,Arial,sans-serif}
#putOdl .po-hd{display:flex;align-items:flex-start;gap:10px;padding:12px 14px 10px;position:sticky;top:0;background:#fff;z-index:1;border-bottom:1px solid #e3e6e8}
#putOdl .po-hd>div{flex:1}#putOdl .po-hd b{display:block;font:700 19px "Barlow Semi Condensed",Arial}#putOdl small{display:block;font:500 13px Barlow,Arial;color:#5b646d;margin-top:1px}
#putOdl .po-x{flex:none;width:36px;height:34px;border:1.5px solid #c9ced3;border-radius:6px;background:#fff;color:#23292f;font:700 15px Arial}
#putOdl .po-fl{display:flex;gap:6px;flex-wrap:wrap;padding:10px 14px 0}#putOdl .po-fl button{min-height:34px;padding:0 12px;border:1.5px solid #c9ced3;border-radius:6px;background:#fff;color:#23292f;font:600 14px "Barlow Semi Condensed",Arial}#putOdl .po-fl button.on{background:#23292f;border-color:#23292f;color:#fff}
#putOdl .po-sum{display:flex;flex-wrap:wrap;gap:6px;padding:8px 14px 4px}#putOdl .po-sum button{min-height:0;padding:6px 10px;border-radius:16px;border:1.5px solid #e5c9a0;background:#fdf6ea;font:600 13.5px Barlow,Arial;color:#6b4e1f}#putOdl .po-sum button b{margin-left:3px}#putOdl .po-sum button.ok{border-color:#bfe3cf;background:#effaf3;color:#166534}
#putOdl .po-sec{display:flex;align-items:center;gap:8px;font:600 12.5px Barlow,Arial;color:#7d868f;padding:12px 14px 4px}#putOdl .po-go{margin-left:auto;font-size:13.5px}
#putOdl .po-r{display:flex;align-items:center;gap:10px;padding:9px 14px;border-top:1px solid #eceef0}
#putOdl .po-d{flex:none;width:22px;height:22px;border-radius:50%;border:1.5px solid #c9a56a;background:#f8f0e1;color:#8a6a2e;display:flex;align-items:center;justify-content:center;font:700 13px "Barlow Semi Condensed",Arial}
#putOdl .po-t{flex:1;min-width:0}#putOdl .po-t b{display:block;font:600 14.5px Barlow,Arial}
#putOdl .po-b{flex:none;min-height:36px;padding:0 12px;border:1.5px solid #23292f;border-radius:6px;background:#fff;color:#23292f;font:600 14px "Barlow Semi Condensed",Arial}#putOdl .po-b.pri{background:#e2c08a;border-color:#e2c08a}
#putOdl .po-ask{margin:10px 14px 2px;padding:10px 12px;border:1.5px solid #e2c08a;border-radius:8px;background:#fbf6ec}#putOdl .po-ask b{display:block;font:700 15.5px "Barlow Semi Condensed",Arial}#putOdl .po-ask>div{display:flex;gap:8px;margin-top:8px}
#putOdl .po-note{padding:8px 14px 0;font:500 13px Barlow,Arial;color:#5b646d}#putOdl .po-lk{border:0;background:none;color:#8a6a2e;font:600 13px Barlow,Arial;text-decoration:underline;padding:0}
#putOdl .po-c{margin:0;padding:4px 14px 2px 34px;border-top:1px solid #eceef0}#putOdl .po-c li{padding:3px 0;font:500 13.5px Barlow,Arial;color:#3b434b}#putOdl .po-c li::marker{color:#e2c08a}
#putOdl .po-ok{margin:12px 14px;padding:10px 12px;border-radius:8px;background:#e3f6f8;color:#14808c;font:600 14px Barlow,Arial}
#putOdl>:last-child{margin-bottom:10px}
body.sun #putSteps .put-st{color:#17457f!important;background:#fff!important;border-color:#b8cde5!important}
#putSteps.cmp .put-st:not(.on) .put-t,#putSteps.cmp .put-grp .put-t{display:none}#putSteps .put-ic svg,#putSteps .put-grp svg{width:18px;height:18px;vertical-align:-3px}html body #putSteps.cmp .put-st:not(.on){padding:0 8px 0 6px!important}
#ui2MorePop .ui2-tiles{grid-template-columns:repeat(2,110px)!important}html body #ui2MorePop .ui2-tiles button{width:110px!important}
#backhome{max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#ui2MorePop #ui2Foto,#ui2MorePop #terenZadatak,#ui2MorePop #terenSplit,#ui2MorePop #penMode,#ui2MorePop #terenSunce,#ui2MorePop #terenIzvoz,#ui2MorePop #terenKopija,#ui2MorePop #terenFsZum{display:none!important}
#ui2Menu #dxfplan,#ui2Menu #save,#ui2Menu #open,#ui2Menu #backup,#ui2Menu #layerpdf,#ui2Menu #allfloorpdf,#ui2Menu #terenKote,#ui2Menu #terenVeze{display:none!important}
html body #ui2Menu .files-group .controls>#putFiles{background:rgba(255,255,255,.05)!important;color:#fff!important}
#putProvPop{background:#0f2a4a!important;border:0!important;color:#fff;padding:10px!important;border-radius:16px!important;box-shadow:0 10px 28px rgba(0,0,0,.35)!important;max-width:min(460px,calc(100vw - 12px))}
#putProvPop .ui2-sec{font:800 9.5px Arial!important;letter-spacing:.9px;color:#9fb6d3!important;text-transform:uppercase;margin:9px 2px 5px!important;display:block}#putProvPop .ui2-sec:first-child{margin-top:0!important}
html body #putProvPop button{width:100%;text-align:left;min-height:44px;padding:8px 12px;border-radius:10px;border:0;background:rgba(255,255,255,.05);box-shadow:inset 0 0 0 1px #2b4a70;color:#fff;font:700 14px Arial;margin:2px 0}
#putPredaja{position:fixed;left:0;right:0;bottom:0;background:#eef3fa;z-index:55;display:flex;gap:18px;padding:18px 22px;font:15px Arial;color:#102b52;box-sizing:border-box;overflow:auto}
#putPredaja .pp-col{background:#fff;border:1px solid #d5e1f0;border-radius:14px;padding:14px 16px;box-shadow:0 2px 8px rgba(15,42,74,.06);align-self:flex-start;min-width:0}
#putPredaja h2{font:800 18px Arial;margin:0 0 6px;color:#0f2a4a}#putPredaja h3{font:800 12.5px Arial;color:#5b6b80;margin:14px 0 6px;letter-spacing:.3px}#putPredaja .pp-sub{color:#5b6b80;font-size:13px;margin:0 0 4px}
#putPredaja .pp-it{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;border:1px solid #e3ebf5;margin:5px 0;background:#fbfdff}
#putPredaja .pp-ok{width:26px;height:26px;border-radius:50%;background:#166534;color:#fff;display:inline-flex;align-items:center;justify-content:center;font-weight:800;flex:0 0 auto}#putPredaja .pp-ok.wa{background:#f59e0b}
#putPredaja .pp-it b{flex:1;min-width:0}#putPredaja .pp-it small{color:#5b6b80;font-weight:400}
#putPredaja .pp-sb{border:1px solid #9dbbe0;background:#fff;color:#17457f;border-radius:9px;padding:7px 11px;font:700 13px Arial;min-height:38px}
#putPredaja .pp-big{display:block;width:100%;text-align:left;border:0;border-radius:12px;padding:14px 16px;margin:8px 0;font:800 16px Arial;background:#17457f;color:#fff;min-height:52px}
#putPredaja .pp-big small{display:block;font:500 12.5px Arial;color:#c8dbf3;margin-top:3px}#putPredaja .pp-big.sec{background:#fff;color:#17457f;border:1px solid #9dbbe0;font-size:15px}#putPredaja .pp-big.sec small{color:#5b6b80}#putPredaja .pp-big:disabled{opacity:.7}
#putPredaja .pp-warn{margin-top:10px;padding:10px 12px;border-radius:10px;background:#fff7ed;border:1px solid #fdba74;color:#7c2d12;font-size:13.5px}
#putPredaja .pp-okbox{margin-top:10px;padding:10px 12px;border-radius:10px;background:#f0fdf4;border:1px solid #86efac;color:#14532d;font-size:13.5px}
#putPredaja .pp-x{min-height:40px;padding:0 14px;border-radius:10px;border:1px solid #9dbbe0;background:#fff;color:#17457f;font:700 14px Arial}
@media (max-width:900px){#putPredaja{flex-direction:column}}`; document.head.appendChild(s); }

  /* ---------- pokretanje ---------- */
  let lastP = null;
  function tick() {
    if (!ui2()) return; if (!header()) return; buildBar(); menuTick(); sjSync();
    const p = pname(); if (p !== lastP) { lastP = p; closePredaja(); const fs = floors(); const m = store.get(modeKey(), '') || 'skica'; setMode(fs.length && !fs.some(hasNacrt) ? 'skica' : m, false); }
    else if (!mode) setMode('skica', false);
    if (PC && p && pcOpen !== p && window.IzmjeraNacrti) { const w = $('work'), hm = $('home'); if (w && !w.classList.contains('hidden') && (!hm || hm.classList.contains('hidden'))) { pcOpen = p; setTimeout(() => go('tlocrt'), 200); } } /* v3.38: na računalu izmjera se otvara odmah u Tlocrtu; v3.49: ne pri pokretanju dok je početni zaslon */
    renderHeader();
    { const top = $('appTop'), d = $('putSteps'); if (top && d) { d.classList.remove('cmp'); if (top.scrollWidth > top.clientWidth + 2 || d.scrollWidth > d.clientWidth + 2 || [...d.querySelectorAll('.put-lb')].some(x => x.scrollWidth > x.clientWidth + 1)) d.classList.add('cmp'); } /* v3.11: i kad se nazivi u strelicama ne vide cijeli */ }
    /* zatvori Predaju kad se otvori drugi ekran (Nacrti, tlocrt, proračun) ili izađe iz projekta */
    const work = $('work'); if ($('putPredaja') && work && (work.classList.contains('hidden') || work.offsetParent === null)) closePredaja();
  }
  function init() { css(); hintOnce(); setInterval(tick, 900); setTimeout(tick, 300); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  window.IzmjeraPut = { sjSync: () => { sjSig = ''; sjSync(); }, setMode, openPredaja, closePredaja, go, steps, done, mode: () => mode, povXlsx, zipName };
})();
