
(function(){
const AD_URLS={video:"https://otieu.com",vignette:"https://otieu.com",offer:"https://trianglerockers.com"};
function showInAppAd(type,cb){
  let old=document.getElementById("wcbAdModal");if(old)old.remove();
  const m=document.createElement("div");m.id="wcbAdModal";
  m.style.cssText="position:fixed;inset:0;background:rgba(3,7,18,0.96);z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;font-family:'Segoe UI',sans-serif;color:#fff;";
  m.innerHTML=`<div style="width:100%;max-width:400px;display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><span style="font-size:12px;color:#fbbf24;font-weight:800">📺 SPONSORED AD</span><button id="wcbAdX" disabled style="background:#334155;color:#94a3b8;border:2px solid #475569;border-radius:50%;width:38px;height:38px;font-weight:900;font-size:16px;cursor:not-allowed">5</button></div><iframe src="${AD_URLS[type]||AD_URLS.video}" style="width:100%;max-width:400px;height:360px;border:2px solid #38bdf8;border-radius:14px;background:#0f172a"></iframe><button id="wcbAdDone" disabled style="width:100%;max-width:400px;padding:13px;margin-top:12px;border:none;border-radius:12px;background:#334155;color:#94a3b8;font-weight:900;font-size:14px">⏳ PLEASE WAIT 5s TO CLAIM & RETURN...</button>`;
  document.body.appendChild(m);
  let t=5,xBtn=document.getElementById("wcbAdX"),dBtn=document.getElementById("wcbAdDone");
  const iv=setInterval(()=>{t--;if(t>0){xBtn.innerText=t;dBtn.innerText=`⏳ PLEASE WAIT ${t}s TO CLAIM & RETURN...`;}else{clearInterval(iv);xBtn.disabled=false;xBtn.innerText="✖";xBtn.style.cssText="background:#ef4444;color:#fff;border:2px solid #fca5a5;border-radius:50%;width:38px;height:38px;font-weight:900;font-size:16px;cursor:pointer";dBtn.disabled=false;dBtn.innerText="✅ AD FINISHED — RETURN TO GAME & CLAIM";dBtn.style.cssText="width:100%;max-width:400px;padding:13px;margin-top:12px;border:none;border-radius:12px;background:linear-gradient(90deg,#10b981,#059669);color:#fff;font-weight:900;font-size:14px;cursor:pointer";const closeAd=()=>{m.remove();if(cb)cb();};xBtn.onclick=closeAd;dBtn.onclick=closeAd;}},1000);
}
window.triggerAd=showInAppAd;
if(typeof WCB_ADS!=="undefined")WCB_ADS.play=showInAppAd;
  function addGameBackBtn(){
  if(location.pathname.endsWith("index.html")||location.pathname==="/")return;
  if(document.getElementById("wcbGameBack"))return;
  const b=document.createElement("button");b.id="wcbGameBack";b.innerHTML="⬅ BACK";
  b.style.cssText="position:fixed;bottom:14px;left:14px;z-index:9998;background:#1e293b;color:#fff;border:2px solid #38bdf8;border-radius:12px;padding:8px 14px;font-weight:900;font-size:12px;box-shadow:0 4px 12px rgba(0,0,0,0.7);cursor:pointer;";
  b.onclick=()=>{location.href="index.html";};document.body.appendChild(b);
  }
  function cleanUsername(u){
  if(!u)return"cheroy13";
  let clean=u.includes("@")?u.split("@")[0]:(u.includes(",")?u.split(",")[0]:u);
  return clean.replace(/[^a-zA-Z0-9_]/g,"")||"cheroy13";
}
function initIndexOrganizer(){
  if(!location.pathname.endsWith("index.html")&&location.pathname!=="/")return;
    let u=JSON.parse(localStorage.getItem("wcb_user")||"null")||{username:"cheroy13",fullname:"Cheryll Camporedondo",country:"PH",points:500,coins:700};
  u.username=cleanUsername(u.username);if(!u.fullname)u.fullname="Cheryll Camporedondo";
  localStorage.setItem("wcb_user",JSON.stringify(u));
  let tasks=JSON.parse(localStorage.getItem("wcb_4tasks")||'{"m":0,"f":0,"o":0,"c":1}');
  const css=document.createElement("style");
  css.textContent=`body{padding-bottom:78px!important;}#wcbNav{position:fixed;bottom:0;left:0;width:100%;background:#0f172a;border-top:2px solid #1e293b;display:flex;z-index:9990;}.wTab{flex:1;padding:10px 4px;border:none;background:none;color:#94a3b8;font-weight:800;font-size:11px;cursor:pointer;}.wTab.act{color:#fbbf24;border-top:3px solid #fbbf24;background:#1e293b;}.wSec{display:none;padding:14px;}.wSec.act{display:block;}.tCard{background:#1e293b;border:1px solid #334155;border-radius:14px;padding:14px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;}`;
  document.head.appendChild(css);
    const wrap=document.createElement("div");wrap.id="wcbOrganizedApp";
  const invLink=`${location.origin}/?ref=${u.username}`;
  wrap.innerHTML=`<div id="sec-games" class="wSec act"><h3 style="color:#fbbf24;margin-bottom:10px">🎮 3D MINI-GAMES (LEVELS 1–3,000)</h3>
  <div class="tCard"><div><b>🐉 Dragon Wings 3D</b><br><span style="font-size:11px;color:#94a3b8">Levels 1–3,000 • Dragon Skins</span></div><button onclick="location.href='dragon-wings.html'" style="background:#f59e0b;color:#000;border:none;padding:9px 16px;border-radius:10px;font-weight:900">PLAY</button></div>
  <div class="tCard"><div><b>⚔️ Arena Brawl 3D</b><br><span style="font-size:11px;color:#94a3b8">Country vs Country • Weapons</span></div><button onclick="location.href='arena-brawl.html'" style="background:#ef4444;color:#fff;border:none;padding:9px 16px;border-radius:10px;font-weight:900">PLAY</button></div>
  <div class="tCard"><div><b>🔮 Bubble Epic 3D</b><br><span style="font-size:11px;color:#94a3b8">Levels 1–3,000 • Cannon Skins</span></div><button onclick="location.href='bubble-epic.html'" style="background:#0284c7;color:#fff;border:none;padding:9px 16px;border-radius:10px;font-weight:900">PLAY</button></div>
  <div class="tCard"><div><b>🧱 Block Craft 3D</b><br><span style="font-size:11px;color:#94a3b8">Levels 1–3,000 • Block Textures</span></div><button onclick="location.href='block-craft.html'" style="background:#10b981;color:#fff;border:none;padding:9px 16px;border-radius:10px;font-weight:900">PLAY</button></div></div>`;
    wrap.innerHTML+=`<div id="sec-comm" class="wSec"><h3 style="color:#38bdf8;margin-bottom:10px">🌍 DAILY TASKS (4 TASKS)</h3>
  <div class="tCard"><div><b>1. Mandatory Daily Ads</b><br><span style="font-size:11px;color:#fbbf24"><span id="tM">${tasks.m}</span>/20 ads • +500 PTS per ad</span></div><button onclick="window._doTask('m','video')" style="background:#f59e0b;color:#000;border:none;padding:9px 14px;border-radius:10px;font-weight:900">WATCH</button></div>
  <div class="tCard"><div><b>2. Featured Sponsor Ads</b><br><span style="font-size:11px;color:#38bdf8"><span id="tF">${tasks.f}</span>/20 ads • +500 PTS per ad</span></div><button onclick="window._doTask('f','vignette')" style="background:#0284c7;color:#fff;border:none;padding:9px 14px;border-radius:10px;font-weight:900">WATCH</button></div>
  <div class="tCard"><div><b>3. Super Bonus Offerwalls</b><br><span style="font-size:11px;color:#c084fc"><span id="tO">${tasks.o}</span>/20 ads • +500 PTS per ad</span></div><button onclick="window._doTask('o','offer')" style="background:#9333ea;color:#fff;border:none;padding:9px 14px;border-radius:10px;font-weight:900">OFFERS</button></div>
  <div class="tCard"><div><b>4. 30-Day Qualifying Check-In</b><br><span style="font-size:11px;color:#34d399">Day <span id="tC">${tasks.c}</span>/30 • +200 PTS</span></div><button onclick="window._doTask('c','video')" style="background:#10b981;color:#fff;border:none;padding:9px 14px;border-radius:10px;font-weight:900">CLAIM</button></div></div>`;
    wrap.innerHTML+=`<div id="sec-lead" class="wSec"><h3 style="color:#fbbf24;margin-bottom:10px">🏆 LEADERBOARDS</h3><div class="tCard"><div><b>🇵🇭 Philippines #1</b><br><span style="font-size:11px;color:#94a3b8">Your Score: <b id="lPts">${u.points}</b> PTS</span></div><button onclick="if(window.openPiHub)openPiHub()" style="background:#7c3aed;color:#fff;border:none;padding:8px 12px;border-radius:10px;font-weight:800;font-size:11px">π PI LEAGUE</button></div></div>
  <div id="sec-prof" class="wSec"><h3 style="color:#34d399;margin-bottom:10px">👤 MY PROFILE</h3><div style="background:#1e293b;border:1px solid #334155;border-radius:14px;padding:14px;font-size:13px;line-height:1.9"><div>Full Name: <b>${u.fullname}</b></div><div>Username: <b style="color:#fbbf24">@${u.username}</b></div><div>Balance: <b style="color:#38bdf8" id="pBal">${u.points} PTS</b></div><div style="margin-top:8px;font-size:11px;color:#94a3b8">Invite Link:</div><div style="display:flex;gap:6px;margin-top:4px"><input id="invInp" readonly value="${invLink}" style="flex:1;background:#0f172a;border:1px solid #475569;color:#fff;padding:8px;border-radius:8px;font-size:11px"><button onclick="navigator.clipboard.writeText('${invLink}');alert('Invite Link Copied!')" style="background:#10b981;color:#fff;border:none;padding:8px 12px;border-radius:8px;font-weight:900;font-size:11px">📋 COPY</button></div></div></div>`;
  const nav=document.createElement("div");nav.id="wcbNav";
  nav.innerHTML=`<button class="wTab act" onclick="window._wTab('games',this)">🎮<br>GAMES</button><button class="wTab" onclick="window._wTab('comm',this)">🌍<br>COMMUNITY</button><button class="wTab" onclick="window._wTab('lead',this)">🏆<br>LEADERBOARDS</button><button class="wTab" onclick="window._wTab('prof',this)">👤<br>PROFILE</button>`;
    document.body.appendChild(wrap);document.body.appendChild(nav);
  window._wTab=(id,btn)=>{document.querySelectorAll(".wSec").forEach(s=>s.classList.remove("act"));document.querySelectorAll(".wTab").forEach(b=>b.classList.remove("act"));document.getElementById("sec-"+id).classList.add("act");btn.classList.add("act");};
  window._doTask=(k,adType)=>{if(k!=="c"&&tasks[k]>=20)return alert("20/20 completed today!");showInAppAd(adType,()=>{if(k==="c"){tasks.c=Math.min(30,tasks.c+1);u.points+=200;}else{tasks[k]++;u.points+=500;}localStorage.setItem("wcb_4tasks",JSON.stringify(tasks));localStorage.setItem("wcb_user",JSON.stringify(u));document.getElementById("t"+k.toUpperCase()).innerText=tasks[k];document.getElementById("lPts").innerText=u.points;document.getElementById("pBal").innerText=u.points+" PTS";});};
}
function bootWcbFix(){addGameBackBtn();initIndexOrganizer();}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bootWcbFix);else bootWcbFix();
})();
