const SB_URL = 'https://' + 'sruxmkbwlgrpfxcpztud' + '.supabase.co';
const SB_KEY = 'sb_publishable_5DAOoE8u_sy4hCoZfHTWsQ_3tecHuRx';
const sb = window.supabase.createClient(SB_URL, SB_KEY);
const DIRECT_LINK = ['https:/', 'https://otieu.com', '9096387'].join('/');
const OFFERWALL_URL = ['https:/', 'trianglerockers.com'].join('/');


const $ = id => document.getElementById(id);

let devId = localStorage.getItem('wcb_device_id') || ('DEV-' + Math.random().toString(36).slice(2, 10).toUpperCase());
localStorage.setItem('wcb_device_id', devId);

let user = null;
try { user = JSON.parse(localStorage.getItem('wcb_user') || 'null'); } catch (e) {}

const isFounder = u => u && (String(u.name || '').toLowerCase().replace('@', '') === 'cheroy13' || String(u.email || '').toLowerCase() === 'cheryllcamporedondo121380@gmail.com');

function toast(msg) {
  const t = $('toast'); if (!t) return;
  t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(window._tT); window._tT = setTimeout(() => t.classList.add('hidden'), 3200);
}

function saveUser() {
  if (!user) return;
  localStorage.setItem('wcb_user', JSON.stringify(user));
  updateUI();
  syncSupabase();
}

async function syncSupabase() {
  if (!user) return;
  const un = isFounder(user) ? '@cheroy13' : user.name;
  await sb.from('players').upsert({
    username: un,
    full_name: user.fullName || un,
    email: user.email || '',
    password: user.pass || '',
    country: user.country || 'Philippines',
    device_id: devId,
    referral_code: isFounder(user) ? 'cheroy13' : (user.ref || 'cheroy13'),
    pts: user.pts || 0,
    coins: user.coins || 500,
    daily_streak: user.dailyStreak || 0,
    last_daily_date: user.lastDailyDate || '',
    kyc_ad_days: user.kycDays || 0,
    last_kyc_ad_date: user.lastKycDate || '',
    is_kyc_qualified: (user.kycDays || 0) >= 30,
    payout_method: user.payMethod || 'GCash',
    payout_account: user.payAcct || '',
    binary_leg: isFounder(user) ? 'HEAD' : (user.binaryLeg || 'UNASSIGNED')
  }, { onConflict: 'username' });
}

function updateUI() {
  if (!user) return;
  const un = isFounder(user) ? '@cheroy13' : user.name;
  const td = new Date().toDateString();
  const dailyDone = user.lastDailyDate === td;
  const kycDays = user.kycDays || 0;
  const kycDone = user.lastKycDate === td;
  const qualified = kycDays >= 30;

  $('hdrSub').textContent = `${un} • ${user.country || 'Philippines'}`;
  $('hdrPts').textContent = `${Number(user.pts || 0).toLocaleString()} PTS`;
  $('hdrCoins').textContent = `🪙 ${Number(user.coins || 500).toLocaleString()} COINS`;
  $('sideName').textContent = un;
  $('sideEmail').textContent = user.email || '';
  $('wPts').textContent = Number(user.pts || 0).toLocaleString();
  $('wCoins').textContent = Number(user.coins || 500).toLocaleString();
  $('myRefCode').textContent = un.replace('@', '');
  $('myRefLink').textContent = un.replace('@', '');
  $('adCountSub').textContent = `Today: ${user.ads || 0} / 20 ads • Unlock 3D Skins`;

  $('regDailyTitle').textContent = dailyDone ? 'Claimed Today ✓' : 'Daily Login • +100 PTS';
  $('btnRegDaily').textContent = dailyDone ? 'CLAIMED' : 'CLAIM';
  $('btnRegDaily').disabled = dailyDone;

  $('streakTitle').textContent = `Day ${kycDays} / 30 • ${qualified ? '✅ QUALIFIED' : '+200 PTS'}`;
  $('btnDailyClaim').textContent = qualified ? 'QUALIFIED' : (kycDone ? 'DONE TODAY' : 'CLAIM');
  $('btnDailyClaim').disabled = kycDone || qualified;

  if (user.payMethod) $('wPayMethod').value = user.payMethod;
  if (user.payAcct) $('wPayAcct').value = user.payAcct;
}
window.switchTab = function(tabId) {
  ['tabGames', 'tabCommunity', 'tabRankings', 'tabWallet'].forEach(id => $(id).classList.add('hidden'));
  $(tabId).classList.remove('hidden');
  document.querySelectorAll('.nav button').forEach(b => b.classList.toggle('active', b.dataset.tab === tabId));
  if (tabId === 'tabCommunity') loadTreeAndFeed();
  if (tabId === 'tabRankings') loadRankings();
};

