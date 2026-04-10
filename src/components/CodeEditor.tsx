import { useCallback } from 'react'
import Editor, { OnMount, useMonaco } from '@monaco-editor/react'
import * as prettier from 'prettier'
import * as parserBabel from 'prettier/plugins/babel'
import * as parserTypescript from 'prettier/plugins/typescript'
import * as parserHtml from 'prettier/plugins/html'
import * as parserCss from 'prettier/plugins/postcss'

interface CodeEditorProps {
  value: string
  language: string
  onChange: (value: string) => void
  height?: string
}

export function CodeEditor({ value, language, onChange, height = '400px' }: CodeEditorProps) {
  const monaco = useMonaco()

  const handleEditorDidMount: OnMount = (editor) => {
    if (monaco) {
      editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
        formatCode().catch(console.error)
      })
    }
  }

  const formatCode = useCallback(async () => {
    if (!value.trim()) return
    try {
      let parser = 'babel'
      let plugins: any[] = [parserBabel]
      
      switch (language) {
        case 'typescript':
        case 'javascript':
          parser = 'typescript'
          plugins = [parserTypescript]
          break
        case 'html':
          parser = 'html'
          plugins = [parserHtml]
          break
        case 'css':
          parser = 'css'
          plugins = [parserCss]
          break
        case 'json':
          parser = 'json'
          plugins = [parserBabel]
          break
      }

      const formatted = await prettier.format(value, {
        parser,
        plugins,
        semi: false,
        singleQuote: true,
        trailingComma: 'none'
      })
      onChange(formatted)
    } catch (error) {
      console.warn('Formatting skipped:', error instanceof Error ? error.message : 'Unknown error')
    }
  }, [value, language, onChange])

  return (
    <div className="code-editor-container">
      <div className="editor-toolbar">
        <button className="format-btn" onClick={formatCode}>
          格式化代码
        </button>
      </div>
      <Editor
        height={height}
        language={language}
        value={value}
        onChange={(v) => onChange(v || '')}
        onMount={handleEditorDidMount}
        options={{
          minimap: { enabled: true },
          fontSize: 14,
          lineNumbers: 'on',
          renderLineHighlight: 'all',
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
          wordWrap: 'on',
          padding: { top: 10, bottom: 10 }
        }}
        theme="vs-dark"
      />
    </div>
  )
}
