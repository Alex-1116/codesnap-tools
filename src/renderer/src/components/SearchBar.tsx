import { Search, Grid3X3, List } from 'lucide-react'
import { ViewMode } from '../../../shared/types'
import '../styles/SearchBar.css'

interface SearchBarProps {
  onSearch: (query: string) => void
  viewMode: ViewMode
  onViewModeChange: (mode: ViewMode) => void
}

export function SearchBar({ onSearch, viewMode, onViewModeChange }: SearchBarProps) {
  return (
    <div className="search-bar">
      <div className="search-input-wrapper">
        <Search size={18} className="search-icon" />
        <input
          type="text"
          placeholder="搜索代码片段..."
          className="search-input"
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => onSearch(e.target.value)}
        />
      </div>
      <div className="view-mode-toggle">
        <button
          className={`view-mode-btn ${viewMode === 'grid' ? 'active' : ''}`}
          onClick={() => onViewModeChange('grid')}
          title="网格视图"
        >
          <Grid3X3 size={18} />
        </button>
        <button
          className={`view-mode-btn ${viewMode === 'list' ? 'active' : ''}`}
          onClick={() => onViewModeChange('list')}
          title="列表视图"
        >
          <List size={18} />
        </button>
      </div>
    </div>
  )
}