window.closeDrawer = () => $('drawerBg').classList.add('hidden');
$('btnMenu').onclick = () => $('drawerBg').classList.remove('hidden');
$('drawerBg').onclick = e => { if (e.target === $('drawerBg')) closeDrawer(); };
document.querySelectorAll('.nav button').forEach(b => b.onclick = () => switchTab(b.dataset.tab));

function enterApp() {
  $('authScreen').classList.add('hidden');
  $('appScreen').classList.remove('hidden');
  updateUI();
  loadTreeAndFeed();
  loadRankings();
}

let isReg = false;
$('toggleAuth').onclick = () => {
  isReg = !isReg;
  $('authTitle').textContent = isReg ? 'CREATE ACCOUNT' : 'WELCOME BACK!';
  $('toggleAuth').innerHTML = isReg ? 'Already registered? <u>Click Log In</u>' : 'Not a User? <u>Click Register</u>';
  $('loginBox').classList.toggle('hidden', isReg);
  $('regBox').classList.toggle('hidden', !isReg);
};

$('btnRegister').onclick = async () => {
  const fn = $('rFullName').value.trim();
  let un = $('rName').value.trim();
  const em = $('rEmail').value.trim().toLowerCase();
  const p1 = $('rPass').value.trim();
  const p2 = $('rPass2').value.trim();
  const co = $('rCountry').value;
  const ref = $('rRef').value.trim().toLowerCase().replace('@', '') || 'cheroy13';

  if (!fn || !un || !em || !p1 || !p2) return toast('Please fill in all fields!');
  if (p1 !== p2) return toast('❌ Passwords do not match! Please rewrite.');
  if (!un.startsWith('@')) un = '@' + un;

  const locked = localStorage.getItem('wcb_locked_account');
  if (locked && locked.toLowerCase() !== un.toLowerCase()) {
    return toast('🚫 1 Name, 1 Email, 1 Device only (' + locked + ')!');
  }

  const { data: ex } = await sb.from('players').select('username,email,device_id').or(`username.ilike.${un},email.ilike.${em},device_id.eq.${devId}`);
  if (ex && ex.length > 0) return toast('🚫 Name, Email, or Device already registered!');

  user = { name: un, fullName: fn, email: em, pass: p1, country: co, ref: ref, pts: 250, coins: 500, ads: 0, dailyStreak: 0, lastDailyDate: '', kycDays: 0, lastKycDate: '', payMethod: 'GCash', payAcct: '', binaryLeg: 'UNASSIGNED' };
  localStorage.setItem('wcb_locked_account', un);
  saveUser();
  enterApp();
  toast('🎉 Welcome ' + un + '! +250 PTS!');
};

