// Route guard for portals that need a signed-in user (replaces the old portal-gate.js).
// A page opts in with: definePageMeta({ middleware: 'portal-auth', portal: 'doctor' })
export default defineNuxtRouteMiddleware((to) => {
  const auth = useAuthStore()
  if (auth.isAuthenticated) return

  // The client portal may open right after login, before the token is read back.
  if (to.meta.portal === 'client') {
    try { if (sessionStorage.getItem('pawcare-client-login-handoff')) return } catch { /* ignore */ }
  }
  return navigateTo({ path: '/', query: { portal: to.meta.portal } }, { replace: true })
})
