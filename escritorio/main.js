'use strict';
const { app, BrowserWindow, Menu, session, shell } = require('electron');
const fs = require('fs');
const path = require('path');

const WEB = 'https://calculadoraaliciaonline.net/';
// En el paquete la extensión va dentro de la app; en el repositorio está al lado.
const dentro = path.join(__dirname, 'extension');
const base = fs.existsSync(dentro) ? dentro : path.join(__dirname, '..', 'extension');

const abrirFuera = url => {
  if (url === WEB) shell.openExternal(url);
};

function crearVentana() {
  const ventana = new BrowserWindow({
    width: 480,
    height: 680,
    minWidth: 340,
    minHeight: 480,
    backgroundColor: '#121212',
    icon: path.join(base, 'icons', '128.png'),
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, spellcheck: false }
  });
  ventana.webContents.setWindowOpenHandler(({ url }) => {
    abrirFuera(url);
    return { action: 'deny' };
  });
  ventana.webContents.on('will-navigate', (evento, url) => {
    evento.preventDefault();
    abrirFuera(url);
  });
  // En el escritorio hay más sitio que en la ventana de la extensión.
  ventana.webContents.on('dom-ready', () => ventana.webContents.insertCSS('body{width:100%!important;max-width:640px!important;min-height:100vh!important}'));
  ventana.loadFile(path.join(base, 'popup.html'));
}

// La app no se conecta a nada: sin actualizador de componentes ni diccionarios.
app.commandLine.appendSwitch('disable-component-update');
app.commandLine.appendSwitch('disable-background-networking');

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  Menu.setApplicationMenu(null);
  app.on('second-instance', () => {
    const [ventana] = BrowserWindow.getAllWindows();
    if (!ventana) return;
    if (ventana.isMinimized()) ventana.restore();
    ventana.focus();
  });
  app.whenReady().then(() => {
    session.defaultSession.setSpellCheckerEnabled(false);
    crearVentana();
  });
  app.on('window-all-closed', () => app.quit());
}