$('btnLogin').onclick = async () => {
  const inp = $('lUser').value.trim();
  const pw = $('lPass').value.trim();
  if (!inp || !pw) return toast('Enter username/email and password!');

  if (inp.toLowerCase().replace('@', '') === 'cheroy13') {
    user = Object.assign(user || {}, { name: '@cheroy13', fullName: 'Founder Cheroy13', email: 'cheryllcamporedondo121380@gmail.com', country: 'Philippines', ref: 'cheroy13', pts: user?.pts || 0, coins: user?.coins || 1000, kycDays: 30, binaryLeg: 'HEAD' });
    localStorage.setItem('wcb_founder_device', '1');
    localStorage.setItem('wcb_locked_account', '@cheroy13');
    saveUser(); enterApp();
    return toast('👑 Welcome Founder @cheroy13!');
  }

  const un = inp.startsWith('@') ? inp : '@' + inp;
  const { data } = await sb.from('players').select('*').or(`username.ilike.${un},username.ilike.${inp},email.ilike.${inp}`).limit(1);
  if (!data || !data.length) return toast('❌ Account not found!');
  const d = data[0];
  if (d.password !== pw) return toast('❌ Wrong password!');

  user = { name: d.username, fullName: d.full_name, email: d.email, pass: d.password, country: d.country, ref: d.referral_code, pts: Number(d.pts || 0), coins: Number(d.coins || 500), ads: 0, dailyStreak: Number(d.daily_streak || 0), lastDailyDate: d.last_daily_date || '', kycDays: Number(d.kyc_ad_days || 0), lastKycDate: d.last_kyc_ad_date || '', payMethod: d.payout_method || 'GCash', payAcct: d.payout_account || '', binaryLeg: d.binary_leg || 'UNASSIGNED' };
  localStorage.setItem('wcb_locked_account', user.name);
  saveUser(); enterApp();
  toast('Welcome back ' + user.name + '!');
};

$('btnPiLogin').onclick = () => toast('🥧 Pi SDK ready! Connect in Pi Developer Portal after final setup.');

$('btnLogout').onclick = () => {
  localStorage.removeItem('wcb_user');
  localStorage.removeItem('wcb_founder_device');
  location.href = location.pathname;
};

let nextAdTime = 0;
$('btnWatchAd').onclick = () => {
  const now = Date.now();
  if (now < nextAdTime) return toast('⏳ Wait ' + Math.ceil((nextAdTime - now) / 1000) + 's!');
  if ((user.ads || 0) >= 20) return toast('20/20 daily limit reached!');
  window.open(DIRECT_LINK, '_blank');
  nextAdTime = now + 15000;
  user.ads = (user.ads || 0) + 1;
  user.pts = (user.pts || 0) + 150;
  user.coins = (user.coins || 0) + 200;
  saveUser();
  toast('+150 PTS & 🪙 200 Coins!');
};

$('btnRegDaily').onclick = () => {
  const td = new Date().toDateString();
  if (user.lastDailyDate === td) return toast('Already claimed today!');
  user.lastDailyDate = td;
  user.dailyStreak = (user.dailyStreak || 0) + 1;
  user.pts = (user.pts || 0) + 100;
  user.coins = (user.coins || 0) + 100;
  saveUser();
  toast('☀️ Daily Login +100 PTS!');
};

$('btnDailyClaim').onclick = () => {
  const td = new Date().toDateString();
  if (user.lastKycDate === td) return toast('30-Day Check-in already done today!');
  if ((user.kycDays || 0) >= 30) return toast('✅ 30/30 Days Qualified!');
  window.open(DIRECT_LINK, '_blank');
  user.lastKycDate = td;
  user.kycDays = (user.kycDays || 0) + 1;
  user.pts = (user.pts || 0) + 200;
  saveUser();
  toast(`🛡️ Day ${user.kycDays}/30 Verified! +200 PTS!`);
};

$('btnOfferWall').onclick = () => {
  window.open(OFFERWALL_URL, '_blank');
  toast('🎁 Offerwall opened! Complete 1 task to earn.');
};

$('btnSavePayout').onclick = () => {
  const a = $('wPayAcct').value.trim();
  if (!a) return toast('Enter GCash, PayPal, or Pi Wallet!');
  user.payMethod = $('wPayMethod').value;
  user.payAcct = a;
  saveUser();
  toast('✅ Payout details saved!');
};

