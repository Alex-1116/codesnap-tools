import initSqlJs from 'sql.js'
import { CodeSnippet, Tag } from '../shared/types'
import { join } from 'path'
import { app } from 'electron'
import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'fs'

let db: initSqlJs.Database | null = null
let SQL: initSqlJs.SqlJsStatic | null = null

const DB_FILE_NAME = 'codesnap.db'

export async function initDatabase(): Promise<void> {
  SQL = await initSqlJs()
  
  const userDataPath = app.getPath('userData')
  const dbPath = join(userDataPath, DB_FILE_NAME)
  
  if (existsSync(dbPath)) {
    const data = readFileSync(dbPath)
    db = new SQL.Database(data)
  } else {
    db = new SQL.Database()
    createTables()
    saveDatabase()
  }
}

function createTables(): void {
  if (!db) return

  db.run(`
    CREATE TABLE IF NOT EXISTS snippets (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      code TEXT NOT NULL,
      language TEXT NOT NULL,
      description TEXT,
      tags TEXT,
      isFavorite INTEGER DEFAULT 0,
      isPinned INTEGER DEFAULT 0,
      isDeleted INTEGER DEFAULT 0,
      createdAt INTEGER NOT NULL,
      updatedAt INTEGER NOT NULL
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS tags (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      color TEXT,
      createdAt INTEGER NOT NULL
    )
  `)

  db.run(`
    CREATE INDEX IF NOT EXISTS idx_snippets_language ON snippets(language)
  `)
  
  db.run(`
    CREATE INDEX IF NOT EXISTS idx_snippets_favorite ON snippets(isFavorite)
  `)

  db.run(`
    CREATE INDEX IF NOT EXISTS idx_snippets_pinned ON snippets(isPinned)
  `)

  db.run(`
    CREATE INDEX IF NOT EXISTS idx_snippets_deleted ON snippets(isDeleted)
  `)
}

export function saveDatabase(): void {
  if (!db) return
  
  const userDataPath = app.getPath('userData')
  if (!existsSync(userDataPath)) {
    mkdirSync(userDataPath, { recursive: true })
  }
  
  const dbPath = join(userDataPath, DB_FILE_NAME)
  const data = db.export()
  writeFileSync(dbPath, Buffer.from(data))
}

export function createSnippet(snippet: CodeSnippet): void {
  if (!db) throw new Error('Database not initialized')

  const stmt = db.prepare(`
    INSERT INTO snippets (id, title, code, language, description, tags, isFavorite, isPinned, isDeleted, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `)

  stmt.run([
    snippet.id,
    snippet.title,
    snippet.code,
    snippet.language,
    snippet.description,
    JSON.stringify(snippet.tags),
    snippet.isFavorite ? 1 : 0,
    snippet.isPinned ? 1 : 0,
    snippet.isDeleted ? 1 : 0,
    snippet.createdAt,
    snippet.updatedAt
  ])

  stmt.free()
  saveDatabase()
}

export function updateSnippet(snippet: CodeSnippet): void {
  if (!db) throw new Error('Database not initialized')

  const stmt = db.prepare(`
    UPDATE snippets 
    SET title = ?, code = ?, language = ?, description = ?, tags = ?, 
        isFavorite = ?, isPinned = ?, isDeleted = ?, updatedAt = ?
    WHERE id = ?
  `)

  stmt.run([
    snippet.title,
    snippet.code,
    snippet.language,
    snippet.description,
    JSON.stringify(snippet.tags),
    snippet.isFavorite ? 1 : 0,
    snippet.isPinned ? 1 : 0,
    snippet.isDeleted ? 1 : 0,
    snippet.updatedAt,
    snippet.id
  ])

  stmt.free()
  saveDatabase()
}

export function deleteSnippet(id: string, softDelete: boolean = true): void {
  if (!db) throw new Error('Database not initialized')

  if (softDelete) {
    const stmt = db.prepare(`
      UPDATE snippets SET isDeleted = 1, updatedAt = ? WHERE id = ?
    `)
    stmt.run([Date.now(), id])
    stmt.free()
  } else {
    const stmt = db.prepare(`DELETE FROM snippets WHERE id = ?`)
    stmt.run([id])
    stmt.free()
  }

  saveDatabase()
}

export function restoreSnippet(id: string): void {
  if (!db) throw new Error('Database not initialized')

  const stmt = db.prepare(`
    UPDATE snippets SET isDeleted = 0, updatedAt = ? WHERE id = ?
  `)
  stmt.run([Date.now(), id])
  stmt.free()
  saveDatabase()
}

