import { Snippet } from '../types'

const STORAGE_KEY = 'codesnap-snippets'

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

function sortSnippets(snippets: Snippet[]): Snippet[] {
  return [...snippets].sort((a, b) => {
    if (a.isPinned !== b.isPinned) {
      return a.isPinned ? -1 : 1
    }
    return b.updatedAt - a.updatedAt
  })
}

export async function getSnippets(): Promise<Snippet[]> {
  const snippets = await window.electronAPI.store.get<Snippet[]>(STORAGE_KEY, [])
  return sortSnippets(snippets)
}

export async function saveSnippets(snippets: Snippet[]): Promise<void> {
  await window.electronAPI.store.set(STORAGE_KEY, sortSnippets(snippets))
}

export async function createSnippet(data: Omit<Snippet, 'id' | 'createdAt' | 'updatedAt' | 'isDeleted' | 'isPinned'>): Promise<Snippet> {
  const snippets = await getSnippets()
  const newSnippet: Snippet = {
    ...data,
    id: generateId(),
    isPinned: false,
    isDeleted: false,
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
  await saveSnippets([newSnippet, ...snippets])
  return newSnippet
}

export async function updateSnippet(id: string, data: Partial<Snippet>): Promise<Snippet | null> {
  const snippets = await getSnippets()
  const index = snippets.findIndex(s => s.id === id)
  if (index === -1) return null
  
  snippets[index] = {
    ...snippets[index],
    ...data,
    updatedAt: Date.now()
  }
  await saveSnippets(snippets)
  return snippets[index]
}

export async function softDeleteSnippet(id: string): Promise<void> {
  await updateSnippet(id, { isDeleted: true })
}

export async function restoreSnippet(id: string): Promise<void> {
  await updateSnippet(id, { isDeleted: false })
}

export async function permanentlyDeleteSnippet(id: string): Promise<void> {
  const snippets = await getSnippets()
  await saveSnippets(snippets.filter(s => s.id !== id))
}

export async function emptyTrash(): Promise<void> {
  const snippets = await getSnippets()
  await saveSnippets(snippets.filter(s => !s.isDeleted))
}

export async function toggleFavorite(id: string): Promise<void> {
  const snippets = await getSnippets()
  const snippet = snippets.find(s => s.id === id)
  if (snippet) {
    await updateSnippet(id, { isFavorite: !snippet.isFavorite })
  }
}

export async function togglePin(id: string): Promise<void> {
  const snippets = await getSnippets()
  const snippet = snippets.find(s => s.id === id)
  if (snippet) {
    await updateSnippet(id, { isPinned: !snippet.isPinned })
  }
}

export async function getAllTags(): Promise<string[]> {
  const snippets = await getSnippets()
  const tags = new Set<string>()
  snippets.forEach(s => s.tags.forEach(t => tags.add(t)))
  return Array.from(tags)
}
