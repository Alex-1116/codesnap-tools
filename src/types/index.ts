export interface Snippet {
  id: string
  title: string
  content: string
  language: string
  description: string
  tags: string[]
  isFavorite: boolean
  isPinned: boolean
  isDeleted: boolean
  createdAt: number
  updatedAt: number
}

export interface AppState {
  snippets: Snippet[]
  tags: string[]
  viewMode: 'list' | 'card'
  selectedLanguage: string | null
  selectedTags: string[]
  searchQuery: string
  showFavoritesOnly: boolean
  showDeleted: boolean
}

export const LANGUAGES = [
  'javascript',
  'typescript',
  'python',
  'java',
  'go',
  'html',
  'css',
  'sql',
  'json',
  'markdown',
  'bash',
  'rust',
  'c',
  'cpp',
  'php',
  'ruby',
  'swift',
  'kotlin'
] as const
