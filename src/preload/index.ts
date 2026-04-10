import { contextBridge, ipcRenderer } from 'electron'
import { CodeSnippet, Tag } from '../shared/types'

const api = {
  window: {
    minimize: () => ipcRenderer.invoke('window-minimize'),
    maximize: () => ipcRenderer.invoke('window-maximize'),
    close: () => ipcRenderer.invoke('window-close')
  },
  app: {
    getAppPath: () => ipcRenderer.invoke('get-app-path')
  },
  snippets: {
    create: (snippet: CodeSnippet) => ipcRenderer.invoke('create-snippet', snippet),
    update: (snippet: CodeSnippet) => ipcRenderer.invoke('update-snippet', snippet),
    delete: (id: string, softDelete?: boolean) => ipcRenderer.invoke('delete-snippet', id, softDelete),
    restore: (id: string) => ipcRenderer.invoke('restore-snippet', id),
    getAll: (filter?: Parameters<typeof ipcRenderer.invoke>[1]) => ipcRenderer.invoke('get-snippets', filter),
    getById: (id: string) => ipcRenderer.invoke('get-snippet-by-id', id),
    toggleFavorite: (id: string) => ipcRenderer.invoke('toggle-favorite', id),
    togglePin: (id: string) => ipcRenderer.invoke('toggle-pin', id)
  },
  tags: {
    create: (tag: Tag) => ipcRenderer.invoke('create-tag', tag),
    getAll: () => ipcRenderer.invoke('get-tags'),
    delete: (id: string) => ipcRenderer.invoke('delete-tag', id)
  },
  languages: {
    getAll: () => ipcRenderer.invoke('get-languages')
  }
}

contextBridge.exposeInMainWorld('electronAPI', api)

export type ElectronAPI = typeof api
