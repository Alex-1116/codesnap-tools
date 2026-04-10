import { app, shell, BrowserWindow, globalShortcut, Tray, Menu, ipcMain, nativeImage } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { 
  initDatabase, 
  createSnippet, 
  updateSnippet, 
  deleteSnippet, 
  restoreSnippet,
  getSnippets, 
  getSnippetById,
  toggleFavorite,
  togglePin,
  createTag,
  getTags,
  deleteTag,
  getAllLanguages
} from './database'
import { CodeSnippet, Tag } from '../shared/types'

let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    show: false,
    autoHideMenuBar: true,
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  mainWindow.on('close', (event) => {
    if (process.platform === 'darwin') {
      event.preventDefault()
      mainWindow?.hide()
    }
  })
}

function createTray(): void {
  const icon = nativeImage.createFromNamedImage('NSApplicationIcon', [16, 16])
  tray = new Tray(icon)
  
  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示应用',
      click: () => {
        if (mainWindow) {
          mainWindow.show()
          mainWindow.focus()
        }
      }
    },
    {
      label: '隐藏应用',
      click: () => {
        mainWindow?.hide()
      }
    },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        app.quit()
      }
    }
  ])

  tray.setToolTip('CodeSnap Tools')
  tray.setContextMenu(contextMenu)
  
  tray.on('click', () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        mainWindow.hide()
      } else {
        mainWindow.show()
        mainWindow.focus()
      }
    }
  })
}

function registerGlobalShortcuts(): void {
  globalShortcut.register('CommandOrControl+Shift+S', () => {
    if (mainWindow) {
      if (mainWindow.isVisible()) {
        mainWindow.hide()
      } else {
        mainWindow.show()
        mainWindow.focus()
      }
    }
  })
}

app.whenReady().then(async () => {
  electronApp.setAppUserModelId('com.codesnap-tools')

  await initDatabase()

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  createWindow()
  createTray()
  registerGlobalShortcuts()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    } else {
      mainWindow?.show()
    }
  })
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

ipcMain.handle('window-minimize', () => {
  mainWindow?.minimize()
})

ipcMain.handle('window-maximize', () => {
  if (mainWindow?.isMaximized()) {
    mainWindow?.unmaximize()
  } else {
    mainWindow?.maximize()
  }
})

ipcMain.handle('window-close', () => {
  mainWindow?.hide()
})

ipcMain.handle('get-app-path', () => {
  return app.getPath('userData')
})

ipcMain.handle('create-snippet', (_, snippet: CodeSnippet) => {
  createSnippet(snippet)
})

ipcMain.handle('update-snippet', (_, snippet: CodeSnippet) => {
  updateSnippet(snippet)
})

ipcMain.handle('delete-snippet', (_, id: string, softDelete: boolean = true) => {
  deleteSnippet(id, softDelete)
})

ipcMain.handle('restore-snippet', (_, id: string) => {
  restoreSnippet(id)
})

ipcMain.handle('get-snippets', (_, filter) => {
  return getSnippets(filter)
})

ipcMain.handle('get-snippet-by-id', (_, id: string) => {
  return getSnippetById(id)
})

ipcMain.handle('toggle-favorite', (_, id: string) => {
  toggleFavorite(id)
})

ipcMain.handle('toggle-pin', (_, id: string) => {
  togglePin(id)
})

ipcMain.handle('create-tag', (_, tag: Tag) => {
  createTag(tag)
})

ipcMain.handle('get-tags', () => {
  return getTags()
})

ipcMain.handle('delete-tag', (_, id: string) => {
  deleteTag(id)
})

ipcMain.handle('get-languages', () => {
  return getAllLanguages()
})
