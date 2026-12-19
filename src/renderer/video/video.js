const bridge = window.api;
const $ = (s) => document.querySelector(s);
const webview = $('#webview');
const hint = $('#webHint');
const input = $('#urlInput');
let currentUrl = '';

function load(url) {
  if (!/^https?:\/\//i.test(url)) {
    if (/^[\w.-]+\.[a-z]{2,}/i.test(url)) url = 'https://' + url;
    else { alert('请输入有效的网址'); return; }
  }
  currentUrl = url;
  input.value = url;
  hint.classList.remove('hidden');
  hint.innerHTML = '正在加载…<small>部分网站可能限制嵌入，可点「浏览器」打开</small>';
  webview.src = url;
  bridge.storeSet('videoUrl', url);
  document.querySelectorAll('.platform-tabs button').forEach(b => {
    b.classList.toggle('active', b.dataset.url === url);
  });
}
$('#btnGo').onclick = () => load(input.value.trim());
input.addEventListener('keydown', e => { if (e.key === 'Enter') load(input.value.trim()); });
document.querySelectorAll('.platform-tabs button').forEach(b => b.onclick = () => load(b.dataset.url));
$('#btnBrowser').onclick = () => bridge.openExternal(currentUrl || 'https://www.bilibili.com');
$('#btnClose').onclick = () => bridge.closeWindow();

webview.addEventListener('did-finish-load', () => hint.classList.add('hidden'));
webview.addEventListener('did-fail-load', () => {
  hint.innerHTML = '这个网站不允许嵌入加载<br><small>点击「浏览器」在默认浏览器中打开吧</small>';
});

let alwaysTop = true;
$('#btnTop').onclick = async () => {
  alwaysTop = !alwaysTop;
  await bridge.setAlwaysOnTop(alwaysTop);
  await bridge.storeSet('videoAlwaysOnTop', alwaysTop);
  $('#btnTop').classList.toggle('active', alwaysTop);
};
$('#opacity').oninput = () => bridge.setOpacity($('#opacity').value / 100);

(async function init() {
  try {
    const url = await bridge.storeGet('videoUrl', 'https://www.bilibili.com');
    alwaysTop = await bridge.storeGet('videoAlwaysOnTop', true);
    $('#btnTop').classList.toggle('active', alwaysTop);
    await bridge.setAlwaysOnTop(alwaysTop);
    load(url);
  } catch (e) {
    hint.classList.add('hidden');
  }
})();
