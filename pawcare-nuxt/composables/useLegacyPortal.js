// Runs a portal's original PawCare scripts (public/legacy/*.js) once the page's
// markup is in the DOM, in the same order the old index.html loaded them.
// Pages link to each other with full page loads, so every portal starts clean,
// exactly like the multi-page site did.
export const useLegacyPortal = ({ bodyClass = '', bodyAttrs = {}, scripts = [] }) => {
  const { path } = usePawcare()
  const base = useRuntimeConfig().app.baseURL || '/'
  const injected = []

  const load = (file) => new Promise((resolve, reject) => {
    const el = document.createElement('script')
    el.src = path(`/legacy/${file}`)
    el.async = false
    el.onload = resolve
    el.onerror = () => reject(new Error(`Could not load ${file}`))
    document.body.appendChild(el)
    injected.push(el)
  })

  onMounted(async () => {
    // Hot-reload re-mounts the page; the old scripts can't be re-run safely, so reload.
    if (window.__pawcareLegacyLoaded) { window.location.reload(); return }
    window.__pawcareLegacyLoaded = true
    window.PAWCARE_BASE = base
    // Old portals read their API address from here; share the same setting as useApi().
    const apiBase = useRuntimeConfig().public.apiBase
    window.PAWCARE_CONFIG = { apiBaseUrl: apiBase || window.location.origin + base.replace(/\/$/, ''), apiPrefix: '/api/v1' }

    bodyClass.split(' ').filter(Boolean).forEach((c) => document.body.classList.add(c))
    Object.entries(bodyAttrs).forEach(([k, v]) => document.body.setAttribute(k, v))

    await load('routes.js')
    for (const file of scripts) await load(file)
  })

  onBeforeUnmount(() => {
    injected.forEach((el) => el.remove())
    bodyClass.split(' ').filter(Boolean).forEach((c) => document.body.classList.remove(c))
    Object.keys(bodyAttrs).forEach((k) => document.body.removeAttribute(k))
  })
}
