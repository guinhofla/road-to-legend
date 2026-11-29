// Road to Legend — janela do jogo para Windows
const { app, BrowserWindow, Menu, shell, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');

// pasta de músicas do jogador: Documentos/Road to Legend/Minhas músicas
const AUDIO_EXT = /\.(mp3|m4a|aac|ogg|oga|opus|wav|flac)$/i;
function musicDir() {
  const d = path.join(app.getPath('documents'), 'Road to Legend', 'Minhas músicas');
  try { fs.mkdirSync(d, { recursive: true }); } catch (e) {}
  return d;
}
function listMusic(dir, depth = 0, out = []) {
  let items = [];
  try { items = fs.readdirSync(dir, { withFileTypes: true }); } catch (e) { return out; }
  for (const it of items) {
    const full = path.join(dir, it.name);
    if (it.isDirectory() && depth < 2) listMusic(full, depth + 1, out);
    else if (it.isFile() && AUDIO_EXT.test(it.name)) out.push({ name: it.name, url: pathToFileURL(full).href });
    if (out.length >= 500) break;
  }
  return out;
}
ipcMain.handle('music:list', () => listMusic(musicDir()));
ipcMain.handle('music:open', () => shell.openPath(musicDir()));

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 380,
    minHeight: 600,
    backgroundColor: '#150d2e',
    title: 'Road to Legend',
    icon: path.join(__dirname, 'app', 'icon.png'),
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      preload: path.join(__dirname, 'preload.js'),
      devTools: false,
      spellcheck: false
    }
  });
  Menu.setApplicationMenu(null);
  win.once('ready-to-show', () => win.show());

  // links externos abrem no navegador padrão
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('file:')) { e.preventDefault(); if (/^https?:/i.test(url)) shell.openExternal(url); }
  });

  // bloqueia atalhos de ferramentas de desenvolvedor e recarregar
  win.webContents.on('before-input-event', (e, input) => {
    const k = (input.key || '').toLowerCase();
    if (k === 'f12' || ((input.control || input.meta) && input.shift && ['i', 'j', 'c'].includes(k)) || ((input.control || input.meta) && k === 'u')) e.preventDefault();
    if (k === 'f11' && input.type === 'keyDown') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
  });

  win.loadFile(path.join(__dirname, 'app', 'index.html'));
}

const single = app.requestSingleInstanceLock();
if (!single) app.quit();
else {
  app.on('second-instance', () => { const w = BrowserWindow.getAllWindows()[0]; if (w) { if (w.isMinimized()) w.restore(); w.focus(); } });
  app.whenReady().then(() => { musicDir(); createWindow(); });
  app.on('window-all-closed', () => app.quit());
}
