import { useState, useEffect } from 'react'
import { useApp } from './context/AppContext'
import { Toolbar } from './components/Toolbar'
import { Sidebar } from './components/Sidebar'
import { SnippetCard } from './components/SnippetCard'
import { SnippetForm } from './components/SnippetForm'
import { SnippetDetail } from './components/SnippetDetail'
import * as store from './store/snippetStore'
import { Snippet } from './types'

function App() {
  const { viewMode, filteredSnippets, loadSnippets } = useApp()
  const [showForm, setShowForm] = useState(false)
  const [editingSnippet, setEditingSnippet] = useState<Snippet | null>(null)
  const [selectedSnippet, setSelectedSnippet] = useState<Snippet | null>(null)

  useEffect(() => {
    const cleanup = window.electronAPI.onNewSnippet(() => {
      setShowForm(true)
    })
    return cleanup
  }, [])

  const handleCopy = async (snippet: Snippet) => {
    try {
      await window.electronAPI.copyToClipboard(snippet.content)
    } catch (error) {
      console.error('Failed to copy:', error)
    }
  }

  const handleToggleFavorite = async (id: string) => {
    try {
      await store.toggleFavorite(id)
      await loadSnippets()
    } catch (error) {
      console.error('Failed to toggle favorite:', error)
    }
  }

  const handleTogglePin = async (id: string) => {
    try {
      await store.togglePin(id)
      await loadSnippets()
    } catch (error) {
      console.error('Failed to toggle pin:', error)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const snippet = filteredSnippets.find(s => s.id === id)
      if (snippet?.isDeleted) {
        await store.permanentlyDeleteSnippet(id)
      } else {
        await store.softDeleteSnippet(id)
      }
      await loadSnippets()
      setSelectedSnippet(null)
    } catch (error) {
      console.error('Failed to delete snippet:', error)
    }
  }

  const handleRestore = async (id: string) => {
    try {
      await store.restoreSnippet(id)
      await loadSnippets()
      setSelectedSnippet(null)
    } catch (error) {
      console.error('Failed to restore snippet:', error)
    }
  }

  const handleSave = async (data: any) => {
    try {
      if (editingSnippet) {
        await store.updateSnippet(editingSnippet.id, data)
      } else {
        await store.createSnippet(data)
      }
      await loadSnippets()
      setShowForm(false)
      setEditingSnippet(null)
    } catch (error) {
      console.error('Failed to save snippet:', error)
    }
  }

  const handleEdit = () => {
    setEditingSnippet(selectedSnippet)
    setSelectedSnippet(null)
    setShowForm(true)
  }

  return (
    <div className="app">
      <Toolbar onCreateNew={() => setShowForm(true)} />
      
      <div className="main-layout">
        <Sidebar />
        
        <main className="content">
          {filteredSnippets.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">💻</div>
              <h3>暂无代码片段</h3>
              <p>点击右上角"新建片段"开始创建你的第一个代码片段</p>
              <button className="btn-primary" onClick={() => setShowForm(true)}>
                创建第一个片段
              </button>
            </div>
          ) : (
            <div className={`snippets-grid ${viewMode}`}>
              {filteredSnippets.map(snippet => (
                <SnippetCard
                  key={snippet.id}
                  snippet={snippet}
                  onSelect={setSelectedSnippet}
                  onCopy={handleCopy}
                  onToggleFavorite={handleToggleFavorite}
                  onTogglePin={handleTogglePin}
                  onDelete={handleDelete}
                  viewMode={viewMode}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      {showForm && (
        <SnippetForm
          snippet={editingSnippet}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false)
            setEditingSnippet(null)
          }}
        />
      )}

      {selectedSnippet && (
        <SnippetDetail
          snippet={selectedSnippet}
          onClose={() => setSelectedSnippet(null)}
          onEdit={handleEdit}
          onCopy={() => handleCopy(selectedSnippet)}
          onToggleFavorite={() => handleToggleFavorite(selectedSnippet.id)}
          onTogglePin={() => handleTogglePin(selectedSnippet.id)}
          onDelete={() => handleDelete(selectedSnippet.id)}
          onRestore={() => handleRestore(selectedSnippet.id)}
        />
      )}
    </div>
  )
}

export default App
