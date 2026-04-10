import { Star, Copy, Edit2, Trash2, Code, Pin } from 'lucide-react'
import { CodeSnippet, ViewMode } from '../../../shared/types'
import '../styles/SnippetList.css'

interface SnippetListProps {
  snippets: CodeSnippet[]
  viewMode: ViewMode
  onEdit: (snippet: CodeSnippet) => void
  onDelete: (id: string) => void
  onToggleFavorite: (id: string) => void
  onTogglePin: (id: string) => void
}

export function SnippetList({ snippets, viewMode, onEdit, onDelete, onToggleFavorite, onTogglePin }: SnippetListProps) {
  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  if (snippets.length === 0) {
    return (
      <div className="snippet-list empty">
        <div className="empty-state">
          <Code size={48} />
          <p>暂无代码片段</p>
          <span>点击左侧"新建片段"开始创建</span>
        </div>
      </div>
    )
  }

  return (
    <div className={`snippet-list ${viewMode}`}>
      {snippets.map(snippet => (
        <div key={snippet.id} className={`snippet-card ${snippet.isPinned ? 'pinned' : ''}`}>
          <div className="snippet-header">
            <div className="snippet-info">
              <h3 className="snippet-title">{snippet.title}</h3>
              <span className="snippet-language">{snippet.language}</span>
            </div>
            <div className="snippet-actions-header">
              <button
                className={`pin-btn ${snippet.isPinned ? 'active' : ''}`}
                onClick={() => onTogglePin(snippet.id)}
                title={snippet.isPinned ? '取消置顶' : '置顶'}
              >
                <Pin size={16} fill={snippet.isPinned ? 'currentColor' : 'none'} />
              </button>
              <button
                className={`favorite-btn ${snippet.isFavorite ? 'active' : ''}`}
                onClick={() => onToggleFavorite(snippet.id)}
                title="收藏"
              >
                <Star size={16} fill={snippet.isFavorite ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>
          
          <div className="snippet-code-preview">
            <pre><code>{snippet.code.slice(0, 200)}{snippet.code.length > 200 ? '...' : ''}</code></pre>
          </div>

          {snippet.description && (
            <p className="snippet-description">{snippet.description}</p>
          )}

          {snippet.tags.length > 0 && (
            <div className="snippet-tags">
              {snippet.tags.map(tag => (
                <span key={tag} className="tag">{tag}</span>
              ))}
            </div>
          )}

          <div className="snippet-actions">
            <button className="action-btn" onClick={() => handleCopy(snippet.code)} title="复制代码">
              <Copy size={14} />
            </button>
            <button className="action-btn" onClick={() => onEdit(snippet)} title="编辑">
              <Edit2 size={14} />
            </button>
            <button className="action-btn delete" onClick={() => onDelete(snippet.id)} title="删除">
              <Trash2 size={14} />
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
