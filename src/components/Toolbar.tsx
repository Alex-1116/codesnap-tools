import { useApp } from '../context/AppContext'

interface ToolbarProps {
  onCreateNew: () => void
}

export function Toolbar({ onCreateNew }: ToolbarProps) {
  const { viewMode, searchQuery, dispatch, filteredSnippets } = useApp()

  return (
    <header className="toolbar">
      <div className="toolbar-left">
        <h1>CodeSnap Tools</h1>
        <span className="snippet-count">共 {filteredSnippets.length} 个片段</span>
      </div>
      
      <div className="toolbar-center">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            type="text"
            placeholder="搜索标题、代码、描述..."
            value={searchQuery}
            onChange={(e) => dispatch({ type: 'SET_SEARCH', payload: e.target.value })}
          />
        </div>
      </div>
      
      <div className="toolbar-right">
        <div className="view-toggle">
          <button
            className={`view-btn ${viewMode === 'card' ? 'active' : ''}`}
            onClick={() => dispatch({ type: 'SET_VIEW_MODE', payload: 'card' })}
          >
            ▦ 卡片
          </button>
          <button
            className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => dispatch({ type: 'SET_VIEW_MODE', payload: 'list' })}
          >
            ☰ 列表
          </button>
        </div>
        <button className="btn-primary create-btn" onClick={onCreateNew}>
          + 新建片段
        </button>
      </div>
    </header>
  )
}
