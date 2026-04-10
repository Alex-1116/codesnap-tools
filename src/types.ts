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

export interface ElectronAPI {
  getSnippets: (filters: SnippetFilters) => Promise<Snippet[]>;
  getSnippet: (id: string) => Promise<Snippet | null>;
  createSnippet: (snippet: CreateSnippetData) => Promise<{ success: boolean }>;
  updateSnippet: (snippet: UpdateSnippetData) => Promise<{ success: boolean }>;
  deleteSnippet: (id: string) => Promise<{ success: boolean }>;
  restoreSnippet: (id: string) => Promise<{ success: boolean }>;
  permanentDeleteSnippet: (id: string) => Promise<{ success: boolean }>;
  toggleFavorite: (id: string) => Promise<{ success: boolean }>;
  togglePinned: (id: string) => Promise<{ success: boolean }>;
  getLanguages: () => Promise<{ language: string }[]>;
  getTags: () => Promise<Tag[]>;
  copyToClipboard: (text: string) => Promise<{ success: boolean }>;
  onNewSnippet: (callback: () => void) => () => void;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
