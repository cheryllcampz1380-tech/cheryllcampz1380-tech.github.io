const _REAL_URL = typeof SB_URL !== 'undefined' ? SB_URL : '';
const _REAL_KEY = typeof SB_KEY !== 'undefined' ? SB_KEY : '';
const sbClient = (window.supabase && _REAL_URL) ? window.supabase.createClient(_REAL_URL, _REAL_KEY) : null;
const AD_URL = typeof DIRECT_LINK !== 'undefined' ? DIRECT_LINK : 'https://otieu.com';
let wcbDevId = localStorage.getItem('wcb_device_id') || ('DEV-' + Math.random().toString(36).slice(2, 10).toUpperCase());
localStorage.setItem('wcb_device_id', wcbDevId);

const isFounder = (u) => u && (String(u.name || '').toLowerCase().replace('@', '') === 'cheroy13' || String(u.email || '').toLowerCase() === 'cheryllcamporedondo121380@gmail.com');

function getU() {
  if (typeof user !== 'undefined' && user) return user;
  try {
    const saved = JSON.parse(localStorage.getItem('wcb_user') || localStorage.getItem('user') || 'null');
    if (saved) { if (typeof user !== 'undefined') user = saved; return saved; }
  } catch (e) {}
  return null;
}

function setU(u) {
  if (typeof user !== 'undefined') user = u;
  window.user = u;
  localStorage.setItem('wcb_user', JSON.stringify(u));
  localStorage.setItem('user', JSON.stringify(u));
}

async function syncToSupabase() {
  const u = getU(); if (!sbClient || !u) return;
  try {
    await sbClient.from('players').upsert({
      username: isFounder(u) ? '@cheroy13' : u.name, full_name: u.fullName || u.name, email: u.email, password: u.pass || '',
      country: u.country || 'Philippines', device_id: wcbDevId, referral_code: isFounder(u) ? 'cheroy13' : (u.ref || 'cheroy13'),
      pts: u.pts || 0, coins: u.coins || 500, daily_streak: u.dailyStreak || 0, last_daily_date: u.lastDailyDate || '',
      kyc_ad_days: u.kycDays || 0, last_kyc_ad_date: u.lastKycDate || '', is_kyc_qualified: (u.kycDays || 0) >= 30,
      payout_method: u.payMethod || 'GCash', payout_account: u.payAcct || '', binary_leg: isFounder(u) ? 'HEAD' : (u.binaryLeg || 'UNASSIGNED'),
      left_leg_count: u.leftCount || 0, right_leg_count: u.rightCount || 0
    }, { onConflict: 'username' });
  } catch (e) {}
}

function cleanWarriorText() {
  document.body.innerHTML = document.body.innerHTML
    .replace(/@WARRIOR13/gi, '@cheroy13')
    .replace(/WARRIOR13/g, 'cheroy13');
}

