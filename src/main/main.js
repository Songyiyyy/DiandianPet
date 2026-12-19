const {
  app, BrowserWindow, ipcMain, Tray, Menu, Notification,
  screen, clipboard, dialog, nativeImage, powerMonitor
} = require('electron');
const path = require('path');
const fs = require('fs');
const store = require('./store');

const ROOT = path.join(__dirname, '..', '..');
const ICON = path.join(ROOT, 'assets', 'icon.png');

let petWindow = null;
let panelWindow = null;
let videoWindow = null;
let chatWindow = null;
let tray = null;
let manualPoseUntil = 0;

/* ---------------------------------- windows --------------------------------- */

function loadPage(win, page, query) {
  const file = path.join(__dirname, '..', 'renderer', page);
  win.loadFile(file, query ? { query } : undefined);
}

function createPetWindow() {
  const work = screen.getPrimaryDisplay().workArea;
  const w = Math.max(160, Math.min(280, store.get('petSize', 210)));
  const h = Math.round(w * 1.28);
  petWindow = new BrowserWindow({
    width: w,
    height: h,
    x: work.x + work.width - w - 24,
    y: work.y + work.height - h - 12,
    transparent: true,
    frame: false,
    resizable: false,
    movable: true,
    hasShadow: false,
    alwaysOnTop: true,
    skipTaskbar: true,
    fullscreenable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  loadPage(petWindow, 'pet/pet.html');
  petWindow.setAlwaysOnTop(true, 'floating');
  petWindow.on('closed', () => { petWindow = null; });
}

function centerOptions(width, height, extra) {
  const work = screen.getPrimaryDisplay().workArea;
  return Object.assign({
    width,
    height,
    x: Math.round(work.x + (work.width - width) / 2),
    y: Math.round(work.y + (work.height - height) / 2),
    frame: false,
    backgroundColor: '#fff5f8',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: true,
    },
  }, extra || {});
}

function createPanelWindow(view) {
  if (panelWindow && !panelWindow.isDestroyed()) {
    if (panelWindow.isMinimized()) panelWindow.restore();
    panelWindow.focus();
    if (view) panelWindow.webContents.send('panel:navigate', view);
    return;
  }
  panelWindow = new BrowserWindow(centerOptions(1140, 760, {
    minWidth: 920,
    minHeight: 620,
  }));
  loadPage(panelWindow, 'panel/panel.html', view ? { view } : undefined);
  if (view) {
    panelWindow.webContents.once('did-finish-load', () => {
      if (panelWindow && !panelWindow.isDestroyed()) panelWindow.webContents.send('panel:navigate', view);
    });
  }
  panelWindow.on('closed', () => { panelWindow = null; });
}

function createChatWindow() {
  if (chatWindow && !chatWindow.isDestroyed()) {
    if (chatWindow.isMinimized()) chatWindow.restore();
    chatWindow.focus();
    return;
  }
  chatWindow = new BrowserWindow(centerOptions(392, 566, {
    minWidth: 340,
    minHeight: 420,
    alwaysOnTop: true,
  }));
  loadPage(chatWindow, 'chat/chat.html');
  chatWindow.on('closed', () => { chatWindow = null; });
}

function createVideoWindow() {
  if (videoWindow && !videoWindow.isDestroyed()) {
    if (videoWindow.isMinimized()) videoWindow.restore();
    videoWindow.focus();
    return;
  }
  videoWindow = new BrowserWindow(centerOptions(452, 660, {
    minWidth: 360,
    minHeight: 460,
    alwaysOnTop: !!store.get('videoAlwaysOnTop', true),
    opacity: 1,
  }));
  loadPage(videoWindow, 'video/video.html');
  videoWindow.on('closed', () => { videoWindow = null; });
}

/* ----------------------------------- tray ----------------------------------- */

function createTray() {
  try {
    const img = nativeImage.createFromPath(ICON);
    tray = new Tray(img.isEmpty() ? nativeImage.createEmpty() : img.resize({ width: 20, height: 20 }));
  } catch (e) {
    tray = new Tray(nativeImage.createEmpty());
  }
  tray.setToolTip('点点桌面伙伴');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: '显示点点', click: () => { if (petWindow) { petWindow.show(); petWindow.focus(); } else createPetWindow(); } },
    { label: '打开工具面板', click: () => createPanelWindow('dashboard') },
    { label: '聊天框', click: () => createChatWindow() },
    { label: '视频小窗', click: () => createVideoWindow() },
    { type: 'separator' },
    { label: '退出点点', click: () => app.quit() },
  ]));
  tray.on('click', () => createPanelWindow('dashboard'));
}

