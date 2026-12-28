// What the game may ask of its window: start again as the new version, update by itself or not, fetch the new version now, close, and tell the speed test when pictures were on the screen.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('deck', { restart: () => ipcRenderer.send('restart'), auto: (on) => ipcRenderer.send('auto', on !== false), get: () => ipcRenderer.send('get'), quit: () => ipcRenderer.send('quit'), shown: (what) => ipcRenderer.invoke('shown', String(what)) });
