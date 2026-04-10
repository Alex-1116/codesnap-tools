import { app, BrowserWindow, ipcMain, globalShortcut, Tray, Menu, nativeImage, clipboard } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import Database from 'better-sqlite3';

let mainWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let db: Database.Database | null = null;
let isQuitting = false;

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    show: false,
    frame: true,
    titleBarStyle: 'hiddenInset',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.on('close', (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow?.hide();
    }
  });
}

function initDatabase() {
  let dbPath: string;
  if (isDev) {
    const devDataPath = path.join(process.cwd(), 'data');
    if (!fs.existsSync(devDataPath)) {
      fs.mkdirSync(devDataPath, { recursive: true });
    }
    dbPath = path.join(devDataPath, 'codesnap.db');
  } else {
    const userDataPath = app.getPath('userData');
    if (!fs.existsSync(userDataPath)) {
      fs.mkdirSync(userDataPath, { recursive: true });
    }
    dbPath = path.join(userDataPath, 'codesnap.db');
  }
  console.log('Database path:', dbPath);
  db = new Database(dbPath);

  db.exec(`
    CREATE TABLE IF NOT EXISTS snippets (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      code TEXT NOT NULL,
      language TEXT NOT NULL,
      description TEXT,
      is_favorite INTEGER DEFAULT 0,
      is_pinned INTEGER DEFAULT 0,
      is_deleted INTEGER DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS tags (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS snippet_tags (
      snippet_id TEXT,
      tag_id TEXT,
      PRIMARY KEY (snippet_id, tag_id),
      FOREIGN KEY (snippet_id) REFERENCES snippets(id) ON DELETE CASCADE,
      FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_snippets_title ON snippets(title);
    CREATE INDEX IF NOT EXISTS idx_snippets_language ON snippets(language);
    CREATE INDEX IF NOT EXISTS idx_snippets_deleted ON snippets(is_deleted);
  `);

  try {
    db.exec('ALTER TABLE snippets ADD COLUMN is_pinned INTEGER DEFAULT 0');
  } catch {
    // Column already exists, ignore error
  }
}

function createTray() {
  const icon = nativeImage.createFromDataURL(
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAABHNCSVQICAgIfAhkiAAAAAlwSFlzAAAAdgAAAHYBTnsmCAAAABl0RVh0U29mdHdhcmUAd3d3Lmlua3NjYXBlLm9yZ5vuPBoAAABjSURBVDiNY/z//z8DJYCRkIKkwMVJMRkMwMDwmIwHGP8PzMRkMDD8H4D5fzAxGQxMjGf//z8zgAFmBhj+TzAzgAWYGRAQLGZiYGBg+D+QkYHh/0BGBgYGBkZGBoYFzAwMDH8G8f9nZmJkYGBgYPg/wIzAyMjEwMDwfyDHAwAAi0c4L8+2lHYAAAAASUVORK5CYII='
  );

  tray = new Tray(icon);

  const contextMenu = Menu.buildFromTemplate([
    {
      label: '显示窗口',
      click: () => {
        mainWindow?.show();
        mainWindow?.focus();
      }
    },
    {
      label: '新建片段',
      click: () => {
        mainWindow?.show();
        mainWindow?.webContents.send('new-snippet');
      }
    },
    { type: 'separator' },
    {
      label: '退出',
      click: () => {
        isQuitting = true;
        app.quit();
      }
    }
  ]);

  tray.setToolTip('CodeSnap Tools');
  tray.setContextMenu(contextMenu);

  tray.on('double-click', () => {
    mainWindow?.show();
    mainWindow?.focus();
  });
}