/* --------------------------------- helpers ---------------------------------- */

function notify(title, body) {
  try {
    const n = new Notification({ title, body, icon: ICON, silent: false });
    n.on('click', () => createPanelWindow('dashboard'));
    n.show();
  } catch (e) { /* notifications may be unavailable */ }
}

function sayToPet(text, mood) {
  if (petWindow && !petWindow.isDestroyed()) {
    petWindow.webContents.send('pet:say', { text, mood: mood || 'happy' });
  }
}

/* ----------------------------------- IPC ------------------------------------ */

function registerIPC() {
  ipcMain.handle('store:get', (_e, key, def) => store.get(key, def));
  ipcMain.handle('store:set', (_e, key, value) => { store.set(key, value); return true; });
  ipcMain.handle('store:all', () => store.read());

  ipcMain.on('window:close', (e) => {
    const w = BrowserWindow.fromWebContents(e.sender);
    if (w) w.close();
  });
  ipcMain.on('window:minimize', (e) => {
    const w = BrowserWindow.fromWebContents(e.sender);
    if (w) w.minimize();
  });
  ipcMain.on('window:maximize', (e) => {
    const w = BrowserWindow.fromWebContents(e.sender);
    if (!w) return;
    if (w.isMaximized()) w.unmaximize(); else w.maximize();
  });
  ipcMain.handle('window:bounds', (e) => {
    const w = BrowserWindow.fromWebContents(e.sender);
    return w ? w.getBounds() : null;
  });
  ipcMain.handle('window:set-bounds', (e, bounds) => {
    const w = BrowserWindow.fromWebContents(e.sender);
    if (w && bounds) w.setBounds({
      x: Math.round(bounds.x), y: Math.round(bounds.y),
      width: Math.round(bounds.width), height: Math.round(bounds.height),
    });
    return true;
  });
  ipcMain.handle('window:set-position', (e, x, y) => {
    const w = BrowserWindow.fromWebContents(e.sender);
    if (w) w.setPosition(Math.round(x), Math.round(y));
    return true;
  });
  ipcMain.handle('window:set-always-on-top', (e, value) => {
    const w = BrowserWindow.fromWebContents(e.sender);
    if (w) w.setAlwaysOnTop(!!value, 'floating');
    return !!value;
  });
  ipcMain.handle('window:set-opacity', (e, value) => {
    const w = BrowserWindow.fromWebContents(e.sender);
    if (w) w.setOpacity(Math.max(0.3, Math.min(1, value)));
    return true;
  });

  ipcMain.on('open-panel', (_e, view) => createPanelWindow(view));
  ipcMain.on('open-video', () => createVideoWindow());
  ipcMain.on('open-chat', () => createChatWindow());
  ipcMain.on('app:quit', () => app.quit());

  ipcMain.on('pet:pose', (_e, pose) => {
    manualPoseUntil = Date.now() + 90 * 1000;
    if (petWindow) petWindow.webContents.send('pet:state', pose);
  });
  ipcMain.on('pet:poke', () => {
    if (petWindow) petWindow.webContents.send('pet:poke');
  });
  ipcMain.on('character:update', (_e, dataUrl) => {
    store.set('customCharacter', dataUrl || null);
    if (petWindow) petWindow.webContents.send('pet:character', dataUrl || null);
  });
  ipcMain.on('pet:size', (_e, size) => {
    const s = Math.max(160, Math.min(280, Number(size) || 210));
    store.set('petSize', s);
    if (petWindow) petWindow.setBounds({ width: s, height: Math.round(s * 1.28) });
  });
  ipcMain.on('notify', (_e, title, body) => notify(title, body));
  ipcMain.on('pet:say', (_e, text, mood) => sayToPet(text, mood));

  ipcMain.handle('select-image', async () => {
    const result = await dialog.showOpenDialog({
      title: '选择你的角色图片',
      filters: [{ name: '图片文件', extensions: ['png', 'jpg', 'jpeg', 'webp', 'gif'] }],
      properties: ['openFile'],
    });
    if (result.canceled || !result.filePaths.length) return null;
    const file = result.filePaths[0];
    const ext = path.extname(file).toLowerCase().replace('.', '');
    const mime = ext === 'jpg' ? 'jpeg' : ext;
    const data = fs.readFileSync(file).toString('base64');
    return `data:image/${mime};base64,${data}`;
  });

  ipcMain.handle('open-external', (_e, url) => {
    if (/^https?:\/\//i.test(url)) require('electron').shell.openExternal(url);
  });

  ipcMain.handle('data:export', async () => {
    const result = await dialog.showSaveDialog({
      title: '导出发点点的数据',
      defaultPath: '点点数据备份.json',
      filters: [{ name: 'JSON 文件', extensions: ['json'] }],
    });
    if (result.canceled || !result.filePath) return false;
    fs.writeFileSync(result.filePath, JSON.stringify(store.read(), null, 2), 'utf8');
    return true;
  });
}

/* -------------------------------- monitors ---------------------------------- */

function startMonitors() {
  let lastClip = '';
  setInterval(() => {
    try {
      if (!store.get('clipboardEnabled', true)) return;
      const text = clipboard.readText();
      if (!text || text === lastClip || !text.trim() || text.length > 12000) return;
      lastClip = text;
      const items = store.get('clipboard', []);
      if (items[0] && items[0].text === text) return;
      items.unshift({ id: Date.now(), text, time: Date.now() });
      store.set('clipboard', items.slice(0, 200));
    } catch (e) { /* ignore clipboard errors */ }
  }, 3000);

  setInterval(() => {
    try {
      if (!petWindow || petWindow.isDestroyed()) return;
      if (Date.now() < manualPoseUntil) return;
      if (!store.get('autoPose', true)) return;
      const idle = powerMonitor.getSystemIdleTime();
      let pose = 'idle';
      if (store.get('focusRunning', false)) {
        pose = 'think'; // 专注中：陪你一起思考
      } else if (videoWindow && !videoWindow.isDestroyed() && !videoWindow.isMinimized()) {
        pose = 'slack'; // 看视频时：一起摸鱼
      } else if (idle >= 150) pose = 'sleep';
      else if (idle >= 60) pose = 'slack';
      else {
        const r = Math.random();
        if (r < 0.11) pose = 'drink';
        else if (r < 0.22) pose = 'think';
      }
      petWindow.webContents.send('pet:state', pose);
    } catch (e) { /* ignore */ }
  }, 28000);

  setInterval(() => {
    try {
      const now = Date.now();
      const reminders = store.get('reminders', []);
      let changed = false;
      reminders.forEach((r) => {
        if (!r.done && r.time <= now) {
          r.done = true;
          changed = true;
          notify('点点提醒你', r.text);
          sayToPet(r.text, 'surprise');
        }
      });
      if (changed) store.set('reminders', reminders);
    } catch (e) { /* ignore */ }
  }, 12000);
}

/* ---------------------------------- lifecycle -------------------------------- */

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (petWindow && !petWindow.isDestroyed()) { petWindow.show(); petWindow.focus(); }
  });

  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    createPetWindow();
    createTray();
    registerIPC();
    startMonitors();
    app.on('activate', () => { if (!petWindow) createPetWindow(); });
  });

  app.on('window-all-closed', (e) => e.preventDefault());
}
