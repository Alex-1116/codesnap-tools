import { Snippet } from '../types'
import { CodeEditor } from './CodeEditor'

interface SnippetDetailProps {
  snippet: Snippet
  onClose: () => void
  onEdit: () => void
  onCopy: () => void
  onToggleFavorite: () => void
  onTogglePin: () => void
  onDelete: () => void
  onRestore?: () => void
}

export function SnippetDetail({
  snippet,
  onClose,
  onEdit,
  onCopy,
  onToggleFavorite,
  onTogglePin,
  onDelete,
  onRestore
}: SnippetDetailProps) {
  return (
    <div className="modal-overlay">
      <div className="modal-content snippet-detail">
        <div className="detail-header">
          <div className="detail-title-row">
            <h2>{snippet.title}</h2>
            <button className="close-btn" onClick={onClose}>×</button>
          </div>
          <div className="detail-meta">
            <span className="language-badge large">{snippet.language}</span>
            {!snippet.isDeleted && (
              <button
                className={`pin-btn-detail ${snippet.isPinned ? 'active' : ''}`}
                onClick={onTogglePin}
              >
                {snippet.isPinned ? '📌 已置顶' : '📌 置顶'}
              </button>
            )}
            <button
              className={`favorite-btn ${snippet.isFavorite ? 'active' : ''}`}
              onClick={onToggleFavorite}
            >
              {snippet.isFavorite ? '★ 已收藏' : '☆ 收藏'}
            </button>
          </div>
          {snippet.description && (
            <p className="detail-description">{snippet.description}</p>
          )}
          <div className="detail-tags">
            {snippet.tags.map(tag => (
              <span key={tag} className="tag">{tag}</span>
            ))}
          </div>
          <p className="detail-date">
            创建于 {new Date(snippet.createdAt).toLocaleString('zh-CN')}
          </p>
        </div>

        <div className="detail-code">
          <CodeEditor
            value={snippet.content}
            language={snippet.language}
            onChange={() => {}}
            height="350px"
          />
        </div>

        <div className="detail-actions">
          <button className="btn-secondary" onClick={onClose}>
            关闭
          </button>
          {snippet.isDeleted ? (
            <button className="btn-secondary" onClick={onRestore}>
              恢复
            </button>
          ) : (
            <>
              <button className="btn-secondary" onClick={onEdit}>
                编辑
              </button>
              <button className="btn-primary" onClick={onCopy}>
                📋 复制代码
              </button>
            </>
          )}
          <button className="btn-danger" onClick={onDelete}>
            {snippet.isDeleted ? '永久删除' : '移至回收站'}
          </button>
        </div>
      </div>
    </div>
  )
}
