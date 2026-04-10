import { Snippet } from '../types'

interface SnippetCardProps {
  snippet: Snippet
  onSelect: (snippet: Snippet) => void
  onCopy: (snippet: Snippet) => void
  onToggleFavorite: (id: string) => void
  onTogglePin: (id: string) => void
  onDelete: (id: string) => void
  viewMode: 'card' | 'list'
}

export function SnippetCard({ snippet, onSelect, onCopy, onToggleFavorite, onTogglePin, onDelete, viewMode }: SnippetCardProps) {
  const previewContent = snippet.content.slice(0, 150) + (snippet.content.length > 150 ? '...' : '')

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation()
    onCopy(snippet)
  }

  const handleFavorite = (e: React.MouseEvent) => {
    e.stopPropagation()
    onToggleFavorite(snippet.id)
  }

  const handlePin = (e: React.MouseEvent) => {
    e.stopPropagation()
    onTogglePin(snippet.id)
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    onDelete(snippet.id)
  }

  if (viewMode === 'list') {
    return (
      <div className={`snippet-list-item ${snippet.isPinned ? 'pinned' : ''}`} onClick={() => onSelect(snippet)}>
        <div className="list-item-main">
          <div className="list-item-header">
            <span className={`pin-badge ${snippet.isPinned ? 'active' : ''}`} onClick={handlePin} title={snippet.isPinned ? '取消置顶' : '置顶'}>
              📌
            </span>
            <span className={`favorite-badge ${snippet.isFavorite ? 'active' : ''}`} onClick={handleFavorite}>
              ★
            </span>
            <h4>{snippet.title}</h4>
            <span className="language-tag">{snippet.language}</span>
          </div>
          <p className="list-item-description">{snippet.description || '暂无描述'}</p>
          <div className="list-item-tags">
            {snippet.tags.map(tag => (
              <span key={tag} className="tag-small">{tag}</span>
            ))}
          </div>
        </div>
        <div className="list-item-actions">
          <button className="icon-btn" onClick={handleCopy} title="复制代码">📋</button>
          {!snippet.isDeleted && (
            <button className="icon-btn" onClick={handlePin} title={snippet.isPinned ? '取消置顶' : '置顶'}>📌</button>
          )}
          {snippet.isDeleted ? (
            <button className="icon-btn delete" onClick={handleDelete} title="永久删除">🗑️</button>
          ) : (
            <button className="icon-btn delete" onClick={handleDelete} title="移至回收站">🗑️</button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className={`snippet-card ${snippet.isPinned ? 'pinned' : ''}`} onClick={() => onSelect(snippet)}>
      <div className="card-header">
        <div className="card-title-row">
          <button 
            className={`pin-btn ${snippet.isPinned ? 'active' : ''}`} 
            onClick={handlePin}
            title={snippet.isPinned ? '取消置顶' : '置顶'}
          >
            📌
          </button>
          <button 
            className={`favorite-btn ${snippet.isFavorite ? 'active' : ''}`} 
            onClick={handleFavorite}
          >
            ★
          </button>
          <h3>{snippet.title}</h3>
        </div>
        <span className="language-badge">{snippet.language}</span>
      </div>
      
      <p className="card-description">{snippet.description || '暂无描述'}</p>
      
      <div className="card-preview">
        <pre><code>{previewContent}</code></pre>
      </div>
      
      <div className="card-tags">
        {snippet.tags.map(tag => (
          <span key={tag} className="tag">{tag}</span>
        ))}
      </div>
      
      <div className="card-actions">
        <button className="copy-btn" onClick={handleCopy}>
          📋 复制代码
        </button>
        {!snippet.isDeleted && (
          <button className={`pin-btn-small ${snippet.isPinned ? 'active' : ''}`} onClick={handlePin}>
            {snippet.isPinned ? '取消置顶' : '置顶'}
          </button>
        )}
        <button className="delete-btn" onClick={handleDelete}>
          删除
        </button>
      </div>
    </div>
  )
}
