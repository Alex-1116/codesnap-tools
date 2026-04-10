import { useApp } from '../context/AppContext'
import { LANGUAGES } from '../types'

export function Sidebar() {
  const {
    tags,
    selectedLanguage,
    selectedTags,
    showFavoritesOnly,
    showDeleted,
    dispatch
  } = useApp()

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      dispatch({ type: 'SET_TAGS', payload: selectedTags.filter(t => t !== tag) })
    } else {
      dispatch({ type: 'SET_TAGS', payload: [...selectedTags, tag] })
    }
  }

  const languageCounts: Record<string, number> = {}
  LANGUAGES.forEach(lang => {
    languageCounts[lang] = 0
  })

  return (
    <aside className="sidebar">
      <div className="sidebar-section">
        <h3>快速访问</h3>
        <button
          className={`sidebar-btn ${showFavoritesOnly ? 'active' : ''}`}
          onClick={() => dispatch({ type: 'TOGGLE_FAVORITES' })}
        >
          ★ 我的收藏
        </button>
        <button
          className={`sidebar-btn ${showDeleted ? 'active' : ''}`}
          onClick={() => dispatch({ type: 'TOGGLE_TRASH' })}
        >
          🗑️ 回收站
        </button>
      </div>

      <div className="sidebar-section">
        <h3>按语言筛选</h3>
        <div className="language-list">
          <button
            className={`lang-btn ${selectedLanguage === null ? 'active' : ''}`}
            onClick={() => dispatch({ type: 'SET_LANGUAGE', payload: null })}
          >
            全部语言
          </button>
          {LANGUAGES.slice(0, 12).map(lang => (
            <button
              key={lang}
              className={`lang-btn ${selectedLanguage === lang ? 'active' : ''}`}
              onClick={() => dispatch({ type: 'SET_LANGUAGE', payload: lang })}
            >
              {lang}
            </button>
          ))}
        </div>
      </div>

      <div className="sidebar-section">
        <h3>按标签筛选</h3>
        {tags.length === 0 ? (
          <p className="empty-text">暂无标签</p>
        ) : (
          <div className="tag-filter-list">
            {tags.map(tag => (
              <button
                key={tag}
                className={`tag-filter-btn ${selectedTags.includes(tag) ? 'active' : ''}`}
                onClick={() => toggleTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        )}
      </div>
    </aside>
  )
}