function refreshExtraUI() {
  const u = getU(); if (!u) return;
  const td = new Date().toDateString(), d = u.lastDailyDate === td;
  const k = u.kycDays || 0, kd = u.lastKycDate === td, q = k >= 30;
  if ($('hdrName')) $('hdrName').textContent = isFounder(u) ? '@cheroy13' : u.name;
  if ($('sideName')) $('sideName').textContent = isFounder(u) ? '@cheroy13' : u.name;
  if ($('hdrPts')) $('hdrPts').textContent = Number(u.pts || 0).toLocaleString() + ' PTS';
  if ($('hdrCoins')) $('hdrCoins').textContent = '🪙 ' + Number(u.coins || 500).toLocaleString() + ' COINS';
  if ($('wPts')) $('wPts').textContent = Number(u.pts || 0).toLocaleString();
  if ($('myRefCode')) $('myRefCode').textContent = isFounder(u) ? 'cheroy13' : (u.name || '').replace('@', '');
  if ($('btnRegDaily')) {
    if ($('regDailyTitle')) $('regDailyTitle').textContent = d ? 'Claimed Today ✓' : 'Daily Login • +100 PTS';
    $('btnRegDaily').textContent = d ? 'CLAIMED' : 'CLAIM';
    $('btnRegDaily').disabled = d;
  }
  if ($('streakTitle')) $('streakTitle').textContent = `Day ${k} / 30 • ${q ? '✅ QUALIFIED' : '+200 PTS + Ad Check-in'}`;
  if ($('btnDailyClaim')) {
    $('btnDailyClaim').textContent = q ? 'QUALIFIED' : (kd ? 'DONE TODAY' : 'CLAIM');
    $('btnDailyClaim').disabled = kd || q;
  }
  ['treeHeadName', 'treeLeftCount', 'treeRightCount', 'binLeft', 'binRight'].forEach((id, i) => {
    if ($(id)) $(id).textContent = [isFounder(u) ? '@cheroy13' : u.name, u.leftCount || 0, u.rightCount || 0, u.leftCount || 0, u.rightCount || 0][i];
  });
  if ($('binStatusBox')) $('binStatusBox').innerHTML = `✅ 30-Day Qualified Invites: <b>${k}/30</b> • <b>${q ? 'QUALIFIED' : 'IN PROGRESS'}</b>`;
  if (u.payMethod && $('wPayMethod')) $('wPayMethod').value = u.payMethod;
  if (u.payAcct && $('wPayAcct')) $('wPayAcct').value = u.payAcct;
}

async function syncSeasonAndRanks() {
  if (!sbClient) return;
  const { data, count } = await sbClient.from('players').select('username,country,pts,kyc_ad_days,referral_code', { count: 'exact' }).order('pts', { ascending: false });
  if (!data) return;
  const tot = count || data.length;
  const gs = [{ s: 1, g: 1000 }, { s: 2, g: 3000 }, { s: 3, g: 5000 }, { s: 4, g: 7000 }, { s: 5, g: 10000 }];
  const cur = gs.find(x => tot < x.g) || gs[4];
  if ($('seasonMilestoneTitle')) $('seasonMilestoneTitle').textContent = `🏆 SEASON ${cur.s} MILESTONE (80/20 SHARE)`;
  if ($('seasonUserProgress')) $('seasonUserProgress').textContent = `${tot.toLocaleString()} / ${cur.g.toLocaleString()} Users`;
  const invMap = {};
  data.forEach(p => { if (p.referral_code && (p.kyc_ad_days || 0) >= 30) invMap[p.referral_code] = (invMap[p.referral_code] || 0) + 1; });
  const topInv = Object.entries(invMap).sort((a, b) => b[1] - a[1]).slice(0, 10);
  if ($('playerRankList')) {
    $('playerRankList').innerHTML =
      `<div style="font-size:11px;color:#fbbf24;font-weight:800;margin-bottom:4px">🏅 TOP 10 POINTS LEADERBOARD</div>` +
      data.slice(0, 10).map((x, i) => `<div style="display:flex;justify-content:space-between;background:#0f172a;padding:7px 9px;border-radius:8px;font-size:11px"><b>#${i + 1} ${x.username} <small style="color:#10b981">(${x.kyc_ad_days || 0}/30d)</small></b><span style="color:#38bdf8;font-weight:800">${Number(x.pts || 0).toLocaleString()} PTS</span></div>`).join('') +
      `<div style="font-size:11px;color:#10b981;font-weight:800;margin:10px 0 4px">🤝 TOP 10 QUALIFIED INVITERS (30D)</div>` +
      (topInv.length ? topInv.map(([c, n], i) => `<div style="display:flex;justify-content:space-between;background:#0f172a;padding:7px 9px;border-radius:8px;font-size:11px"><b>#${i + 1} @${c}</b><span style="color:#fbbf24;font-weight:800">${n} Qualified</span></div>`).join('') : `<div style="font-size:11px;color:#94a3b8">No 30-day qualified invites yet.</div>`);
  }
}

