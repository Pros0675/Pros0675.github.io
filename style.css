
:root{
  --bg:#0c0a14; --panel:#15122a; --panel2:#1e1a38; --text:#f6f3ff; --muted:#a29dbd;
  --accent:#8b6bff; --gold:#ffc857; --border:#2a2548; --danger:#ff7a93; --ok:#6be3b4;
  --bg-rgb:12,10,20; --nav-rgb:26,22,54; --acc-rgb:139,107,255; --glow:#3a2b86; --skel:#2c2656;
  --display:"Bricolage Grotesque","Trebuchet MS",Arial,sans-serif;
  --body:"DM Sans",Arial,sans-serif;
}
/* ===== mandhari (themes) ===== */
html[data-theme="ocean"]{--bg:#07111c;--panel:#0e1d2e;--panel2:#152a40;--border:#1e3a57;--accent:#3aa0ff;--gold:#ffd166;--muted:#9db4c9;--bg-rgb:7,17,28;--nav-rgb:14,29,46;--acc-rgb:58,160,255;--glow:#14507f;--skel:#1d3b5c}
html[data-theme="sunset"]{--bg:#140b0a;--panel:#24120f;--panel2:#321a14;--border:#4a2a20;--accent:#ff7a45;--gold:#ffd166;--muted:#c9aa9d;--bg-rgb:20,11,10;--nav-rgb:36,18,15;--acc-rgb:255,122,69;--glow:#8a3a1a;--skel:#4a2a20}
html[data-theme="forest"]{--bg:#08140e;--panel:#0f2118;--panel2:#162f23;--border:#234434;--accent:#35c98a;--gold:#ffd166;--muted:#9cbfae;--bg-rgb:8,20,14;--nav-rgb:15,33,24;--acc-rgb:53,201,138;--glow:#17694a;--skel:#234434}
html[data-theme="rose"]{--bg:#150a12;--panel:#24101f;--panel2:#331830;--border:#4d2646;--accent:#ff5fa2;--gold:#ffc857;--muted:#c9a1bd;--bg-rgb:21,10,18;--nav-rgb:36,16,31;--acc-rgb:255,95,162;--glow:#8a2a63;--skel:#4d2646}
html[data-theme="amoled"]{--bg:#000000;--panel:#0d0d12;--panel2:#16161d;--border:#24242e;--accent:#8b6bff;--muted:#9a9aa8;--bg-rgb:0,0,0;--nav-rgb:13,13,18;--acc-rgb:139,107,255;--glow:#2a2060;--skel:#22222c}

*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--text);font-family:var(--body);line-height:1.45;padding-bottom:calc(84px + env(safe-area-inset-bottom))}
button,input{font:inherit}
button{cursor:pointer;border:0;border-radius:12px;padding:11px 16px;background:var(--accent);color:#fff;font-weight:700}
button:focus-visible,input:focus-visible,a:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
button:disabled{opacity:.6;cursor:wait}
button.ghost{background:var(--panel2);color:var(--text)}
button.sm{padding:8px 12px;font-size:13px;border-radius:10px}
input{width:100%;padding:13px 14px;background:var(--panel);color:#fff;border:1px solid var(--border);border-radius:12px}
a{color:inherit}
.hidden{display:none!important}
.muted{color:var(--muted)}

/* top bar */
.topbar{position:sticky;top:0;z-index:15;display:flex;align-items:center;justify-content:space-between;
  padding:calc(12px + env(safe-area-inset-top)) 18px 12px;background:linear-gradient(rgba(var(--bg-rgb),.93),rgba(var(--bg-rgb),.67));backdrop-filter:blur(12px)}
.logo{display:flex;align-items:center;gap:9px;font-family:var(--display);font-weight:800;font-size:23px;letter-spacing:-.02em}
.logo svg{width:26px;height:26px}
.logo b{color:var(--accent);font-weight:800}

.wrap{max-width:1100px;margin:auto}
.view{display:none}
.view.active{display:block}
.pad{padding:0 18px}
h2{font-family:var(--display);font-weight:800;font-size:22px;letter-spacing:-.01em;margin:30px 18px 12px}
.page-title{margin-top:18px}

/* hero */
.hero{position:relative;margin:0 12px;border-radius:30px;overflow:hidden;min-height:520px;display:flex;align-items:flex-end;background:var(--panel);box-shadow:0 24px 60px rgba(0,0,0,.55),0 0 80px rgba(var(--acc-rgb),.12)}
.hero-bg{position:absolute;inset:0;background-size:cover;background-position:center 18%;background-color:var(--panel2)}
.hero::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(var(--bg-rgb),0) 25%,rgba(var(--bg-rgb),.85) 78%,var(--bg))}
.hero-body{position:relative;z-index:1;padding:22px;width:100%}
.hero-tag{display:inline-block;background:#ffffff1f;backdrop-filter:blur(6px);padding:5px 11px;border-radius:99px;font-size:12.5px;font-weight:700;margin-bottom:10px}
.hero h1{font-family:var(--display);font-weight:800;font-size:clamp(30px,8.5vw,48px);line-height:1.05;letter-spacing:-.03em;margin:0 0 10px;max-width:14ch;text-wrap:balance;text-shadow:0 6px 36px rgba(0,0,0,.75),0 0 40px rgba(var(--acc-rgb),.2)}
.hero p{margin:0 0 16px;color:#d6d1ee;max-width:46ch}
.hero .actions{display:flex;gap:10px;flex-wrap:wrap}
.btn-play{background:var(--gold);color:#241a00;display:inline-flex;align-items:center;gap:8px;padding:13px 22px;font-size:16px}
.btn-play svg{width:18px;height:18px}

/* rows */
.rail{display:flex;gap:12px;overflow-x:auto;padding:2px 18px 10px;scroll-snap-type:x proximity;scrollbar-width:none}
.rail::-webkit-scrollbar{display:none}
.rail .card{flex:0 0 152px;scroll-snap-align:start}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px;padding:0 18px}
.card{background:none;padding:0;text-align:left;color:inherit;border-radius:16px;font-weight:400;display:block;width:100%}
.card .poster{position:relative;border-radius:18px;overflow:hidden;aspect-ratio:2/3;background:var(--panel2);border:1px solid rgba(255,255,255,.08);box-shadow:0 12px 32px rgba(0,0,0,.4)}
.card img{display:block;width:100%;height:100%;object-fit:cover}
.card .badge{position:absolute;left:8px;bottom:8px;background:rgba(var(--bg-rgb),.8);backdrop-filter:blur(6px);padding:3px 9px;border-radius:99px;font-size:12px;font-weight:700}
.card .badge.paid{background:var(--gold);color:#241a00}
.card .badge.open{background:var(--ok);color:#06281c}
.card .t{font-weight:700;margin-top:8px;font-size:14.5px;line-height:1.25}
.card .s{color:var(--muted);font-size:12.5px;margin-top:2px}
.card .rm{margin-top:8px;width:100%}
.empty{padding:26px;border:1px dashed var(--border);border-radius:16px;color:var(--muted);text-align:center;margin:0 18px;grid-column:1/-1}
.rail .empty{flex:1 0 100%;margin:0}
#intro{padding:0 18px}
#intro video,#intro img{width:100%;max-height:300px;border-radius:18px;margin-top:18px;object-fit:cover}

/* search */
.search{display:flex;gap:9px;padding:0 18px;margin-bottom:6px}
.search input{flex:1;min-width:0}

/* account */
.account{margin:0 18px;background:var(--panel);border:1px solid var(--border);border-radius:20px;padding:22px}
.account h3{font-family:var(--display);margin:0 0 6px;font-size:21px}
.account .stack{display:grid;gap:10px;margin-top:16px}
.account a.linkbtn{display:block;text-decoration:none;text-align:center;background:var(--panel2);padding:12px;border-radius:12px;font-weight:700}

/* bottom nav */
.nav{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom));z-index:18;width:min(440px,calc(100% - 20px));display:flex;background:rgba(var(--nav-rgb),.88);backdrop-filter:blur(20px) saturate(1.3);border:1px solid rgba(255,255,255,.1);border-radius:26px;padding:7px;box-shadow:0 16px 48px rgba(0,0,0,.5),0 0 40px rgba(var(--acc-rgb),.12)}
.nav button{flex:1;background:none;color:var(--muted);display:flex;flex-direction:column;align-items:center;gap:3px;font-size:11.5px;padding:8px 4px;border-radius:16px}
.nav button svg{width:22px;height:22px}
.nav button.on{color:#fff;background:var(--accent)}

/* modals */
.modal{position:fixed;inset:0;z-index:30;background:#000000d0;display:grid;place-items:center;padding:14px}
.box{width:min(520px,100%);max-height:92vh;overflow-y:auto;background:var(--panel);border:1px solid var(--border);border-radius:22px;padding:20px}
.box.wide{width:min(950px,100%)}
.box label{display:block;margin:14px 0 7px;color:var(--muted)}
.box h2{margin:0;font-size:21px}
.bar{display:flex;justify-content:space-between;align-items:center;gap:10px}
.actions-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}
.detail{display:grid;grid-template-columns:140px 1fr;gap:16px;margin-top:14px}
.detail img{width:100%;border-radius:14px}
.detail h3{font-family:var(--display);font-size:22px;margin:0 0 6px}
.player{width:100%;aspect-ratio:16/9;border:0;background:#000;border-radius:14px}
.chips{display:flex;gap:8px;flex-wrap:wrap}
.chip{padding:8px 13px;font-size:13px;background:var(--panel2);color:var(--text);border-radius:99px}
.chip.on{background:var(--accent)}

/* payment */
.price-tag{display:inline-block;background:var(--gold);color:#241a00;font-weight:800;padding:6px 14px;border-radius:99px;font-size:18px;margin:10px 0 4px}
.paybox{background:var(--panel2);border:1px solid var(--border);border-radius:16px;padding:14px;margin:12px 0}
.paybox .line{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:6px 0}
.paybox .line + .line{border-top:1px solid var(--border)}
.paybox .k{color:var(--muted);font-size:13px}
.paybox .v{font-weight:700;text-align:right;overflow-wrap:anywhere}
.steps{margin:10px 0 0;padding-left:20px;line-height:1.55}
.steps li{margin:7px 0}
.note{background:#2b2410;border:1px solid #5b4a14;color:#ffe9a8;border-radius:12px;padding:11px 13px;font-size:13.5px;margin:12px 0}
.wa{display:block;text-align:center;text-decoration:none;background:#123a2a;color:var(--ok);border:1px solid #1d5a42;border-radius:12px;padding:11px 14px;font-weight:700;font-size:14px;margin:12px 0 0}
.status{display:inline-block;padding:3px 10px;border-radius:99px;font-size:12px;font-weight:700}
.status.pending{background:#3a3010;color:#ffe08a}
.status.approved{background:#103a2a;color:var(--ok)}
.status.rejected{background:#3f1a26;color:var(--danger)}
.pay-row{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:11px 0;border-top:1px solid var(--border)}
.pay-row:first-of-type{border-top:0}
.pay-row .i{min-width:0;overflow-wrap:anywhere}
.pay-row small{display:block;color:var(--muted)}

/* toast */
.toast{position:fixed;left:50%;top:calc(14px + env(safe-area-inset-top));transform:translateX(-50%);z-index:50;width:min(460px,calc(100% - 28px));
  background:#1d3a35;color:#b9ffee;padding:12px 16px;border-radius:14px;overflow-wrap:anywhere;box-shadow:0 8px 30px #0008}
.toast.err{background:#47202e;color:#ffd0da}
body.locked .wrap,body.locked .nav,body.locked .side-nav,body.locked .topbar{display:none!important}
.gate{min-height:70vh;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:30px 24px;gap:14px}
.gate h1{font-family:var(--display);font-weight:800;font-size:clamp(30px,8vw,46px);line-height:1.05;letter-spacing:-.03em;margin:0;max-width:14ch;text-wrap:balance}
.gate p{margin:0;color:var(--muted);max-width:34ch}
.gate .actions-row{justify-content:center}
body:not(.locked) .gate{display:none}
.gate-form{display:grid;gap:10px;width:min(340px,100%);margin-top:6px}
.avatar{width:64px;height:64px;border-radius:50%;background:var(--accent);display:grid;place-items:center;font-family:var(--display);font-weight:800;font-size:28px;margin-bottom:12px}
.role{display:inline-block;padding:4px 12px;border-radius:99px;font-size:12.5px;font-weight:700;background:var(--panel2);margin-top:6px}
.role.admin{background:var(--gold);color:#241a00}
.admin-card{margin:14px 18px 0;background:var(--panel);border:1px solid var(--gold);border-radius:20px;padding:20px}
.admin-card h3{font-family:var(--display);margin:0 0 4px;font-size:19px;display:flex;align-items:center;gap:8px}
.admin-card svg{width:20px;height:20px;color:var(--gold)}
.pay-card{margin:14px 18px 0;background:var(--panel);border:1px solid var(--border);border-radius:20px;padding:20px}
.pay-card h3{font-family:var(--display);margin:0 0 4px;font-size:19px}
/* ===== kicheza cha kisasa (kama VLC) ===== */
.pwrap{position:relative;width:100%;aspect-ratio:16/9;background:#000;border-radius:14px;overflow:hidden;margin-top:12px;-webkit-user-select:none;user-select:none;touch-action:manipulation}
.pwrap video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#000}
.pc{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:space-between;opacity:0;transition:opacity .25s;color:#fff;background:linear-gradient(#000c,#0000 30%,#0000 58%,#000d)}
.pc.show{opacity:1}
.pc button,.pc input{pointer-events:none}
.pc.show button,.pc.show input{pointer-events:auto}
.pc button{background:none;color:#fff;padding:8px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;gap:3px;font-size:12px;line-height:1}
.pc svg{width:22px;height:22px;flex:none}
.ptop{display:flex;align-items:center;gap:6px;padding:8px 10px;pointer-events:none}
.ptop .ttl{flex:1;min-width:0;font-weight:700;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pc .spd{border-radius:99px;padding:7px 13px;background:#0008;font-weight:700;font-size:13px}
.pmid{display:flex;align-items:center;justify-content:center;gap:26px;pointer-events:none}
.pc .pmid button{background:#0008;width:50px;height:50px;flex-direction:column}
.pc .pmid button span{font-size:10px;font-weight:700;margin-top:-2px}
.pc .pmid button.big{width:68px;height:68px;background:var(--accent)}
.pc .pmid button.big svg{width:30px;height:30px}
.pbot{padding:0 12px 8px;pointer-events:none}
.pseek{display:flex;align-items:center;gap:10px}
.pseek span{font-size:12px;min-width:38px;font-variant-numeric:tabular-nums;text-align:center}
.pseek input[type=range]{flex:1;min-width:0;padding:0;height:26px;background:none;border:0;-webkit-appearance:none;appearance:none}
.pseek input[type=range]::-webkit-slider-runnable-track{height:4px;border-radius:4px;background:linear-gradient(to right,var(--gold) var(--p,0%),#ffffff55 var(--p,0%))}
.pseek input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:16px;height:16px;margin-top:-6px;border-radius:50%;background:var(--gold);border:0}
.prow{display:flex;justify-content:space-between;align-items:center;margin-top:2px;pointer-events:none}
.prow .g{display:flex;gap:4px;align-items:center}
#pBackBtn{display:none}
body.pfs #pBackBtn,#pwrap:fullscreen #pBackBtn,#pwrap:-webkit-full-screen #pBackBtn{display:inline-flex}
#pwrap:fullscreen,#pwrap:-webkit-full-screen{aspect-ratio:auto;border-radius:0;width:100%;height:100%}
/* skrini nzima ya app (inafanya kazi hata WebView ya APK) */
body.pfs #pwrap{position:fixed!important;z-index:100;margin:0!important;border-radius:0!important;aspect-ratio:auto!important}
body.pfs.land #pwrap{left:0;top:0;width:100vw;height:100vh}
body.pfs.port #pwrap{top:0;left:100vw;width:100vh;height:100vw;transform-origin:top left;transform:rotate(90deg)}
/* ===== mwonekano ===== */
@keyframes sh{0%{background-position:200% 0}100%{background-position:-200% 0}}
@keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes kb{from{transform:scale(1)}to{transform:scale(1.09)}}
.sk{flex:0 0 138px;aspect-ratio:2/3;border-radius:16px;background:linear-gradient(90deg,var(--panel2) 25%,var(--skel) 50%,var(--panel2) 75%);background-size:200% 100%;animation:sh 1.3s linear infinite}
.sk-tile{height:88px;border-radius:16px;background:linear-gradient(90deg,var(--panel2) 25%,var(--skel) 50%,var(--panel2) 75%);background-size:200% 100%;animation:sh 1.3s linear infinite}
.view.active{animation:fadeUp .3s ease both}
.card .poster{transition:transform .25s ease,box-shadow .25s ease}
.card:active .poster{transform:scale(.96)}
@media(hover:hover){.card:hover .poster{transform:translateY(-6px) scale(1.03);box-shadow:0 18px 36px rgba(0,0,0,.5),0 0 0 1px rgba(var(--acc-rgb),.25)}}
.hero-bg{animation:kb 16s ease-in-out infinite alternate}
.hero-body{transition:opacity .3s}
.hero-dots{display:flex;gap:6px;margin-top:14px}
.hero-dots i{width:7px;height:7px;border-radius:99px;background:#ffffff55;transition:all .3s}
.hero-dots i.on{width:22px;background:var(--gold)}
.hero .actions{align-items:center}
.btn-info{background:#ffffff22;backdrop-filter:blur(6px);color:#fff;padding:13px 20px}
.hlabel{grid-column:1/-1;font-family:var(--display);font-weight:800;font-size:17px;margin:12px 0 0;display:flex;align-items:center;gap:8px}
.hlabel small{color:var(--muted);font-family:var(--body);font-weight:500;font-size:12.5px}
.footlinks{display:flex;justify-content:center;gap:16px;flex-wrap:wrap;margin:6px 0 0}
.footlinks a{color:var(--muted);font-size:12.5px;text-decoration:none}
.footlinks a:hover{color:var(--text)}
.pc #pQual{border-radius:99px;padding:6px 11px;background:#0008;font-weight:700;font-size:12px}
body.locked{background:radial-gradient(900px 520px at 50% -8%,rgba(var(--acc-rgb),.3),transparent),var(--bg)}
.landing-logo{display:flex;align-items:center;gap:10px;font-family:var(--display);font-weight:800;font-size:30px;letter-spacing:-.02em}
.landing-logo svg{width:40px;height:40px}
.landing-logo b{color:var(--accent)}
.feats{display:grid;gap:10px;width:min(420px,100%);margin:6px 0 4px;text-align:left}
.feat{display:flex;gap:12px;align-items:flex-start;background:var(--panel);border:1px solid var(--border);border-radius:16px;padding:12px 14px}
.feat b{display:block}
.feat span{color:var(--muted);font-size:13.5px}
.feat svg{width:24px;height:24px;color:var(--gold);flex:none;margin-top:2px}
/* matangazo */
.adlayer{position:fixed;inset:0;z-index:120;background:#000f;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px}
.adlayer .adhead{display:flex;gap:12px;align-items:center;color:#fffb;font-size:13px}
.adlayer iframe{border:0;background:#000;max-width:100%}
.adlayer #adSkip{margin-top:6px}
.adbox{margin-top:10px;display:flex;flex-direction:column;align-items:center;gap:4px}
.adbox small{color:var(--muted);font-size:11px}
.adbox iframe{border:0;background:transparent;max-width:100%}
/* manukuu */
video::cue{background:rgba(0,0,0,.68);color:#fff;font-size:1.05em}
.pc #pCC{font-weight:800;font-size:12px;border:2px solid #fff9;border-radius:6px;padding:3px 7px;opacity:.75}
.pc #pCC.on{opacity:1;border-color:var(--gold);color:var(--gold)}
/* tangazo */
/* player bar */
.pbar{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
.card .prog{position:absolute;left:0;right:0;bottom:0;height:5px;background:#0009}
.card .prog i{display:block;height:100%;background:var(--gold)}
/* makundi */
.tiles{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:12px;padding:0 18px}
.tile{height:88px;border-radius:16px;text-align:left;display:flex;flex-direction:column;justify-content:flex-end;padding:12px;color:#fff;font-family:var(--display);font-weight:800;font-size:17px;line-height:1.1;position:relative;overflow:hidden}
.tile::after{content:"";position:absolute;right:-18px;top:-18px;width:70px;height:70px;border-radius:50%;background:#ffffff22}
.tile small{font-family:var(--body);font-weight:500;opacity:.85;font-size:12px;margin-top:3px}
.gchips{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
.gchip{padding:5px 11px;font-size:12.5px;border-radius:99px;background:var(--panel2);color:var(--text)}
footer{text-align:center;color:var(--muted);font-size:12.5px;margin:34px 0 10px}

@media(max-width:560px){
  .hero{min-height:480px;margin:0 10px}
  .detail{grid-template-columns:1fr}
  .detail img{max-width:160px}
}

/* ===== mpangilio na mwendo ===== */
@keyframes pop{from{opacity:0;transform:translateY(14px) scale(.96)}to{opacity:1;transform:none}}
@keyframes boxIn{from{opacity:0;transform:translateY(22px) scale(.97)}to{opacity:1;transform:none}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes drift{from{transform:translate3d(0,0,0) scale(1)}to{transform:translate3d(-3%,4%,0) scale(1.08)}}
@keyframes bump{0%{transform:scale(1)}45%{transform:scale(1.25)}100%{transform:scale(1)}}
@keyframes ring{0%,100%{transform:rotate(0)}15%{transform:rotate(14deg)}30%{transform:rotate(-12deg)}45%{transform:rotate(9deg)}60%{transform:rotate(-6deg)}75%{transform:rotate(0)}}
body::before{content:"";position:fixed;inset:-10%;z-index:-1;pointer-events:none;background:radial-gradient(520px 380px at 15% 8%,rgba(var(--acc-rgb),.17),transparent 70%),radial-gradient(460px 340px at 90% 72%,rgba(255,200,87,.06),transparent 70%);animation:drift 24s ease-in-out infinite alternate}
button{transition:transform .15s ease,filter .2s ease,background .25s ease}
button:active:not(:disabled){transform:scale(.96)}
.rail>.card,.grid>.card{animation:pop .5s cubic-bezier(.2,.8,.2,1) both}
.rail>.card:nth-child(2),.grid>.card:nth-child(2){animation-delay:90ms}
.rail>.card:nth-child(3),.grid>.card:nth-child(3){animation-delay:135ms}
.rail>.card:nth-child(4),.grid>.card:nth-child(4){animation-delay:180ms}
.rail>.card:nth-child(5),.grid>.card:nth-child(5){animation-delay:225ms}
.rail>.card:nth-child(6),.grid>.card:nth-child(6){animation-delay:270ms}
.rail>.card:nth-child(7),.grid>.card:nth-child(7){animation-delay:315ms}
.rail>.card:nth-child(8),.grid>.card:nth-child(8){animation-delay:360ms}
.rail>.card:nth-child(9),.grid>.card:nth-child(9){animation-delay:405ms}
.rail>.card:nth-child(10),.grid>.card:nth-child(10){animation-delay:450ms}
.tile{transition:transform .2s ease}
.tile:active{transform:scale(.95)}
.modal:not(.hidden){animation:fadeIn .2s ease both}
.modal:not(.hidden) .box{animation:boxIn .3s cubic-bezier(.2,.9,.25,1) both}
.nav button{transition:background .25s,color .25s,transform .2s}
.nav button:active{transform:scale(.9)}
.nav button.on svg{animation:bump .4s ease}
main h2{position:relative;padding-left:12px}
main h2::before{content:"";position:absolute;left:0;top:.18em;bottom:.18em;width:4px;border-radius:4px;background:linear-gradient(var(--accent),var(--gold))}
body.locked .topbar{display:none}

/* ===== kengele na taarifa za juu ===== */
.bell{position:relative;background:var(--panel2);color:var(--text);width:42px;height:42px;padding:0;border-radius:50%;display:grid;place-items:center}
.bell svg{width:22px;height:22px}
.bell.ring svg{animation:ring 1.6s ease-in-out infinite;transform-origin:50% 12%}
#bellDot{position:absolute;top:-3px;right:-3px;min-width:19px;height:19px;border-radius:99px;background:var(--gold);color:#241a00;font-size:11px;font-weight:800;display:grid;place-items:center;padding:0 5px}
.notif{position:fixed;top:calc(10px + env(safe-area-inset-top));left:50%;transform:translate(-50%,-150%);z-index:60;width:min(460px,calc(100% - 20px));display:flex;gap:12px;align-items:flex-start;background:linear-gradient(135deg,rgba(var(--acc-rgb),.96),rgba(var(--nav-rgb),.98));border:1px solid rgba(255,255,255,.2);border-radius:18px;padding:12px 14px;box-shadow:0 16px 44px #000b;transition:transform .55s cubic-bezier(.2,1.25,.3,1);cursor:pointer;color:#fff}
.notif.show{transform:translate(-50%,0)}
.notif:not(.show){pointer-events:none}
.notif-ic{font-size:22px;line-height:1.2}
.notif-body{flex:1;min-width:0}
.notif-body b{display:block}
.notif-body span{display:block;font-size:13.5px;opacity:.93;overflow-wrap:anywhere;max-height:4.5em;overflow:hidden}
#notifX{background:none;padding:2px 8px;border-radius:8px;opacity:.85;color:#fff}
.inbox-item{padding:12px 0;border-top:1px solid var(--border)}
.inbox-item:first-child{border-top:0}
.inbox-item p{margin:4px 0;overflow-wrap:anywhere}
.inbox-item small{color:var(--muted)}
.inbox-item.new{border-left:3px solid var(--gold);padding-left:10px}

/* ===== sehemu zinazojitegemea: filamu, series, connection ===== */
.sechead{display:flex;justify-content:space-between;align-items:flex-end;padding-right:18px}
.seeall{background:none;color:var(--accent);padding:6px 0;font-weight:700;font-size:13px;border-radius:8px}
.qchips{display:flex;gap:10px;padding:14px 18px 0;overflow-x:auto;scrollbar-width:none}
.qchips::-webkit-scrollbar{display:none}
.qchip{flex:1;min-width:104px;background:var(--panel);border:1px solid var(--border);color:var(--text);padding:12px 10px;border-radius:16px;display:flex;flex-direction:column;align-items:center;gap:4px;font-size:13px;font-weight:700}
.qchip b{font-size:22px;line-height:1}
/* ===== kifurushi, nyota, wasifu, vifaa ===== */
.card .badge.soon{background:var(--accent);color:#fff}
.stars{display:flex;align-items:center;gap:2px;margin:6px 0 2px;flex-wrap:wrap}
.star{background:none;color:#4b4668;font-size:28px;padding:0 2px;line-height:1;border-radius:6px}
.star.on{color:var(--gold)}
.hist-row{display:flex;justify-content:space-between;gap:10px;align-items:center;padding:10px 0;border-top:1px solid var(--border);text-align:left;width:100%;background:none;color:inherit;border-radius:0;font-weight:400}
.hist-row:first-of-type{border-top:0}
.hist-row small{display:block;color:var(--muted)}
.avs{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:8px}
.av-opt{width:100%;aspect-ratio:1;border-radius:50%;padding:0;border:3px solid transparent}
.av-opt.on{border-color:var(--gold)}
.dev-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--border)}
.dev-row small{display:block;color:var(--muted)}
.pc #pSleep,.pc #pIntro{font-size:12px;padding:5px 10px;border-radius:99px;background:#0008;font-weight:700}
.pc #pSleep.on{color:var(--gold)}
.phint{position:absolute;left:50%;top:20%;transform:translateX(-50%);z-index:5;background:#000b;padding:6px 16px;border-radius:99px;font-weight:800;pointer-events:none}
.paypass{width:100%;margin-top:10px}
/* ===== mipangilio na ruhusa ===== */
.set-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 0;border-top:1px solid var(--border)}
.set-row.first{border-top:0}
.set-row small{display:block;color:var(--muted);font-size:12.5px;margin-top:2px}
.set-row .t{min-width:0}
.set-row .t b{display:block}
.pill{display:inline-block;padding:3px 10px;border-radius:99px;font-size:12px;font-weight:700;background:var(--panel2)}
.pill.ok{background:#103a2a;color:var(--ok)}
.pill.no{background:#3f1a26;color:var(--danger)}
.switch{position:relative;width:48px;height:28px;flex:none;display:block}
.switch input{opacity:0;width:0;height:0;padding:0;border:0;position:absolute}
.switch span{position:absolute;inset:0;background:var(--panel2);border:1px solid var(--border);border-radius:99px;transition:background .25s;cursor:pointer}
.switch span::before{content:"";position:absolute;left:3px;top:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:transform .25s}
.switch input:checked + span{background:var(--accent)}
.switch input:checked + span::before{transform:translateX(20px)}
.help{background:var(--panel2);border:1px solid var(--border);border-radius:12px;padding:10px 12px;font-size:13px;margin-top:8px}
/* ===== chat ===== */
.chat-box{margin:0 14px;height:calc(100vh - 440px);min-height:220px;overflow-y:auto;background:var(--panel);border:1px solid var(--border);border-radius:20px;padding:12px;overscroll-behavior:contain}
.chat-list{display:flex;flex-direction:column;gap:8px}
.chat-list .empty{margin:6px 0}
.chat-more{text-align:center;margin-bottom:10px}
.cmsg{display:flex;gap:8px;align-items:flex-end;max-width:90%}
.cmsg.me{align-self:flex-end;flex-direction:row-reverse}
.cav{width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,var(--accent),var(--gold));display:grid;place-items:center;font-weight:800;font-size:13px;color:#1a1033;flex:none}
.cbub{background:var(--panel2);border-radius:16px 16px 16px 4px;padding:8px 12px;min-width:84px;animation:pop .3s both}
.cmsg.me .cbub{background:linear-gradient(135deg,var(--accent),rgba(var(--acc-rgb),.72));border-radius:16px 16px 4px 16px;color:#fff}
.cname{font-size:12px;font-weight:800;color:var(--gold);margin-bottom:2px}
.ctext{overflow-wrap:anywhere;white-space:pre-wrap;font-size:15px}
.cmeta{display:flex;justify-content:flex-end;align-items:center;gap:6px;font-size:11px;opacity:.75;margin-top:2px}
.cmore{background:none;color:inherit;padding:0 4px;font-size:16px;line-height:1;opacity:.8;border-radius:6px}
.csys{align-self:center;font-size:12px;color:var(--muted);background:var(--panel2);padding:3px 11px;border-radius:99px}
.chat-note{margin:10px 14px 0;background:var(--panel2);border:1px solid var(--border);border-radius:14px;padding:10px 14px;font-size:13.5px;display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.chat-form{display:flex;gap:8px;align-items:flex-end;margin:10px 14px 0}
.chat-form textarea{flex:1;resize:none;max-height:110px;padding:12px 14px;background:var(--panel);color:#fff;border:1px solid var(--border);border-radius:18px;font:inherit;line-height:1.35}
.chat-form button{width:46px;height:46px;padding:0;border-radius:50%;display:grid;place-items:center;flex:none}
.chat-form svg{width:22px;height:22px}
.chat-count{margin:4px 22px 0;text-align:right;font-size:11.5px;color:var(--muted)}
.stack-btns{display:grid;gap:8px;margin-top:10px}
/* ===== chat: jibu, stika, emoji, maombi ===== */
.seg{display:flex;gap:6px;margin:0 14px 10px;background:var(--panel);border:1px solid var(--border);border-radius:16px;padding:4px}
.seg button{flex:1;background:none;color:var(--muted);padding:10px;border-radius:12px}
.seg button.on{background:var(--accent);color:#fff}
.chat-pin{margin:0 14px 8px;background:linear-gradient(135deg,rgba(var(--acc-rgb),.25),var(--panel2));border:1px solid var(--accent);border-radius:14px;padding:10px 14px;font-size:13.5px;overflow-wrap:anywhere}
.chat-wrap{position:relative}
.chat-down{position:absolute;right:26px;bottom:14px;min-width:42px;height:42px;padding:0 12px;border-radius:99px;box-shadow:0 6px 18px #0008;font-size:14px}
.reply-bar{margin:8px 14px 0;display:flex;align-items:center;justify-content:space-between;gap:10px;background:var(--panel2);border-left:3px solid var(--gold);border-radius:12px;padding:8px 12px;font-size:13px}
.reply-bar b{display:block;color:var(--gold);font-size:12px}
.reply-bar span{color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block;max-width:68vw}
.reply-bar button{background:none;padding:2px 8px;color:var(--text)}
.quote{background:rgba(0,0,0,.22);border-left:3px solid var(--gold);border-radius:8px;padding:4px 8px;margin-bottom:5px;font-size:12.5px;cursor:pointer}
.quote b{display:block;color:var(--gold);font-size:11.5px}
.quote span{display:block;opacity:.85;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:58vw}
.mention{color:var(--gold);font-weight:800}
.cmsg.me .mention{color:#fff;text-decoration:underline}
.cbub.hl{outline:2px solid var(--gold)}
.cbub.flash{animation:flash 1.3s}
@keyframes flash{0%,100%{box-shadow:none}30%{box-shadow:0 0 0 4px var(--gold)}}
.cname{cursor:pointer}
.edited{font-size:10.5px;opacity:.75}
.cbub.sticker{background:none!important;padding:0;box-shadow:none;min-width:0}
.cbub.sticker .cmeta{justify-content:flex-end;color:var(--muted)}
.stk{display:flex;flex-direction:column;align-items:center;justify-content:center;width:112px;height:112px;border-radius:24px;color:#fff;font-weight:800;box-shadow:0 8px 20px #0006;border:2px solid rgba(255,255,255,.25)}
.stk .e{font-size:46px;line-height:1}
.stk .t{font-size:13.5px;margin-top:4px;text-shadow:0 1px 2px #0008}
.emoji-panel{margin:8px 14px 0;background:var(--panel);border:1px solid var(--border);border-radius:16px;padding:8px}
.emoji-tabs{display:flex;gap:6px;margin-bottom:8px}
.emoji-tabs button{flex:1;padding:8px;font-size:13px;background:var(--panel2);color:var(--text);border-radius:10px}
.emoji-tabs button.on{background:var(--accent);color:#fff}
.emoji-grid{display:grid;grid-template-columns:repeat(8,1fr);gap:2px;max-height:170px;overflow-y:auto}
.emoji-grid button{background:none;font-size:22px;padding:4px 0;border-radius:8px}
.sticker-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-height:240px;overflow-y:auto}
.sticker-grid .stk{width:100%;height:92px;border-radius:18px;padding:0;cursor:pointer}
.sticker-grid .stk .e{font-size:34px}
.chat-form #emojiBtn{font-size:22px}
.req-form{display:grid;gap:8px;margin:0 14px 12px}
.req-form select{width:100%;padding:12px;background:var(--panel);color:#fff;border:1px solid var(--border);border-radius:12px;font:inherit}
.req-card{display:flex;gap:12px;align-items:flex-start;background:var(--panel);border:1px solid var(--border);border-radius:16px;padding:12px 14px;margin:0 14px 10px}
.req-votes{min-width:58px;text-align:center}
.req-votes b{display:block;font-size:20px}
.req-body{flex:1;min-width:0;overflow-wrap:anywhere}
.req-body small{display:block;color:var(--muted)}
/* ===== mandhari: chaguo ===== */
.themes{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:10px}
.sw{padding:12px 6px;border-radius:14px;background:var(--panel2);color:var(--text);display:flex;flex-direction:column;align-items:center;gap:7px;font-size:12.5px;font-weight:700}
.sw i{width:36px;height:36px;border-radius:50%;display:block;box-shadow:0 4px 12px #0006}
.sw.on{outline:2px solid var(--gold)}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}}


/* ===== PREMIUM UI (cinematic Netflix/Disney+ feel) ===== */
body{
  background:
    radial-gradient(1100px 620px at 50% -18%, rgba(var(--acc-rgb),.32), transparent 58%),
    radial-gradient(800px 500px at 100% 25%, rgba(var(--acc-rgb),.14), transparent 55%),
    radial-gradient(600px 400px at 0% 80%, rgba(255,200,87,.05), transparent 50%),
    var(--bg);
}

.topbar{
  background: linear-gradient(rgba(var(--bg-rgb),.88), rgba(var(--bg-rgb),.55));
  backdrop-filter: blur(16px) saturate(1.2);
  -webkit-backdrop-filter: blur(16px) saturate(1.2);
  border-bottom: 1px solid rgba(255,255,255,.04);
}
.logo{
  display:flex; align-items:center; gap:10px;
  font-family:var(--display); font-weight:800; font-size:18px; letter-spacing:-.02em;
}
.logo svg{
  width:34px; height:34px; border-radius:10px;
  box-shadow: 0 6px 18px rgba(var(--acc-rgb),.35);
}

.hero{
  min-height: 540px;
  border-radius: 30px;
  box-shadow: 0 28px 70px rgba(0,0,0,.55), 0 0 100px rgba(var(--acc-rgb),.15), 0 0 0 1px rgba(255,255,255,.06);
}
.hero::after{
  background:
    linear-gradient(180deg, rgba(var(--bg-rgb),0) 10%, rgba(var(--bg-rgb),.35) 40%, rgba(var(--bg-rgb),.75) 68%, rgba(var(--bg-rgb),.98) 90%, var(--bg)),
    radial-gradient(ellipse at 50% 100%, rgba(var(--acc-rgb),.28), transparent 55%);
}
.hero-tag{
  display:inline-block; padding:5px 12px; border-radius:99px;
  background: rgba(var(--acc-rgb),.22); color:#e8e0ff;
  font-size:12px; font-weight:700; letter-spacing:.02em;
  border:1px solid rgba(var(--acc-rgb),.35); margin-bottom:10px;
}
.hero h1{
  text-shadow: 0 4px 28px rgba(0,0,0,.65);
}
.btn-play{
  background: linear-gradient(135deg, #ffe08a, var(--gold) 55%, #e6b000);
  color:#1a1200;
  border-radius: 18px;
  padding: 15px 26px;
  font-size: 16.5px;
  font-weight: 800;
  letter-spacing: -.01em;
  box-shadow:
    0 10px 32px rgba(255,200,87,.42),
    0 0 0 1px rgba(255,255,255,.18) inset,
    0 0 40px rgba(var(--acc-rgb),.18);
  position: relative;
}
.btn-play::after{
  content:""; position:absolute; inset:-2px; border-radius:20px;
  background: linear-gradient(135deg, rgba(255,255,255,.25), transparent 40%, rgba(var(--acc-rgb),.2));
  z-index:-1; filter:blur(8px); opacity:.7;
}
.btn-play:hover{ filter:brightness(1.06); transform: translateY(-1px); }
.btn-info{
  background: rgba(255,255,255,.12);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255,255,255,.18);
  color:#fff;
  border-radius: 16px;
  padding: 14px 20px;
}

.card .poster{
  border-radius: 18px;
  border: 1px solid rgba(255,255,255,.06);
  box-shadow: 0 10px 28px rgba(0,0,0,.35);
  overflow: hidden;
}
.card .poster::after{
  content:""; position:absolute; inset:0;
  background: linear-gradient(180deg, transparent 62%, rgba(0,0,0,.45));
  pointer-events:none;
}
.card .prog{
  height: 4px;
  background: rgba(0,0,0,.55);
  z-index: 2;
}
.card .prog i{
  background: linear-gradient(90deg, var(--gold), #ffe29a);
  box-shadow: 0 0 8px rgba(255,200,87,.55);
}
.card .badge{
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255,255,255,.1);
}

h2, .hlabel{
  font-family: var(--display);
  font-weight: 800;
  letter-spacing: -.02em;
  padding: 0 18px;
  margin: 26px 0 12px;
  font-size: 21px;
  background: linear-gradient(90deg, #fff 40%, rgba(255,255,255,.55));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
h2 small, .hlabel small{ color: var(--muted); -webkit-text-fill-color: var(--muted); }

.qchips{ display:flex; gap:10px; padding: 6px 18px 4px; overflow-x:auto; }
.qchip{
  flex:none;
  background: rgba(var(--acc-rgb),.12);
  border: 1px solid rgba(var(--acc-rgb),.28);
  color: var(--text);
  border-radius: 99px;
  padding: 10px 16px;
  font-weight: 700;
  backdrop-filter: blur(8px);
}
.qchip:active{ transform: scale(.97); }

.nav{
  width: min(420px, calc(100% - 20px));
  background: rgba(var(--nav-rgb), .82);
  backdrop-filter: blur(18px) saturate(1.25);
  -webkit-backdrop-filter: blur(18px) saturate(1.25);
  border: 1px solid rgba(255,255,255,.08);
  border-radius: 24px;
  box-shadow: 0 12px 40px rgba(0,0,0,.45), 0 0 0 1px rgba(var(--acc-rgb),.08) inset;
  padding: 6px;
}
.nav button{
  border-radius: 18px;
  color: var(--muted);
  transition: background .2s, color .2s, transform .15s;
}
.nav button.on{
  color: #fff;
  background: linear-gradient(135deg, #a78bff, var(--accent) 40%, #5b3fd4);
  box-shadow: 0 8px 22px rgba(var(--acc-rgb),.45), 0 0 0 1px rgba(255,255,255,.12) inset;
}
.nav button svg{ width: 22px; height: 22px; }

.rail{ gap: 14px; padding: 4px 18px 14px; }
.rail .card{ flex: 0 0 142px; }

.modal .box, .account, .paybox{
  background: linear-gradient(180deg, rgba(255,255,255,.03), transparent 40%), var(--panel);
  border: 1px solid rgba(255,255,255,.07);
  box-shadow: 0 24px 60px rgba(0,0,0,.5);
}

/* soft purple rim light on focused interactive */
.card:focus-visible .poster,
.btn-play:focus-visible{
  outline: 2px solid rgba(var(--acc-rgb),.7);
  outline-offset: 3px;
}


/* ===== INTRO SPLASH full-screen + welcome animation ===== */
#introSplash{position:fixed;inset:0;z-index:100;background:#000;display:flex;align-items:center;justify-content:center;overflow:hidden}
#introSplash.hidden{display:none!important}
#introSplash video{width:100%;height:100%;object-fit:cover;background:#000}
#introSplash .ibar-t,#introSplash .ibar-b{position:absolute;left:0;right:0;height:11vh;background:#000;z-index:2;pointer-events:none}
#introSplash .ibar-t{top:0;transform-origin:top;animation:ibarIn .9s cubic-bezier(.2,.8,.2,1) both}
#introSplash .ibar-b{bottom:0;transform-origin:bottom;animation:ibarIn .9s cubic-bezier(.2,.8,.2,1) both}
@keyframes ibarIn{from{transform:scaleY(0)}to{transform:scaleY(1)}}

#introWelcome{position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0 24px calc(14vh + env(safe-area-inset-bottom));pointer-events:none;text-align:center}
#introWelcome .iw-logo{width:64px;height:64px;border-radius:18px;background:linear-gradient(135deg,#8b6bff,#5b3fd4);display:grid;place-items:center;box-shadow:0 12px 40px rgba(139,107,255,.45);margin-bottom:18px;opacity:0;animation:iwPop 1s .6s cubic-bezier(.2,1.2,.3,1) both}
#introWelcome .iw-logo svg{width:34px;height:34px}
#introWelcome h2{margin:0;font-family:var(--display),sans-serif;font-weight:800;font-size:clamp(28px,8vw,44px);letter-spacing:-.03em;color:#fff;text-shadow:0 4px 30px rgba(0,0,0,.7);opacity:0;animation:iwUp 1s 1.1s cubic-bezier(.2,.9,.2,1) both}
#introWelcome p{margin:10px 0 0;color:rgba(255,255,255,.82);font-size:15px;max-width:28ch;opacity:0;animation:iwUp 1s 1.55s cubic-bezier(.2,.9,.2,1) both}
@keyframes iwPop{0%{opacity:0;transform:scale(.5) rotate(-8deg)}70%{transform:scale(1.08) rotate(2deg)}100%{opacity:1;transform:scale(1) rotate(0)}}
@keyframes iwUp{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:translateY(0)}}

#introSkip{position:absolute;right:16px;bottom:calc(18px + env(safe-area-inset-bottom));z-index:4;padding:10px 18px;border-radius:99px;background:rgba(0,0,0,.55);color:#fff;border:1px solid rgba(255,255,255,.35);font-weight:700;font-size:14px;backdrop-filter:blur(8px);opacity:0;animation:iwUp .7s 2.2s both;transition:background .2s,transform .15s}
#introSkip:active{transform:scale(.97)}
#introSkip:hover{background:rgba(0,0,0,.75)}

#introSound{position:absolute;left:16px;bottom:calc(18px + env(safe-area-inset-bottom));z-index:4;padding:10px 16px;border-radius:99px;background:rgba(139,107,255,.85);color:#fff;border:1px solid rgba(255,255,255,.3);font-weight:700;font-size:13px;backdrop-filter:blur(8px);display:none;align-items:center;gap:6px;box-shadow:0 6px 24px rgba(139,107,255,.4)}
#introSound.show{display:flex;animation:iwUp .5s both}
#introSound:active{transform:scale(.97)}

/* fade out ya splash */
#introSplash.outro{animation:splashOut .7s ease forwards}
@keyframes splashOut{to{opacity:0;transform:scale(1.04)}}

/* Prosper Movies - Desktop v2 */

.desk-nav,.side-nav,.desk-search,.top-user,.hero-arrow,.side-dark{display:none}

/* picha ya mandhari ikiwa hakuna poster ya hero */
.hero-bg{background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1600 600' preserveAspectRatio='xMidYMid slice'%3E%3Cdefs%3E%3ClinearGradient id='s' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0' stop-color='%23241247'/%3E%3Cstop offset='.45' stop-color='%236b2f8f'/%3E%3Cstop offset='.78' stop-color='%23ff7a45'/%3E%3Cstop offset='1' stop-color='%23ffc857'/%3E%3C/linearGradient%3E%3CradialGradient id='g'%3E%3Cstop offset='0' stop-color='%23fff2c2'/%3E%3Cstop offset='1' stop-color='%23ffc857' stop-opacity='0'/%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width='1600' height='600' fill='url(%23s)'/%3E%3Ccircle cx='1180' cy='340' r='170' fill='url(%23g)'/%3E%3Ccircle cx='1180' cy='340' r='28' fill='%23fff4cf'/%3E%3Cpath d='M0 430L220 330 380 410 560 300 760 420 980 360 1200 450 1400 380 1600 440V600H0z' fill='%232a1458' opacity='.8'/%3E%3Cpath d='M0 500L300 420 520 490 820 400 1100 500 1380 430 1600 490V600H0z' fill='%231a0d3d'/%3E%3Cpath d='M0 565L400 525 800 565 1200 535 1600 570V600H0z' fill='%230c0a14'/%3E%3C/svg%3E")}

.btn-info{display:inline-flex;align-items:center;gap:8px}
.btn-info svg{width:18px;height:18px;flex:none}

/* ===== Zinazovuma sasa (simu na desktop) ===== */
.trend{display:flex;gap:12px;overflow-x:auto;padding:2px 18px 10px;scrollbar-width:none}
.trend::-webkit-scrollbar{display:none}
.tcard{position:relative;flex:0 0 210px;aspect-ratio:1.17/1;padding:0;border-radius:16px;overflow:hidden;display:block;text-align:left;color:#fff;background:var(--panel2);border:1px solid rgba(255,255,255,.08);box-shadow:0 10px 28px rgba(0,0,0,.4)}
.tcard img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .35s ease}
.tcard::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.04) 38%,rgba(0,0,0,.84))}
.tbadge{position:absolute;left:10px;top:10px;z-index:2;padding:4px 11px;border-radius:99px;font-size:12px;font-weight:700;background:#6a3df0}
.tbadge.series{background:#1f8a4c}
.tinfo{position:absolute;left:12px;right:12px;bottom:11px;z-index:2;display:flex;justify-content:space-between;align-items:flex-end;gap:8px}
.tinfo b{display:block;font-family:var(--display);font-size:16px;line-height:1.15}
.tinfo small{display:block;margin-top:2px;color:#d8d3ec;font-size:12.5px;font-weight:500}
.trate{color:var(--gold);font-weight:700;font-size:13px;white-space:nowrap}
@media(hover:hover){.tcard:hover img{transform:scale(1.06)}}

/* ===== DESKTOP ===== */
@media (min-width:960px){
  body{padding-bottom:0}
  body.locked{display:block}
  body:not(.locked){display:grid;grid-template-columns:232px minmax(0,1fr);grid-template-rows:64px 1fr;min-height:100vh;background:#07060d}
  body::before{animation:none}          /* gradient inayozunguka kila wakati inapunguza kasi */
  .nav,.qchips{display:none!important}

  /* ---- sidebar ---- */
  .side-nav{display:flex;flex-direction:column;gap:4px;grid-row:1/-1;grid-column:1;position:sticky;top:0;height:100vh;padding:0 12px 16px;background:#0b0912;border-right:1px solid rgba(255,255,255,.06);z-index:20;overflow-y:auto}
  .side-brand{display:flex;align-items:center;gap:10px;height:64px;margin:0 -12px 14px;padding:0 20px;border-bottom:1px solid rgba(255,255,255,.06);font-family:var(--display);font-weight:800;font-size:17px;letter-spacing:-.01em;color:#fff;flex:none}
  .side-brand svg{width:32px;height:32px;border-radius:9px;flex:none}
  .side-nav button{display:flex;align-items:center;gap:14px;width:100%;text-align:left;background:transparent;color:#b3aec9;border-radius:12px;padding:13px 14px;font-weight:600;font-size:15px}
  .side-nav button svg{width:22px;height:22px;flex:none}
  .side-nav button:hover:not(.on){background:rgba(255,255,255,.05);color:#fff}
  .side-nav button.on{color:#fff;background:linear-gradient(135deg,#7c5cff,#5b3fd4);box-shadow:0 8px 22px rgba(106,61,240,.4)}
  .side-gap{flex:1;min-height:12px}
  .side-premium{text-align:center;background:linear-gradient(170deg,#2a1d4d,#15102a);border:1px solid rgba(255,200,87,.35);border-radius:16px;padding:16px 14px}
  .side-premium>span:first-child{display:block;font-size:28px;margin-bottom:4px}
  .side-premium b{display:block;font-size:15px;line-height:1.2;color:#fff;margin-bottom:6px}
  .side-premium span{display:block;font-size:12.5px;color:#a9a4bf;line-height:1.35;margin-bottom:12px}
  .side-premium button{justify-content:center;background:linear-gradient(135deg,#ffd76a,#ffc857);color:#1a1200;font-weight:800;border-radius:10px;padding:10px;font-size:14px;box-shadow:none}
  .side-premium button:hover:not(.on){background:linear-gradient(135deg,#ffe08a,#ffc857);color:#1a1200}
  .side-dark{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:16px 8px 0;color:#c8c3dc;font-size:13px;font-weight:600}

  /* ---- topbar ---- */
  .topbar{grid-column:2;grid-row:1;position:sticky;top:0;z-index:15;height:64px;padding:0 24px;display:flex;align-items:center;gap:16px;background:rgba(7,6,13,.9);backdrop-filter:blur(16px);border-bottom:1px solid rgba(255,255,255,.06)}
  .topbar .logo{display:none}
  .desk-nav{display:flex;align-items:stretch;align-self:stretch;gap:4px}
  .desk-nav button{background:transparent;color:#a9a4bf;font-weight:700;font-size:15px;padding:0 16px;border-radius:0;border-bottom:3px solid transparent;box-shadow:none;height:100%}
  .desk-nav button:hover{color:#fff}
  .desk-nav button.on{color:#fff;border-bottom-color:var(--gold)}
  .desk-search{display:flex;align-items:center;justify-content:flex-start;gap:10px;flex:0 1 420px;margin-left:auto;min-width:240px;background:#12102a;border:1px solid rgba(255,255,255,.1);border-radius:99px;padding:11px 18px;color:#8f8aa6;font-size:14px;font-weight:500}
  .desk-search:hover{border-color:rgba(139,107,255,.5);color:#fff}
  .topbar .bell{flex:none;background:#12102a;border:1px solid rgba(255,255,255,.08)}
  .top-user{display:inline-flex;align-items:center;gap:8px;flex:none;max-width:190px;background:linear-gradient(135deg,#8b6bff,#6a3df0);padding:10px 16px;border-radius:99px;font-weight:700;font-size:14px;box-shadow:0 6px 20px rgba(106,61,240,.4)}
  .top-user svg{width:18px;height:18px;flex:none}
  .top-user span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}

  .wrap{grid-column:2;grid-row:2;max-width:none;width:100%;min-width:0;padding:0 0 48px;overflow-x:hidden}

  /* ---- hero ---- */
  .hero{margin:0;min-height:380px;max-height:420px;border-radius:0;align-items:center;box-shadow:none}
  .hero::after{background:linear-gradient(90deg,rgba(var(--bg-rgb),.82) 0%,rgba(var(--bg-rgb),.35) 50%,rgba(var(--bg-rgb),0) 80%),linear-gradient(180deg,rgba(var(--bg-rgb),0) 55%,rgba(var(--bg-rgb),.92))}
  .hero-body{padding:24px 84px 58px;max-width:none}
  .hero h1{font-size:clamp(40px,4.6vw,68px);line-height:1.02;letter-spacing:-.035em;max-width:none;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;text-shadow:0 6px 36px rgba(0,0,0,.7)}
  .hero p{font-size:clamp(16px,1.5vw,21px);color:#efeaff;max-width:56ch;margin-bottom:22px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  .hero .btn-play{background:linear-gradient(135deg,#8b6bff,#6a3df0);color:#fff;border-radius:99px;padding:14px 26px;font-size:16px;box-shadow:0 10px 30px rgba(106,61,240,.5)}
  .hero .btn-play::after{display:none}
  .hero .btn-info{display:inline-flex;align-items:center;gap:8px;background:transparent;border:2px solid rgba(255,255,255,.55);color:#fff;border-radius:99px;padding:12px 24px;font-size:16px}
  .hero .btn-info svg{width:18px;height:18px}
  .hero-arrow{display:grid;place-items:center;position:absolute;top:50%;transform:translateY(-50%);z-index:3;width:44px;height:44px;padding:0;border-radius:50%;background:rgba(12,10,20,.55);border:1px solid rgba(255,255,255,.2);backdrop-filter:blur(8px)}
  .hero-arrow:active:not(:disabled){transform:translateY(-50%) scale(.94)}
  .hero-arrow.prev{left:18px}
  .hero-arrow.next{right:18px}
  .hero-arrow svg{width:20px;height:20px}
  .hero-dots{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);margin:0}

  /* ---- vichwa vya sehemu (upau mmoja tu wa zambarau) ---- */
  main h2{margin:26px 0 12px;padding:0 24px 0 42px;font-size:20px;background:none;color:#fff;-webkit-text-fill-color:#fff}
  main h2.page-title{margin-top:22px}
  main h2::before{content:"";display:block;position:absolute;left:24px;top:.12em;bottom:.12em;width:4px;margin:0;border-radius:4px;vertical-align:baseline;background:linear-gradient(#a78bff,#5b3fd4)}
  main .sechead{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:26px 0 12px;padding:0 24px}
  main .sechead h2{margin:0;padding:0 0 0 18px}
  main .sechead h2::before{left:0}
  .hlabel{margin:12px 0 0;padding:0;font-size:17px;background:none;color:#fff;-webkit-text-fill-color:#fff}
  .hlabel small{-webkit-text-fill-color:var(--muted)}
  .seeall{background:transparent;border:1px solid rgba(255,255,255,.2);color:#fff;border-radius:99px;padding:8px 16px;font-size:13px;font-weight:700}
  .seeall:hover{border-color:rgba(255,255,255,.45)}

  .rail{padding:2px 24px 16px;gap:14px}
  .rail .card{flex:0 0 176px}
  .grid{padding:0 24px;gap:18px;grid-template-columns:repeat(auto-fill,minmax(176px,1fr))}
  .tiles{padding:0 24px}
  .card .poster{border-radius:14px}
  .card .t{font-size:13.5px}
  .card .s{font-size:12px}

  /* zinazovuma: safu 5 */
  .trend{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px;padding:2px 24px 8px;overflow:visible}
  .tcard{flex:none}

  /* endelea kutazama: kadi 3 pana zenye mwambaa wa progress */
  #contGrid.rail{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;padding:2px 24px 14px;overflow:visible}
  #contGrid.rail .card{flex:none;position:relative}
  #contGrid.rail .card:nth-child(n+4){display:none}
  #contGrid.rail .card .poster{aspect-ratio:2.6/1;border-radius:16px}
  #contGrid.rail .card .poster img{object-position:center 28%}
  #contGrid.rail .card .poster::after{background:linear-gradient(180deg,transparent 25%,rgba(0,0,0,.78))}
  #contGrid.rail .card:hover .poster{transform:none}
  #contGrid.rail .card .poster::before{content:"";position:absolute;left:16px;bottom:28px;width:40px;height:40px;z-index:3;border-radius:50%;border:2px solid #fff;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M9 6.5v11l9-5.5z' fill='white'/%3E%3C/svg%3E") center/22px no-repeat,rgba(0,0,0,.25)}
  #contGrid.rail .card .t{position:absolute;left:66px;right:72px;bottom:36px;margin:0;z-index:3;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 2px 10px #000}
  #contGrid.rail .card .s{display:none}
  #contGrid.rail .card .prog{left:66px;right:70px;bottom:18px;height:6px;border-radius:6px;background:rgba(255,255,255,.28);z-index:3}
  #contGrid.rail .card .prog i{border-radius:6px;background:linear-gradient(90deg,#a78bff,#6a3df0);box-shadow:none}
  #contGrid.rail .card .pct{position:absolute;right:16px;bottom:11px;z-index:3;font-size:13px;font-weight:700;color:#fff}
}

@media (min-width:1280px){
  body:not(.locked){grid-template-columns:248px minmax(0,1fr)}
  .rail .card{flex:0 0 188px}
  .hero{min-height:400px;max-height:440px}
}

#heroTitle{cursor:pointer}
.hero .btn-info.saved{color:var(--gold);border-color:var(--gold)}
.btn-info.saved svg{fill:currentColor}


/* ===== ProsperMovies premium polish v1 =====
   Presentation-only overrides; no application logic or service integrations changed.
*/
:root {
  --pm-glass: rgba(var(--nav-rgb), .82);
}

:where(button, a, input, textarea, select):focus-visible {
  outline: 2px solid var(--gold);
  outline-offset: 3px;
  box-shadow: 0 0 0 4px rgba(var(--acc-rgb), .20);
}

.topbar { border-bottom-color: rgba(255,255,255,.075); }

.hero {
  isolation: isolate;
  border: 1px solid rgba(255,255,255,.075);
  box-shadow: 0 22px 56px rgba(0,0,0,.42), 0 0 64px rgba(var(--acc-rgb),.11);
}

.hero-tag {
  border: 1px solid rgba(255,255,255,.15);
  box-shadow: 0 5px 18px rgba(0,0,0,.12);
}

.btn-play { box-shadow: 0 9px 25px rgba(255,200,87,.17); }
.btn-info { border: 1px solid rgba(255,255,255,.2); }

.qchip {
  min-height: 76px;
  border-color: rgba(255,255,255,.10);
  background: linear-gradient(145deg, rgba(var(--acc-rgb),.10), transparent 75%), var(--panel);
  transition: transform .18s ease, border-color .2s ease, box-shadow .2s ease;
}
.qchip b { filter: drop-shadow(0 3px 8px rgba(0,0,0,.22)); }

@media (hover:hover) {
  .qchip:hover {
    transform: translateY(-3px);
    border-color: rgba(var(--acc-rgb),.48);
    box-shadow: 0 10px 24px rgba(0,0,0,.20);
  }
}

.card .poster {
  border-color: rgba(255,255,255,.11);
  box-shadow: 0 10px 28px rgba(0,0,0,.32);
}
.card:focus-visible .poster { outline: 2px solid var(--gold); outline-offset: 3px; }

.nav {
  background: var(--pm-glass);
  border-color: rgba(255,255,255,.14);
  box-shadow: 0 16px 44px rgba(0,0,0,.42), 0 0 32px rgba(var(--acc-rgb),.11);
}
.nav button.on { box-shadow: 0 6px 18px rgba(var(--acc-rgb),.25); }

.seeall { transition: background .2s ease, border-color .2s ease, transform .18s ease; }
@media (hover:hover) {
  .seeall:hover {
    background: rgba(var(--acc-rgb),.12);
    border-color: rgba(var(--acc-rgb),.5);
    transform: translateY(-1px);
  }
}

@media (max-width:560px) {
  body { padding-bottom: calc(102px + env(safe-area-inset-bottom)); }
  .topbar { padding-left: 16px; padding-right: 16px; }
  .logo { font-size: clamp(19px, 5.2vw, 23px); gap: 8px; }
  .logo svg { width: 30px; height: 30px; flex: none; }

  .hero {
    min-height: clamp(380px, 58svh, 450px);
    margin: 0 10px;
    border-radius: 26px;
  }
  .hero-bg { background-position: center 22%; }
  .hero-body { padding: 20px 18px 22px; }
  .hero h1 { font-size: clamp(32px, 9vw, 44px); max-width: 12ch; }
  .hero p { max-width: 34ch; font-size: 14px; }
  .hero .actions { gap: 9px; }
  .btn-play, .btn-info { min-height: 48px; padding: 12px 17px; font-size: 15px; }

  .qchips { gap: 9px; padding: 13px 16px 0; }
  .qchip { min-width: 0; padding: 10px 7px; border-radius: 19px; font-size: 13px; }

  .rail { gap: 11px; padding-left: 16px; padding-right: 16px; }
  .rail .card { flex-basis: clamp(142px, 42vw, 176px); }
  .grid, .tiles { gap: 12px; padding-left: 16px; padding-right: 16px; }
  h2 { font-size: 21px; }

  .nav {
    bottom: calc(9px + env(safe-area-inset-bottom));
    width: calc(100% - 20px);
    padding: 6px;
    border-radius: 24px;
  }
  .nav button { min-height: 58px; font-size: 11px; }
  .nav button svg { width: 21px; height: 21px; }
}

@media (max-width:360px) {
  .hero { min-height: 420px; }
  .hero-body { padding-left: 15px; padding-right: 15px; }
  .btn-play, .btn-info { padding-left: 13px; padding-right: 13px; font-size: 14px; }
  .nav button { font-size: 10px; padding-left: 2px; padding-right: 2px; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    scroll-behavior: auto !important;
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
  }
}

/* ===== premium polish v2 ===== */

/* Lebo (Lipia / Bure / Endelea) ihamie juu ili isigongane na maandishi ya poster chini */
.card .badge{
  top: 8px;
  bottom: auto;
}

/* Safu yenye kadi chache (mf. series): zijaze upana badala ya kuacha nafasi tupu.
   Simu: kadi 1-2 | Tablet: 1-3 | Kompyuta: 1-4 (nyingi zaidi zinaserereka kama kawaida) */
@media (max-width: 560px) {
  .rail:not(#contGrid):not(:has(> .card:nth-child(3))) > .card {
    flex: 1 1 0; min-width: 142px; max-width: 240px;
  }
}
@media (min-width: 561px) and (max-width: 959px) {
  .rail:not(#contGrid):not(:has(> .card:nth-child(4))) > .card {
    flex: 1 1 0; min-width: 150px; max-width: 240px;
  }
}
@media (min-width: 960px) {
  .rail:not(#contGrid):not(:has(> .card:nth-child(5))) > .card {
    flex: 1 1 0; min-width: 160px; max-width: 220px;
  }
}

/* Kati ya simu na kompyuta (tablet): nafasi ya chini isifichwe na nav inayoelea */
@media (min-width: 561px) and (max-width: 959px) {
  body { padding-bottom: calc(108px + env(safe-area-inset-bottom)); }
}
