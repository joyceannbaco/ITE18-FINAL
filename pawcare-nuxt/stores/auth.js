import { defineStore } from 'pinia'

const TOKEN_KEY = 'pawcare-api-access-token' // same key the other portals read

// Some endpoints wrap data ({ data: { user: {...} } }); unwrap to the account object.
function unwrapProfile(profile) {
  let current = profile
  for (let depth = 0; depth < 4 && current && typeof current === 'object'; depth += 1) {
    if (current.data && typeof current.data === 'object') current = current.data
    else if (!current.role && current.user && typeof current.user === 'object') current = current.user
    else break
  }
  return current || {}
}
function findNested(value, key, depth = 0) {
  if (!value || typeof value !== 'object' || depth > 6) return undefined
  if (value[key] !== undefined && value[key] !== null && value[key] !== '') return value[key]
  for (const child of Object.values(value)) {
    const found = findNested(child, key, depth + 1)
    if (found !== undefined) return found
  }
  return undefined
}

export const useAuthStore = defineStore('auth', {
  state: () => ({ token: '', profile: null }),

  getters: {
    isAuthenticated: (state) => Boolean(state.token),
    role: (state) => normalizeRole(state.profile?.role),
    isAdmin() { return this.role === 'admin' },
    displayName: (state) => fullName(state.profile, 'Administrator'),
  },

  actions: {
    hydrate() { // restore the token after a page reload
      try { this.token = sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY) || '' } catch { this.token = '' }
    },
    storeToken(token, remember) {
      this.clearSession()
      try { (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token) } catch { /* private mode */ }
      this.token = token
    },
    clearSession() {
      try { sessionStorage.removeItem(TOKEN_KEY); localStorage.removeItem(TOKEN_KEY) } catch { /* ignore */ }
      this.token = ''
      this.profile = null
    },
    logout() { this.clearSession() },

    async login(email, password, remember) {
      const api = useApi()
      const result = await api.request('auth/login', { method: 'POST', anonymous: true, body: { email: String(email || '').trim().toLowerCase(), password } })
      if (!result || typeof result !== 'object') throw new Error('The API login response was empty.')
      if (typeof result.access_token === 'string' && result.access_token) this.storeToken(result.access_token, remember)
      else this.clearSession()
      const authenticated = this.token ? await api.request('auth/me') : result
      const source = authenticated.data && typeof authenticated.data === 'object' ? authenticated.data : authenticated
      const returnedProfile = findNested(source, 'profile') || findNested(source, 'owner') || null
      const account = unwrapProfile(source.user || source)
      const role = account.role || findNested(source, 'role') || (findNested(source, 'owner_id') ? 'Owner' : '')
      this.profile = { ...account, role }
      return { ...account, role, profile: returnedProfile, owner: findNested(source, 'owner') || (returnedProfile?.owner_id ? returnedProfile : null) }
    },

    async loadProfile() {
      this.profile = unwrapProfile(await useApi().request('auth/me'))
      return this.profile
    },

    async getOwnerProfile() {
      const api = useApi()
      const profile = unwrapProfile(await api.request('auth/me'))
      const owners = toList(await api.get('owners'))
      const userId = profile.user_id || profile.id
      return owners.find((owner) => String(owner.user_id || '') === String(userId || '')) || null
    },

    async registerOwner(details, remember = true) {
      const api = useApi()
      const body = { ...details, role: 'Owner' }
      let result
      try { result = await api.request('register', { method: 'POST', body, anonymous: true }) } // deployed API
      catch (error) {
        if (error.status !== 404 && error.status !== 405) throw error
        result = await api.request('auth/register', { method: 'POST', body, anonymous: true }) // local / mock API
      }
      if (!result || typeof result !== 'object') throw new Error('The account registration response was empty.')
      if (typeof result.access_token === 'string' && result.access_token) this.storeToken(result.access_token, remember)
      else this.clearSession()
      if (!result.owner && result.profile?.owner_id) result.owner = result.profile
      if (!result.owner && this.token) result.owner = await this.getOwnerProfile()
      if (!result.owner?.owner_id) {
        this.clearSession()
        throw new Error('The account was created, but the API did not return a linked client profile.')
      }
      return result
    },

    getStaffInvite: (token) => useApi().get('auth/staff-invites/' + encodeURIComponent(String(token || ''))),
    async completeStaffInvite(details, remember = true) {
      const result = await useApi().create('auth/staff-invites', details)
      if (!result || typeof result.access_token !== 'string' || !result.access_token) throw new Error('The account response did not include an access token.')
      this.storeToken(result.access_token, remember)
      return result
    },
  },
})
