import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  store: {
    get: <T = any>(key: string, defaultValue?: T) => 
      ipcRenderer.invoke('store-get', key, defaultValue) as Promise<T>,
    set: (key: string, value: any) => 
      ipcRenderer.invoke('store-set', key, value) as Promise<void>,
    delete: (key: string) => 
      ipcRenderer.invoke('store-delete', key) as Promise<void>
  },
  copyToClipboard: (text: string) => 
    ipcRenderer.invoke('copy-to-clipboard', text) as Promise<boolean>,
  onNewSnippet: (callback: () => void) => {
    ipcRenderer.on('new-snippet', callback)
    return () => ipcRenderer.removeListener('new-snippet', callback)
  }
})

declare global {
  interface Window {
    electronAPI: {
      store: {
        get: <T = any>(key: string, defaultValue?: T) => Promise<T>
        set: (key: string, value: any) => Promise<void>
        delete: (key: string) => Promise<void>
      }
      copyToClipboard: (text: string) => Promise<boolean>
      onNewSnippet: (callback: () => void) => () => void
    }
  }
}
