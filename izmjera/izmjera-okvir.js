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
html body.okv.okv-en #terenSjever{display:none!important}`;
  const T0 = b => (b.dataset.t || b.title || '').split(' (')[0];
  let laid = false;
  function inject() { if ($('okvCss')) return; const s = document.createElement('style'); s.id = 'okvCss'; s.textContent = CSS; document.head.appendChild(s); document.body.classList.add('okv'); }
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
    let first = true; for (const g of q.children) { if (!g.classList.contains('ui2-grp')) continue; const vis = !g.classList.contains('put-hid') && [...g.querySelectorAll('button')].some(b => !b.classList.contains('put-hid') && getComputedStyle(b).display !== 'none'); g.classList.toggle('okv-first', vis && first); if (vis) first = false; }
    const sz = B('SZ') || [...q.querySelectorAll('button')].find(b => /^SZ|Sjever/.test(T0(b))); document.body.classList.toggle('okv-en', !!(sz && sz.offsetParent));
  }
  /* v3.03: stupac alata uvijek stane u visinu zaslona (tablet s trakom sustava je niži) – gumbi se smanje */
  let fitK = '';
  function fit() { const q = $('ui2Quick'); if (!q || !q.clientHeight) return; const bs = [...q.querySelectorAll('button')].filter(b => b.offsetParent && b.offsetHeight); if (!bs.length) return;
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
  /* v3.13: stranica je skrivena (tamna pozadina) dok se ne učita novi izgled – bez bljeska starog plavog izgleda pri otvaranju */
  const reveal = () => requestAnimationFrame(() => requestAnimationFrame(() => document.documentElement.classList.add('okv-rdy')));
  const start = () => { inject(); sync(); setInterval(sync, 700); reveal(); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.IzmjeraOkvir = { sync };
})();
