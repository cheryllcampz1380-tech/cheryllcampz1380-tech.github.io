const SB_URL = "https://supabase.co";
const SB_KEY = "sb_publishable_5DAOoE8u_sy4hCoZfHTWsQ_3tecHuRx";
const sbClient = window.supabase ? window.supabase.createClient(SB_URL, SB_KEY) : null;
let wcbDevId = localStorage.getItem('wcb_device_id') || ('DEV-' + Math.random().toString(36).slice(2, 10).toUpperCase());
localStorage.setItem('wcb_device_id', wcbDevId);
async function syncToSupabase() {
  if (!sbClient || !user) return;
  try {
    await sbClient.from('players').upsert({
      username: user.name, full_name: user.fullName || user.name, email: user.email, password: user.pass,
            country: user.country, device_id: wcbDevId, referral_code: user.ref || 'cheroy13',

      pts: user.pts || 0, coins: user.coins || 500, daily_streak: user.dailyStreak || 0,
      last_daily_date: user.lastDailyDate || '', kyc_ad_days: user.kycDays || 0,
      last_kyc_ad_date: user.lastKycDate || '', is_kyc_qualified: (user.kycDays || 0) >= 30,
      payout_method: user.payMethod || 'GCash', payout_account: user.payAcct || '',
            binary_leg: user.binaryLeg || 'UNASSIGNED', left_leg_count: user.leftCount || 0,
      right_leg_count: user.rightCount || 0
    }, { onConflict: 'username' });
  } catch (e) {}
}

function refreshExtraUI() {
  if (!user) return;
  const td = new Date().toDateString(), d = user.lastDailyDate === td;
  const k = user.kycDays || 0, kd = user.lastKycDate === td, q = k >= 30;
  if ($('btnRegDaily')) {
        $('regDailyTitle').textContent = d ? 'Claimed Today ✓' : 'Daily Login • +100 PTS';
    $('btnRegDaily').textContent = d ? 'CLAIMED' : 'CLAIM';
    $('btnRegDaily').disabled = d;
  }
  if ($('streakTitle')) $('streakTitle').textContent = `KYC Ad: ${k}/30 Days • ${q ? '✅ QUALIFIED' : 'IN PROGRESS'}`;
    if ($('btnDailyClaim')) {
    $('btnDailyClaim').textContent = q ? 'QUALIFIED' : (kd ? 'DONE TODAY' : 'WATCH KYC AD');
    $('btnDailyClaim').disabled = kd || q;
  }
  ['treeHeadName', 'treeLeftCount', 'treeRightCount', 'binLeft', 'binRight'].forEach((id, i) => {
       if ($(id)) $(id).textContent = [user.name, user.leftCount || 0, user.rightCount || 0, user.leftCount || 0, user.rightCount || 0][i];
  });
  if ($('binStatusBox')) $('binStatusBox').innerHTML = `✅ 30-Day KYC: <b>${k}/30</b> • <b>${q ? 'QUALIFIED' : 'UNVERIFIED'}</b>`;
  if (user.payMethod && $('wPayMethod')) $('wPayMethod').value = user.payMethod;
  if (user.payAcct && $('wPayAcct')) $('wPayAcct').value = user.payAcct;
  }
async function syncSeasonAndRanks() {
  if (!sbClient) return;
  const { data, count } = await sbClient.from('players').select('username,country,pts,kyc_ad_days', { count: 'exact' }).order('pts', { ascending: false }).limit(20);
  if (!data) return;
    const tot = count || data.length;
  const gs = [{ s: 1, g: 1000 }, { s: 2, g: 3000 }, { s: 3, g: 5000 }, { s: 4, g: 7000 }, { s: 5, g: 10000 }];
  const cur = gs.find(x => tot < x.g) || gs;
  if ($('seasonMilestoneTitle')) $('seasonMilestoneTitle').textContent = `🏆 SEASON ${cur.s} MILESTONE`;
  if ($('seasonUserProgress')) $('seasonUserProgress').textContent = `${tot.toLocaleString()} / ${cur.g.toLocaleString()} Users`;
    if ($('playerRankList')) {
    $('playerRankList').innerHTML = data.slice(0, 10).map((x, i) =>
      `<div style="display:flex;justify-content:space-between;background:#0f172a;padding:8px 10px;border-radius:8px;font-size:12px"><b>#${i + 1} ${x.username} <small style="color:#10b981">(${x.kyc_ad_days || 0}/30d)</small></b><span style="color:#38bdf8;font-weight:800">${Number(x.pts || 0).toLocaleString()} PTS</span></div>`
    ).join('');
    }
  }
