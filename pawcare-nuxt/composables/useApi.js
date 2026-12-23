// The only place that talks to the PawCare API (mock server or the real backend).
// Pages and stores call api.get('users'), never fetch() directly.
export const useApi = () => {
  const config = useRuntimeConfig()
  const auth = useAuthStore()

  // NUXT_PUBLIC_API_BASE empty -> use the built-in mock API of this Nuxt app
  const origin = config.public.apiBase || window.location.origin + config.app.baseURL.replace(/\/$/, '')
  const root = origin.replace(/\/+$/, '') + '/api/v1'

  async function request(path, { method = 'GET', body, anonymous = false } = {}) {
    const clean = String(path).replace(/^\/+/, '')
    const canRetry = method === 'GET' || clean === 'auth/login' // free hosts "sleep"; retry safe calls
    try {
      return await $fetch(`${root}/${clean}`, {
        method,
        body,
        headers: !anonymous && auth.token ? { Authorization: `Bearer ${auth.token}` } : {},
        retry: canRetry ? 3 : 0,
        retryDelay: 1500,
        retryStatusCodes: [502, 503, 504],
      })
    } catch (error) {
      const status = error.status ?? error.response?.status
      if (!status) {
        throw Object.assign(new Error(canRetry
          ? 'The PawCare API is waking up or temporarily unreachable. Wait a moment, then try again.'
          : 'Could not reach the PawCare API. Check the API URL, server status, and CORS settings.'), { status: 0 })
      }
      const detail = error.data?.message
      const message = Array.isArray(detail) ? detail.join('; ') : detail || `API request failed (${status}).`
      if (status === 401) auth.clearSession()
      throw Object.assign(new Error(message), { status, payload: error.data })
    }
  }

  const query = (params = {}) => {
    const search = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => { if (value !== undefined && value !== null && value !== '') search.set(key, String(value)) })
    return search.size ? '?' + search : ''
  }

  return {
    request,
    get: (path, params) => request(path + query(params)),
    create: (path, body) => request(path, { method: 'POST', body }),
    update: (path, body) => request(path, { method: 'PATCH', body }),
    remove: (path) => request(path, { method: 'DELETE' }),
    checkHealth: () => request('health'),
  }
}
