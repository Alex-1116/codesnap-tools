import { Minus, Square, X } from 'lucide-react'
import '../styles/TitleBar.css'

export function TitleBar() {
  const handleMinimize = () => {
    window.electronAPI.window.minimize()
  }

  const handleMaximize = () => {
    window.electronAPI.window.maximize()
  }

  const handleClose = () => {
    window.electronAPI.window.close()
  }

  return (
    <div className="title-bar">
      <div className="title-bar-drag-region">
        <span className="app-title">CodeSnap Tools</span>
      </div>
      <div className="window-controls">
        <button className="window-btn minimize" onClick={handleMinimize} title="最小化">
          <Minus size={14} />
        </button>
        <button className="window-btn maximize" onClick={handleMaximize} title="最大化">
          <Square size={12} />
        </button>
        <button className="window-btn close" onClick={handleClose} title="关闭">
          <X size={14} />
        </button>
      </div>
    </div>
  )
}
