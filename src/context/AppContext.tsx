import { createContext, useContext, useReducer, ReactNode, useEffect } from 'react'
import { Snippet, AppState } from '../types'
import * as store from '../store/snippetStore'

type Action =
  | { type: 'SET_SNIPPETS'; payload: Snippet[] }
  | { type: 'SET_VIEW_MODE'; payload: 'list' | 'card' }
  | { type: 'SET_LANGUAGE'; payload: string | null }
  | { type: 'SET_TAGS'; payload: string[] }
  | { type: 'SET_SEARCH'; payload: string }
  | { type: 'TOGGLE_FAVORITES' }
  | { type: 'TOGGLE_TRASH' }
  | { type: 'REFRESH_TAGS' }

const initialState: AppState = {
  snippets: [],
  tags: [],
  viewMode: 'card',
  selectedLanguage: null,
  selectedTags: [],
  searchQuery: '',
  showFavoritesOnly: false,
  showDeleted: false
}

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_SNIPPETS':
      return { ...state, snippets: action.payload }
    case 'SET_VIEW_MODE':
      return { ...state, viewMode: action.payload }
    case 'SET_LANGUAGE':
      return { ...state, selectedLanguage: action.payload }
    case 'SET_TAGS':
      return { ...state, selectedTags: action.payload }
    case 'SET_SEARCH':
      return { ...state, searchQuery: action.payload }
    case 'TOGGLE_FAVORITES':
      return { ...state, showFavoritesOnly: !state.showFavoritesOnly }
    case 'TOGGLE_TRASH':
      return { ...state, showDeleted: !state.showDeleted }
    case 'REFRESH_TAGS':
      const tags = new Set<string>()
      state.snippets.forEach(s => s.tags.forEach(t => tags.add(t)))
      return { ...state, tags: Array.from(tags) }
    default:
      return state
  }
}

interface AppContextType extends AppState {
  dispatch: React.Dispatch<Action>
  loadSnippets: () => Promise<void>
  filteredSnippets: Snippet[]
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  const loadSnippets = async () => {
    const snippets = await store.getSnippets()
    dispatch({ type: 'SET_SNIPPETS', payload: snippets })
    dispatch({ type: 'REFRESH_TAGS' })
  }

  useEffect(() => {
    loadSnippets()
  }, [])

  const filteredSnippets = state.snippets.filter(snippet => {
    if (state.showDeleted && !snippet.isDeleted) return false
    if (!state.showDeleted && snippet.isDeleted) return false
    if (state.showFavoritesOnly && !snippet.isFavorite) return false
    if (state.selectedLanguage && snippet.language !== state.selectedLanguage) return false
    if (state.selectedTags.length > 0 && !state.selectedTags.every(t => snippet.tags.includes(t))) return false
    
    if (state.searchQuery) {
      const query = state.searchQuery.toLowerCase()
      return (
        snippet.title.toLowerCase().includes(query) ||
        snippet.content.toLowerCase().includes(query) ||
        snippet.description.toLowerCase().includes(query)
      )
    }
    return true
  })

  return (
    <AppContext.Provider value={{ ...state, dispatch, loadSnippets, filteredSnippets }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp must be used within AppProvider')
  return context
}
