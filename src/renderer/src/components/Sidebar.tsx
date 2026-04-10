import { Plus, Star, Tag, Code } from 'lucide-react'
import { Tag as TagType } from '../../../shared/types'
import '../styles/Sidebar.css'

interface SidebarProps {
  languages: string[]
  tags: TagType[]
  selectedLanguage?: string
  selectedTags?: string[]
  showFavorites?: boolean
  onLanguageSelect: (language: string | undefined) => void
  onTagSelect: (tags: string[] | undefined) => void
  onFavoriteToggle: (showFavorites: boolean | undefined) => void
  onCreateSnippet: () => void
}

export function Sidebar({
  languages,
  tags,
  selectedLanguage,
  selectedTags,
  showFavorites,
  onLanguageSelect,
  onTagSelect,
  onFavoriteToggle,
  onCreateSnippet
}: SidebarProps) {
  return (
    <div className="sidebar">
      <button className="create-btn" onClick={onCreateSnippet}>
        <Plus size={18} />
        <span>新建片段</span>
      </button>

      <div className="sidebar-section">
        <h3>筛选</h3>
        <div className="filter-list">
          <button
            className={`filter-item ${showFavorites === true ? 'active' : ''}`}
            onClick={() => onFavoriteToggle(showFavorites === true ? undefined : true)}
          >
            <Star size={16} />
            <span>收藏</span>
          </button>
          <button
            className={`filter-item ${selectedLanguage === undefined && showFavorites === undefined ? 'active' : ''}`}
            onClick={() => {
              onLanguageSelect(undefined)
              onFavoriteToggle(undefined)
              onTagSelect(undefined)
            }}
          >
            <Code size={16} />
            <span>全部</span>
          </button>
        </div>
      </div>

      {languages.length > 0 && (
        <div className="sidebar-section">
          <h3>语言</h3>
          <div className="filter-list">
            {languages.map(lang => (
              <button
                key={lang}
                className={`filter-item ${selectedLanguage === lang ? 'active' : ''}`}
                onClick={() => onLanguageSelect(selectedLanguage === lang ? undefined : lang)}
              >
                <Code size={16} />
                <span>{lang}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {tags.length > 0 && (
        <div className="sidebar-section">
          <h3>标签</h3>
          <div className="tag-list">
            {tags.map(tag => (
              <button
                key={tag.id}
                className={`tag-item ${selectedTags?.includes(tag.name) ? 'active' : ''}`}
                onClick={() => {
                  const currentTags = selectedTags || []
                  const newTags = currentTags.includes(tag.name)
                    ? currentTags.filter(t => t !== tag.name)
                    : [...currentTags, tag.name]
                  onTagSelect(newTags.length > 0 ? newTags : undefined)
                }}
                style={{ '--tag-color': tag.color } as React.CSSProperties}
              >
                <Tag size={14} />
                <span>{tag.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
