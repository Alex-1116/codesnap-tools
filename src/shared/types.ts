export interface CodeSnippet {
  id: string
  title: string
  code: string
  language: string
  description: string
  tags: string[]
  isFavorite: boolean
  isPinned: boolean
  isDeleted: boolean
  createdAt: number
  updatedAt: number
}

export interface Tag {
  id: string
  name: string
  color: string
  createdAt: number
}

export interface SnippetFilter {
  language?: string
  tags?: string[]
  isFavorite?: boolean
  searchQuery?: string
  includeDeleted?: boolean
}

export type ViewMode = 'grid' | 'list'

export const SUPPORTED_LANGUAGES = [
  { id: 'javascript', name: 'JavaScript', extension: 'js' },
  { id: 'typescript', name: 'TypeScript', extension: 'ts' },
  { id: 'python', name: 'Python', extension: 'py' },
  { id: 'java', name: 'Java', extension: 'java' },
  { id: 'go', name: 'Go', extension: 'go' },
  { id: 'html', name: 'HTML', extension: 'html' },
  { id: 'css', name: 'CSS', extension: 'css' },
  { id: 'sql', name: 'SQL', extension: 'sql' },
  { id: 'json', name: 'JSON', extension: 'json' },
  { id: 'markdown', name: 'Markdown', extension: 'md' },
  { id: 'rust', name: 'Rust', extension: 'rs' },
  { id: 'cpp', name: 'C++', extension: 'cpp' },
  { id: 'c', name: 'C', extension: 'c' },
  { id: 'php', name: 'PHP', extension: 'php' },
  { id: 'ruby', name: 'Ruby', extension: 'rb' },
  { id: 'shell', name: 'Shell', extension: 'sh' },
  { id: 'yaml', name: 'YAML', extension: 'yaml' },
  { id: 'xml', name: 'XML', extension: 'xml' }
] as const

export type SupportedLanguage = typeof SUPPORTED_LANGUAGES[number]['id']