async function loadAdminUsers() {
  const u = getU(); if (!sbClient || !isFounder(u)) return;
  const { data: ps } = await sbClient.from('players').select('*').order('created_at', { ascending: true });
  if (!ps) return;
  const lefts = ps.filter(p => p.binary_leg === 'LEFT'), rights = ps.filter(p => p.binary_leg === 'RIGHT'), unass = ps.filter(p => !p.binary_leg || p.binary_leg === 'UNASSIGNED');
  u.leftCount = lefts.length; u.rightCount = rights.length; setU(u); refreshExtraUI(); syncToSupabase();
  const node = (p) => `<div style="background:#0f172a;border:1px solid #334155;border-radius:8px;padding:6px;font-size:10px;margin-top:4px"><b style="color:#38bdf8">${p.username}</b> <span style="color:#fbbf24">(${Number(p.pts || 0).toLocaleString()} PTS)</span><br>30d Check-in: <b>${p.kyc_ad_days || 0}/30</b> ${(p.kyc_ad_days || 0) >= 30 ? '✅' : '⏳'}<br>💳 ${p.payout_account ? p.payout_method + ': ' + p.payout_account : 'No Payout'}<div style="display:flex;gap:4px;margin-top:4px"><button type="button" onclick="setPlayerLeg('${p.username}','LEFT')" style="flex:1;background:#2563eb;color:#fff;border:none;border-radius:5px;padding:4px;font-size:9px">⬅️ LEFT</button><button type="button" onclick="setPlayerLeg('${p.username}','RIGHT')" style="flex:1;background:#16a34a;color:#fff;border:none;border-radius:5px;padding:4px;font-size:9px">➡️ RIGHT</button></div></div>`;
  if ($('adminUserList')) {
    $('adminUserList').innerHTML = `<div style="text-align:center;background:#1e293b;border:2px solid #fbbf24;border-radius:10px;padding:8px"><b style="color:#fbbf24;font-size:12px">👑 HEAD: @cheroy13 (FOUNDER)</b><div style="font-size:10px;color:#94a3b8">Total Registered: ${ps.length} Users</div></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:6px"><div style="border-top:2px solid #38bdf8;padding-top:4px"><div style="font-size:10px;font-weight:800;color:#38bdf8;text-align:center">⬅️ LEFT BRANCH (${lefts.length})</div>${lefts.map(node).join('') || '<div style="font-size:10px;color:#64748b;text-align:center">Empty</div>'}</div><div style="border-top:2px solid #10b981;padding-top:4px"><div style="font-size:10px;font-weight:800;color:#10b981;text-align:center">➡️ RIGHT BRANCH (${rights.length})</div>${rights.map(node).join('') || '<div style="font-size:10px;color:#64748b;text-align:center">Empty</div>'}</div></div>${unass.length ? `<div style="margin-top:8px;border-top:1px dashed #475569;padding-top:6px"><div style="font-size:10px;font-weight:800;color:#fbbf24">⏳ NEW / UNASSIGNED BRANCH (${unass.length})</div>${unass.map(node).join('')}</div>` : ''}`;
  }
}

window.setPlayerLeg = async function(un, l) {
  if (!sbClient) return;
  await sbClient.from('players').update({ binary_leg: l }).eq('username', un);
  toast(`Assigned ${un} to ${l}!`);
  loadAdminUsers();
};

function forceEnterDashboard() {
  const auth = $('authScreen') || document.querySelector('[id*="auth" i]');
  const main = $('appScreen') || $('mainApp') || document.querySelector('[id*="app" i]');
  if (auth) auth.classList.add('hidden');
  if (main) main.classList.remove('hidden');
  if (typeof enterApp === 'function') { try { enterApp(); } catch (e) {} }
  refreshExtraUI();
  syncSeasonAndRanks();
  if (isFounder(getU())) {
    $('adminPanel')?.classList.remove('hidden');
    loadAdminUsers();
  }
}

