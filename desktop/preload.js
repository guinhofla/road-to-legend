// Ponte segura entre o jogo e o Windows: só listar e abrir a pasta "Minhas músicas".
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('rtlDesktop', {
  listMusic: () => ipcRenderer.invoke('music:list'),
  openMusicFolder: () => ipcRenderer.invoke('music:open')
});
