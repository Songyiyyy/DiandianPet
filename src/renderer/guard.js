/* Global error guard: if any renderer script throws, show an on-screen panel instead of failing silently. */
(function () {
  if (window.__errorGuardInstalled) return;
  window.__errorGuardInstalled = true;

  function show(title, detail) {
    try {
      var box = document.getElementById('__errorGuard');
      if (!box) {
        box = document.createElement('div');
        box.id = '__errorGuard';
        box.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:2147483647;' +
          'background:#fff0f4;border:1px solid #f499b6;border-radius:12px;padding:12px 14px;' +
          'font:12px/1.5 "Microsoft YaHei",sans-serif;color:#8a3f5e;box-shadow:0 4px 18px rgba(0,0,0,.15);' +
          'max-height:45vh;overflow:auto;';
        (document.body || document.documentElement).appendChild(box);
      }
      box.innerHTML = '<b style="display:block;margin-bottom:6px;font-size:13px">点点遇到问题：' + title + '</b>' +
        '<pre style="white-space:pre-wrap;word-break:break-all;margin:0;font:11px/1.5 Consolas,monospace;color:#a83258">' +
        String(detail).replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</pre>' +
        '<div style="margin-top:8px;color:#666">可以把上面的文字发给开发者帮助定位。此提示不影响你继续使用其它功能。</div>';
    } catch (e) {}
  }

  window.addEventListener('error', function (e) {
    var msg = e.message || '未知错误';
    var where = e.filename ? (' (' + e.filename.split('/').pop() + ':' + e.lineno + ')') : '';
    show('脚本运行错误', msg + where);
  });
  window.addEventListener('unhandledrejection', function (e) {
    var r = e.reason;
    show('异步操作失败', (r && (r.stack || r.message)) || String(r));
  });
  if (!window.api) {
    show('与主程序的连接未建立', 'window.api 未注入。请完全退出后重新启动点点；若反复出现，请把这句话发给开发者。');
  }
})();
