// The same browser-local demo adapter powers the Nuxt and legacy portals.
export const useApi = () => {
  const auth = useAuthStore()
  async function request(path, { method = 'GET', body, anonymous = false } = {}) {
    if (!window.PawCareLocal) throw new Error('The local demo could not start. Reload the page.')
    try {
      return window.PawCareLocal.request(path, { method, body, token: anonymous ? '' : auth.token })
    } catch (error) {
      if (error.status === 401) auth.clearSession()
      throw error
    }
  }
  function query(params = {}) {
    const search = new URLSearchParams()
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') search.set(key, String(value))
    })
    return search.size ? '?' + search.toString() : ''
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
