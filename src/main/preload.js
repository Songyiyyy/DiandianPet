const { contextBridge, ipcRenderer } = require('electron');

const validChannels = [
  'pet:state', 'pet:say', 'panel:navigate'
];

contextBridge.exposeInMainWorld('api', {
  // persistent storage
  storeGet: (key, def) => ipcRenderer.invoke('store:get', key, def),
  storeSet: (key, value) => ipcRenderer.invoke('store:set', key, value),
  storeAll: () => ipcRenderer.invoke('store:all'),

  // window controls
  closeWindow: () => ipcRenderer.send('window:close'),
  minimizeWindow: () => ipcRenderer.send('window:minimize'),
  maximizeWindow: () => ipcRenderer.send('window:maximize'),
  getBounds: () => ipcRenderer.invoke('window:bounds'),
  setBounds: (bounds) => ipcRenderer.invoke('window:set-bounds', bounds),
  setPosition: (x, y) => ipcRenderer.invoke('window:set-position', x, y),
  setAlwaysOnTop: (value) => ipcRenderer.invoke('window:set-always-on-top', value),
  setOpacity: (value) => ipcRenderer.invoke('window:set-opacity', value),

  // navigation
  openPanel: (view) => ipcRenderer.send('open-panel', view),
  openVideo: () => ipcRenderer.send('open-video'),
  openChat: () => ipcRenderer.send('open-chat'),
  quitApp: () => ipcRenderer.send('app:quit'),

  // pet
  setPose: (pose) => ipcRenderer.send('pet:pose', pose),
  setPetSize: (size) => ipcRenderer.send('pet:size', size),
  pokePet: () => ipcRenderer.send('pet:poke'),
  setCharacter: (dataUrl) => ipcRenderer.send('character:update', dataUrl),
  onPetState: (cb) => ipcRenderer.on('pet:state', (_e, pose) => cb(pose)),
  onPetSay: (cb) => ipcRenderer.on('pet:say', (_e, payload) => cb(payload)),
  onPetPoke: (cb) => ipcRenderer.on('pet:poke', () => cb()),
  onCharacter: (cb) => ipcRenderer.on('pet:character', (_e, data) => cb(data)),

  // system
  notify: (title, body) => ipcRenderer.send('notify', title, body),
  selectImage: () => ipcRenderer.invoke('select-image'),
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
  exportData: () => ipcRenderer.invoke('data:export'),

  // generic event listener (panel navigation etc.)
  on: (channel, cb) => {
    if (!validChannels.includes(channel)) return () => {};
    const listener = (_e, payload) => cb(payload);
    ipcRenderer.on(channel, listener);
    return () => ipcRenderer.removeListener(channel, listener);
  },
});
