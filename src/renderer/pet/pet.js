const character = document.getElementById('character');
const pet = document.getElementById('pet');
const bubble = document.getElementById('bubble');
const effect = document.getElementById('effect');
const particles = document.getElementById('particles');
const menu = document.getElementById('menu');
const quickMenu = document.getElementById('quickMenu');

const POSES = ['idle', 'drink', 'think', 'slack', 'sleep'];
const EMOJI = { idle: '✿', drink: '🥤', think: '💭', slack: '📱', sleep: '💤' };
const POSE_LINES = {
  idle: ['今天也要开心呀~', '点点在发呆中…', '嘿嘿，你在干嘛？', '要摸摸头吗？'],
  drink: ['咕嘟咕嘟，多喝水~', '补充水分中，别忘记你也喝水哦！'],
  think: ['嗯…让我想想~', '在思考什么呢？', '脑袋里有一堆小问号…'],
  slack: ['摸鱼时间到！嘘~', '悄悄划水中…', '休息一下也不赖嘛~'],
  sleep: ['Zzz… 别打扰我~', '困了呢…先眯一会儿', '梦里在吃小蛋糕🍰'],
};
const POKE_LINES = [
  '别戳啦，痒~', '喵呜~', '我在我在！', '嘿嘿，摸摸头？',
  '再戳就生气啦（才不会）', '今天也要元气满满哦~', '要一起摸鱼吗？', '嘻嘻~',
];

let currentPose = 'idle';
let bubbleTimer = null;
let soundEnabled = true;
let bounds = null;
let dragging = false;
let dragMoved = false;
let startX = 0;
let startY = 0;

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function showBubble(text, duration) {
  bubble.textContent = text;
  bubble.classList.add('show');
  clearTimeout(bubbleTimer);
  bubbleTimer = setTimeout(() => bubble.classList.remove('show'), duration || 3200);
}

function boop() {
  if (!soundEnabled) return;
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(680, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1020, ctx.currentTime + 0.11);
    gain.gain.setValueAtTime(0.09, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.24);
    osc.start();
    osc.stop(ctx.currentTime + 0.25);
    osc.onended = () => ctx.close();
  } catch (e) { /* audio not available */ }
}

function spawnParticles(emoji, count) {
  for (let i = 0; i < (count || 5); i++) {
    const p = document.createElement('span');
    p.className = 'particle';
    p.textContent = emoji;
    p.style.left = (30 + Math.random() * 45) + '%';
    p.style.top = (35 + Math.random() * 30) + '%';
    p.style.animationDelay = (Math.random() * 180) + 'ms';
    particles.appendChild(p);
    setTimeout(() => p.remove(), 1200);
  }
}

function setPose(pose, silent) {
  if (!POSES.includes(pose)) pose = 'idle';
  currentPose = pose;
  POSES.forEach(p => pet.classList.remove('pose-' + p));
  pet.classList.add('pose-' + pose);
  effect.textContent = EMOJI[pose] || '';
  effect.classList.toggle('show', pose !== 'idle');
  if (!silent) showBubble(pick(POSE_LINES[pose]));
}

function doPoke() {
  pet.classList.remove('poking');
  void pet.offsetWidth;
  pet.classList.add('poking');
  setTimeout(() => pet.classList.remove('poking'), 600);
  showBubble(pick(POKE_LINES), 2600);
  spawnParticles(pick(['💗', '💕', '✨', '❤️']), 5);
  boop();
  showQuickMenu();
}

function showQuickMenu() {
  quickMenu.classList.add('show');
  clearTimeout(showQuickMenu._timer);
  showQuickMenu._timer = setTimeout(() => quickMenu.classList.remove('show'), 3800);
}
function hideQuickMenu() { quickMenu.classList.remove('show'); clearTimeout(showQuickMenu._timer); }

quickMenu.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  hideQuickMenu();
  if (btn.dataset.act === 'chat') window.api.openChat();
  else if (btn.dataset.act === 'video') window.api.openVideo();
  else if (btn.dataset.act === 'panel') window.api.openPanel('dashboard');
});

/* --------------------------- custom context menu --------------------------- */

function showMenu(x, y) {
  menu.classList.add('show');
  const r = menu.getBoundingClientRect();
  const left = Math.max(4, Math.min(x, window.innerWidth - r.width - 4));
  const top = Math.max(4, Math.min(y, window.innerHeight - r.height - 4));
  menu.style.left = left + 'px';
  menu.style.top = top + 'px';
}
function hideMenu() { menu.classList.remove('show'); }

menu.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  hideMenu();
  const act = btn.dataset.act;
  if (act === 'chat') window.api.openChat();
  else if (act === 'video') window.api.openVideo();
  else if (act === 'panel') window.api.openPanel('dashboard');
  else if (act === 'theme') window.api.openPanel('theme');
  else if (act === 'pose') {
    const next = POSES[(POSES.indexOf(currentPose) + 1) % POSES.length];
    window.api.setPose(next);
    setPose(next);
  } else if (act === 'quit') window.api.quitApp();
});

document.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  hideQuickMenu();
  showMenu(e.clientX, e.clientY);
});
document.addEventListener('mousedown', (e) => {
  if (!menu.contains(e.target)) hideMenu();
  if (!quickMenu.contains(e.target)) hideQuickMenu();
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideMenu(); });

/* --------------------------------- drag ------------------------------------ */

document.addEventListener('mousedown', (e) => {
  if (e.button !== 0 || menu.contains(e.target) || e.target.closest('.drag-handle')) return;
  dragging = true;
  dragMoved = false;
  startX = e.screenX;
  startY = e.screenY;
  window.api.getBounds().then(b => { bounds = b; });
});
window.addEventListener('mousemove', (e) => {
  if (!dragging || !bounds) return;
  const dx = e.screenX - startX;
  const dy = e.screenY - startY;
  if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragMoved = true;
  if (dragMoved) window.api.setPosition(bounds.x + dx, bounds.y + dy);
});
window.addEventListener('mouseup', () => {
  if (dragging && !dragMoved) doPoke();
  dragging = false;
  dragMoved = false;
  bounds = null;
});

// double click opens the dashboard
document.addEventListener('dblclick', (e) => {
  if (menu.contains(e.target)) return;
  window.api.openPanel('dashboard');
});

/* --------------------------------- startup --------------------------------- */

async function init() {
  try {
    soundEnabled = await window.api.storeGet('soundEnabled', true);
    const custom = await window.api.storeGet('customCharacter', null);
    if (custom) character.src = custom;
    const size = await window.api.storeGet('petSize', 210);
    if (size) document.documentElement.style.setProperty('--pet-size', size);
  } catch (e) { /* ignore */ }

  window.api.onPetState((pose) => setPose(pose));
  window.api.onPetSay((payload) => {
    showBubble(payload.text || '…', 4200);
    if (payload.mood === 'surprise') spawnParticles('❗', 3);
  });
  window.api.onPetPoke(() => doPoke());
  window.api.onCharacter((data) => {
    character.src = data || '../../../assets/character.png';
    showBubble('换好新形象啦，好看吗？✿', 3200);
  });

  setPose('idle', true);
  setTimeout(() => showBubble('嗨！我是点点~ 右键看看小菜单 ✿', 4200), 700);
}

init();
