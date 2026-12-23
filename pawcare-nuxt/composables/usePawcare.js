// Base-URL aware path helper for templates: <a :href="path('/')">
export const usePawcare = () => {
  const base = useRuntimeConfig().app.baseURL || '/'
  const path = (p) => base.replace(/\/$/, '') + p
  return { path }
}