function setupIpcHandlers() {
  ipcMain.handle('get-snippets', (_, filters: { language?: string; search?: string; showDeleted?: boolean }) => {
    if (!db) return [];

    let query = `
      SELECT DISTINCT s.* FROM snippets s
      LEFT JOIN snippet_tags st ON s.id = st.snippet_id
      LEFT JOIN tags t ON st.tag_id = t.id
      WHERE 1=1
    `;
    const params: (string | number)[] = [];

    if (!filters.showDeleted) {
      query += ' AND s.is_deleted = 0';
    }

    if (filters.language) {
      query += ' AND s.language = ?';
      params.push(filters.language);
    }

    if (filters.search) {
      query += ' AND (s.title LIKE ? OR s.code LIKE ? OR s.description LIKE ? OR t.name LIKE ?)';
      const searchPattern = `%${filters.search}%`;
      params.push(searchPattern, searchPattern, searchPattern, searchPattern);
    }

    query += ' ORDER BY s.is_pinned DESC, s.is_favorite DESC, s.updated_at DESC';

    const stmt = db.prepare(query);
    return stmt.all(...params);
  });

  ipcMain.handle('get-snippet', (_, id: string) => {
    if (!db) return null;

    const snippet = db.prepare('SELECT * FROM snippets WHERE id = ?').get(id);
    if (!snippet) return null;

    const tags = db
      .prepare(
        `SELECT t.* FROM tags t
         JOIN snippet_tags st ON t.id = st.tag_id
         WHERE st.snippet_id = ?`
      )
      .all(id);

    return { ...snippet, tags };
  });

  ipcMain.handle('create-snippet', (_, snippet: { id: string; title: string; code: string; language: string; description?: string; tags?: string[] }) => {
    if (!db) return null;

    const insertSnippet = db.prepare(`
      INSERT INTO snippets (id, title, code, language, description)
      VALUES (?, ?, ?, ?, ?)
    `);

    insertSnippet.run(snippet.id, snippet.title, snippet.code, snippet.language, snippet.description || null);

    if (snippet.tags && snippet.tags.length > 0) {
      const insertTag = db.prepare('INSERT OR IGNORE INTO tags (id, name) VALUES (?, ?)');
      const insertSnippetTag = db.prepare('INSERT INTO snippet_tags (snippet_id, tag_id) VALUES (?, ?)');

      for (const tagName of snippet.tags) {
        const tagId = `tag-${tagName}`;
        insertTag.run(tagId, tagName);
        insertSnippetTag.run(snippet.id, tagId);
      }
    }

    return { success: true };
  });

  ipcMain.handle('update-snippet', (_, snippet: { id: string; title?: string; code?: string; language?: string; description?: string; tags?: string[] }) => {
    if (!db) return null;

    const updates: string[] = [];
    const params: (string | null)[] = [];

    if (snippet.title !== undefined) {
      updates.push('title = ?');
      params.push(snippet.title);
    }
    if (snippet.code !== undefined) {
      updates.push('code = ?');
      params.push(snippet.code);
    }
    if (snippet.language !== undefined) {
      updates.push('language = ?');
      params.push(snippet.language);
    }
    if (snippet.description !== undefined) {
      updates.push('description = ?');
      params.push(snippet.description || null);
    }

    if (updates.length > 0) {
      updates.push('updated_at = CURRENT_TIMESTAMP');
      params.push(snippet.id);
      db.prepare(`UPDATE snippets SET ${updates.join(', ')} WHERE id = ?`).run(...params);
    }

    if (snippet.tags !== undefined) {
      db.prepare('DELETE FROM snippet_tags WHERE snippet_id = ?').run(snippet.id);

      if (snippet.tags.length > 0) {
        const insertTag = db.prepare('INSERT OR IGNORE INTO tags (id, name) VALUES (?, ?)');
        const insertSnippetTag = db.prepare('INSERT INTO snippet_tags (snippet_id, tag_id) VALUES (?, ?)');

        for (const tagName of snippet.tags) {
          const tagId = `tag-${tagName}`;
          insertTag.run(tagId, tagName);
          insertSnippetTag.run(snippet.id, tagId);
        }
      }
    }

    return { success: true };
  });

  ipcMain.handle('delete-snippet', (_, id: string) => {
    if (!db) return null;
    db.prepare('UPDATE snippets SET is_deleted = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(id);
    return { success: true };
  });

  ipcMain.handle('restore-snippet', (_, id: string) => {
    if (!db) return null;
    db.prepare('UPDATE snippets SET is_deleted = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(id);
    return { success: true };
  });

  ipcMain.handle('permanent-delete-snippet', (_, id: string) => {
    if (!db) return null;
    db.prepare('DELETE FROM snippets WHERE id = ?').run(id);
    return { success: true };
  });

  ipcMain.handle('toggle-favorite', (_, id: string) => {
    if (!db) return null;
    db.prepare('UPDATE snippets SET is_favorite = NOT is_favorite, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(id);
    return { success: true };
  });

  ipcMain.handle('toggle-pinned', (_, id: string) => {
    if (!db) return null;
    db.prepare('UPDATE snippets SET is_pinned = NOT is_pinned, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(id);
    return { success: true };
  });

  ipcMain.handle('get-languages', () => {
    if (!db) return [];
    return db.prepare('SELECT DISTINCT language FROM snippets WHERE is_deleted = 0 ORDER BY language').all() as { language: string }[];
  });

  ipcMain.handle('get-tags', () => {
    if (!db) return [];
    return db.prepare('SELECT * FROM tags ORDER BY name').all();
  });

  ipcMain.handle('copy-to-clipboard', (_, text: string) => {
    clipboard.writeText(text);
    return { success: true };
  });
}

app.whenReady().then(() => {
  initDatabase();
  createWindow();
  createTray();
  setupIpcHandlers();

  globalShortcut.register('CommandOrControl+Shift+S', () => {
    if (mainWindow?.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow?.show();
      mainWindow?.focus();
    }
  });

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

app.on('before-quit', () => {
  isQuitting = true;
  globalShortcut.unregisterAll();
  if (db) {
    db.close();
  }
});
