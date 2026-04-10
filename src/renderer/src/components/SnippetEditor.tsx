import { useState, useCallback } from 'react'
import Editor, { loader } from '@monaco-editor/react'
import * as monaco from 'monaco-editor'
import { X, Save, Sparkles } from 'lucide-react'
import { CodeSnippet, Tag, SUPPORTED_LANGUAGES } from '../../../shared/types'
import * as prettier from 'prettier'
import parserBabel from 'prettier/parser-babel'
import parserHtml from 'prettier/parser-html'
import parserCss from 'prettier/parser-postcss'
import parserTypescript from 'prettier/parser-typescript'
import '../styles/SnippetEditor.css'

// 配置 Monaco Editor loader
loader.config({ monaco })

interface SnippetEditorProps {
  snippet: CodeSnippet | null
  tags: Tag[]
  onSave: (snippet: CodeSnippet) => void
  onClose: () => void
}

export function SnippetEditor({ snippet, tags, onSave, onClose }: SnippetEditorProps) {
  const [title, setTitle] = useState(snippet?.title || '')
  const [code, setCode] = useState(snippet?.code || '')
  const [language, setLanguage] = useState(snippet?.language || 'javascript')
  const [description, setDescription] = useState(snippet?.description || '')
  const [selectedTags, setSelectedTags] = useState<string[]>(snippet?.tags || [])
  const [newTagName, setNewTagName] = useState('')
  const [isEditorReady, setIsEditorReady] = useState(false)

  const handleEditorDidMount = useCallback(() => {
    setIsEditorReady(true)
  }, [])

  const handleSave = () => {
    if (!title.trim() || !code.trim()) return

    const newSnippet: CodeSnippet = {
      id: snippet?.id || crypto.randomUUID(),
      title: title.trim(),
      code: code.trim(),
      language,
      description: description.trim(),
      tags: selectedTags,
      isFavorite: snippet?.isFavorite || false,
      isPinned: snippet?.isPinned || false,
      isDeleted: false,
      createdAt: snippet?.createdAt || Date.now(),
      updatedAt: Date.now()
    }

    onSave(newSnippet)
  }

  const handleFormat = async () => {
    if (!isEditorReady) return
    
    try {
      let formatted = code
      const parsers: Record<string, string> = {
        javascript: 'babel',
        typescript: 'typescript',
        json: 'json',
        html: 'html',
        css: 'css'
      }

      const parser = parsers[language]
      if (parser) {
        const parserMap: Record<string, any> = {
          babel: parserBabel,
          typescript: parserTypescript,
          json: parserBabel,
          html: parserHtml,
          css: parserCss
        }

        formatted = await prettier.format(code, {
          parser,
          plugins: [parserMap[parser]],
          semi: true,
          singleQuote: true
        })
        setCode(formatted)
      }
    } catch (error) {
      console.error('Format error:', error)
    }
  }

  const toggleTag = (tagName: string) => {
    setSelectedTags(prev =>
      prev.includes(tagName)
        ? prev.filter(t => t !== tagName)
        : [...prev, tagName]
    )
  }

  const handleAddNewTag = () => {
    if (newTagName.trim() && !selectedTags.includes(newTagName.trim())) {
      setSelectedTags(prev => [...prev, newTagName.trim()])
      setNewTagName('')
    }
  }

  return (
    <div className="snippet-editor-overlay">
      <div className="snippet-editor">
        <div className="editor-header">
          <h2>{snippet ? '编辑片段' : '新建片段'}</h2>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="editor-content">
          <div className="form-group">
            <label>标题</label>
            <input
              type="text"
              value={title}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTitle(e.target.value)}
              placeholder="输入代码片段标题"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>语言</label>
              <select 
                value={language} 
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setLanguage(e.target.value)}
              >
                {SUPPORTED_LANGUAGES.map(lang => (
                  <option key={lang.id} value={lang.id}>{lang.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>代码</label>
            <div className="editor-toolbar">
              <button onClick={handleFormat} title="格式化代码" disabled={!isEditorReady}>
                <Sparkles size={14} />
                <span>格式化</span>
              </button>
            </div>
            <div className="monaco-wrapper">
              <Editor
                height="300px"
                language={language}
                value={code}
                onChange={(value) => setCode(value || '')}
                theme="vs-dark"
                onMount={handleEditorDidMount}
                loading={<div className="editor-loading">加载编辑器...</div>}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  lineNumbers: 'on',
                  roundedSelection: false,
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  tabSize: 2,
                  wordWrap: 'on'
                }}
              />
            </div>
          </div>

          <div className="form-group">
            <label>描述</label>
            <textarea
              value={description}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setDescription(e.target.value)}
              placeholder="添加描述（可选）"
              rows={2}
            />
          </div>

          <div className="form-group">
            <label>标签</label>
            <div className="tags-selector">
              {tags.map(tag => (
                <button
                  key={tag.id}
                  className={`tag-option ${selectedTags.includes(tag.name) ? 'selected' : ''}`}
                  onClick={() => toggleTag(tag.name)}
                  style={{ '--tag-color': tag.color } as React.CSSProperties}
                >
                  {tag.name}
                </button>
              ))}
              <div className="new-tag-input">
                <input
                  type="text"
                  value={newTagName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewTagName(e.target.value)}
                  placeholder="新标签"
                  onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => e.key === 'Enter' && handleAddNewTag()}
                />
                <button onClick={handleAddNewTag}>添加</button>
              </div>
            </div>
          </div>
        </div>

        <div className="editor-footer">
          <button className="cancel-btn" onClick={onClose}>取消</button>
          <button className="save-btn" onClick={handleSave} disabled={!title.trim() || !code.trim()}>
            <Save size={16} />
            <span>保存</span>
          </button>
        </div>
      </div>
    </div>
  )
}
