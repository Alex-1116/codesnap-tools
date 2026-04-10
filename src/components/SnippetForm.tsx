import { useState, useEffect } from 'react'
import { Snippet, LANGUAGES } from '../types'
import { CodeEditor } from './CodeEditor'

interface SnippetFormProps {
  snippet?: Snippet | null
  onSave: (data: any) => void
  onCancel: () => void
}

export function SnippetForm({ snippet, onSave, onCancel }: SnippetFormProps) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [language, setLanguage] = useState('javascript')
  const [description, setDescription] = useState('')
  const [tags, setTags] = useState('')

  useEffect(() => {
    if (snippet) {
      setTitle(snippet.title)
      setContent(snippet.content)
      setLanguage(snippet.language)
      setDescription(snippet.description)
      setTags(snippet.tags.join(', '))
    }
  }, [snippet])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const tagArray = tags.split(',').map(t => t.trim()).filter(Boolean)
    onSave({
      title,
      content,
      language,
      description,
      tags: tagArray,
      isFavorite: snippet?.isFavorite || false
    })
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content snippet-form">
        <h2>{snippet ? '编辑代码片段' : '新建代码片段'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="form-group">
              <label>标题 *</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="输入片段名称"
                required
              />
            </div>
            <div className="form-group">
              <label>语言</label>
              <select value={language} onChange={(e) => setLanguage(e.target.value)}>
                {LANGUAGES.map(lang => (
                  <option key={lang} value={lang}>{lang}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>描述</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="描述这个代码片段的用途"
            />
          </div>

          <div className="form-group">
            <label>标签（用逗号分隔）</label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              placeholder="例如: react, hooks, utils"
            />
          </div>

          <div className="form-group">
            <label>代码内容 *</label>
            <CodeEditor
              value={content}
              language={language}
              onChange={setContent}
              height="300px"
            />
          </div>

          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onCancel}>
              取消
            </button>
            <button type="submit" className="btn-primary">
              {snippet ? '保存更改' : '创建片段'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
