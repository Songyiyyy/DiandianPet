const bridge = window.api;
const $ = (s) => document.querySelector(s);
const msgs = $('#msgs');
const input = $('#input');
let messages = [];

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function render() {
  msgs.innerHTML = '';
  messages.forEach(m => {
    const d = document.createElement('div');
    d.className = 'msg ' + (m.me ? 'me' : 'bot');
    d.textContent = m.text;
    msgs.appendChild(d);
  });
  msgs.scrollTop = msgs.scrollHeight;
}
function reply(msg) {
  const t = msg.toLowerCase();
  if (/累|困|疲|辛苦/.test(t)) return '辛苦啦，先休息三分钟，喝口水吧~ 点点陪着你 🤗';
  if (/吃|饿|饭/.test(t)) return '要不要去工具面板转一转「今天吃什么」转盘？让命运决定！';
  if (/笑话|逗/.test(t)) return '小土豆走在路上被车撞了，爬起来说：哎呀，我变成薯片啦！';
  if (/你好|嗨|hi/.test(t)) return '嗨嗨~ 我在呢！今天过得怎么样？';
  if (/摸鱼|无聊|玩/.test(t)) return '嘘~ 摸鱼时间到！要不要去玩「抓泡泡」？';
  if (/谢谢/.test(t)) return '不客气呀，能陪你是点点的荣幸 ✿';
  return ['嗯嗯，我在听呢，然后呢？', '原来是这样呀~ 点点记住啦！', '这个话题好有意思，再多说一点嘛~', '不管怎样，点点都站在你这边哦 ✿'][Math.floor(Math.random() * 4)];
}
async function send() {
  const text = input.value.trim();
  if (!text) return;
  input.value = '';
  messages.push({ me: true, text });
  render();
  setTimeout(async () => {
    messages.push({ me: false, text: reply(text) });
    messages = messages.slice(-60);
    await bridge.storeSet('chatMessages', messages);
    render();
    bridge.setPose('think');
  }, 400 + Math.random() * 400);
}
$('#send').onclick = send;
input.addEventListener('keydown', e => { if (e.key === 'Enter') send(); });
document.querySelectorAll('#quick button').forEach(b => b.onclick = () => { input.value = b.dataset.q; send(); });
$('#btnClose').onclick = () => bridge.closeWindow();

(async function init() {
  messages = (await bridge.storeGet('chatMessages', [])) || [];
  messages = messages.slice(-60);
  if (!messages.length) messages.push({ me: false, text: '嗨！我是点点~ 想说什么都可以，右键我还有小菜单哦 ✿' });
  render();
})();