async function loadAdminUsers() {
    if (!sbClient || !user || (user.name.toLowerCase() !== '@cheroy13' && (user.email || '').toLowerCase() !== 'cheryllcamporedondo121380@gmail.com')) return;

  const { data: ps } = await sbClient.from('players').select('*').order('created_at', { ascending: false });
  if (!ps) return;
    user.leftCount = ps.filter(p => p.binary_leg === 'LEFT').length;
  user.rightCount = ps.filter(p => p.binary_leg === 'RIGHT').length;
  refreshExtraUI();
  syncToSupabase();
  $('adminUserList').innerHTML = ps.map(p =>
        `<div style="background:#0f172a;border:1px solid #334155;border-radius:10px;padding:8px;font-size:11px"><div style="display:flex;justify-content:space-between"><b style="color:#38bdf8">${p.username} (${p.country})</b><span style="color:#fbbf24">${Number(p.pts || 0).toLocaleString()} PTS</span></div><div style="color:#cbd5e1;margin:3px 0">KYC: <b>${p.kyc_ad_days || 0}/30d</b> • Leg: <b style="color:#10b981">${p.binary_leg || 'UNASSIGNED'}</b><br>💳 ${p.payout_account ? p.payout_method + ': ' + p.payout_account : 'No Payout'}</div><div class="grid2" style="margin-top:4px"><button type="button" onclick="setPlayerLeg('${p.username}','LEFT')" class="btn btn-blue" style="margin:0;padding:5px;font-size:10px">⬅️ LEFT</button><button type="button" onclick="setPlayerLeg('${p.username}','RIGHT')" class="btn btn-green" style="margin:0;padding:5px;font-size:10px">➡️ RIGHT</button></div></div>`
  ).join('');
}
async function setPlayerLeg(u, l) {
  if (!sbClient) return;
    await sbClient.from('players').update({ binary_leg: l }).eq('username', u);
  toast(`Assigned ${u} to ${l}!`);
  loadAdminUsers();
}
if (typeof saveUser === 'function') {
    const _origSave = saveUser;
  saveUser = function() {
    _origSave();
    refreshExtraUI();
    syncToSupabase();
      };
}
if (typeof enterApp === 'function') {
  const _origEnter = enterApp;
  enterApp = function() {
        _origEnter();
    refreshExtraUI();
    syncSeasonAndRanks();
        if (user && (user.name.toLowerCase() === '@cheroy13' || (user.email || '').toLowerCase() === 'cheryllcamporedondo121380@gmail.com')) {

      $('adminPanel')?.classList.remove('hidden');
            loadAdminUsers();
    }
  };
}
if ($('btnRegister')) {
    $('btnRegister').onclick = async () => {
    let n = $('rName').value.trim(), fn = $('rFullName') ? $('rFullName').value.trim() : n;
    let e = $('rEmail').value.trim().toLowerCase(), p = $('rPass').value.trim(), c = $('rCountry').value;
        let ref = $('rRef') ? ($('rRef').value.trim().toLowerCase() || 'cheroy13') : 'cheroy13';

    if (!n || !fn || !e || !p) return toast('Fill all fields!');
          if (!n.startsWith('@')) n = '@' + n;
    const lk = localStorage.getItem('wcb_locked_account');
    if (lk && lk.toLowerCase() !== n.toLowerCase()) return toast('🚫 1 Phone = 1 Account only (' + lk + ')!');
    if (sbClient) {
      const { data: ex } = await sbClient.from('players').select('username,email,device_id').or(`username.ilike.${n},email.ilike.${e},device_id.eq.${wcbDevId}`);
            if (ex && ex.length > 0) return toast('🚫 Device, Username, or Email already registered!');
    }
    user = { name: n, fullName: fn, email: e, pass: p, country: c, ref: ref, pts: 250, coins: 500, ads: 0, adDate: new Date().toDateString(), dailyStreak: 0, lastDailyDate: '', kycDays: 0, lastKycDate: '', payMethod: 'GCash', payAcct: '', binaryLeg: 'UNASSIGNED', leftCount: 0, rightCount: 0, following: ['@Warrior13'] };
    localStorage.setItem('wcb_locked_account', n);
    saveUser(); enterApp(); toast('Welcome ' + n + '! +250 PTS!');
        };
}
if ($('btnLogin')) {
  $('btnLogin').onclick = async () => {
    let u = $('lUser').value.trim(), p = $('lPass').value.trim();
        if (!u || !p) return toast('Enter credentials!');
    if (sbClient) {
      let un = u.startsWith('@') ? u : '@' + u;
      const { data } = await sbClient.from('players').select('*').or(`username.ilike.${un},username.ilike.${u},email.ilike.${u}`).limit(1);
      if (data && data.length > 0) {
                const d = data[0];
        if (d.password !== p) return toast('❌ Wrong password!');
        user = { name: d.username, fullName: d.full_name, email: d.email, pass: d.password, country: d.country, ref: d.referral_code, pts: Number(d.pts || 0), coins: Number(d.coins || 500), ads: 0, adDate: new Date().toDateString(), dailyStreak: Number(d.daily_streak || 0), lastDailyDate: d.last_daily_date || '', kycDays: Number(d.kyc_ad_days || 0), lastKycDate: d.last_kyc_ad_date || '', payMethod: d.payout_method || 'GCash', payAcct: d.payout_account || '', binaryLeg: d.binary_leg || 'UNASSIGNED', leftCount: Number(d.left_leg_count || 0), rightCount: Number(d.right_leg_count || 0), following: ['@Warrior13'] };
        localStorage.setItem('wcb_locked_account', user.name);
        saveUser(); enterApp(); return toast('Welcome back ' + user.name + '!');
              }
    }
    toast('Account not found!');
  };
}
let nextAdTime = 0;
if ($('btnWatchAd')) $('btnWatchAd').onclick = () => { const now = Date.now(); if (now < nextAdTime) return toast('⏳ Wait ' + Math.ceil((nextAdTime - now) / 1000) + 's!'); if (user.ads >= 20) return toast('20/20 daily limit!'); window.open(DIRECT_LINK, '_blank'); nextAdTime = now + 15000; user.ads++; user.pts += 150; user.coins += 200; saveUser(); toast('+150 PTS & 🪙 200 Coins!'); };
if ($('btnRegDaily')) $('btnRegDaily').onclick = () => { const td = new Date().toDateString(); if (user.lastDailyDate === td) return toast('Already claimed today!'); user.lastDailyDate = td; user.dailyStreak = (user.dailyStreak || 0) + 1; user.pts += 100; user.coins += 100; saveUser(); toast('☀️ Daily Login +100 PTS!'); };
if ($('btnDailyClaim')) $('btnDailyClaim').onclick = () => { const td = new Date().toDateString(); if (user.lastKycDate === td) return toast('KYC Ad done today!'); if ((user.kycDays || 0) >= 30) return toast('30/30 KYC Completed!'); window.open(DIRECT_LINK, '_blank'); user.lastKycDate = td; user.kycDays = (user.kycDays || 0) + 1; user.pts += 200; saveUser(); toast('🛡️ KYC Day ' + user.kycDays + '/30 Verified!'); };
if ($('btnSavePayout')) $('btnSavePayout').onclick = () => { const m = $('wPayMethod').value, a = $('wPayAcct').value.trim(); if (!a) return toast('Enter GCash or PayPal!'); user.payMethod = m; user.payAcct = a; saveUser(); toast('✅ ' + m + ' saved for Season Rewards!'); };
(function fixAllUIAndGames() {
  const tc = $('tabCommunity');
  if (tc && !$('adminPanel')) {
    tc.insertAdjacentHTML('afterbegin', `<div id="adminPanel" class="card hidden" style="border:1px solid #f59e0b;background:linear-gradient(135deg,#1e1b4b,#0f172a)"><div style="font-size:14px;font-weight:800;color:#fbbf24;margin-bottom:6px">👑 ADMIN VIEW (@cheroy13)</div><div id="adminUserList" style="display:flex;flex-direction:column;gap:6px">Loading players...</div></div>`);
  }
    if ($('btnOfferWall')) $('btnOfferWall').onclick = () => { window.open(DIRECT_LINK, '_blank'); user.pts += 300; user.coins += 300; saveUser(); toast('🎁 Offer Completed! +300 PTS & 🪙 300 Coins!'); };
  if ($('btnPlayDragon')) $('btnPlayDragon').onclick = () => { const w = Math.floor(Math.random() * 150) + 50; user.pts += w; user.coins += 100; saveUser(); toast('🐉 Dragon Spin Won +' + w + ' PTS & 🪙 100 Coins!'); };
  if ($('btnPlayArena')) $('btnPlayArena').onclick = () => { const w = Math.floor(Math.random() * 200) + 100; user.pts += w; user.coins += 150; saveUser(); toast('⚔️ Battle Arena Victory! +' + w + ' PTS!'); };
  if ($('btnPlayBubble')) $('btnPlayBubble').onclick = () => { const w = Math.floor(Math.random() * 120) + 60; user.pts += w; user.coins += 80; saveUser(); toast('🫧 Bubble Pop Cleared! +' + w + ' PTS!'); };
    if (!user) { try { user = JSON.parse(localStorage.getItem('wcb_user') || localStorage.getItem('user') || 'null'); } catch (e) {} }
  if (user && typeof enterApp === 'function') enterApp();
})();