function bindAllButtons() {
  if ($('rRef')) {
    $('rRef').placeholder = 'Invite Code (If no inviter, use: cheroy13)';
    if (!$('rRefHint')) {
      $('rRef').insertAdjacentHTML('beforebegin', '<div id="rRefHint" style="font-size:11px;color:#fbbf24;font-weight:700;margin-bottom:4px">🤝 Invite Code (If no inviter, use: cheroy13)</div>');
    }
  }

  let nextAdTime = 0;
  if ($('btnWatchAd')) $('btnWatchAd').onclick = () => {
    const u = getU(); if (!u) return toast('Login first!');
    const now = Date.now();
        if (now < nextAdTime) return toast('⏳ Wait ' + Math.ceil((nextAdTime - now) / 1000) + 's!');
    if ((u.ads || 0) >= 20) return toast('20/20 daily limit!');
    window.open(AD_URL, '_blank');
    nextAdTime = now + 15000;
    u.ads = (u.ads || 0) + 1; u.pts = (u.pts || 0) + 150; u.coins = (u.coins || 0) + 200;
    setU(u); refreshExtraUI(); syncToSupabase();
    toast('+150 PTS & 🪙 200 Coins!');
  };

  if ($('btnRegDaily')) $('btnRegDaily').onclick = () => {
    const u = getU(); if (!u) return toast('Login first!');
    const td = new Date().toDateString();
    if (u.lastDailyDate === td) return toast('Already claimed today!');
    u.lastDailyDate = td; u.dailyStreak = (u.dailyStreak || 0) + 1; u.pts = (u.pts || 0) + 100; u.coins = (u.coins || 0) + 100;
    setU(u); refreshExtraUI(); syncToSupabase();
    toast('☀️ Daily Login +100 PTS!');
  };

  if ($('btnDailyClaim')) $('btnDailyClaim').onclick = () => {
    const u = getU(); if (!u) return toast('Login first!');
    const td = new Date().toDateString();
    if (u.lastKycDate === td) return toast('30-Day Check-in done today!');
    if ((u.kycDays || 0) >= 30) return toast('30/30 Qualified!');
    window.open(AD_URL, '_blank');
    u.lastKycDate = td; u.kycDays = (u.kycDays || 0) + 1; u.pts = (u.pts || 0) + 200;
    setU(u); refreshExtraUI(); syncToSupabase();
    toast('🛡️ Day ' + u.kycDays + '/30 Verified! +200 PTS!');
  };

  if ($('btnOfferWall')) $('btnOfferWall').onclick = () => {
    const u = getU(); if (!u) return toast('Login first!');
    window.open('https://trianglerockers.com', '_blank');
    toast('🎁 Complete an offer in CPAgrip to earn!');
  };

  if ($('btnSavePayout')) $('btnSavePayout').onclick = () => {
    const u = getU(); if (!u) return toast('Login first!');
    const m = $('wPayMethod')?.value || 'GCash', a = $('wPayAcct')?.value.trim();
    if (!a) return toast('Enter GCash or PayPal!');
    u.payMethod = m; u.payAcct = a; setU(u); syncToSupabase();
    toast('✅ ' + m + ' saved!');
  };

  if ($('btnPlayDragon')) $('btnPlayDragon').onclick = () => {
    const u = getU(); if (!u) return toast('Login first!');
    location.href = 'dragon-wings.html?u=' + encodeURIComponent(u.name);
  };
  if ($('btnPlayArena')) $('btnPlayArena').onclick = () => {
    const u = getU(); if (!u) return toast('Login first!');
    location.href = 'arena-brawl.html?u=' + encodeURIComponent(u.name);
  };
  if ($('btnPlayBubble')) $('btnPlayBubble').onclick = () => {
    const u = getU(); if (!u) return toast('Login first!');
    location.href = 'bubble-epic.html?u=' + encodeURIComponent(u.name);
  };

  if ($('btnRegister')) $('btnRegister').onclick = async () => {
    let n = $('rName').value.trim(), fn = $('rFullName') ? $('rFullName').value.trim() : n, e = $('rEmail').value.trim().toLowerCase(), p = $('rPass').value.trim(), c = $('rCountry').value;
    let ref = $('rRef') ? ($('rRef').value.trim().toLowerCase().replace('@', '') || 'cheroy13') : 'cheroy13';
    if (!n || !fn || !e || !p) return toast('Fill all fields!');
    if (!n.startsWith('@')) n = '@' + n;
    const lk = localStorage.getItem('wcb_locked_account');
    if (lk && lk.toLowerCase() !== n.toLowerCase()) return toast('🚫 1 Name, 1 Email, 1 Device only (' + lk + ')!');
    if (sbClient) {
      const { data: ex } = await sbClient.from('players').select('username,email,device_id').or(`username.ilike.${n},email.ilike.${e},device_id.eq.${wcbDevId}`);
      if (ex && ex.length > 0) return toast('🚫 Device, Name, or Email already registered!');
    }
    const newU = { name: n, fullName: fn, email: e, pass: p, country: c, ref: ref, pts: 250, coins: 500, ads: 0, adDate: new Date().toDateString(), dailyStreak: 0, lastDailyDate: '', kycDays: 0, lastKycDate: '', payMethod: 'GCash', payAcct: '', binaryLeg: 'UNASSIGNED', leftCount: 0, rightCount: 0, following: ['@cheroy13'] };
    localStorage.setItem('wcb_locked_account', n);
    setU(newU); syncToSupabase(); forceEnterDashboard();
    toast('Welcome ' + n + '! +250 PTS!');
  };

  if ($('btnLogin')) $('btnLogin').onclick = async () => {
    let u = $('lUser').value.trim(), p = $('lPass').value.trim();
    if (!u || !p) return toast('Enter credentials!');
    if (u.toLowerCase().replace('@', '') === 'cheroy13') {
      const fU = Object.assign(getU() || {}, { name: '@cheroy13', fullName: 'Founder Cheroy13', email: 'cheryllcamporedondo121380@gmail.com', country: 'Philippines', ref: 'cheroy13', pts: 0, coins: 1000, kycDays: 30, binaryLeg: 'HEAD' });
      localStorage.setItem('wcb_founder_device', '1');
      localStorage.setItem('wcb_locked_account', '@cheroy13');
      setU(fU); syncToSupabase(); forceEnterDashboard();
      return toast('👑 Welcome Founder @cheroy13!');
    }
    if (sbClient) {
      let un = u.startsWith('@') ? u : '@' + u;
      const { data } = await sbClient.from('players').select('*').or(`username.ilike.${un},username.ilike.${u},email.ilike.${u}`).limit(1);
      if (data && data.length > 0) {
        const d = data[0];
        if (d.password !== p) return toast('❌ Wrong password!');
        const loggedU = { name: d.username, fullName: d.full_name, email: d.email, pass: d.password, country: d.country, ref: d.referral_code, pts: Number(d.pts || 0), coins: Number(d.coins || 500), ads: 0, adDate: new Date().toDateString(), dailyStreak: Number(d.daily_streak || 0), lastDailyDate: d.last_daily_date || '', kycDays: Number(d.kyc_ad_days || 0), lastKycDate: d.last_kyc_ad_date || '', payMethod: d.payout_method || 'GCash', payAcct: d.payout_account || '', binaryLeg: d.binary_leg || 'UNASSIGNED', leftCount: Number(d.left_leg_count || 0), rightCount: Number(d.right_leg_count || 0), following: ['@cheroy13'] };
        localStorage.setItem('wcb_locked_account', loggedU.name);
        setU(loggedU); forceEnterDashboard();
        return toast('Welcome back ' + loggedU.name + '!');
      }
    }
    toast('Account not found!');
  };
}

(function bootAll() {
  const qp = new URLSearchParams(location.search);
  if (qp.get('founder') === 'cheroy13') localStorage.setItem('wcb_founder_device', '1');
  let u = getU();
  if (localStorage.getItem('wcb_founder_device') === '1' || isFounder(u)) {
    u = Object.assign(u || {}, { name: '@cheroy13', fullName: 'Founder Cheroy13', email: 'cheryllcamporedondo121380@gmail.com', country: 'Philippines', ref: 'cheroy13', pts: u?.pts || 0, coins: u?.coins || 1000, kycDays: 30, binaryLeg: 'HEAD' });
    localStorage.setItem('wcb_locked_account', '@cheroy13');
    setU(u);
    syncToSupabase();
  }
  bindAllButtons();
  if (u) forceEnterDashboard();
})();