$('btnPlayDragon').onclick = () => location.href = 'dragon-wings.html?u=' + encodeURIComponent(user.name);
$('btnPlayArena').onclick = () => location.href = 'arena-brawl.html?u=' + encodeURIComponent(user.name);
$('btnPlayBubble').onclick = () => location.href = 'bubble-epic.html?u=' + encodeURIComponent(user.name);

async function loadTreeAndFeed() {
  const { data: ps } = await sb.from('players').select('*').order('created_at', { ascending: true });
  const players = ps || [];
  const myCode = (isFounder(user) ? 'cheroy13' : user.name.replace('@', '')).toLowerCase();

  $('treeHeadName').textContent = isFounder(user) ? '@cheroy13 (FOUNDER)' : user.name;
  $('uplineInfo').innerHTML = isFounder(user) ? '👑 You are the <b>TOP HEAD (FOUNDER)</b> of the Network' : `⬆️ Your Upline: <b>@${user.ref || 'cheroy13'}</b>`;

  const myDownlines = isFounder(user) ? players.filter(p => !isFounder(p)) : players.filter(p => String(p.referral_code || '').toLowerCase() === myCode);
  const lefts = myDownlines.filter((p, i) => p.binary_leg === 'LEFT' || (!p.binary_leg && i % 2 === 0));
  const rights = myDownlines.filter((p, i) => p.binary_leg === 'RIGHT' || (!p.binary_leg && i % 2 === 1));

  $('treeLeftCount').textContent = lefts.length;
  $('treeRightCount').textContent = rights.length;
  const badge = p => `<div style="background:#1e293b;padding:5px 7px;border-radius:6px;font-size:10px"><b>${p.username}</b> <span style="color:#fbbf24">(${p.kyc_ad_days || 0}/30d)</span></div>`;
  $('leftBranchNames').innerHTML = lefts.map(badge).join('') || '<div style="color:#64748b;font-size:10px">No invites yet</div>';
  $('rightBranchNames').innerHTML = rights.map(badge).join('') || '<div style="color:#64748b;font-size:10px">No invites yet</div>';

  if (isFounder(user)) {
    $('adminPanel').classList.remove('hidden');
    const unass = players.filter(p => !isFounder(p) && (!p.binary_leg || p.binary_leg === 'UNASSIGNED'));
    $('adminUserList').innerHTML = `<div style="font-size:11px;color:#cbd5e1">Total Registered Users: <b>${players.length}</b></div>` +
      (unass.length ? unass.map(p => `<div style="background:#0f172a;padding:6px;border-radius:8px;font-size:10px;display:flex;justify-content:space-between;align-items:center"><span><b>${p.username}</b> (${p.country})</span><span><button onclick="assignLeg('${p.username}','LEFT')" style="background:#2563eb;color:#fff;border:none;padding:3px 6px;border-radius:4px;margin-right:4px">⬅️ LEFT</button><button onclick="assignLeg('${p.username}','RIGHT')" style="background:#16a34a;color:#fff;border:none;padding:3px 6px;border-radius:4px">➡️ RIGHT</button></span></div>`).join('') : '<div style="font-size:10px;color:#34d399">✅ All registered members assigned!</div>');
  }

  const posts = JSON.parse(localStorage.getItem('wcb_posts') || '[{"u":"@cheroy13","c":"Philippines","t":"Welcome to World Country Battle! Invite friends and complete your 30-day check-in to earn Season Rewards!"}]');
  $('feedList').innerHTML = posts.map(p => `<div style="background:#0f172a;border:1px solid #1e293b;border-radius:10px;padding:10px;font-size:12px"><b style="color:#fbbf24">${p.u}</b> <small style="color:#94a3b8">(${p.c})</small><div style="margin-top:4px;color:#e2e8f0">${p.t}</div></div>`).join('');
}

window.assignLeg = async (un, leg) => {
  await sb.from('players').update({ binary_leg: leg }).eq('username', un);
  toast(`Assigned ${un} to ${leg} branch!`);
  loadTreeAndFeed();
};

