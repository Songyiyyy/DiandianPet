/* 点点桌面伙伴 - 工具面板逻辑 */
const $ = (s, root) => (root || document).querySelector(s);
const $$ = (s, root) => Array.from((root || document).querySelectorAll(s));
const bridge = window.api;
const get = (k, d) => bridge.storeGet(k, d);
const set = (k, v) => bridge.storeSet(k, v);
const pick = (a) => a[Math.floor(Math.random() * a.length)];

function dayKey() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function fmtTime(ts) {
  const d = new Date(ts);
  return d.toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
}
function toast(msg) {
  let t = $('#toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ------------------------------- navigation ------------------------------- */
const TITLES = {
  chat: ['陪我聊天', 'CHAT'], dashboard: ['摸鱼工作台', 'WORKSPACE'],
  food: ['今天吃什么', 'WHAT TO EAT'], notes: ['便签小助手', 'NOTES'],
  pomodoro: ['番茄钟', 'FOCUS TIMER'], clipboard: ['剪贴板存档', 'CLIPBOARD'],
  garden: ['窗边养花', 'GARDEN'], video: ['悬浮视频', 'VIDEO'],
  games: ['一分钟小游戏', 'MINI GAMES'], theme: ['形象与主题', 'APPEARANCE'],
  settings: ['偏好设置', 'SETTINGS'],
};
let currentView = 'dashboard';

function navigate(view) {
  if (!TITLES[view]) view = 'dashboard';
  currentView = view;
  $$('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === view));
  $$('.view').forEach(v => v.classList.toggle('active', v.dataset.view === view));
  $('#pageTitle').textContent = TITLES[view][0];
  $('#pageSub').textContent = TITLES[view][1];
  renderView(view);
}
$$('.nav-item').forEach(b => b.onclick = () => navigate(b.dataset.view));
$$('[data-go]').forEach(b => b.onclick = () => navigate(b.dataset.go));
bridge.on('panel:navigate', v => navigate(v));

$('#btnMin').onclick = () => bridge.minimizeWindow();
$('#btnMax').onclick = () => bridge.maximizeWindow();
$('#btnClose').onclick = () => bridge.closeWindow();

function renderView(view) {
  if (view === 'dashboard') renderDashboard();
  else if (view === 'chat') renderChat();
  else if (view === 'food') drawWheel();
  else if (view === 'notes') renderNotes();
  else if (view === 'pomodoro') renderPomo();
  else if (view === 'clipboard') renderClipboard();
  else if (view === 'garden') renderGarden();
  else if (view === 'theme') renderTheme();
  else if (view === 'settings') renderSettings();
}

/* -------------------------------- dashboard -------------------------------- */
async function renderDashboard() {
  const now = new Date();
  $('#dateLine').textContent = now.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
  const h = now.getHours();
  $('#greeting').textContent = h < 6 ? '这么晚还没睡吗？点点陪你一会儿，注意身体哦~'
    : h < 11 ? '早上好！今天也要元气满满地开始呀~'
      : h < 14 ? '中午好，记得吃饭、午休，别一直盯着屏幕~'
        : h < 19 ? '下午好，喝杯水，伸个懒腰，继续加油！'
          : '晚上好，辛苦啦，适当放松一下吧~';
  $('#quote').textContent = pick([
    '今天也要好好照顾自己呀 ✿', '认真休息，也很重要。', '慢慢来，比较快。',
    '摸鱼是为了更好地前进~', '你笑起来真好看！', '记得喝水，记得眨眼，记得爱自己。',
  ]);

  const water = (await get('water', {}))[dayKey()] || 0;
  const focus = (await get('focusStats', {}))[dayKey()] || { minutes: 0 };
  const plants = await get('plants', []);
  const blooms = plants.filter(p => (p.level || 0) >= 3).length;
  $('#statWater').textContent = water + ' 杯';
  $('#statFocus').textContent = (focus.minutes || 0) + ' 分钟';
  $('#statFlowers').textContent = blooms + ' 朵';
  $('#statMood').textContent = pick(['摸鱼中 🐟', '认真工作中 ✿', '发呆中 ☁️', '元气满满 🌸']);
}

$('#quickWater').onclick = async () => {
  const data = await get('water', {});
  data[dayKey()] = (data[dayKey()] || 0) + 1;
  await set('water', data);
  bridge.notify('喝水打卡成功', '点点提醒你：每天喝够 8 杯水哦~');
  bridge.setPose('drink');
  toast('💧 喝水 +1，真棒！');
  renderDashboard();
};
$('#quickChat').onclick = () => bridge.openChat();
$('#quickVideo').onclick = () => bridge.openVideo();
$('#quickPoke').onclick = () => { bridge.pokePet(); toast('点点被你戳了一下~'); };

/* ---------------------------------- chat ----------------------------------- */
let messages = [];
function renderChat() {
  const box = $('#chatMsgs');
  box.innerHTML = '';
  if (!messages.length) messages = [{
    who: '点点', me: false, text: '嗨！我是点点~ 随便和我说点什么吧，也可以设置提醒哦 ✿', time: Date.now(),
  }];
  messages.forEach(m => {
    const d = document.createElement('div');
    d.className = 'msg ' + (m.me ? 'me' : 'bot');
    d.innerHTML = '<span class="who">' + (m.me ? '我' : '点点') + ' · ' + fmtTime(m.time) + '</span>' + escapeHtml(m.text);
    box.appendChild(d);
  });
  box.scrollTop = box.scrollHeight;
  renderReminders();
}
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
async function sendMessage() {
  const input = $('#chatInput');
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  messages.push({ who: '我', me: true, text, time: Date.now() });
  renderChat();
  setTimeout(async () => {
    messages.push({ who: '点点', me: false, text: botReply(text), time: Date.now() });
    messages = messages.slice(-80);
    await set('chatMessages', messages);
    renderChat();
    bridge.setPose('think');
  }, 420 + Math.random() * 380);
}
function botReply(msg) {
  const t = msg.toLowerCase();
  if (/累|困|疲|加班|辛苦|压力/.test(t)) return pick(['辛苦啦！先放下手头的事，喝口水，闭眼休息三分钟吧~', '抱抱你 🤗 累了就歇会儿，天塌下来有高个子顶着！', '点点给你捶捶背~ 休息一下再继续，好不好？']);
  if (/吃|饿|饭|午餐|晚餐/.test(t)) return pick(['要不要去「今天吃什么」转一转转盘？让命运决定！', '吃饭最大！记得好好吃饭，胃会感谢你的~', '我在想…火锅、烤肉、还是麻辣烫？']);
  if (/天气|下雨|晴/.test(t)) return '我暂时不能联网查天气呢，但记得看看窗外~ 无论晴雨，都要开心！';
  if (/笑话|好笑|逗/.test(t)) return pick(['小企鹅问妈妈：我们是企鹅吗？妈妈说：不是，我们是鹅鹅鹅。', '有一天土豆和洋葱走在街上，土豆被车撞了，土豆说：哎呀，我变成薯片了！', '点点今天摔了一跤，爬起来一看——原来是自己绊到了自己的小耳朵 🐾']);
  if (/摸鱼|无聊|玩|游戏/.test(t)) return pick(['摸鱼是门艺术！要不要去玩会儿「抓泡泡」？', '嘘~ 摸鱼时间到，点点帮你放风！', '我们偷偷休息五分钟，谁也不告诉~']);
  if (/你好|嗨|hi|hello|在吗/.test(t)) return pick(['嗨嗨~ 我在呢！今天想聊点什么？', '在的在的！点点一直在这里 ✿', '你好呀，很高兴你找我玩~']);
  if (/提醒|忘了|记忆/.test(t)) return '在右边的「聊天提醒」写下时间和内容，到点点就会弹窗提醒你，绝对不忘~';
  if (/谢谢|感谢|nice/.test(t)) return pick(['不客气呀，能陪你是点点的荣幸 ✿', '嘿嘿，被你感谢了好开心！']);
  if (/名字|你是谁|叫什么/.test(t)) return '我叫点点呀，是你的桌面小伙伴~ 会喝水、会思考、会摸鱼、还会打瞌睡！';
  if (/爱|喜欢|可爱/.test(t)) return pick(['谢谢夸奖，你也很可爱！', '嘿嘿，被你这么一说，尾巴都要翘起来了~']);
  return pick(['嗯嗯，我在听呢，然后呢？', '原来是这样呀~ 点点记住啦！', '这个话题好有意思，再多说一点嘛~', '（歪头）你说得好认真，我也跟着思考起来了 💭', '不管怎样，点点都站在你这边哦 ✿']);
}
$('#chatSend').onclick = sendMessage;
$('#chatInput').addEventListener('keydown', e => { if (e.key === 'Enter') sendMessage(); });
$$('#topicList button').forEach(b => b.onclick = () => { $('#chatInput').value = b.dataset.q; sendMessage(); });

async function renderReminders() {
  const list = await get('reminders', []);
  const box = $('#remindList');
  box.innerHTML = '';
  if (!list.length) { box.innerHTML = '<div class="empty-hint">还没有提醒哦~</div>'; return; }
  list.slice().sort((a, b) => a.time - b.time).forEach((r, i) => {
    const d = document.createElement('div');
    d.className = 'remind-item';
    d.innerHTML = '<span>' + (r.done ? '✅ ' : '⏰ ') + escapeHtml(r.text) + '<br><small>' + fmtTime(r.time) + '</small></span><button title="删除">✕</button>';
    d.querySelector('button').onclick = async () => {
      const all = await get('reminders', []);
      const idx = all.findIndex(x => x.id === r.id);
      if (idx >= 0) all.splice(idx, 1);
      await set('reminders', all);
      renderReminders();
    };
    box.appendChild(d);
  });
}
$('#remindAdd').onclick = async () => {
  const text = $('#remindText').value.trim();
  const time = new Date($('#remindTime').value).getTime();
  if (!text || !time || isNaN(time)) { toast('请填写提醒内容和时间~'); return; }
  const list = await get('reminders', []);
  list.push({ id: Date.now(), text, time, done: false });
  await set('reminders', list);
  $('#remindText').value = '';
  $('#remindTime').value = '';
  toast('⏰ 提醒已设置');
  renderReminders();
};

/* ---------------------------------- food ----------------------------------- */
const DEFAULT_FOODS = ['火锅 🍲', '烤肉 🥩', '寿司 🍣', '麻辣烫 🌶️', '炸鸡 🍗', '面条 🍜', '沙拉 🥗', '披萨 🍕', '外卖 🥡', '自己做饭 🍳'];
const WHEEL_COLORS = ['#ffd9e6', '#ffe9f2', '#ffc9dd', '#fff0f5', '#ffb8d2', '#ffe3ee', '#ffd0e0', '#fff5f8', '#ffcade', '#ffeef4'];
let foodOptions = [];
let wheelAngle = 0;
let spinning = false;

function normalize(deg) { return ((deg % 360) + 360) % 360; }
function drawWheel(angle) {
  const canvas = $('#wheel');
  const ctx = canvas.getContext('2d');
  const cx = 180, cy = 180, r = 172;
  const n = foodOptions.length || 1;
  const seg = 2 * Math.PI / n;
  const rot = angle * Math.PI / 180;
  ctx.clearRect(0, 0, 360, 360);
  for (let i = 0; i < n; i++) {
    const start = -Math.PI / 2 + rot + i * seg;
    const end = start + seg;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, start, end);
    ctx.closePath();
    ctx.fillStyle = WHEEL_COLORS[i % WHEEL_COLORS.length];
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(start + seg / 2);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#8a3f5e';
    ctx.font = 'bold 13px "Microsoft YaHei", sans-serif';
    ctx.fillText(foodOptions[i] || '', r - 16, 5);
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(cx, cy, 26, 0, Math.PI * 2);
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.strokeStyle = '#ffc9dd';
  ctx.lineWidth = 3;
  ctx.stroke();
}
function spinWheel() {
  if (spinning) return;
  spinning = true;
  $('#spinBtn').disabled = true;
  const start = wheelAngle;
  const turns = 4 + Math.floor(Math.random() * 2);
  const delta = turns * 360 + Math.floor(Math.random() * 360);
  const duration = 4200;
  const t0 = performance.now();
  function frame(now) {
    const p = Math.min(1, (now - t0) / duration);
    const ease = 1 - Math.pow(1 - p, 4);
    wheelAngle = start + delta * ease;
    drawWheel(wheelAngle);
    if (p < 1) requestAnimationFrame(frame);
    else {
      spinning = false;
      $('#spinBtn').disabled = false;
      const seg = 360 / foodOptions.length;
      const idx = Math.floor(normalize(-wheelAngle) / seg) % foodOptions.length;
      const result = foodOptions[idx];
      $('#foodResult').innerHTML = '<span class="emoji">' + (result.split(' ').pop() || '🎉') + '</span>' + escapeHtml(result);
      bridge.setPose('think');
      bridge.notify('今天吃什么', '点点帮你选好啦：' + result);
    }
  }
  requestAnimationFrame(frame);
}
$('#spinBtn').onclick = spinWheel;
$('#foodAgain').onclick = spinWheel;
$('#foodSave').onclick = async () => {
  const lines = $('#foodOptions').value.split('\n').map(s => s.trim()).filter(Boolean);
  if (lines.length < 2) { toast('至少保留两个选项哦~'); return; }
  foodOptions = lines;
  await set('foodOptions', foodOptions);
  wheelAngle = 0;
  drawWheel(wheelAngle);
  toast('选项已保存');
};

/* ---------------------------------- notes ---------------------------------- */
const NOTE_COLORS = ['#fff4c7', '#ffe0ec', '#e2f3ff', '#e6ffe9', '#f1e6ff', '#fff'];
let notes = [];
async function renderNotes() {
  notes = await get('notes', []);
  const grid = $('#notesGrid');
  grid.innerHTML = '';
  if (!notes.length) {
    grid.innerHTML = '<div class="empty-hint" style="grid-column:1/-1">还没有便签，点右上角「新建便签」写点什么吧~</div>';
    return;
  }
  notes.forEach(n => {
    const el = document.createElement('div');
    el.className = 'note';
    el.style.background = n.color || NOTE_COLORS[0];
    el.innerHTML = '<div class="note-color">' + NOTE_COLORS.map(c => '<i data-c="' + c + '" style="background:' + c + '"></i>').join('') + '</div>'
      + '<textarea placeholder="写点什么…">' + escapeHtml(n.text || '') + '</textarea>'
      + '<div class="note-foot"><span class="note-date">' + fmtTime(n.time) + '</span><button class="note-del">✕</button></div>';
    const ta = el.querySelector('textarea');
    ta.oninput = debounce(async () => { n.text = ta.value; n.time = Date.now(); await saveNotes(); }, 400);
    el.querySelectorAll('.note-color i').forEach(i => i.onclick = async () => { n.color = i.dataset.c; await saveNotes(); renderNotes(); });
    el.querySelector('.note-del').onclick = async () => {
      notes = notes.filter(x => x.id !== n.id);
      await saveNotes();
      renderNotes();
    };
    grid.appendChild(el);
  });
}
function debounce(fn, ms) { let t; return function () { clearTimeout(t); t = setTimeout(fn, ms); }; }
function saveNotes() { return set('notes', notes); }
$('#noteAdd').onclick = async () => {
  notes.unshift({ id: Date.now(), text: '', color: pick(NOTE_COLORS), time: Date.now() });
  await saveNotes();
  renderNotes();
};

/* -------------------------------- pomodoro --------------------------------- */
let pomoCfg = { focus: 25, short: 5, long: 15 };
let pomo = { mode: 'focus', remaining: 25 * 60, running: false, endTime: 0 };
const RING = 2 * Math.PI * 96;
function pomoTotal() { return (pomoCfg[pomo.mode] || 25) * 60; }
function renderPomo() {
  const total = pomoTotal();
  const m = Math.floor(pomo.remaining / 60), s = pomo.remaining % 60;
  $('#pomoTime').textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  $('#ringFg').style.strokeDasharray = RING;
  $('#ringFg').style.strokeDashoffset = RING * (1 - (pomo.remaining / total));
  $$('.pomo-tabs button').forEach(b => b.classList.toggle('active', b.dataset.mode === pomo.mode));
}
async function loadPomoStats() {
  const stats = (await get('focusStats', {}))[dayKey()] || { count: 0, minutes: 0 };
  $('#pomoCount').textContent = stats.count || 0;
  $('#pomoMinutes').textContent = stats.minutes || 0;
}
async function completePomo() {
  pomo.running = false;
  pomo.remaining = 0;
  await set('focusRunning', false);
  renderPomo();
  const mode = pomo.mode;
  if (mode === 'focus') {
    const all = await get('focusStats', {});
    const d = all[dayKey()] || { count: 0, minutes: 0 };
    d.count = (d.count || 0) + 1;
    d.minutes = (d.minutes || 0) + pomoCfg.focus;
    all[dayKey()] = d;
    await set('focusStats', all);
    loadPomoStats();
    bridge.notify('番茄钟完成！', '一个番茄结束啦，起来走走、喝杯水吧~');
    bridge.setPose('drink');
  } else {
    bridge.notify('休息结束', '休息好啦，准备继续加油吧~');
  }
  toast('🎉 计时完成！');
}
setInterval(() => {
  if (!pomo.running) return;
  const rem = Math.max(0, Math.ceil((pomo.endTime - Date.now()) / 1000));
  if (rem !== pomo.remaining) { pomo.remaining = rem; renderPomo(); }
  if (rem <= 0) completePomo();
}, 250);
$('#pomoStart').onclick = async () => {
  if (pomo.remaining <= 0) pomo.remaining = pomoTotal();
  pomo.endTime = Date.now() + pomo.remaining * 1000;
  pomo.running = true;
  await set('focusRunning', true);
  renderPomo();
};
$('#pomoPause').onclick = async () => {
  if (!pomo.running) return;
  pomo.remaining = Math.max(0, Math.ceil((pomo.endTime - Date.now()) / 1000));
  pomo.running = false;
  await set('focusRunning', false);
  renderPomo();
};
$('#pomoReset').onclick = async () => { pomo.running = false; await set('focusRunning', false); pomo.remaining = pomoTotal(); renderPomo(); };
$$('.pomo-tabs button').forEach(b => b.onclick = async () => {
  pomo.mode = b.dataset.mode;
  pomo.running = false;
  await set('focusRunning', false);
  pomo.remaining = pomoTotal();
  renderPomo();
});
['cfgFocus', 'cfgShort', 'cfgLong'].forEach(id => {
  $('#' + id).onchange = async () => {
    pomoCfg = { focus: +$('#cfgFocus').value || 25, short: +$('#cfgShort').value || 5, long: +$('#cfgLong').value || 15 };
    await set('pomoCfg', pomoCfg);
    pomo.running = false;
    pomo.remaining = pomoTotal();
    renderPomo();
  };
});

/* -------------------------------- clipboard -------------------------------- */
let clipItems = [];
async function renderClipboard() {
  clipItems = await get('clipboard', []);
  const q = ($('#clipSearch').value || '').toLowerCase();
  const box = $('#clipList');
  box.innerHTML = '';
  const list = clipItems.filter(c => !q || (c.text || '').toLowerCase().includes(q));
  if (!list.length) { box.innerHTML = '<div class="card empty-hint">还没有存档内容~ 复制点文字试试吧</div>'; return; }
  list.forEach(c => {
    const el = document.createElement('div');
    el.className = 'card clip-item';
    el.innerHTML = '<div class="clip-body"><div class="clip-meta">🕒 ' + fmtTime(c.time) + '</div><div class="clip-text">' + escapeHtml(c.text) + '</div></div>'
      + '<div class="clip-actions"><button class="btn btn-soft btn-sm copy">复制</button><button class="btn btn-ghost btn-sm del">删除</button></div>';
    el.querySelector('.copy').onclick = async () => {
      try { await navigator.clipboard.writeText(c.text); toast('已复制到剪贴板'); }
      catch (e) { toast('复制失败，请手动选择文字'); }
    };
    el.querySelector('.del').onclick = async () => {
      clipItems = clipItems.filter(x => x.id !== c.id);
      await set('clipboard', clipItems);
      renderClipboard();
    };
    box.appendChild(el);
  });
}
$('#clipSearch').oninput = renderClipboard;
$('#clipClear').onclick = async () => {
  if (!confirm('确定要清空全部剪贴板存档吗？')) return;
  await set('clipboard', []);
  renderClipboard();
};
$('#clipEnabled').onchange = async () => { await set('clipboardEnabled', $('#clipEnabled').checked); toast('设置已保存'); };

/* --------------------------------- garden ---------------------------------- */
const PLANT_DEFS = [
  { id: 'rose', name: '小玫瑰', stages: ['🌱', '🌿', '🌷', '🌹'] },
  { id: 'sun', name: '向日葵', stages: ['🌱', '🌿', '🌻', '🌼'] },
  { id: 'tulip', name: '郁金香', stages: ['🌱', '🌿', '🌷', '💐'] },
  { id: 'clover', name: '四叶草', stages: ['🌱', '🌿', '☘️', '🍀'] },
];
async function defaultPlants() {
  return PLANT_DEFS.map(p => ({ id: p.id, name: p.name, level: 0, water: 0 }));
}
async function renderGarden() {
  let plants = await get('plants', null);
  const last = await get('plantDay', '');
  if (!plants || !plants.length) { plants = await defaultPlants(); await set('plants', plants); }
  if (last !== dayKey()) {
    plants.forEach(p => p.water = 0);
    await set('plants', plants);
    await set('plantDay', dayKey());
  }
  $('#gardenDate').textContent = dayKey() + ' · 今天也要浇水哦';
  const grid = $('#gardenGrid');
  grid.innerHTML = '';
  plants.forEach((p, i) => {
    const def = PLANT_DEFS.find(d => d.id === p.id) || PLANT_DEFS[i % PLANT_DEFS.length];
    const level = Math.max(0, Math.min(3, p.level || 0));
    const el = document.createElement('div');
    el.className = 'card plant-card';
    el.innerHTML = '<div class="plant-stage">' + def.stages[level] + '</div>'
      + '<div class="plant-name">' + escapeHtml(p.name) + '</div>'
      + '<div class="plant-level">' + (level >= 3 ? '已开花 🌸' : '成长中 Lv.' + level) + ' · 今日浇水 ' + (p.water || 0) + '/3</div>'
      + '<div class="plant-bar"><i style="width:' + ((p.water || 0) / 3 * 100) + '%"></i></div>'
      + '<button class="btn btn-soft btn-sm water">💧 浇水</button>';
    el.querySelector('.water').onclick = async () => {
      if ((p.water || 0) >= 3) { toast('今天已经浇过 3 次水啦，明天再来~'); return; }
      p.water = (p.water || 0) + 1;
      if (p.water >= 3 && level < 3) p.level = level + 1;
      await set('plants', plants);
      renderGarden();
      toast('💧 浇水成功，小花开心地晃了晃~');
    };
    grid.appendChild(el);
  });
}

/* --------------------------------- video ----------------------------------- */
$('#openVideoBtn').onclick = () => bridge.openVideo();
$$('.platform-row button').forEach(b => b.onclick = async () => {
  await set('videoUrl', b.dataset.url);
  bridge.openVideo();
});

/* --------------------------------- games ----------------------------------- */
let gameScore = 0, gameTimer = null, gameSpawn = null, gameRunning = false, gameLeft = 30;
const GAME_COLORS = ['#ffc4da', '#ffd9e8', '#ffb6d1', '#ffe0ec', '#ffa9c8'];
function spawnBubble() {
  if (!gameRunning) return;
  const area = $('#gameArea');
  if (area.querySelectorAll('.bubble-game').length >= 9) return;
  const b = document.createElement('div');
  b.className = 'bubble-game';
  const size = 38 + Math.random() * 34;
  b.style.width = size + 'px';
  b.style.height = size + 'px';
  b.style.left = (4 + Math.random() * 86) + '%';
  b.style.top = (8 + Math.random() * 78) + '%';
  b.style.background = 'radial-gradient(circle at 32% 28%, #fff, ' + pick(GAME_COLORS) + ')';
  b.textContent = pick(['🫧', '✨', '💗', '🎈', '🌟']);
  b.onclick = () => {
    if (!gameRunning) return;
    gameScore++;
    $('#gameScore').textContent = gameScore;
    b.remove();
    bridge.setPose('idle');
  };
  area.appendChild(b);
  setTimeout(() => { if (b.parentNode) b.remove(); }, 2600);
}
function startGame() {
  gameScore = 0; gameLeft = 30; gameRunning = true;
  $('#gameScore').textContent = '0';
  $('#gameTime').textContent = '剩余 30 秒';
  $('#gameOverlay').classList.add('hidden');
  $$('.bubble-game').forEach(b => b.remove());
  clearInterval(gameTimer); clearInterval(gameSpawn);
  gameSpawn = setInterval(spawnBubble, 620);
  for (let i = 0; i < 5; i++) spawnBubble();
  gameTimer = setInterval(() => {
    gameLeft--;
    $('#gameTime').textContent = '剩余 ' + gameLeft + ' 秒';
    if (gameLeft <= 0) {
      gameRunning = false;
      clearInterval(gameTimer); clearInterval(gameSpawn);
      $$('.bubble-game').forEach(b => b.remove());
      $('#gameOverlay').classList.remove('hidden');
      $('#gameOverlay').innerHTML = '<b>时间到！得分：' + gameScore + '</b><button class="btn btn-primary" id="gameStart">再玩一次</button>';
      $('#gameStart').onclick = startGame;
      bridge.notify('抓泡泡结束', '你得了 ' + gameScore + ' 分，点点为你鼓掌！');
    }
  }, 1000);
}
$('#gameStart').onclick = startGame;
$('#gameAgain').onclick = startGame;

/* ---------------------------------- theme ---------------------------------- */
let pendingChar = null;
async function renderTheme() {
  const custom = await get('customCharacter', null);
  $('#themePreviewImg').src = custom || '../../../assets/character.png';
  const size = await get('petSize', 210);
  $('#sizeRange').value = size;
  $('#sizeVal').textContent = size;
  $('#soundEnabled').checked = await get('soundEnabled', true);
}
$('#uploadChar').onclick = async () => {
  const data = await bridge.selectImage();
  if (!data) return;
  pendingChar = data;
  $('#themePreviewImg').src = data;
  toast('图片已选好，点「保存并应用」生效~');
};
$('#resetChar').onclick = () => {
  pendingChar = null;
  $('#themePreviewImg').src = '../../../assets/character.png';
  toast('已恢复默认形象，点「保存并应用」生效');
};
$('#sizeRange').oninput = () => { $('#sizeVal').textContent = $('#sizeRange').value; };
$('#themeApply').onclick = async () => {
  if (pendingChar !== null) bridge.setCharacter(pendingChar);
  else {
    const custom = await get('customCharacter', null);
    bridge.setCharacter(custom);
  }
  await set('petSize', +$('#sizeRange').value);
  bridge.setPetSize(+$('#sizeRange').value);
  await set('soundEnabled', $('#soundEnabled').checked);
  toast('✨ 已应用到桌面点点');
};

/* -------------------------------- settings -------------------------------- */
async function renderSettings() {
  $('#setAutoPose').checked = await get('autoPose', true);
  $('#setSound').checked = await get('soundEnabled', true);
  $('#setClipboard').checked = await get('clipboardEnabled', true);
  $('#setVideoTop').checked = await get('videoAlwaysOnTop', true);
}
const toggleMap = { setAutoPose: 'autoPose', setSound: 'soundEnabled', setClipboard: 'clipboardEnabled', setVideoTop: 'videoAlwaysOnTop' };
Object.keys(toggleMap).forEach(id => {
  $('#' + id).onchange = async () => { await set(toggleMap[id], $('#' + id).checked); toast('设置已保存'); };
});
$('#exportData').onclick = async () => {
  const ok = await bridge.exportData();
  if (ok) toast('数据已导出');
};
$('#clearAll').onclick = async () => {
  if (!confirm('确定清空所有数据吗？包括便签、提醒、花园等，此操作不可恢复。')) return;
  const blank = {};
  const keys = ['notes', 'clipboard', 'chatMessages', 'reminders', 'plants', 'water', 'focusStats', 'foodOptions', 'customCharacter'];
  for (const k of keys) await set(k, k === 'notes' || k === 'clipboard' || k === 'reminders' || k === 'chatMessages' ? [] : (k === 'customCharacter' ? null : {}));
  toast('数据已清空，接下来刷新页面~');
  setTimeout(() => location.reload(), 900);
};

/* ---------------------------------- init ------------------------------------ */
async function init() {
  foodOptions = await get('foodOptions', DEFAULT_FOODS);
  $('#foodOptions').value = foodOptions.join('\n');
  messages = await get('chatMessages', []);
  messages = messages.slice(-80);
  pomoCfg = await get('pomoCfg', pomoCfg);
  $('#cfgFocus').value = pomoCfg.focus;
  $('#cfgShort').value = pomoCfg.short;
  $('#cfgLong').value = pomoCfg.long;
  pomo.remaining = pomoTotal();
  $('#clipEnabled').checked = await get('clipboardEnabled', true);
  navigate('dashboard');
}
init();
