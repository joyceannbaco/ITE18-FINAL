import { defineStore } from 'pinia'

const DARK_KEY = 'pawcare-dark-mode' // shared with the other portals

export const useAppearanceStore = defineStore('appearance', {
  state: () => ({ dark: false }),
  actions: {
    init() {
      try { this.dark = localStorage.getItem(DARK_KEY) === 'true' } catch { this.dark = false }
      this.apply()
    },
    setDark(value) {
      this.dark = value
      try { localStorage.setItem(DARK_KEY, String(value)) } catch { /* ignore */ }
      this.apply()
    },
    apply() { document.body.classList.toggle('dark-mode', this.dark) },
  },
})