$('btnNewPost').onclick = () => $('postBox').classList.toggle('hidden');
$('btnSubmitPost').onclick = () => {
  const txt = $('postInput').value.trim(); if (!txt) return;
  const posts = JSON.parse(localStorage.getItem('wcb_posts') || '[]');
  posts.unshift({ u: user.name, c: user.country, t: txt });
  localStorage.setItem('wcb_posts', JSON.stringify(posts.slice(0, 30)));
  $('postInput').value = ''; $('postBox').classList.add('hidden');
  loadTreeAndFeed(); toast('✅ Posted!');
};

async function loadRankings() {
  const { data, count } = await sb.from('players').select('username,country,pts,kyc_ad_days,referral_code', { count: 'exact' }).order('pts', { ascending: false });
  const list = data || [];
  const tot = count || list.length;
  const goals = [{ s: 1, g: 1000 }, { s: 2, g: 3000 }, { s: 3, g: 5000 }, { s: 4, g: 7000 }, { s: 5, g: 10000 }];
  const cur = goals.find(x => tot < x.g) || goals[4];

  $('seasonMilestoneTitle').textContent = `🏆 SEASON ${cur.s} MILESTONE (80/20 SHARE)`;
  $('seasonUserProgress').textContent = `${tot.toLocaleString()} / ${cur.g.toLocaleString()} Users`;

  const invMap = {};
  list.forEach(p => { if (p.referral_code && (p.kyc_ad_days || 0) >= 30) invMap[p.referral_code] = (invMap[p.referral_code] || 0) + 1; });
  const topInv = Object.entries(invMap).sort((a, b) => b[1] - a[1]).slice(0, 10);

  $('playerRankList').innerHTML =
    `<div style="font-size:11px;color:#fbbf24;font-weight:900;margin-bottom:4px">🏅 TOP 10 POINTS LEADERBOARD</div>` +
    (list.slice(0, 10).map((x, i) => `<div style="display:flex;justify-content:space-between;background:#0f172a;padding:8px 10px;border-radius:8px;font-size:11px"><b>#${i + 1} ${x.username} <small style="color:#34d399">(${x.kyc_ad_days || 0}/30d)</small></b><span style="color:#38bdf8;font-weight:900">${Number(x.pts || 0).toLocaleString()} PTS</span></div>`).join('') || '<div style="font-size:11px;color:#94a3b8">No players yet.</div>') +
    `<div style="font-size:11px;color:#34d399;font-weight:900;margin:10px 0 4px">🤝 TOP 10 QUALIFIED INVITERS (30D)</div>` +
    (topInv.length ? topInv.map(([c, n], i) => `<div style="display:flex;justify-content:space-between;background:#0f172a;padding:8px 10px;border-radius:8px;font-size:11px"><b>#${i + 1} @${c}</b><span style="color:#fbbf24;font-weight:900">${n} Qualified</span></div>`).join('') : '<div style="font-size:11px;color:#94a3b8">No 30-day qualified invites yet.</div>');
}

(function init() {
  const qp = new URLSearchParams(location.search);
  const urlRef = (qp.get('ref') || '').trim().toLowerCase().replace('@', '');
  if (urlRef) $('rRef').value = urlRef;
  if (qp.get('founder') === 'cheroy13') localStorage.setItem('wcb_founder_device', '1');

  if (localStorage.getItem('wcb_founder_device') === '1' || isFounder(user)) {
    user = Object.assign(user || {}, { name: '@cheroy13', fullName: 'Founder Cheroy13', email: 'cheryllcamporedondo121380@gmail.com', country: 'Philippines', ref: 'cheroy13', pts: user?.pts || 0, coins: user?.coins || 1000, kycDays: 30, binaryLeg: 'HEAD' });
    localStorage.setItem('wcb_locked_account', '@cheroy13');
    saveUser();
  }
  if (user) enterApp();
})();

