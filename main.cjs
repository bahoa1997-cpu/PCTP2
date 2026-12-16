'use strict';

const { app, BrowserWindow, Menu, Notification, protocol, session, dialog } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

const APP_SCHEME = 'cax-app';
const APP_HOST = 'app';
const APP_HTML = path.join(__dirname, 'app', 'CAX-PCTP-360.html');

// Register a secure, standard custom origin before Electron becomes ready.
// This gives IndexedDB/WebCrypto a stable origin while keeping it in this app's profile.
protocol.registerSchemesAsPrivileged([{
  scheme: APP_SCHEME,
  privileges: {
    standard: true,
    secure: true,
    supportFetchAPI: true,
    corsEnabled: false,
    stream: true
  }
}]);

function resolvePortableRoot() {
  if (!app.isPackaged) return path.join(__dirname, '.dev-profile');

  // electron-builder's Windows portable target sets these environment variables.
  const portableDir = process.env.PORTABLE_EXECUTABLE_DIR;
  if (portableDir && portableDir.trim()) return path.resolve(portableDir);

  const portableFile = process.env.PORTABLE_EXECUTABLE_FILE;
  if (portableFile && portableFile.trim()) return path.dirname(path.resolve(portableFile));

  // Fallback for an unpacked/dir build.
  return path.dirname(process.execPath);
}

const portableRoot = resolvePortableRoot();
const profileRoot = path.join(portableRoot, 'BrowserProfile');
const userDataRoot = path.join(profileRoot, 'UserData');
const sessionDataRoot = path.join(profileRoot, 'SessionData');
let profileInitError = null;

try {
  fs.mkdirSync(userDataRoot, { recursive: true });
  fs.mkdirSync(sessionDataRoot, { recursive: true });
  // Both paths are assigned before app 'ready'. Chromium cookies, cache,
  // Local Storage and IndexedDB are therefore isolated from Edge/Chrome.
  app.setPath('userData', userDataRoot);
  app.setPath('sessionData', sessionDataRoot);
} catch (error) {
  profileInitError = error;
}

app.setAppUserModelId('vn.caxpct.360');

