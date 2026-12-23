// Runs once when the app starts in the browser.
export default defineNuxtPlugin(() => {
  useAuthStore().hydrate()
  useAppearanceStore().init()
})
