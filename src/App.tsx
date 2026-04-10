import { useState, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import Editor, { loader } from '@monaco-editor/react';
import type { Snippet, Tag } from './types';

loader.config({
  paths: {
    vs: 'https://cdn.jsdelivr.net/npm/monaco-editor@0.50.0/min/vs'
  }
});

const LANGUAGES = [
  'javascript', 'typescript', 'python', 'java', 'go', 'rust',
  'html', 'css', 'sql', 'json', 'yaml', 'markdown',
  'c', 'cpp', 'csharp', 'php', 'ruby', 'swift', 'kotlin'
];

type ViewMode = 'card' | 'list';

function App() {
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [selectedSnippet, setSelectedSnippet] = useState<Snippet | null>(null);
  const [languages, setLanguages] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('');
  const [showTrash, setShowTrash] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('card');
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    code: '',
    language: 'javascript',
    description: '',
    tags: [] as string[]
  });
  const [tagInput, setTagInput] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<Snippet | null>(null);

  const loadSnippets = useCallback(async () => {
    const filters: { language?: string; search?: string; showDeleted?: boolean } = {};
    if (selectedLanguage) filters.language = selectedLanguage;
    if (searchQuery) filters.search = searchQuery;
    filters.showDeleted = showTrash;

    const data = await window.electronAPI.getSnippets(filters);
    setSnippets(data);
  }, [selectedLanguage, searchQuery, showTrash]);

  const loadLanguages = useCallback(async () => {
    const data = await window.electronAPI.getLanguages();
    setLanguages(data.map(l => l.language));
  }, []);

  useEffect(() => {
    loadSnippets();
    loadLanguages();
  }, [loadSnippets, loadLanguages]);

  const handleNewSnippet = useCallback(() => {
    setSelectedSnippet(null);
    setIsEditing(true);
    setEditForm({
      title: '',
      code: '',
      language: 'javascript',
      description: '',
      tags: []
    });
  }, []);

  useEffect(() => {
    const unsubscribe = window.electronAPI.onNewSnippet(() => {
      handleNewSnippet();
    });
    return unsubscribe;
  }, [handleNewSnippet]);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleSelectSnippet = async (snippet: Snippet) => {
    const fullSnippet = await window.electronAPI.getSnippet(snippet.id);
    if (fullSnippet) {
      setSelectedSnippet(fullSnippet);
      setIsEditing(false);
      setEditForm({
        title: fullSnippet.title,
        code: fullSnippet.code,
        language: fullSnippet.language,
        description: fullSnippet.description || '',
        tags: fullSnippet.tags?.map((t: Tag) => t.name) || []
      });
    }
  };

  const handleSave = async () => {
    if (!editForm.title.trim() || !editForm.code.trim()) {
      showToast('请填写标题和代码内容');
      return;
    }

    if (selectedSnippet) {
      await window.electronAPI.updateSnippet({
        id: selectedSnippet.id,
        title: editForm.title,
        code: editForm.code,
        language: editForm.language,
        description: editForm.description,
        tags: editForm.tags
      });
      showToast('片段已更新');
    } else {
      await window.electronAPI.createSnippet({
        id: uuidv4(),
        title: editForm.title,
        code: editForm.code,
        language: editForm.language,
        description: editForm.description,
        tags: editForm.tags
      });
      showToast('片段已创建');
    }

    setIsEditing(false);
    loadSnippets();
    loadLanguages();
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;

    if (showTrash) {
      await window.electronAPI.permanentDeleteSnippet(deleteConfirm.id);
      showToast('片段已永久删除');
    } else {
      await window.electronAPI.deleteSnippet(deleteConfirm.id);
      showToast('片段已移至回收站');
    }

    setDeleteConfirm(null);
    setSelectedSnippet(null);
    setIsEditing(false);
    loadSnippets();
  };

  const handleRestore = async (snippet: Snippet) => {
    await window.electronAPI.restoreSnippet(snippet.id);
    showToast('片段已恢复');
    loadSnippets();
  };

  const handleToggleFavorite = async (snippet: Snippet) => {
    await window.electronAPI.toggleFavorite(snippet.id);
    loadSnippets();
    if (selectedSnippet?.id === snippet.id) {
      const updated = await window.electronAPI.getSnippet(snippet.id);
      if (updated) setSelectedSnippet(updated);
    }
  };

  const handleTogglePinned = async (snippet: Snippet) => {
    await window.electronAPI.togglePinned(snippet.id);
    loadSnippets();
    if (selectedSnippet?.id === snippet.id) {
      const updated = await window.electronAPI.getSnippet(snippet.id);
      if (updated) setSelectedSnippet(updated);
    }
  };

  const handleCopy = async (code: string) => {
    await window.electronAPI.copyToClipboard(code);
    showToast('代码已复制到剪贴板');
  };

  const handleAddTag = () => {
    const tag = tagInput.trim().toLowerCase();
    if (tag && !editForm.tags.includes(tag)) {
      setEditForm(prev => ({ ...prev, tags: [...prev.tags, tag] }));
    }
    setTagInput('');
  };

  const handleRemoveTag = (tag: string) => {
    setEditForm(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }));
  };

  const handleTagKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddTag();
    }
  };

  const showToast = (message: string) => {
    setToast(message);
  };

  return (
    <div className="app-container">
      <div className="sidebar">
        <div className="sidebar-header">
          <h1>CodeSnap Tools</h1>
        </div>

        <div className="search-box">
          <input
            type="text"
            className="search-input"
            placeholder="搜索片段..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {!showTrash && (
          <div className="filter-section">
            <div className="filter-label">视图模式</div>
            <div className="view-toggle">
              <button
                className={`view-toggle-btn ${viewMode === 'card' ? 'active' : ''}`}
                onClick={() => setViewMode('card')}
              >
                卡片
              </button>
              <button
                className={`view-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
                onClick={() => setViewMode('list')}
              >
                列表
              </button>
            </div>
          </div>
        )}

        {!showTrash && languages.length > 0 && (
          <div className="filter-section">
            <div className="filter-label">语言筛选</div>
            <div className="language-list">
              <span
                className={`language-chip ${!selectedLanguage ? 'active' : ''}`}
                onClick={() => setSelectedLanguage('')}
              >
                全部
              </span>
              {languages.map(lang => (
                <span
                  key={lang}
                  className={`language-chip ${selectedLanguage === lang ? 'active' : ''}`}
                  onClick={() => setSelectedLanguage(lang)}
                >
                  {lang}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="snippet-list">
          {snippets.length === 0 ? (
            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-muted)' }}>
              {showTrash ? '回收站为空' : '暂无片段'}
            </div>
          ) : viewMode === 'card' ? (
            snippets.map(snippet => (
              <div
                key={snippet.id}
                className={`snippet-card ${selectedSnippet?.id === snippet.id ? 'selected' : ''}`}
                onClick={() => handleSelectSnippet(snippet)}
              >
                <div className="snippet-card-header">
                  <span className="snippet-title">
                    {snippet.is_pinned ? <span style={{ marginRight: '4px' }}>📌</span> : null}
                    {snippet.title}
                  </span>
                  {snippet.is_favorite ? <span className="snippet-favorite">★</span> : null}
                </div>
                <div className="snippet-meta">
                  <span className="snippet-language">{snippet.language}</span>
                  <span>{new Date(snippet.updated_at).toLocaleDateString()}</span>
                </div>
              </div>
            ))
          ) : (
            snippets.map(snippet => (
              <div
                key={snippet.id}
                className={`snippet-list-item ${selectedSnippet?.id === snippet.id ? 'selected' : ''}`}
                onClick={() => handleSelectSnippet(snippet)}
              >
                <span className="snippet-list-item-title">
                  {snippet.is_pinned ? <span style={{ marginRight: '4px' }}>📌</span> : null}
                  {snippet.title}
                </span>
                <span className="snippet-list-item-language">{snippet.language}</span>
                {snippet.is_favorite ? <span style={{ color: 'var(--favorite)', marginLeft: '8px' }}>★</span> : null}
              </div>
            ))
          )}
        </div>

        <div className="sidebar-footer">
          <button
            className={`btn btn-secondary ${showTrash ? '' : ''}`}
            onClick={() => {
              setShowTrash(!showTrash);
              setSelectedSnippet(null);
              setIsEditing(false);
            }}
          >
            {showTrash ? '返回列表' : '回收站'}
          </button>
          {!showTrash && (
            <button className="btn" onClick={handleNewSnippet}>
              + 新建
            </button>
          )}
        </div>
      </div>

      <div className="main-content">
        {showTrash ? (
          <>
            <div className="trash-header">
              <span className="trash-title">回收站 ({snippets.length})</span>
            </div>
            {selectedSnippet ? (
              <div className="editor-container">
                <div className="toolbar">
                  <div className="toolbar-left">
                    <span style={{ color: 'var(--text-primary)' }}>{selectedSnippet.title}</span>
                  </div>
                  <div className="toolbar-right">
                    <button className="btn btn-secondary" onClick={() => handleRestore(selectedSnippet)}>
                      恢复
                    </button>
                    <button className="btn btn-danger" onClick={() => setDeleteConfirm(selectedSnippet)}>
                      永久删除
                    </button>
                  </div>
                </div>
                <div className="code-editor-wrapper">
                  <Editor
                    height="100%"
                    language={selectedSnippet.language}
                    value={selectedSnippet.code}
                    theme="vs-dark"
                    options={{
                      readOnly: true,
                      minimap: { enabled: false },
                      fontSize: 14,
                      lineNumbers: 'on',
                      scrollBeyondLastLine: false
                    }}
                  />
                </div>
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-state-icon">🗑️</div>
                <div className="empty-state-text">选择一个已删除的片段</div>
              </div>
            )}
          </>
        ) : isEditing ? (
          <div className="editor-container">
            <div className="toolbar">
              <div className="toolbar-left">
                <span style={{ color: 'var(--text-primary)' }}>
                  {selectedSnippet ? '编辑片段' : '新建片段'}
                </span>
              </div>
              <div className="toolbar-right">
                <button className="btn btn-secondary" onClick={() => setIsEditing(false)}>
                  取消
                </button>
                <button className="btn" onClick={handleSave}>
                  保存
                </button>
              </div>
            </div>

            <div className="editor-header">
              <input
                type="text"
                className="editor-title-input"
                placeholder="片段标题"
                value={editForm.title}
                onChange={(e) => setEditForm(prev => ({ ...prev, title: e.target.value }))}
              />
              <select
                className="editor-language-select"
                value={editForm.language}
                onChange={(e) => setEditForm(prev => ({ ...prev, language: e.target.value }))}
              >
                {LANGUAGES.map(lang => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
            </div>

            <div className="editor-description">
              <textarea
                placeholder="片段描述（可选）"
                value={editForm.description}
                onChange={(e) => setEditForm(prev => ({ ...prev, description: e.target.value }))}
              />
            </div>

            <div className="tags-input">
              <div className="tags-input-container">
                {editForm.tags.map(tag => (
                  <span key={tag} className="tag-chip">
                    {tag}
                    <span className="tag-remove" onClick={() => handleRemoveTag(tag)}>×</span>
                  </span>
                ))}
                <input
                  type="text"
                  placeholder="添加标签（按回车）"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                />
              </div>
            </div>

            <div className="code-editor-wrapper">
              <Editor
                height="100%"
                language={editForm.language}
                value={editForm.code}
                theme="vs-dark"
                onChange={(value) => setEditForm(prev => ({ ...prev, code: value || '' }))}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false,
                  automaticLayout: true
                }}
              />
            </div>
          </div>
        ) : selectedSnippet ? (
          <div className="editor-container">
            <div className="toolbar">
              <div className="toolbar-left">
                <button
                  className="btn-icon"
                  onClick={() => handleTogglePinned(selectedSnippet)}
                  style={{ color: selectedSnippet.is_pinned ? 'var(--accent)' : 'var(--text-secondary)' }}
                  title={selectedSnippet.is_pinned ? '取消置顶' : '置顶'}
                >
                  {selectedSnippet.is_pinned ? '📌' : '📍'}
                </button>
                <button
                  className="btn-icon"
                  onClick={() => handleToggleFavorite(selectedSnippet)}
                  style={{ color: selectedSnippet.is_favorite ? 'var(--favorite)' : 'var(--text-secondary)' }}
                  title={selectedSnippet.is_favorite ? '取消收藏' : '收藏'}
                >
                  {selectedSnippet.is_favorite ? '★' : '☆'}
                </button>
                <span style={{ color: 'var(--text-primary)' }}>{selectedSnippet.title}</span>
              </div>
              <div className="toolbar-right">
                <button className="btn btn-secondary" onClick={() => handleCopy(selectedSnippet.code)}>
                  复制代码
                </button>
                <button className="btn btn-secondary" onClick={() => setIsEditing(true)}>
                  编辑
                </button>
                <button className="btn btn-danger" onClick={() => setDeleteConfirm(selectedSnippet)}>
                  删除
                </button>
              </div>
            </div>

            <div className="editor-header">
              <span className="snippet-language">{selectedSnippet.language}</span>
              <span style={{ color: 'var(--text-secondary)', marginLeft: '12px' }}>
                更新于 {new Date(selectedSnippet.updated_at).toLocaleString()}
              </span>
            </div>

            {selectedSnippet.description && (
              <div className="editor-description">
                <textarea value={selectedSnippet.description} readOnly />
              </div>
            )}

            {selectedSnippet.tags && selectedSnippet.tags.length > 0 && (
              <div className="tags-input">
                <div className="tags-input-container" style={{ cursor: 'default' }}>
                  {selectedSnippet.tags.map((tag: Tag) => (
                    <span key={tag.id} className="tag-chip">{tag.name}</span>
                  ))}
                </div>
              </div>
            )}

            <div className="code-editor-wrapper">
              <Editor
                height="100%"
                language={selectedSnippet.language}
                value={selectedSnippet.code}
                theme="vs-dark"
                options={{
                  readOnly: true,
                  minimap: { enabled: false },
                  fontSize: 14,
                  lineNumbers: 'on',
                  scrollBeyondLastLine: false
                }}
              />
            </div>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">📝</div>
            <div className="empty-state-text">选择一个片段查看</div>
            <div className="empty-state-hint">或点击"新建"创建新片段</div>
          </div>
        )}
      </div>

      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-title">确认删除</div>
            <div className="modal-content">
              {showTrash
                ? `确定要永久删除片段"${deleteConfirm.title}"吗？此操作不可撤销。`
                : `确定要将片段"${deleteConfirm.title}"移至回收站吗？`
              }
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setDeleteConfirm(null)}>
                取消
              </button>
              <button className="btn btn-danger" onClick={handleDelete}>
                {showTrash ? '永久删除' : '删除'}
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

export default App;
