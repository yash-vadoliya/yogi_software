const { app, BrowserWindow, Menu, screen, shell, ipcMain, dialog, clipboard, nativeImage } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (require('electron-squirrel-startup')) {
  app.quit();
}

// Ensure Windows groups taskbar buttons under Yogi Orthopaedic instead of default Electron.exe
if (process.platform === 'win32') {
  app.setAppUserModelId('com.yogi.app');
}

let mainWindow;
let splashWindow;
let whatsappWindow = null;
let printPreviewWindow = null;
let isAppQuitting = false;
let lastPreviewBillHtml = '';

const MODERN_CHROME_UA =
  `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${process.versions.chrome || '132.0.0.0'} Safari/537.36`;

function getAppIcon() {
  const candidates = [
    path.join(__dirname, 'assets', 'Yogi256.ico'),
    path.join(__dirname, 'assets', 'yogi.ico'),
    path.join(__dirname, 'assets', 'image.png'),
  ];
  for (const iconPath of candidates) {
    if (fs.existsSync(iconPath)) {
      const img = nativeImage.createFromPath(iconPath);
      if (!img.isEmpty()) return img;
    }
  }
  return path.join(__dirname, 'assets', 'Yogi256.ico');
}

function buildStandaloneBillDocument(billHtml) {
  const pagesBaseHref = pathToFileURL(path.join(__dirname, 'pages') + path.sep).href;
  const outputCssHref = pathToFileURL(path.join(__dirname, 'css', 'output.css')).href;
  const appCssHref = pathToFileURL(path.join(__dirname, 'css', 'app.css')).href;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <base href="${pagesBaseHref}">
  <link rel="stylesheet" href="${outputCssHref}">
  <link rel="stylesheet" href="${appCssHref}">
  <style>
    * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; box-sizing: border-box; }
    html, body { margin: 0; padding: 0; background: #ffffff; }
    .bill-sheet-wrap { padding: 14px; background: #ffffff; }
  </style>
</head>
<body>
  <div class="bill-sheet-wrap">${billHtml}</div>
</body>
</html>`;
}

async function withBillRenderWindow(billHtml, width, callback) {
  const tempHtmlPath = path.join(
    app.getPath('temp'),
    `yogi-bill-render-${Date.now()}-${Math.round(Math.random() * 1e6)}.html`,
  );

  const renderWin = new BrowserWindow({
    width: width || 820,
    height: 1120,
    show: false,
    frame: false,
    enableLargerThanScreen: true,
    backgroundColor: '#ffffff',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: false,
    },
  });

  try {
    const docHtml = buildStandaloneBillDocument(billHtml);
    fs.writeFileSync(tempHtmlPath, docHtml, 'utf8');
    await renderWin.loadFile(tempHtmlPath);
    await renderWin.webContents.executeJavaScript(`
      Promise.all(
        Array.from(document.images).map(img =>
          img.complete ? Promise.resolve() : new Promise(res => { img.onload = res; img.onerror = res; })
        )
      )
    `);
    await new Promise(resolve => setTimeout(resolve, 120));
    return await callback(renderWin);
  } finally {
    if (!renderWin.isDestroyed()) {
      renderWin.close();
    }
    if (fs.existsSync(tempHtmlPath)) {
      try {
        fs.unlinkSync(tempHtmlPath);
      } catch {
        // Ignore cleanup errors on temp render HTML
      }
    }
  }
}

async function renderBillPdfToFile(billHtml, targetPath) {
  const pdfBuffer = await withBillRenderWindow(billHtml, 820, async (renderWin) => {
    return renderWin.webContents.printToPDF({
      printBackground: true,
      pageSize: 'A4',
      margins: { marginType: 'none' },
    });
  });
  fs.writeFileSync(targetPath, pdfBuffer);
  return targetPath;
}

const createWindow = () => {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  const appIcon = getAppIcon();

  splashWindow = new BrowserWindow({
    width: 440,
    height: 320,
    icon: appIcon,
    skipTaskbar: true,
    transparent: false,
    frame: false,
    alwaysOnTop: true,
    show: false,
    backgroundColor: '#0f2a2e',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });
  splashWindow.loadFile(path.join(__dirname, 'pages/splashscreen.html'));
  splashWindow.once('ready-to-show', () => {
    splashWindow.show();
  });

  mainWindow = new BrowserWindow({
    width,
    height,
    icon: appIcon,
    show: false,
    backgroundColor: '#f4f7f8',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: true,
      contextIsolation: false,
    },
  });
  if (typeof appIcon !== 'string' && !appIcon.isEmpty()) {
    mainWindow.setIcon(appIcon);
  }

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://') || url.startsWith('whatsapp://')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  mainWindow.loadFile(path.join(__dirname, 'pages/login.html'));

  setTimeout(() => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      if (typeof appIcon !== 'string' && !appIcon.isEmpty()) {
        mainWindow.setIcon(appIcon);
      }
      mainWindow.show();
      mainWindow.maximize();
    }
    if (splashWindow && !splashWindow.isDestroyed()) {
      splashWindow.hide();
      splashWindow.close();
    }
  }, 2800);
};

// Generate temp A4 Bill PDF (used for preview, WhatsApp PDF attachment, and save)
ipcMain.handle('generate-bill-pdf-file', async (_event, payload = {}) => {
  const billHtml = String(payload.billHtml || '');
  if (!billHtml) throw new Error('Missing bill content');

  const safeName = String(payload.filename || `Yogi-Orthopaedic-Bill-${Date.now()}.pdf`)
    .replace(/[<>:"/\\|?*]+/g, '-');
  const billTempDir = path.join(app.getPath('temp'), 'yogi-bills', String(Date.now()));
  fs.mkdirSync(billTempDir, { recursive: true });
  const tempPdfPath = path.join(billTempDir, safeName);

  await renderBillPdfToFile(billHtml, tempPdfPath);
  return { filePath: tempPdfPath };
});

// Render A4 PDF and open dedicated Print Preview window
ipcMain.handle('open-bill-print-preview', async (_event, payload = {}) => {
  const billHtml = String(payload.billHtml || '');
  const title = String(payload.title || 'Patient Bill');
  if (!billHtml) throw new Error('Missing bill content');

  lastPreviewBillHtml = billHtml;
  const tempPdfPath = path.join(app.getPath('temp'), `yogi-bill-preview-${Date.now()}.pdf`);
  await renderBillPdfToFile(billHtml, tempPdfPath);

  if (printPreviewWindow && !printPreviewWindow.isDestroyed()) {
    printPreviewWindow.close();
  }

  const previewIcon = getAppIcon();
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  printPreviewWindow = new BrowserWindow({
    width: Math.min(960, Math.round(width * 0.8)),
    height: Math.min(880, Math.round(height * 0.9)),
    parent: mainWindow && !mainWindow.isDestroyed() ? mainWindow : undefined,
    icon: previewIcon,
    title: `${title} — Print Preview`,
    backgroundColor: '#1e293b',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      plugins: true,
    },
  });

  const query = new URLSearchParams({ pdf: tempPdfPath, title });
  await printPreviewWindow.loadURL(
    `${pathToFileURL(path.join(__dirname, 'pages/print-preview.html')).href}?${query.toString()}`,
  );

  return { ok: true, pdfPath: tempPdfPath };
});

ipcMain.handle('print-current-bill', async () => {
  if (!lastPreviewBillHtml) return { printed: false };
  return withBillRenderWindow(lastPreviewBillHtml, 820, async (renderWin) => {
    return await new Promise((resolve) => {
      renderWin.webContents.print({ silent: false, printBackground: true }, (success, failureReason) => {
        resolve({ printed: success, failureReason });
      });
    });
  });
});

ipcMain.handle('save-current-preview-pdf', async (_event, payload = {}) => {
  if (!lastPreviewBillHtml) return { canceled: true };
  return saveBillPdfFromHtml(lastPreviewBillHtml, payload.filename);
});

async function saveBillPdfFromHtml(billHtml, requestedName) {
  const safeName = String(requestedName || `Yogi-Orthopaedic-Bill-${Date.now()}.pdf`)
    .replace(/[<>:"/\\|?*]+/g, '-');
  const defaultPath = path.join(app.getPath('downloads'), safeName);

  const parentWin = printPreviewWindow && !printPreviewWindow.isDestroyed() ? printPreviewWindow : mainWindow;
  const { canceled, filePath } = await dialog.showSaveDialog(parentWin, {
    title: 'Save Orthopaedic Bill PDF',
    defaultPath,
    filters: [{ name: 'PDF Document', extensions: ['pdf'] }],
  });

  if (canceled || !filePath) {
    return { canceled: true };
  }

  await renderBillPdfToFile(billHtml, filePath);
  return { canceled: false, filePath };
}

ipcMain.handle('save-bill-pdf', async (_event, payload = {}) => {
  if (payload.billHtml) {
    return saveBillPdfFromHtml(String(payload.billHtml), payload.filename);
  }
  if (!mainWindow || mainWindow.isDestroyed()) {
    return { canceled: true, error: 'Main window unavailable' };
  }
  const safeName = String(payload.filename || `Yogi-Orthopaedic-Bill-${Date.now()}.pdf`)
    .replace(/[<>:"/\\|?*]+/g, '-');
  const defaultPath = path.join(app.getPath('downloads'), safeName);
  const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
    title: 'Save Orthopaedic Bill PDF',
    defaultPath,
    filters: [{ name: 'PDF Document', extensions: ['pdf'] }],
  });
  if (canceled || !filePath) return { canceled: true };
  const pdfBuffer = await mainWindow.webContents.printToPDF({
    printBackground: true,
    pageSize: 'A4',
    margins: { marginType: 'none' },
  });
  fs.writeFileSync(filePath, pdfBuffer);
  return { canceled: false, filePath };
});

ipcMain.handle('capture-bill-image', async (_event, payload = {}) => {
  const billHtml = String(payload.billHtml || '');
  if (!billHtml) throw new Error('Missing bill HTML');

  const filename = String(payload.filename || `Yogi-Bill-${Date.now()}.png`)
    .replace(/[<>:"/\\|?*]+/g, '-');
  const tempImgPath = path.join(app.getPath('temp'), filename);

  const image = await withBillRenderWindow(billHtml, 820, async (renderWin) => {
    const contentHeight = await renderWin.webContents.executeJavaScript(
      'Math.ceil(document.documentElement.scrollHeight)'
    );
    const boundedHeight = Math.max(600, Math.min(2200, Number(contentHeight) || 1050));
    renderWin.setSize(820, boundedHeight);
    await new Promise(resolve => setTimeout(resolve, 140));
    return await renderWin.webContents.capturePage();
  });

  fs.writeFileSync(tempImgPath, image.toPNG());
  if (payload.copyToClipboard) {
    clipboard.writeImage(image);
  }

  return { filePath: tempImgPath, dataUrl: image.toDataURL() };
});

ipcMain.handle('copy-image-file', async (_event, filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    const img = nativeImage.createFromPath(filePath);
    if (!img.isEmpty()) {
      clipboard.writeImage(img);
      return true;
    }
  }
  return false;
});

async function tryAutoAttachPdfInWhatsApp(win, pdfPath, captionText = '') {
  if (!win || win.isDestroyed() || !pdfPath || !fs.existsSync(pdfPath)) {
    return false;
  }

  let attachedDebuggerHere = false;
  let chooserListener = null;

  try {
    // Wait until chat compose box is mounted AND any "Starting chat" modal has finished
    const chatReady = await win.webContents.executeJavaScript(`
      new Promise((resolve) => {
        const started = Date.now();
        const timer = setInterval(() => {
          const box = document.querySelector('footer div[contenteditable="true"]');
          const dialog = document.querySelector('[role="dialog"]');
          const starting = dialog && /starting chat/i.test(dialog.innerText || '');
          if (box && !starting) {
            clearInterval(timer);
            setTimeout(() => resolve(true), 600);
            return;
          }
          if (Date.now() - started > 25000) {
            clearInterval(timer);
            resolve(Boolean(box));
          }
        }, 450);
      })
    `);

    if (!chatReady || win.isDestroyed()) return false;

    if (!win.webContents.debugger.isAttached()) {
      win.webContents.debugger.attach('1.3');
      attachedDebuggerHere = true;
    }

    await win.webContents.debugger.sendCommand('Page.enable');
    await win.webContents.debugger.sendCommand('Page.setInterceptFileChooserDialog', { enabled: true });

    let resolveChooser;
    const chooserPromise = new Promise((res) => {
      resolveChooser = res;
    });

    chooserListener = async (_event, method, params) => {
      if (method !== 'Page.fileChooserOpened') return;
      try {
        if (params?.backendNodeId) {
          await win.webContents.debugger.sendCommand('DOM.setFileInputFiles', {
            backendNodeId: params.backendNodeId,
            files: [pdfPath],
          });
          resolveChooser(true);
          return;
        }
        resolveChooser(false);
      } catch {
        resolveChooser(false);
      }
    };
    win.webContents.debugger.on('message', chooserListener);

    // Click Attach (+) then click the genuine "Document" menu item with userGesture=true
    const clickedDocument = await win.webContents.executeJavaScript(`
      (async () => {
        const findDocItem = () => {
          const candidates = Array.from(document.querySelectorAll('li, [role="button"], [role="menuitem"], button'));
          const byAccept = candidates.find(el => el.querySelector('input[type="file"][accept="*"]'));
          if (byAccept) return byAccept;
          const byLabel = candidates.find(el => /^documents?$/i.test((el.innerText || '').trim()));
          if (byLabel) return byLabel;
          const icon = document.querySelector('span[data-icon*="document" i], [aria-label="Document" i]');
          return icon ? (icon.closest('li, [role="button"], [role="menuitem"], button') || icon) : null;
        };

        let docItem = findDocItem();
        if (!docItem) {
          const attachSelectors = [
            'footer button[aria-label*="Attach" i]',
            'footer [role="button"][aria-label*="Attach" i]',
            'footer button[title*="Attach" i]',
            'footer span[data-icon="plus-rounded"]',
            'footer span[data-icon="plus"]',
            'footer span[data-icon="clip"]',
            'footer span[data-icon="attach-menu-plus"]'
          ];
          for (const sel of attachSelectors) {
            const el = document.querySelector(sel);
            if (el) {
              const btn = el.closest('button, [role="button"]') || el;
              btn.click();
              break;
            }
          }
          for (let i = 0; i < 20; i++) {
            docItem = findDocItem();
            if (docItem) break;
            await new Promise(r => setTimeout(r, 150));
          }
        }

        if (!docItem) return false;
        docItem.click();
        return true;
      })()
    `, true);

    let attached = false;
    if (clickedDocument) {
      attached = await Promise.race([
        chooserPromise,
        new Promise((res) => setTimeout(() => res(false), 2600)),
      ]);
    }

    // Fallback: if Document button didn't emit fileChooserOpened, strictly target ONLY Document input (never media/audio)
    if (!attached && !win.isDestroyed()) {
      const evalRes = await win.webContents.debugger.sendCommand('Runtime.evaluate', {
        expression: `(() => {
          const inputs = Array.from(document.querySelectorAll('input[type="file"]'));
          return (
            inputs.find(el => (el.getAttribute('accept') || '').trim() === '*') ||
            inputs.find(el => (el.getAttribute('accept') || '').toLowerCase().includes('pdf')) ||
            (() => {
              const items = Array.from(document.querySelectorAll('li, [role="button"], [role="menuitem"]'));
              const docEl = items.find(el => /^documents?$/i.test((el.innerText || '').trim()));
              return docEl ? docEl.querySelector('input[type="file"]') : null;
            })() ||
            null
          );
        })()`,
        returnByValue: false,
      });

      const objectId = evalRes?.result?.objectId;
      if (objectId) {
        await win.webContents.debugger.sendCommand('DOM.getDocument', { depth: 0 });
        const nodeRes = await win.webContents.debugger.sendCommand('DOM.requestNode', { objectId });
        if (nodeRes?.nodeId) {
          await win.webContents.debugger.sendCommand('DOM.setFileInputFiles', {
            nodeId: nodeRes.nodeId,
            files: [pdfPath],
          });
          attached = true;
        }
      }
    }

    if (!attached) return false;

    // Wait briefly for WhatsApp Web's Document Preview modal to mount and copy caption if needed
    await new Promise((r) => setTimeout(r, 700));
    if (captionText && !win.isDestroyed()) {
      const focusedCaption = await win.webContents.executeJavaScript(`
        (async () => {
          const findCaptionBox = () => {
            const labeled = document.querySelector(
              'div[contenteditable="true"][aria-label*="Add a caption" i], div[contenteditable="true"][aria-label*="caption" i]'
            );
            if (labeled && labeled.offsetParent !== null) return labeled;
            const editables = Array.from(document.querySelectorAll('div[contenteditable="true"]'));
            return editables.find(el =>
              el.offsetParent !== null &&
              !el.closest('footer') &&
              el.getAttribute('data-tab') !== '3'
            ) || null;
          };

          let box = null;
          for (let i = 0; i < 20; i++) {
            box = findCaptionBox();
            if (box) break;
            await new Promise(r => setTimeout(r, 200));
          }
          if (!box) return false;
          if ((box.innerText || '').trim().length > 0) return false;
          box.focus();
          return true;
        })()
      `, true);

      if (focusedCaption && !win.isDestroyed()) {
        await win.webContents.insertText(String(captionText));
      }
    }

    return true;
  } catch {
    return false;
  } finally {
    if (win && !win.isDestroyed() && win.webContents.debugger.isAttached()) {
      if (chooserListener) {
        try {
          win.webContents.debugger.removeListener('message', chooserListener);
        } catch {
          // Ignore listener removal errors
        }
      }
      try {
        await win.webContents.debugger.sendCommand('Page.setInterceptFileChooserDialog', { enabled: false });
      } catch {
        // Ignore dialog reset errors
      }
      if (attachedDebuggerHere) {
        try {
          win.webContents.debugger.detach();
        } catch {
          // Ignore detach errors
        }
      }
    }
  }
}

// Reuse one persistent WhatsApp Web window so messages never open duplicate browser tabs
ipcMain.handle('open-whatsapp-web', async (_event, payload = {}) => {
  const phone = String(payload.phone || '').replace(/\D/g, '');
  const text = String(payload.text || '');
  const params = new URLSearchParams();
  if (phone) params.set('phone', phone);
  if (text) params.set('text', text);

  const targetUrl = params.toString()
    ? `https://web.whatsapp.com/send?${params.toString()}`
    : 'https://web.whatsapp.com/';

  let reused = false;
  if (whatsappWindow && !whatsappWindow.isDestroyed()) {
    reused = true;
    if (whatsappWindow.isMinimized()) {
      whatsappWindow.restore();
    }
    whatsappWindow.show();
    whatsappWindow.focus();
    await whatsappWindow.loadURL(targetUrl, { userAgent: MODERN_CHROME_UA });
  } else {
    const { width, height } = screen.getPrimaryDisplay().workAreaSize;
    const waIcon = getAppIcon();
    whatsappWindow = new BrowserWindow({
      width: Math.min(1200, Math.round(width * 0.85)),
      height: Math.min(860, Math.round(height * 0.88)),
      title: 'WhatsApp Web — Yogi Orthopaedic',
      icon: waIcon,
      webPreferences: {
        partition: 'persist:whatsapp',
        contextIsolation: true,
        nodeIntegration: false,
      },
    });
    if (typeof waIcon !== 'string' && !waIcon.isEmpty()) {
      whatsappWindow.setIcon(waIcon);
    }

    whatsappWindow.webContents.setUserAgent(MODERN_CHROME_UA);
    whatsappWindow.webContents.setWindowOpenHandler(({ url }) => {
      if (url.startsWith('https://') || url.startsWith('http://')) {
        shell.openExternal(url);
        return { action: 'deny' };
      }
      return { action: 'allow' };
    });

    whatsappWindow.on('close', (event) => {
      if (!isAppQuitting && whatsappWindow && !whatsappWindow.isDestroyed()) {
        event.preventDefault();
        whatsappWindow.hide();
      }
    });

    await whatsappWindow.loadURL(targetUrl, { userAgent: MODERN_CHROME_UA });
  }

  let pdfAttached = false;
  if (payload.attachPdfPath) {
    pdfAttached = await tryAutoAttachPdfInWhatsApp(
      whatsappWindow,
      String(payload.attachPdfPath),
      text,
    );
  }

  return { reused, pdfAttached, url: targetUrl };
});

ipcMain.handle('open-whatsapp-desktop', async (_event, payload = {}) => {
  const phone = String(payload.phone || '').replace(/\D/g, '');
  const text = String(payload.text || '');
  const params = new URLSearchParams();
  if (phone) params.set('phone', phone);
  if (text) params.set('text', text);

  const appUrl = `whatsapp://send?${params.toString()}`;
  await shell.openExternal(appUrl);
  return { launched: true };
});

ipcMain.handle('show-file-in-folder', async (_event, filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    shell.showItemInFolder(filePath);
    return true;
  }
  return false;
});

ipcMain.handle('open-file-path', async (_event, filePath) => {
  if (filePath && fs.existsSync(filePath)) {
    await shell.openPath(filePath);
    return true;
  }
  return false;
});

app.on('before-quit', () => {
  isAppQuitting = true;
});

app.whenReady().then(() => {
  const { session } = require('electron');
  session.defaultSession.clearCache();

  Menu.setApplicationMenu(Menu.buildFromTemplate([]));
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
