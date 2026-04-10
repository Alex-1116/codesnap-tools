import { contextBridge, ipcRenderer } from 'electron';

export interface Snippet {
  id: string;
  title: string;
  code: string;
  language: string;
  description: string | null;
  is_favorite: number;
  is_pinned: number;
  is_deleted: number;
  created_at: string;
  updated_at: string;
  tags?: Tag[];
}

export interface Tag {
  id: string;
  name: string;
}

export interface SnippetFilters {
  language?: string;
  search?: string;
  showDeleted?: boolean;
}

export interface CreateSnippetData {
  id: string;
  title: string;
  code: string;
  language: string;
  description?: string;
  tags?: string[];
}

export interface UpdateSnippetData {
  id: string;
  title?: string;
  code?: string;
  language?: string;
  description?: string;
  tags?: string[];
}

contextBridge.exposeInMainWorld('electronAPI', {
  getSnippets: (filters: SnippetFilters) => ipcRenderer.invoke('get-snippets', filters),
  getSnippet: (id: string) => ipcRenderer.invoke('get-snippet', id),
  createSnippet: (snippet: CreateSnippetData) => ipcRenderer.invoke('create-snippet', snippet),
  updateSnippet: (snippet: UpdateSnippetData) => ipcRenderer.invoke('update-snippet', snippet),
  deleteSnippet: (id: string) => ipcRenderer.invoke('delete-snippet', id),
  restoreSnippet: (id: string) => ipcRenderer.invoke('restore-snippet', id),
  permanentDeleteSnippet: (id: string) => ipcRenderer.invoke('permanent-delete-snippet', id),
  toggleFavorite: (id: string) => ipcRenderer.invoke('toggle-favorite', id),
  togglePinned: (id: string) => ipcRenderer.invoke('toggle-pinned', id),
  getLanguages: () => ipcRenderer.invoke('get-languages'),
  getTags: () => ipcRenderer.invoke('get-tags'),
  copyToClipboard: (text: string) => ipcRenderer.invoke('copy-to-clipboard', text),
  onNewSnippet: (callback: () => void) => {
    ipcRenderer.on('new-snippet', callback);
    return () => ipcRenderer.removeListener('new-snippet', callback);
  }
});
