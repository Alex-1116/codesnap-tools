export {}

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