// This application is an offline work console, not a general-purpose browser.
// Disable Chromium background traffic and prevent external network navigation.
app.commandLine.appendSwitch('disable-background-networking');
app.commandLine.appendSwitch('disable-component-update');
app.commandLine.appendSwitch('disable-sync');
app.commandLine.appendSwitch('no-default-browser-check');
app.commandLine.appendSwitch('no-first-run');
app.commandLine.appendSwitch('disable-features', 'MediaRouter,OptimizationHints,AutofillServerCommunication');

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  let mainWindow = null;

  function isAllowedAppUrl(rawUrl) {
    if (typeof rawUrl !== 'string') return false;
    if (rawUrl.startsWith('blob:cax-app://app/')) return true; // local attachment preview
    try {
      const target = new URL(rawUrl);
      return target.protocol === APP_SCHEME + ':' && target.hostname === APP_HOST &&
        (target.pathname === '/' || target.pathname === '/index.html');
    } catch {
      return false;
    }
  }

  function secureWebContents(contents) {
    contents.setWindowOpenHandler((details) => {
      // CAX-PCTP opens locally-created Blob URLs to preview permitted attachments.
      // Deny every other popup, including HTTP/HTTPS links.
      if (details.url && details.url.startsWith('blob:cax-app://app/')) {
        return {
          action: 'allow',
          overrideBrowserWindowOptions: {
            width: 1050,
            height: 800,
            autoHideMenuBar: true,
            parent: BrowserWindow.fromWebContents(contents) || undefined,
            webPreferences: {
              nodeIntegration: false,
              contextIsolation: true,
              sandbox: true,
              webSecurity: true,
              allowRunningInsecureContent: false,
              webviewTag: false,
              devTools: false,
              spellcheck: false
            }
          }
        };
      }
      return { action: 'deny' };
    });

    contents.on('will-navigate', (event, targetUrl) => {
      if (!isAllowedAppUrl(targetUrl)) event.preventDefault();
    });
    contents.on('will-attach-webview', (event) => event.preventDefault());
    contents.on('before-input-event', (event, input) => {
      const key = String(input.key || '').toLowerCase();
      if ((input.control && input.shift && ['i', 'j', 'c'].includes(key)) || key === 'f12') {
        event.preventDefault();
      }
    });
  }

  app.on('web-contents-created', (_event, contents) => secureWebContents(contents));

  function showStartupError(error) {
    dialog.showErrorBox(
      'CAX-PCTP 360 – Không thể khởi động',
      'Không thể tạo thư mục dữ liệu Portable cạnh chương trình.\n\n' +
      'Hãy giải nén toàn bộ ứng dụng vào thư mục có quyền ghi (ví dụ Documents hoặc USB), ' +
      'không chạy trực tiếp từ tệp ZIP hoặc thư mục bị khóa ghi.\n\nChi tiết: ' + String(error?.message || error)
    );
  }

  async function registerLocalAppProtocol() {
    await protocol.handle(APP_SCHEME, async (request) => {
      const url = new URL(request.url);
      if (url.hostname !== APP_HOST || (url.pathname !== '/' && url.pathname !== '/index.html')) {
        return new Response('Not Found', { status: 404, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
      if (request.method !== 'GET' && request.method !== 'HEAD') {
        return new Response('Method Not Allowed', { status: 405, headers: { 'Allow': 'GET, HEAD' } });
      }
      try {
        const html = await fs.promises.readFile(APP_HTML);
        return new Response(request.method === 'HEAD' ? null : html, {
          status: 200,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff',
            'Referrer-Policy': 'no-referrer',
            'Content-Security-Policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src blob: data:; frame-src blob:; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"
          }
        });
      } catch (error) {
        return new Response('Không đọc được tệp ứng dụng: ' + String(error.message || error), {
          status: 500,
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
    });
  }

  function createMainWindow() {
    mainWindow = new BrowserWindow({
      width: 1460,
      height: 940,
      minWidth: 1050,
      minHeight: 700,
      show: false,
      title: 'CAX-PCTP 360 v2.2 – CAX Browser',
      backgroundColor: '#f3f6f5',
      autoHideMenuBar: true,
      icon: path.join(__dirname, 'build', 'icon.ico'),
      webPreferences: {
        nodeIntegration: false,
        contextIsolation: true,
        sandbox: true,
        webSecurity: true,
        allowRunningInsecureContent: false,
        webviewTag: false,
        devTools: false,
        spellcheck: false,
      }
    });

    mainWindow.removeMenu();

    mainWindow.once('ready-to-show', () => {
      mainWindow.show();
      if (process.argv.includes('--start-maximized')) mainWindow.maximize();
    });

    mainWindow.on('closed', () => { mainWindow = null; });
    mainWindow.loadURL(`${APP_SCHEME}://${APP_HOST}/`);
  }

  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    if (profileInitError) {
      showStartupError(profileInitError);
      app.quit();
      return;
    }

    Menu.setApplicationMenu(null);
    await registerLocalAppProtocol();

    // Permit OS notifications only; deny camera, microphone, location, etc.
    const ses = session.defaultSession;
    ses.setPermissionRequestHandler((_webContents, permission, callback) => {
      callback(permission === 'notifications' && Notification.isSupported());
    });
    ses.setPermissionCheckHandler((_webContents, permission, requestingOrigin) => {
      return permission === 'notifications' && requestingOrigin === `${APP_SCHEME}://${APP_HOST}` && Notification.isSupported();
    });

    // The app is intentionally offline. This is a second line of defense in
    // addition to the renderer CSP and navigation restrictions.
    ses.webRequest.onBeforeRequest({ urls: [
      'http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'
    ] }, (details, callback) => callback({ cancel: true }));

    createMainWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
    });
  }).catch((error) => {
    showStartupError(error);
    app.quit();
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
