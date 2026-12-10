/* v3.02 – izgled „tinta i narančasta”
   Gornja traka i stupac alata lijevo čine jedan okvir oko crteža (papir ostaje svijetao).
   Koraci su strelice u gornjoj traci (v3.11). Skica: Linija, Prostorija, Prozor, Vrata veći na vrhu.
   Mjere: Mjeri prvi i veći. Poništi/Vrati (i Hvatanje/Orto u Skici) dolje desno.
   Slojevi: vidi se samo aktivni, dodir otvara popis. */
(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const INK = '#23292f', LN = '#4a535c', MU = '#a3abb3', OR = '#e2c08a', PA = '#f1f2f0';
  const CSS = `
@font-face{font-family:"Barlow Semi Condensed";font-weight:600;src:url(fonts/barlow-semi-condensed-latin-600-normal.woff2)}
@font-face{font-family:"Barlow Semi Condensed";font-weight:600;src:url(fonts/barlow-semi-condensed-latin-ext-600-normal.woff2);unicode-range:U+0100-024F}
@font-face{font-family:"Barlow Semi Condensed";font-weight:700;src:url(fonts/barlow-semi-condensed-latin-700-normal.woff2)}
@font-face{font-family:"Barlow Semi Condensed";font-weight:700;src:url(fonts/barlow-semi-condensed-latin-ext-700-normal.woff2);unicode-range:U+0100-024F}
body.okv.okv-ed{background:${INK}!important}
html body.okv.okv-ed #status{display:none!important}
html body.ui2.okv.okv-ed #work:not(.hidden){margin-left:84px!important;width:calc(100% - 84px)!important;border-top-left-radius:18px!important}
html body.ui2.okv.okv-ed.fullscreen #work:not(.hidden){margin-left:84px!important;width:calc(100% - 84px)!important}
/* gornja traka */
html body.okv:not(.sun) #appTop{height:auto!important;min-height:0!important;max-height:none!important;background:${INK}!important;border-bottom:0!important;flex-wrap:wrap!important;row-gap:0!important;padding-bottom:2px!important}
html body.okv:not(.sun) #appTop button:not(.put-st){background:transparent!important;border:1.5px solid ${LN}!important;color:${PA}!important;border-radius:5px!important;box-shadow:none!important}
html body.okv:not(.sun) #appTop #ui2Tabs button.on{background:${OR}!important;border-color:${OR}!important;color:${INK}!important}
html body.okv:not(.sun) #appTop #ui2Dxf{background:${OR}!important;color:${INK}!important;border-color:${OR}!important;box-shadow:none!important}
html body.okv.sun #appTop{height:auto!important;min-height:0!important;max-height:none!important;flex-wrap:wrap!important;row-gap:0!important;padding-bottom:2px!important} /* v3.11: i na suncu koraci u svom redu */
/* v3.11 koraci kao strelice (B5): ikona u svakom koraku, uredski koraci tamniji s tirkiznim ikonama */
html body.okv #appTop #putSteps{order:99!important;flex:1 0 calc(100% - 20px)!important;max-width:calc(100% - 20px)!important;display:flex!important;align-items:center!important;justify-content:stretch!important;position:relative!important;height:40px!important;margin:3px 10px 7px!important;padding:0!important;gap:0!important;overflow:visible!important;background:none!important;border:0!important}
html body.okv #appTop #putSteps::before,html body.okv #appTop #putSteps::after,html body.okv #appTop #putSteps .put-st::before,html body.okv #appTop #putSteps .put-st::after,html body.okv #appTop #putSteps .put-sep{display:none!important}
html body.okv #appTop #putSteps .put-grp{flex:none!important;display:inline-flex!important;align-items:center;gap:6px;margin:0!important;padding:0 10px 0 0!important;background:none!important;color:#8d969f!important;font:600 12.5px Barlow,Arial!important;white-space:nowrap}
html body.okv #appTop #putSteps .put-grp svg{width:17px!important;height:17px!important;flex:none;vertical-align:0!important}
html body.okv #appTop #putSteps .put-grp.g2{margin-left:10px!important;padding-left:14px!important;border-left:1.5px dashed ${LN}!important;height:38px}
html body.okv #appTop #putSteps .put-st{flex:1 1 auto!important;min-width:0!important;position:relative!important;height:38px!important;min-height:0!important;margin:0 0 0 -11px!important;padding:0 16px 0 26px!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:7px!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:#383f46!important;color:#eceef0!important;clip-path:polygon(0 0,calc(100% - 15px) 0,100% 50%,calc(100% - 15px) 100%,0 100%,15px 50%);cursor:pointer;opacity:1!important;white-space:nowrap;font:600 16px "Barlow Semi Condensed",Arial!important}
html body.okv #appTop #putSteps .put-grp+.put-st{clip-path:polygon(0 0,calc(100% - 15px) 0,100% 50%,calc(100% - 15px) 100%,0 100%);margin-left:0!important;padding-left:14px!important;border-radius:6px 0 0 6px!important}
html body.okv #appTop #putSteps.cmp .put-st{padding:0 14px 0 22px!important}html body.okv #appTop #putSteps.cmp .put-grp+.put-st{padding-left:12px!important}
html body.okv #appTop #putSteps .put-st>*{position:relative;z-index:1;background:none!important;white-space:nowrap}
html body.okv #appTop #putSteps .put-n{width:auto!important;height:auto!important;min-width:0!important;border-radius:0!important;border:0!important;padding:0!important;background:none!important;box-shadow:none!important;color:#a3abb3!important;font:700 14px "Barlow Semi Condensed",Arial!important}
html body.okv #appTop #putSteps .put-lb{display:inline-flex!important;align-items:center;gap:7px;min-width:0;overflow:hidden;padding:0!important;color:#eceef0!important;font:600 16px "Barlow Semi Condensed",Arial!important}
html body.okv #appTop #putSteps .put-ic{display:inline-flex!important;flex:none;width:19px;height:19px}html body.okv #appTop #putSteps .put-ic svg{width:19px!important;height:19px!important;vertical-align:0!important}
html body.okv #appTop #putSteps .put-st i{margin:0!important;padding:0!important;border:0!important;border-radius:0!important;background:none!important;font:600 14px "Barlow Semi Condensed",Arial!important;font-style:normal!important;color:#a3abb3!important}
html body.okv #appTop #putSteps .put-grp.g2~.put-st{background:#2c3238!important}html body.okv #appTop #putSteps .put-grp.g2~.put-st .put-ic{color:#8ee3ec}
@media (hover:hover){html body.okv #appTop #putSteps .put-st:hover{background:#434b53!important}html body.okv #appTop #putSteps .put-grp.g2~.put-st:hover{background:#363d44!important}}
html body.okv #appTop #putSteps .put-st.done,html body.okv #appTop #putSteps .put-st.done:hover,html body.okv #appTop #putSteps .put-grp.g2~.put-st.done,html body.okv #appTop #putSteps .put-grp.g2~.put-st.done:hover{background:#21484d!important}
html body.okv #appTop #putSteps .put-st.done .put-n,html body.okv #appTop #putSteps .put-st.done .put-lb{color:#8ee3ec!important}
html body.okv #appTop #putSteps .put-st.on,html body.okv #appTop #putSteps .put-st.on:hover,html body.okv #appTop #putSteps .put-grp.g2~.put-st.on,html body.okv #appTop #putSteps .put-grp.g2~.put-st.on:hover{background:${OR}!important}
html body.okv #appTop #putSteps .put-st.on .put-n,html body.okv #appTop #putSteps .put-st.on .put-lb,html body.okv #appTop #putSteps .put-st.on i,html body.okv #appTop #putSteps .put-grp.g2~.put-st.on .put-ic{color:${INK}!important;font-weight:700!important}
html body.okv #appTop #putSteps .put-st:active{filter:brightness(1.12)}
/* sunce (svijetla traka) */
html body.okv.sun #appTop #putSteps .put-st{background:#e3e6e9!important;color:${INK}!important}html body.okv.sun #appTop #putSteps .put-lb{color:${INK}!important}html body.okv.sun #appTop #putSteps .put-n,html body.okv.sun #appTop #putSteps .put-st i,html body.okv.sun #appTop #putSteps .put-grp{color:#5b646d!important}html body.okv.sun #appTop #putSteps .put-grp.g2{border-left-color:#b5bcc2!important}
html body.okv.sun #appTop #putSteps .put-grp.g2~.put-st{background:#d3d9dd!important}html body.okv.sun #appTop #putSteps .put-grp.g2~.put-st .put-ic{color:#0e7c86}
@media (hover:hover){html body.okv.sun #appTop #putSteps .put-st:hover{background:#d8dce0!important}html body.okv.sun #appTop #putSteps .put-grp.g2~.put-st:hover{background:#c8cfd4!important}}
html body.okv.sun #appTop #putSteps .put-st.done,html body.okv.sun #appTop #putSteps .put-st.done:hover,html body.okv.sun #appTop #putSteps .put-grp.g2~.put-st.done,html body.okv.sun #appTop #putSteps .put-grp.g2~.put-st.done:hover{background:#c7eaee!important}html body.okv.sun #appTop #putSteps .put-st.done .put-n,html body.okv.sun #appTop #putSteps .put-st.done .put-lb,html body.okv.sun #appTop #putSteps .put-grp.g2~.put-st.done .put-ic{color:#0b5f67!important}
html body.okv.sun #appTop #putSteps .put-st.on,html body.okv.sun #appTop #putSteps .put-st.on:hover,html body.okv.sun #appTop #putSteps .put-grp.g2~.put-st.on,html body.okv.sun #appTop #putSteps .put-grp.g2~.put-st.on:hover{background:${OR}!important}html body.okv.sun #appTop #putSteps .put-st.on .put-n,html body.okv.sun #appTop #putSteps .put-st.on .put-lb,html body.okv.sun #appTop #putSteps .put-st.on i,html body.okv.sun #appTop #putSteps .put-grp.g2~.put-st.on .put-ic{color:${INK}!important;font-weight:700!important}
/* stupac alata lijevo */
html body.okv:not(.okv-ed) #ui2Quick#ui2Quick#ui2Quick#ui2Quick{display:none!important}
html body.okv.okv-ed #ui2Quick#ui2Quick#ui2Quick#ui2Quick{position:fixed!important;left:0!important;right:auto!important;top:var(--ui2-top,46px)!important;bottom:0!important;width:84px!important;max-width:84px!important;min-width:84px!important;height:auto!important;transform:none!important;flex-direction:column!important;flex-wrap:nowrap!important;align-items:center!important;justify-content:flex-start!important;border-radius:0!important;padding:4px 0 10px!important;margin:0!important;gap:0!important;background:${INK}!important;border:0!important;box-shadow:none!important;overflow-y:auto!important;overflow-x:hidden!important;z-index:40!important}
html body.okv.okv-ed.fullscreen #ui2Quick#ui2Quick#ui2Quick#ui2Quick{top:0!important}
html body.okv.okv-ed #ui2Quick#ui2Quick#ui2Quick#ui2Quick{overflow-y:auto!important;overflow-x:hidden!important;scrollbar-width:none}html body.okv.okv-ed #ui2Quick::-webkit-scrollbar{display:none}
html body.okv.okv-sm #ui2Quick#ui2Quick#ui2Quick#ui2Quick button svg{width:15px!important;height:15px!important}html body.okv.okv-sm #ui2Quick#ui2Quick#ui2Quick#ui2Quick button{font-size:11px!important;line-height:1.05!important}html body.okv.okv-sm #ui2Quick#ui2Quick#ui2Quick#ui2Quick button.okv-big svg{width:20px!important;height:20px!important}html body.okv.okv-sm #ui2Quick#ui2Quick#ui2Quick#ui2Quick>.ui2-grp:not(.put-hid){padding:3px 0!important}
html body.okv #ui2Quick#ui2Quick#ui2Quick#ui2Quick::before,html body.okv #ui2Quick#ui2Quick#ui2Quick#ui2Quick::after{display:none!important}
html body.okv #ui2Quick#ui2Quick#ui2Quick#ui2Quick>span{display:none!important}
html body.okv #ui2Quick#ui2Quick#ui2Quick#ui2Quick>.ui2-grp{flex:none!important}
html body.okv #ui2Quick#ui2Quick#ui2Quick#ui2Quick>.ui2-grp:not(.put-hid){display:flex!important;flex-direction:column!important;align-items:center!important;width:100%!important;border-top:1.5px solid #3d454d!important;padding:5px 0!important;margin:0!important;background:none!important}
html body.okv #ui2Quick#ui2Quick#ui2Quick#ui2Quick>.ui2-grp.okv-first{border-top:0!important}
html body.okv #ui2Quick#ui2Quick#ui2Quick#ui2Quick .ui2-gt{display:none!important}
html body.okv #ui2Quick#ui2Quick#ui2Quick#ui2Quick .ui2-gr{display:flex!important;flex-direction:column!important;flex-wrap:nowrap!important;gap:3px!important;width:auto!important;align-items:center!important;padding:0!important;margin:0!important;background:none!important}
html body.okv #ui2Quick#ui2Quick#ui2Quick#ui2Quick button{width:68px!important;min-width:68px!important;max-width:68px!important;height:var(--okv-bh,38px)!important;min-height:var(--okv-bh,38px)!important;max-height:none!important;padding:1px!important;margin:0!important;border:1.5px solid ${LN}!important;border-radius:5px!important;background:transparent!important;color:${PA}!important;box-shadow:none!important;font:600 12px "Barlow Semi Condensed",Arial!important}
html body.okv #ui2Quick#ui2Quick#ui2Quick#ui2Quick button *{color:inherit!important;font-family:"Barlow Semi Condensed",Arial!important}
html body.okv #ui2Quick#ui2Quick#ui2Quick#ui2Quick button svg{width:18px!important;height:18px!important}
html body.okv #ui2Quick#ui2Quick#ui2Quick#ui2Quick button.okv-big{height:var(--okv-bb,50px)!important;min-height:var(--okv-bb,50px)!important;border-color:#c9ced3!important;font-size:13.5px!important}
html body.okv #ui2Quick#ui2Quick#ui2Quick#ui2Quick button.okv-big svg{width:23px!important;height:23px!important}
html body.okv #ui2Quick#ui2Quick#ui2Quick#ui2Quick button.on,html body.okv #ui2Quick#ui2Quick#ui2Quick#ui2Quick button.active{background:${OR}!important;border-color:${OR}!important;color:${INK}!important}
html body.okv #ui2Quick#ui2Quick#ui2Quick#ui2Quick button.put-hid{display:none!important}
/* Poništi / Vrati (+ Hvatanje / Orto u Skici) dolje desno */
html body.okv #work #ui2Un{top:auto!important;left:auto!important;right:14px!important;bottom:14px!important;transform:none!important;border-radius:6px!important;background:#fff!important;border:1.5px solid ${INK}!important;padding:6px!important;gap:6px!important;box-shadow:0 4px 14px rgba(35,41,47,.18)!important;flex-direction:row!important;align-items:center!important;z-index:30!important}
html body.okv #work #ui2Un>span{display:none!important}
html body.okv #work #ui2Un>button{width:56px!important;min-width:56px!important;height:46px!important;border:1.5px solid #9aa3ad!important;background:#fff!important;color:${INK}!important;border-radius:5px!important;box-shadow:none!important}
html body.okv #work #ui2Un>button.on,html body.okv #work #ui2Un>button.active{background:${OR}!important;border-color:${OR}!important;color:${INK}!important}
/* v3.06: ikone dolje desno tamne, uključeno narančasto */
html body.okv #work #ui2Un>button svg,html body.okv #work #ui2Un>button.ui2-ico svg{color:${INK}!important}
html body.okv #work #ui2Un>button.on svg,html body.okv #work #ui2Un>button.active svg{color:${INK}!important}
html body.okv #work #ui2Un>button:disabled svg,html body.okv #work #ui2Un>button.dis svg{color:#b8bec4!important}
html body.okv #ui2Pen{gap:7px}html body.okv:not(.sun) #ui2Pen#ui2Pen{display:inline-flex;align-items:center;gap:7px;height:34px;padding:0 10px;border-radius:5px;background:transparent!important;box-shadow:none!important;border:1.5px solid ${LN};box-sizing:border-box;font:700 15px "Barlow Semi Condensed",Arial!important;color:#fff!important}html body.okv:not(.sun) #ui2Pen#ui2Pen.low{border-color:${OR}!important;color:${OR}!important}html body.okv:not(.sun) #ui2Pen#ui2Pen.chg{color:#5fd0dc!important}
html body.okv:not(.sun) #appTop #laserBtn.active{background:${OR}!important;border-color:${OR}!important;color:${INK}!important;box-shadow:none!important}
/* slojevi: samo aktivni, dodir otvara popis */
html body.okv #ui2Lay:not(.okv-open) button:not(.on){display:none!important}
html body.okv #ui2Lay:not(.okv-open) button.on{display:inline-flex!important;flex-direction:row!important;align-items:center!important;white-space:nowrap!important}html body.okv #ui2Lay:not(.okv-open) button.on::after{content:"▾";font-size:12px;margin-left:6px;position:static!important;display:inline!important}
html body.okv #ui2Lay button.on{background:${INK}!important;border-color:${INK}!important}
html body.okv #vdPanel .vd-row button.pri{background:${INK}!important;border-color:${INK}!important}
/* početni zaslon: Izmjere, Projekti, Zadaci – isti stil */
@font-face{font-family:Barlow;font-weight:500;src:url(fonts/barlow-latin-500-normal.woff2)}@font-face{font-family:Barlow;font-weight:500;src:url(fonts/barlow-latin-ext-500-normal.woff2);unicode-range:U+0100-024F}
@font-face{font-family:Barlow;font-weight:600;src:url(fonts/barlow-latin-600-normal.woff2)}@font-face{font-family:Barlow;font-weight:600;src:url(fonts/barlow-latin-ext-600-normal.woff2);unicode-range:U+0100-024F}
@font-face{font-family:Barlow;font-weight:700;src:url(fonts/barlow-latin-700-normal.woff2)}@font-face{font-family:Barlow;font-weight:700;src:url(fonts/barlow-latin-ext-700-normal.woff2);unicode-range:U+0100-024F}
html body.okv:not(.okv-ed) #ui2Un{display:none!important}
html body.okv #home{background:${PA}!important}
html body.okv #home,html body.okv #home button,html body.okv #home input,html body.okv #home select{font-family:Barlow,Arial,sans-serif!important}
html body.okv #homeMain{background:${PA}!important}
html body.okv #homeSide{background:${INK}!important;color:${PA}!important;border:0!important;box-shadow:none!important}
html body.okv #homeSide .brand-home-title{color:#fff!important;font-family:"Barlow Semi Condensed",Arial!important}
html body.okv #homeSide .brand-home-number{color:${OR}!important}
html body.okv #homeSide .brand-home-subtitle{color:${MU}!important}
html body.okv #homeSide .hv2-sec{color:#8b949e!important;border-color:#3d454d!important}
html body.okv #homeSide button{background:transparent!important;color:#e6e9ec!important;box-shadow:none!important;border-color:${LN}!important}
html body.okv #homeSide button span{color:${MU}!important;background:transparent!important}
html body.okv #homeSide button.on{background:${OR}!important;color:${INK}!important;border-color:${OR}!important}
html body.okv #homeSide button.on span,html body.okv #homeSide button.on i{color:${INK}!important}
html body.okv #homeSide #newproject,html body.okv #homeSide #hkNewReg,html body.okv #homeSide #newTaskSide,html body.okv #homeSide #newMeet{background:${OR}!important;color:${INK}!important;border:0!important;border-radius:6px!important;font-family:"Barlow Semi Condensed",Arial!important;font-weight:700!important;box-shadow:none!important}
html body.okv #homeSide #pcOpen{background:transparent!important;border:1.5px dashed #69727b!important;color:${PA}!important;border-radius:6px!important}
html body.okv #homeSide #pcOpen small{color:${MU}!important}
html body.okv #hkTabs{background:${INK}!important;border-radius:6px!important}
html body.okv #hkTabs button{color:#c9ced3!important;font-family:"Barlow Semi Condensed",Arial!important;font-weight:700!important;font-size:17px!important;border-radius:4px!important}
html body.okv #hkTabs button.on{background:${OR}!important;color:${INK}!important;box-shadow:none!important}
html body.okv #hkTabs button span{background:rgba(255,255,255,.14)!important;color:inherit!important}
html body.okv #hkTabs button.on span{background:rgba(35,41,47,.15)!important}
html body.okv .hk-gh{font-family:"Barlow Semi Condensed",Arial!important;font-weight:700!important;font-size:14px!important;color:${INK}!important}
html body.okv .hk-gh span{background:#fff!important;border:1.5px solid #c9ced3!important;color:${INK}!important}
html body.okv .hk-r{border-top:1.5px solid #dde1e5!important;border-right:1.5px solid #dde1e5!important;border-bottom:1.5px solid #dde1e5!important;border-radius:6px!important;box-shadow:none!important}
html body.okv .hk-r .fnx{border:1.5px solid ${INK}!important;color:${INK}!important;border-radius:5px!important;background:#fff!important}
html body.okv .fz-chip{border:1.5px solid #c9ced3!important;border-radius:6px!important;background:#fff!important;color:${INK}!important}
html body.okv .fz-chip.on{background:${INK}!important;color:#fff!important;border-color:${INK}!important}
html body.okv #homeMain input[type="search"],html body.okv #homeMain input.hk-srch,html body.okv #homeMain .hk-srch input{border:1.5px solid #c9ced3!important;border-radius:6px!important;box-shadow:none!important;background:#fff!important}
html body.okv [style*="linear-gradient(135deg,#0f2a4a"]{background:${INK}!important}
html body.okv [style*="linear-gradient(135deg,#1d4ed8"]{background:${INK}!important}
html body.okv #npOv{background:rgba(35,41,47,.6)!important}
html body.okv button[style*="background:#17457f"]{background:${INK}!important}
html body.okv button[data-a="ok"][style*="background:#2563eb"],html body.okv button[data-a="ok"][style*="background:#17457f"]{background:${OR}!important;color:${INK}!important}
html body.okv #homeSide#homeSide#homeSide button[data-f]{background:transparent!important;color:#e6e9ec!important;border-color:transparent!important}
html body.okv #homeSide#homeSide#homeSide button[data-f] *{color:inherit!important}
html body.okv #homeSide#homeSide#homeSide button[data-f][style*="#1e40af"]{background:${OR}!important;color:${INK}!important}
html body.okv #homeContinue{background:${INK}!important;background-image:none!important;border-radius:6px!important;box-shadow:none!important}html body.okv #homeContinue .hv2-k{color:${OR}!important}html body.okv #homeContinue#homeContinue{background:${INK}!important;color:#fff!important}html body.okv #homeContinue button.go{background:${INK}!important;background-image:none!important;color:#fff!important;box-shadow:none!important}html body.okv #homeContinue .hv2-b{background:${OR}!important;color:${INK}!important;border:0!important;box-shadow:none!important}
html body.okv .it-now{background:#f8f0e1!important;border-color:#f8f0e1!important}html body.okv .it-now small{color:#8a6a2e!important}html body.okv .it-now .b button{border-color:${INK}!important;color:${INK}!important}html body.okv .it-now .b button.p{background:${OR}!important;border-color:${OR}!important;color:${INK}!important}
html body.okv #homeSide .hv2-file,html body.okv #homeSide .hv2-file span{color:#e6e9ec!important}html body.okv #homeSide .hv2-file small{color:${MU}!important}
/* duplikati */
html body.okv.okv-en #terenSjever{display:none!important}
/* v3.15 – U uredu (Tlocrt, Energetika / Pročelja, Nacrti, Predaja) u tinti i pijesku */
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz){background:#f4f4f2!important;color:#23292f!important;font-family:Barlow,Arial,sans-serif!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) :is(button,input,select,textarea){font-family:inherit}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) .tl-head{background:#23292f!important;min-height:56px!important;padding:8px 12px!important;gap:12px!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) .tl-head>b{display:inline-flex!important;align-items:center;gap:9px;font:700 21px "Barlow Semi Condensed",Arial!important;color:#fff!important;letter-spacing:0!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) .tl-head>b svg{width:22px;height:22px;flex:none;color:#8ee3ec}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) .tl-head .tl-ver{background:#383f46!important;color:#a3abb3!important;font:600 12px "Barlow Semi Condensed",Arial!important;border-radius:4px!important;padding:2px 6px!important}
html body.okv :is(#tlFloor,#enProj,#nfProj){color:#a3abb3!important;font:500 14.5px Barlow,Arial!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) .tl-head .tl-btn{background:transparent!important;border:1.5px solid #4a535c!important;color:#eceef0!important;border-radius:5px!important;min-height:38px!important;padding:0 14px!important;font:600 15.5px "Barlow Semi Condensed",Arial!important;box-shadow:none!important}
html body.okv :is(#tlWiz,#enWiz,#uvWiz) .tl-steps{gap:0!important;align-items:center!important;row-gap:4px!important}
html body.okv :is(#tlWiz,#enWiz,#uvWiz) .tl-steps span{display:inline-flex!important;align-items:center;height:38px;box-sizing:border-box;margin:0 0 0 -10px!important;padding:0 17px 0 26px!important;border-radius:0!important;background:#383f46!important;color:#c9ced3!important;font:600 15.5px "Barlow Semi Condensed",Arial!important;white-space:nowrap;clip-path:polygon(0 0,calc(100% - 14px) 0,100% 50%,calc(100% - 14px) 100%,0 100%,14px 50%)}
html body.okv :is(#tlWiz,#enWiz,#uvWiz) .tl-steps span:first-child{margin-left:0!important;padding-left:15px!important;border-radius:5px 0 0 5px!important;clip-path:polygon(0 0,calc(100% - 14px) 0,100% 50%,calc(100% - 14px) 100%,0 100%)}
html body.okv :is(#tlWiz,#enWiz,#uvWiz) .tl-steps span.on{background:#e2c08a!important;color:#23292f!important;font-weight:700!important}
html body.okv :is(#tlWiz,#enWiz,#uvWiz) .tl-steps span.done{color:#8ee3ec!important}
html body.okv :is(#tlWiz,#enWiz,#uvWiz) .tl-steps span.done::before{content:"✓";margin-right:6px}
@media (hover:hover){html body.okv #enWiz .tl-steps span:not(.on):hover{background:#434b53!important}}
html body.okv :is(#tlWiz,#enWiz,#uvWiz) .tl-steps:has(span:nth-child(8)){order:5;flex-basis:100%;margin-left:0!important}
html body.okv :is(#tlWiz,#enWiz,#uvWiz) .tl-head:has(.tl-steps span:nth-child(8))>.tl-btn:last-child{margin-left:auto}
@media (max-width:1000px){html body.okv :is(#tlWiz,#enWiz,#uvWiz) .tl-steps{order:5;flex-basis:100%;margin-left:0!important}html body.okv :is(#tlWiz,#enWiz,#uvWiz) .tl-head>.tl-btn:last-child{margin-left:auto}
html body.okv :is(#tlWiz,#enWiz,#uvWiz) .tl-steps:has(span:nth-child(8)){gap:5px!important}html body.okv :is(#tlWiz,#enWiz,#uvWiz) .tl-steps:has(span:nth-child(8)) span{clip-path:none!important;margin:0!important;padding:0 11px!important;border-radius:5px!important;height:36px}}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) :is(#tlFlow,#enFlow,#nfFlow){background:#23292f!important;padding:0 12px 10px!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) :is(#tlFlow,#enFlow,#nfFlow) .tl-btn{background:transparent!important;border:1.5px solid #4a535c!important;color:#eceef0!important;border-radius:5px!important;min-height:40px!important;padding:0 14px!important;font:600 16px "Barlow Semi Condensed",Arial!important;box-shadow:none!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) :is(#tlFlow,#enFlow,#nfFlow) .tl-btn.nf-st.on{background:#e2c08a!important;border-color:#e2c08a!important;color:#23292f!important;font-weight:700!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) :is(#tlFlow,#enFlow,#nfFlow) .tl-btn.nf-fl{background:#383f46!important;border-color:#383f46!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) :is(#tlFlow,#enFlow,#nfFlow) .tl-btn.nf-fl.on{background:#f1f2f0!important;border-color:#f1f2f0!important;color:#23292f!important;font-weight:700!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) :is(#tlFlow,#enFlow,#nfFlow) .nf-ok{color:#86d9a0!important}html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) :is(#tlFlow,#enFlow,#nfFlow) .nf-chg{color:#f0b45a!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) :is(#tlFlow,#enFlow,#nfFlow) .nf-wip{color:#8ee3ec!important}html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) :is(#tlFlow,#enFlow,#nfFlow) .nf-new{color:#a3abb3!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) :is(#tlFlow,#enFlow,#nfFlow) .nf-fl.on .nf-ok{color:#15803d!important}html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) :is(#tlFlow,#enFlow,#nfFlow) .nf-fl.on .nf-chg{color:#b45309!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) :is(#tlFlow,#enFlow,#nfFlow) .nf-fl.on .nf-wip{color:#0f7c8c!important}html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) :is(#tlFlow,#enFlow,#nfFlow) .nf-fl.on .nf-new{color:#69727b!important}
html body.okv :is(#tlWiz,#enWiz,#uvWiz) .tl-view{background:#fff!important;border-right:1px solid #dfe2e5!important}
html body.okv :is(#tlWiz,#enWiz,#uvWiz) .tl-panel{background:#f4f4f2!important;padding:14px 16px 18px!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) h3{font:700 21px "Barlow Semi Condensed",Arial!important;color:#23292f!important;letter-spacing:0!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) .tl-panel h3{margin:4px 0 6px!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) hr{border:0!important;border-top:1px solid #dfe2e5!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) .tl-note{color:#5b646d!important;font:500 13.5px/1.4 Barlow,Arial!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) .tl-field{font:600 14.5px Barlow,Arial!important;color:#23292f!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) :is(.tl-field input,.tl-field select,.en-sel,.en-layer input,.en-op-f input,.tl-val){border:1.5px solid #c9ced3!important;border-radius:6px!important;background:#fff!important;color:#23292f!important;font-family:Barlow,Arial!important;font-weight:600!important;box-shadow:none!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) :is(input,select):focus{outline:none!important;border-color:#c9a56a!important;box-shadow:0 0 0 3px rgba(226,192,138,.45)!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) .tl-btn{background:#fff!important;border:1.5px solid #23292f!important;color:#23292f!important;border-radius:6px!important;font:600 16px "Barlow Semi Condensed",Arial!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) .tl-btn:active{background:#fbf6ec!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) .tl-btn.primary{background:#e2c08a!important;border-color:#e2c08a!important;color:#23292f!important;font-weight:700!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) .tl-btn.primary:active{background:#d6b073!important}
html body.okv #tlPanel:has(#tlFlowDone) .tl-btn.primary:not(#tlFlowDone){background:#fff!important;border-color:#23292f!important;font-weight:600!important}
html body.okv :is(#tlWiz,#enWiz,#uvWiz) .tl-zoom .tl-btn{border-color:#c9ced3!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) .tl-chip{background:#fff!important;border:1.5px solid #c9ced3!important;color:#23292f!important;border-radius:6px!important;font:600 16px "Barlow Semi Condensed",Arial!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) .tl-chip.on{background:#e2c08a!important;border-color:#e2c08a!important;font-weight:700!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) .tl-check{color:#23292f!important;font:600 15px Barlow,Arial!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) input[type=checkbox]{accent-color:#23292f!important}
html body.okv :is(#tlWiz,#enWiz,#nfWiz,#uvWiz) .tl-actions.sticky{background:#f4f4f2!important;border-top:1px solid #dfe2e5!important}
html body.okv :is(#tlWiz,#enWiz,#uvWiz) .tl-row{border-color:#dfe2e5!important;border-radius:8px!important}
html body.okv :is(#tlWiz,#enWiz,#uvWiz) .tl-or{background:#f4f4f2!important;border:1.5px solid #c9ced3!important;color:#23292f!important;border-radius:6px!important}
html body.okv :is(#tlWiz,#enWiz,#uvWiz) .tl-role{color:#69727b!important}
html body.okv :is(#tlWiz,#enWiz,#uvWiz) :is(.tl-big,.tl-warn){background:#fbf6ec!important;border:1.5px solid #e2c08a!important;border-radius:8px!important;color:#23292f!important}
html body.okv :is(#tlWiz,#enWiz,#uvWiz) :is(.tl-big,.tl-warn) .tl-btn.primary{background:#fff!important;border-color:#23292f!important}
html body.okv :is(#tlWiz,#enWiz,#uvWiz) .tl-pdfset .tl-logo img{border-color:#dfe2e5!important}
html body.okv #enWiz :is(.en-info,.en-det,.en-op,.en-seg){background:#fff!important;border:1px solid #dfe2e5!important;border-radius:8px!important}
html body.okv #enWiz .en-box{background:#fff!important;border:1.5px solid #dfe2e5!important;border-radius:8px!important}
html body.okv #enWiz .en-box-h{color:#23292f!important;font:700 17.5px "Barlow Semi Condensed",Arial!important}
html body.okv #enWiz .en-tab th{background:#f4f4f2!important;color:#5b646d!important;font-weight:600!important}
html body.okv #enWiz .en-tab :is(th,td){border-bottom-color:#e7e9eb!important}
html body.okv #enWiz .en-sm{color:#5b646d!important}
html body.okv #enWiz .en-legend{background:rgba(255,255,255,.94)!important;font:500 12.5px Barlow,Arial!important;color:#23292f}
html body.okv #nfBody{padding:18px 22px!important}
html body.okv #nfBody table{background:#fff;box-shadow:0 0 0 1px #dfe2e5;border-radius:8px}
html body.okv #nfBody tr[style*="475569"]{color:#69727b!important}
html body.okv #nfBody tr[style*="dbe4f0"]{border-top-color:#e7e9eb!important}
html body.okv #putPredaja{background:#f1f2f0!important;color:#23292f!important;font:500 15px Barlow,Arial,sans-serif!important}
html body.okv #putPredaja .pp-col{border:1px solid #dfe2e5!important;border-radius:8px!important;box-shadow:none!important;padding:16px 18px!important}
html body.okv #putPredaja h2{font:700 23px "Barlow Semi Condensed",Arial!important;color:#23292f!important}
html body.okv #putPredaja h3{font:600 13.5px Barlow,Arial!important;color:#7d868f!important;letter-spacing:0!important;margin:16px 0 2px!important}
html body.okv #putPredaja .pp-sub{color:#5b646d!important;font-size:14px!important}
html body.okv #putPredaja .pp-it{background:none!important;border:0!important;border-top:1px solid #eceef0!important;border-radius:0!important;margin:0!important;padding:9px 2px!important}
html body.okv #putPredaja .pp-it b{font:600 15px Barlow,Arial!important}
html body.okv #putPredaja .pp-it small{color:#69727b!important;font:500 13px Barlow,Arial!important}
html body.okv #putPredaja .pp-ok{width:24px!important;height:24px!important;box-sizing:border-box;background:#e4f2e8!important;color:#1f7a45!important;border:1.5px solid #7cc49a!important;font:700 14px "Barlow Semi Condensed",Arial!important}
html body.okv #putPredaja .pp-ok.wa{background:#f8f0e1!important;color:#8a6a2e!important;border-color:#c9a56a!important}
html body.okv #putPredaja .pp-sb{background:#fff!important;border:1.5px solid #23292f!important;color:#23292f!important;border-radius:6px!important;min-height:36px!important;padding:0 12px!important;font:600 14.5px "Barlow Semi Condensed",Arial!important}
html body.okv #putPredaja .pp-big{display:flex!important;flex-wrap:wrap;align-items:center;column-gap:10px;background:#e2c08a!important;color:#23292f!important;border:1.5px solid #e2c08a!important;border-radius:8px!important;font:700 19px "Barlow Semi Condensed",Arial!important}
html body.okv #putPredaja .pp-big small{flex-basis:100%;padding-left:31px;color:#5c4718!important;font:500 13px Barlow,Arial!important}
html body.okv #putPredaja .pp-big svg{width:21px;height:21px;flex:none}
html body.okv #putPredaja .pp-big.sec{background:#fff!important;border-color:#c9ced3!important;font:600 17px "Barlow Semi Condensed",Arial!important}
html body.okv #putPredaja .pp-big.sec svg{color:#0f7c8c}
html body.okv #putPredaja .pp-big.sec small{color:#69727b!important}
html body.okv #putPredaja .pp-warn{background:#fbf6ec!important;border:1.5px solid #e2c08a!important;color:#23292f!important;border-radius:8px!important}
html body.okv #putPredaja .pp-okbox{border-radius:8px!important}
html body.okv #putPredaja .pp-x{background:#fff!important;border:1.5px solid #c9ced3!important;color:#23292f!important;border-radius:6px!important;font:600 15px "Barlow Semi Condensed",Arial!important}
/* v3.21 – raspored C: alati gore vodoravno (Linija, Prostorija, Prozor, Vrata desno), koraci lijevo okomito kao strelice prema dolje */
html body.okv.okv-ed.okv-h #work:not(.hidden){margin-left:86px!important;width:calc(100% - 86px)!important;margin-top:var(--okv-tb,66px)!important;height:calc(100dvh - var(--ui2-top,46px) - var(--okv-tb,66px))!important}
html body.okv.okv-ed.okv-h.fullscreen #work:not(.hidden){margin-left:0!important;width:100%!important;height:calc(100dvh - var(--okv-tb,66px))!important}
html body.okv.okv-ed.okv-h #appTop #putSteps{position:fixed!important;left:0!important;top:var(--ui2-top,48px)!important;bottom:0!important;width:86px!important;max-width:86px!important;flex:none!important;height:auto!important;margin:0!important;padding:8px 6px 12px!important;flex-direction:column!important;align-items:stretch!important;justify-content:flex-start!important;gap:6px!important;background:${INK}!important;z-index:41!important;overflow-y:auto!important;overflow-x:hidden!important;scrollbar-width:none;border-right:1px solid #343c44!important}
html body.okv.okv-ed.okv-h #appTop #putSteps .put-grp{padding:2px 2px 0!important;margin:0!important;gap:4px!important;font:600 11.5px Barlow,Arial!important;white-space:nowrap}
html body.okv.okv-ed.okv-h #appTop #putSteps .put-grp svg{width:15px!important;height:15px!important}
html body.okv.okv-ed.okv-h #appTop #putSteps .put-grp.g2{margin:8px 0 0!important;padding:10px 2px 0!important;border-left:0!important;border-top:1.5px dashed ${LN}!important;height:auto!important}
html body.okv.okv-ed.okv-h #appTop #putSteps .put-st,html body.okv.okv-ed.okv-h #appTop #putSteps .put-grp+.put-st{flex:none!important;height:auto!important;min-height:86px!important;margin:0!important;padding:8px 4px 18px!important;flex-direction:column!important;gap:2px!important;border-radius:6px 6px 0 0!important;clip-path:polygon(0 0,100% 0,100% calc(100% - 13px),50% 100%,0 calc(100% - 13px))!important;white-space:normal!important}
html body.okv.okv-ed.okv-h #appTop #putSteps .put-n{position:absolute!important;top:5px;left:7px;font-size:12px!important}
html body.okv.okv-ed.okv-h #appTop #putSteps .put-lb{flex-direction:column!important;gap:3px!important;white-space:normal!important;overflow:visible!important;text-align:center;font-size:14.5px!important;line-height:1.05!important;font-weight:700!important}
html body.okv.okv-ed.okv-h #appTop #putSteps .put-lb .put-t{white-space:normal!important;display:inline!important}
html body.okv.okv-ed.okv-h #appTop #putSteps .put-ic,html body.okv.okv-ed.okv-h #appTop #putSteps .put-ic svg{width:22px!important;height:22px!important}
html body.okv.okv-ed.okv-h #appTop #putSteps .put-st i{font-size:12.5px!important;white-space:nowrap}
html body.okv.okv-ed.okv-h #ui2Quick#ui2Quick#ui2Quick#ui2Quick{left:86px!important;right:0!important;top:var(--ui2-top,46px)!important;bottom:auto!important;width:auto!important;max-width:none!important;min-width:0!important;height:var(--okv-tb,66px)!important;flex-direction:row!important;align-items:center!important;justify-content:flex-start!important;padding:0 10px!important;overflow:visible!important;border-bottom:1px solid #343c44!important;background:#262d34!important}
html body.okv.okv-ed.okv-h.fullscreen #ui2Quick#ui2Quick#ui2Quick#ui2Quick{left:0!important;top:0!important}
html body.okv.okv-ed.okv-h #ui2Quick#ui2Quick#ui2Quick#ui2Quick>.ui2-grp:not(.put-hid){flex-direction:row!important;width:auto!important;padding:0!important;border:1.5px solid ${LN}!important;border-left:0!important;border-right:0!important;border-radius:0!important;background:${INK}!important;overflow:hidden}
html body.okv.okv-ed.okv-h #ui2Quick#ui2Quick#ui2Quick#ui2Quick>.ui2-grp.okv-sf{border-left:1.5px solid ${LN}!important;border-radius:10px 0 0 10px!important}
html body.okv.okv-ed.okv-h #ui2Quick#ui2Quick#ui2Quick#ui2Quick>.ui2-grp.okv-sl{border-right:1.5px solid ${LN}!important;border-radius:0 10px 10px 0!important}
html body.okv.okv-ed.okv-h #ui2Quick#ui2Quick#ui2Quick#ui2Quick>.ui2-grp.okv-sf.okv-sl{border-radius:10px!important}
html body.okv.okv-ed.okv-h #ui2Quick#ui2Quick#ui2Quick#ui2Quick>.ui2-grp.okv-r{order:9!important;margin-left:auto!important;border:1.5px solid #6b7580!important;border-radius:10px!important;background:#2c343c!important}
html body.okv.okv-ed.okv-h #ui2Quick#ui2Quick#ui2Quick#ui2Quick .ui2-gr{flex-direction:row!important;gap:0!important}
html body.okv.okv-ed.okv-h #ui2Quick#ui2Quick#ui2Quick#ui2Quick button{width:66px!important;min-width:66px!important;max-width:66px!important;height:54px!important;min-height:54px!important;border:0!important;border-left:1px solid #3a434b!important;border-radius:0!important;font-size:12.5px!important}
html body.okv.okv-ed.okv-h #ui2Quick#ui2Quick#ui2Quick#ui2Quick .ui2-grp.okv-sf .ui2-gr>button:first-child,html body.okv.okv-ed.okv-h #ui2Quick#ui2Quick#ui2Quick#ui2Quick .ui2-grp.okv-r .ui2-gr>button:first-child{border-left:0!important}
html body.okv.okv-ed.okv-h #ui2Quick#ui2Quick#ui2Quick#ui2Quick button svg{width:21px!important;height:21px!important}
html body.okv.okv-ed.okv-h #ui2Quick#ui2Quick#ui2Quick#ui2Quick button.okv-big{width:88px!important;min-width:88px!important;max-width:88px!important;height:54px!important;min-height:54px!important;font-size:13.5px!important}
html body.okv.okv-ed.okv-h #ui2Quick#ui2Quick#ui2Quick#ui2Quick button.okv-big svg{width:24px!important;height:24px!important}
html body.okv.okv-ed.okv-h #ui2Quick#ui2Quick#ui2Quick#ui2Quick button.on,html body.okv.okv-ed.okv-h #ui2Quick#ui2Quick#ui2Quick#ui2Quick button.active{background:${OR}!important;color:${INK}!important}
html body.okv.okv-ed.okv-h #ui2Quick#ui2Quick #putSjever.sj-n::after{top:4px!important;right:6px!important;z-index:2} /* v3.23: uskličnik unutar gumba (traka reže sve iznad) */
html body.okv.okv-ed.okv-h #appTop #putSteps .put-pdf{margin:auto 0 0!important;flex:none!important;min-height:64px!important;padding:6px 4px!important;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;gap:3px!important;border-radius:10px!important;background:#2c343c!important;border:1px solid #4b555d!important;color:#e8c58a!important;font:700 12.5px Barlow,Arial!important;clip-path:none!important}html body.okv.okv-ed.okv-h #appTop #putSteps .put-pdf svg{width:22px!important;height:22px!important}html body.okv.okv-ed.okv-h #appTop #putSteps .put-pdf:active{background:#3b444b!important} /* v3.26: PDF etaže na dnu lijevog stupca */
html body.okv.okv-h #ui2Quick .vd-badge,html body.okv.okv-h #appTop .vd-badge{top:3px!important;right:4px!important;z-index:2} /* v3.25: broj „još N” na gumbu Mjeri unutar gumba */
@media (max-width:1180px){html body.okv.okv-ed.okv-h #ui2Quick#ui2Quick#ui2Quick#ui2Quick button{width:56px!important;min-width:56px!important;max-width:56px!important;font-size:11px!important}html body.okv.okv-ed.okv-h #ui2Quick#ui2Quick#ui2Quick#ui2Quick button.okv-big{width:72px!important;min-width:72px!important;max-width:72px!important;font-size:12px!important}}
@media (max-width:980px){html body.okv.okv-ed.okv-h #ui2Quick#ui2Quick#ui2Quick#ui2Quick button{width:46px!important;min-width:46px!important;max-width:46px!important;font-size:9.5px!important}html body.okv.okv-ed.okv-h #ui2Quick#ui2Quick#ui2Quick#ui2Quick button.okv-big{width:58px!important;min-width:58px!important;max-width:58px!important;font-size:10.5px!important}html body.okv.okv-ed.okv-h #ui2Quick#ui2Quick#ui2Quick#ui2Quick{padding:0 4px!important}}`;
  const T0 = b => (b.dataset.t || b.title || '').split(' (')[0];
  let laid = false;
  function inject() { if ($('okvCss')) return; const s = document.createElement('style'); s.id = 'okvCss'; s.textContent = CSS; document.head.appendChild(s); document.body.classList.add('okv'); document.body.classList.add('okv-h'); }
  function reorg() {
    const q = $('ui2Quick'); if (!q || !q.querySelector('.ui2-grp')) return; if (q.parentNode !== document.body) document.body.appendChild(q); /* izvan #work – stupac lijevo, ne reže se */
    const B = t => [...q.querySelectorAll('button')].find(b => T0(b) === t);
    const G = t => [...q.children].find(g => g.classList.contains('ui2-grp') && g.querySelector('.ui2-gt') && ((g.querySelector('.ui2-gt').dataset.t0 || g.querySelector('.ui2-gt').textContent.trim()) === t));
    let br = $('okvBrzi');
    if (!br) { br = document.createElement('div'); br.id = 'okvBrzi'; br.className = 'ui2-grp'; br.dataset.put = 'skica'; br.innerHTML = '<div class="ui2-gt" data-t0="Brzi">Brzi</div><div class="ui2-gr"></div>'; q.insertBefore(br, q.firstChild); }
    if (br !== q.firstElementChild) q.insertBefore(br, q.firstChild);
    const gr = br.querySelector('.ui2-gr');
    for (const t of ['Linija', 'Prostorija', 'Prozor', 'Vrata']) { const b = B(t); if (b) { if (b.parentNode !== gr) gr.appendChild(b); b.classList.add('okv-big'); } }
    const mj = G('Mjerenje'); if (mj && br.nextElementSibling !== mj) br.after(mj);
    const mb = B('Mjeri'); if (mb) { mb.classList.add('okv-big'); if (mb.parentNode && mb !== mb.parentNode.firstElementChild) mb.parentNode.insertBefore(mb, mb.parentNode.firstElementChild); }
    const sk = document.body.classList.contains('put-mjere') ? 'mjere' : 'skica'; br.classList.toggle('put-hid', sk !== 'skica');
    { /* v3.21: vodoravno – Brzi (Skica) ili Mjerenje (Mjere) desno, ostale skupine kao jedna traka lijevo */ const H = document.body.classList.contains('okv-h'), vis = g => !g.classList.contains('put-hid') && [...g.querySelectorAll('button')].some(b => !b.classList.contains('put-hid') && getComputedStyle(b).display !== 'none');
      const gs = [...q.children].filter(g => g.classList.contains('ui2-grp')), R = br.classList.contains('put-hid') ? mj : br; for (const g of gs) g.classList.toggle('okv-r', H && g === R && vis(g));
      const L = gs.filter(g => vis(g) && !g.classList.contains('okv-r')); for (const g of gs) { g.classList.toggle('okv-sf', H && g === L[0]); g.classList.toggle('okv-sl', H && g === L[L.length - 1]); } }
    let first = true; for (const g of q.children) { if (!g.classList.contains('ui2-grp')) continue; const vis = !g.classList.contains('put-hid') && [...g.querySelectorAll('button')].some(b => !b.classList.contains('put-hid') && getComputedStyle(b).display !== 'none'); g.classList.toggle('okv-first', vis && first); if (vis) first = false; }
    const sz = B('SZ') || [...q.querySelectorAll('button')].find(b => /^SZ|Sjever/.test(T0(b))); document.body.classList.toggle('okv-en', !!(sz && sz.offsetParent));
  }
  /* v3.03: stupac alata uvijek stane u visinu zaslona (tablet s trakom sustava je niži) – gumbi se smanje */
  let fitK = '';
  function fit() { if (document.body.classList.contains('okv-h')) { document.documentElement.style.removeProperty('--okv-bh'); document.documentElement.style.removeProperty('--okv-bb'); document.body.classList.remove('okv-sm'); return; } const q = $('ui2Quick'); if (!q || !q.clientHeight) return; const bs = [...q.querySelectorAll('button')].filter(b => b.offsetParent && b.offsetHeight); if (!bs.length) return;
    const R = document.documentElement.style, cs = getComputedStyle(document.documentElement), h0 = parseFloat(cs.getPropertyValue('--okv-bh')) || 38, b0 = parseFloat(cs.getPropertyValue('--okv-bb')) || 50;
    const nB = bs.filter(b => b.classList.contains('okv-big')).length, nb = bs.length - nB, qt = q.getBoundingClientRect().top - q.scrollTop, need = Math.max(0, ...[...q.children].filter(c => c.offsetHeight).map(c => c.getBoundingClientRect().bottom - qt)) + 6, avail = q.clientHeight - 4, key = nb + '/' + nB + '/' + avail;
    if (key === fitK && need <= q.clientHeight + 1) return; const fixed = need - nb * h0 - nB * b0; let h = 38, hb = 50;
    if (fixed + nb * 38 + nB * 50 > avail) { const f = Math.max(0, (avail - fixed) / (nb * 38 + nB * 50)); h = Math.max(27, Math.floor(38 * f)); hb = Math.max(33, Math.floor(50 * f)); }
    if (h !== h0) R.setProperty('--okv-bh', h + 'px'); if (hb !== b0) R.setProperty('--okv-bb', hb + 'px'); document.body.classList.toggle('okv-sm', h < 35); fitK = key; }
  function sync() {
    inject(); const h = $('home'), ed = !!(h && h.classList.contains('hidden'));
    const was = document.body.classList.contains('okv-ed'); document.body.classList.toggle('okv-ed', ed);
    if (ed) { reorg(); const tp = $('appTop'); if (tp && tp.offsetHeight) document.documentElement.style.setProperty('--ui2-top', tp.offsetHeight + 'px'); document.documentElement.style.setProperty('--ui2-st', '0px'); document.documentElement.style.setProperty('--ui2-qb', '0px'); }
    if (ed) fit();
    if (ed !== was || !laid) { laid = true; setTimeout(() => { try { window.dispatchEvent(new Event('resize')); } catch (e) { } }, 30); }
  }
  // slojevi: prvi dodir na aktivni sloj otvara popis
  document.addEventListener('click', e => { const L = $('ui2Lay'); if (!L || !document.body.classList.contains('okv')) return; const b = e.target.closest && e.target.closest('#ui2Lay button');
    if (!b) { L.classList.remove('okv-open'); return; } if (!L.classList.contains('okv-open') && b.classList.contains('on')) { e.stopPropagation(); e.preventDefault(); L.classList.add('okv-open'); return; } setTimeout(() => L.classList.remove('okv-open'), 0); }, true);
  // ⋯ izbornik: Jaki kontrast ide u Zaslon
  document.addEventListener('click', e => { if (!e.target.closest || !e.target.closest('#ui2MenuBtn')) return; setTimeout(() => { const su = $('ui2Sun'), fs = $('fullscreen'); if (su && fs && fs.parentNode && su.parentNode !== fs.parentNode) fs.parentNode.insertBefore(su, fs.nextSibling); }, 80); }, true);
  /* v3.15: u naslovu uredskih ekrana (Tlocrt, Energetika / Pročelja, Nacrti) ikona kao u koracima umjesto emotikona */
  const HIC = { tlocrt: '<rect x="3" y="4" width="18" height="16"/><path d="M11 4v7H3M11 15v5M15 11h6"/>', racun: '<path d="M13 3L5 14h6l-1 7 8-11h-6l1-7z"/>', kuca: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10M10 20v-6h4v6"/>', nacrti: '<rect x="7" y="3" width="13" height="16" rx="1"/><path d="M4 7v13a1 1 0 001 1h11"/>', uvoz: '<path d="M4 4h10l6 6v10H4z"/><path d="M8 9h4v6H8zM12 12h4"/>' }, HEM = { '⚡': 'racun', '🏠': 'kuca', '📐': 'nacrti' }, HDEF = { tlWiz: 'tlocrt', enWiz: 'racun', nfWiz: 'nacrti', uvWiz: 'uvoz' };
  function hdIc(id) { const b = document.querySelector('#' + id + ' .tl-head>b'); if (!b) return; const t = b.textContent; if (b.dataset.okvT === t && b.querySelector('svg')) return;
    const m = /^(\S+)\s+/.exec(t); let k = HDEF[id], x = t; if (m && HEM[m[1]]) { k = HEM[m[1]]; x = t.slice(m[0].length); }
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + HIC[k] + '</svg>'; b.appendChild(document.createTextNode(x)); b.dataset.okvT = x; }
  const hdSeen = {};
  function hdWatch() { for (const id in HDEF) { const w = $(id); if (!w || hdSeen[id] === w) continue; const b = w.querySelector('.tl-head>b'); if (!b) continue; hdSeen[id] = w; hdIc(id); new MutationObserver(() => hdIc(id)).observe(b, { childList: true, characterData: true, subtree: true }); } }
  /* v3.13: stranica je skrivena (tamna pozadina) dok se ne učita novi izgled – bez bljeska starog plavog izgleda pri otvaranju */
  const reveal = () => requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('okv-rdy')));
  const start = () => { inject(); sync(); setInterval(sync, 700); reveal(); try { new MutationObserver(hdWatch).observe(document.body, { childList: true }); } catch (e) { } hdWatch(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.IzmjeraOkvir = { sync };
})();
