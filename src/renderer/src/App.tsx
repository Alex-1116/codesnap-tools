import { useState, useEffect, useCallback } from 'react'
import { Sidebar } from './components/Sidebar'
import { SnippetList } from './components/SnippetList'
import { SnippetEditor } from './components/SnippetEditor'
import { SearchBar } from './components/SearchBar'
import { TitleBar } from './components/TitleBar'
import { CodeSnippet, Tag, ViewMode, SnippetFilter } from '../../shared/types'
import './styles/App.css'

function App() {
  const [snippets, setSnippets] = useState<CodeSnippet[]>([])
  const [tags, setTags] = useState<Tag[]>([])
  const [selectedSnippet, setSelectedSnippet] = useState<CodeSnippet | null>(null)
  const [viewMode, setViewMode] = useState<ViewMode>('grid')
  const [filter, setFilter] = useState<SnippetFilter>({})
  const [isEditorOpen, setIsEditorOpen] = useState(false)
  const [languages, setLanguages] = useState<string[]>([])

  const loadSnippets = useCallback(async () => {
    const data = await window.electronAPI.snippets.getAll(filter)
    setSnippets(data)
  }, [filter])

  const loadTags = useCallback(async () => {
    const data = await window.electronAPI.tags.getAll()
    setTags(data)
  }, [])

  const loadLanguages = useCallback(async () => {
    const data = await window.electronAPI.languages.getAll()
    setLanguages(data)
  }, [])

  useEffect(() => {
    loadSnippets()
  }, [loadSnippets])

  useEffect(() => {
    loadTags()
    loadLanguages()
  }, [loadTags, loadLanguages])

  const handleCreateSnippet = () => {
    setSelectedSnippet(null)
    setIsEditorOpen(true)
  }

  const handleEditSnippet = (snippet: CodeSnippet) => {
    setSelectedSnippet(snippet)
    setIsEditorOpen(true)
  }

  const handleSaveSnippet = async (snippet: CodeSnippet) => {
    if (selectedSnippet) {
      await window.electronAPI.snippets.update(snippet)
    } else {
      await window.electronAPI.snippets.create(snippet)
    }
    setIsEditorOpen(false)
    loadSnippets()
    loadLanguages()
  }

  const handleDeleteSnippet = async (id: string) => {
    await window.electronAPI.snippets.delete(id, true)
    loadSnippets()
  }

  const handleToggleFavorite = async (id: string) => {
    await window.electronAPI.snippets.toggleFavorite(id)
    loadSnippets()
  }

  const handleTogglePin = async (id: string) => {
    await window.electronAPI.snippets.togglePin(id)
    loadSnippets()
  }

  const handleSearch = (query: string) => {
    setFilter(prev => ({ ...prev, searchQuery: query }))
  }

  const handleLanguageFilter = (language: string | undefined) => {
    setFilter(prev => ({ ...prev, language }))
  }

  const handleTagFilter = (tags: string[] | undefined) => {
    setFilter(prev => ({ ...prev, tags }))
  }

  const handleFavoriteFilter = (isFavorite: boolean | undefined) => {
    setFilter(prev => ({
      ...prev,
      isFavorite,
      language: isFavorite !== undefined ? undefined : prev.language,
      tags: isFavorite !== undefined ? undefined : prev.tags
    }))
  }

  return (
    <div className="app">
      <TitleBar />
      <div className="app-container">
        <Sidebar
          languages={languages}
          tags={tags}
          selectedLanguage={filter.language}
          selectedTags={filter.tags}
          showFavorites={filter.isFavorite}
          onLanguageSelect={handleLanguageFilter}
          onTagSelect={handleTagFilter}
          onFavoriteToggle={handleFavoriteFilter}
          onCreateSnippet={handleCreateSnippet}
        />
        <div className="main-content">
          <SearchBar
            onSearch={handleSearch}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
          />
          <SnippetList
            snippets={snippets}
            viewMode={viewMode}
            onEdit={handleEditSnippet}
            onDelete={handleDeleteSnippet}
            onToggleFavorite={handleToggleFavorite}
            onTogglePin={handleTogglePin}
          />
        </div>
      </div>
      {isEditorOpen && (
        <SnippetEditor
          snippet={selectedSnippet}
          tags={tags}
          onSave={handleSaveSnippet}
          onClose={() => setIsEditorOpen(false)}
        />
      )}
    </div>
  )
}

export default App