export function getSnippets(
  filter?: {
    language?: string
    tags?: string[]
    isFavorite?: boolean
    searchQuery?: string
    includeDeleted?: boolean
  }
): CodeSnippet[] {
  if (!db) throw new Error('Database not initialized')

  let query = 'SELECT * FROM snippets WHERE 1=1'
  const params: (string | number)[] = []

  if (!filter?.includeDeleted) {
    query += ' AND isDeleted = 0'
  }

  if (filter?.language) {
    query += ' AND language = ?'
    params.push(filter.language)
  }

  if (filter?.isFavorite !== undefined) {
    query += ' AND isFavorite = ?'
    params.push(filter.isFavorite ? 1 : 0)
  }

  if (filter?.searchQuery) {
    query += ' AND (title LIKE ? OR code LIKE ? OR description LIKE ?)'
    const searchPattern = `%${filter.searchQuery}%`
    params.push(searchPattern, searchPattern, searchPattern)
  }

  query += ' ORDER BY isPinned DESC, isFavorite DESC, updatedAt DESC'

  const stmt = db.prepare(query)
  
  const snippets: CodeSnippet[] = []
  while (stmt.step()) {
    const row = stmt.getAsObject() as Record<string, unknown>
    snippets.push(rowToSnippet(row))
  }
  
  stmt.free()

  if (filter?.tags && filter.tags.length > 0) {
    return snippets.filter(snippet => 
      filter.tags!.some(tag => snippet.tags.includes(tag))
    )
  }

  return snippets
}

export function getSnippetById(id: string): CodeSnippet | null {
  if (!db) throw new Error('Database not initialized')

  const stmt = db.prepare('SELECT * FROM snippets WHERE id = ?')
  stmt.bind([id])

  if (stmt.step()) {
    const row = stmt.getAsObject() as Record<string, unknown>
    stmt.free()
    return rowToSnippet(row)
  }

  stmt.free()
  return null
}

export function toggleFavorite(id: string): void {
  if (!db) throw new Error('Database not initialized')

  const stmt = db.prepare(`
    UPDATE snippets SET isFavorite = CASE WHEN isFavorite = 1 THEN 0 ELSE 1 END, updatedAt = ? WHERE id = ?
  `)
  stmt.run([Date.now(), id])
  stmt.free()
  saveDatabase()
}

export function togglePin(id: string): void {
  if (!db) throw new Error('Database not initialized')

  const stmt = db.prepare(`
    UPDATE snippets SET isPinned = CASE WHEN isPinned = 1 THEN 0 ELSE 1 END, updatedAt = ? WHERE id = ?
  `)
  stmt.run([Date.now(), id])
  stmt.free()
  saveDatabase()
}

export function createTag(tag: Tag): void {
  if (!db) throw new Error('Database not initialized')

  const stmt = db.prepare(`
    INSERT INTO tags (id, name, color, createdAt) VALUES (?, ?, ?, ?)
  `)
  stmt.run([tag.id, tag.name, tag.color, tag.createdAt])
  stmt.free()
  saveDatabase()
}

export function getTags(): Tag[] {
  if (!db) throw new Error('Database not initialized')

  const stmt = db.prepare('SELECT * FROM tags ORDER BY name')
  const tags: Tag[] = []

  while (stmt.step()) {
    const row = stmt.getAsObject() as Record<string, unknown>
    tags.push({
      id: String(row.id),
      name: String(row.name),
      color: String(row.color),
      createdAt: Number(row.createdAt)
    })
  }

  stmt.free()
  return tags
}

export function deleteTag(id: string): void {
  if (!db) throw new Error('Database not initialized')

  const stmt = db.prepare('DELETE FROM tags WHERE id = ?')
  stmt.run([id])
  stmt.free()
  saveDatabase()
}

function rowToSnippet(row: Record<string, unknown>): CodeSnippet {
  return {
    id: String(row.id),
    title: String(row.title),
    code: String(row.code),
    language: String(row.language),
    description: String(row.description || ''),
    tags: JSON.parse(String(row.tags || '[]')),
    isFavorite: Boolean(row.isFavorite),
    isPinned: Boolean(row.isPinned),
    isDeleted: Boolean(row.isDeleted),
    createdAt: Number(row.createdAt),
    updatedAt: Number(row.updatedAt)
  }
}

export function getAllLanguages(): string[] {
  if (!db) throw new Error('Database not initialized')

  const stmt = db.prepare('SELECT DISTINCT language FROM snippets WHERE isDeleted = 0 ORDER BY language')
  const languages: string[] = []

  while (stmt.step()) {
    const row = stmt.getAsObject() as Record<string, unknown>
    languages.push(String(row.language))
  }

  stmt.free()
  return languages
}
