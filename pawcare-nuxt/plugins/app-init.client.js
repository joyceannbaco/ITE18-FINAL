// Runs once when the app starts in the browser.
export default defineNuxtPlugin(async () => {
  if (!window.PawCareLocal) {
    const base = useRuntimeConfig().app.baseURL.replace(/\/$/, '')
    await new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = base + '/legacy/local-demo.js'
      script.onload = resolve
      script.onerror = () => reject(new Error('Could not load local demo data.'))
      document.head.appendChild(script)
    })
  }
  useAuthStore().hydrate()
  useAppearanceStore().init()
})
