import { defineStore } from 'pinia'

const ACTIVITY_KEY = 'pawcare-admin-activity'
const COUNT_ENDPOINTS = { Owners: 'owners', Pets: 'pets', Appointments: 'appointments', 'Medical records': 'medical-records', Medicines: 'medicines' }

// All state and API work for the Admin portal lives here, so the view
// components below only display data and call actions.
export const useAdminStore = defineStore('admin', {
  state: () => ({
    view: 'dashboard', createOrigin: 'users', selectedUserId: '',
    users: [], usersError: '', specialties: [], specialtiesError: '', contentCounts: {},
    query: '', role: 'all', sort: 'created_at', direction: -1,
    health: null, notice: null, activity: [],
  }),

  getters: {
    // search + role filter + sort for the Users table
    displayedUsers(state) {
      const search = state.query.trim().toLowerCase()
      return state.users.filter((user) => {
        const matchesRole = state.role === 'all' || accountRole(user).toLowerCase() === state.role.toLowerCase()
        const matchesQuery = !search || [user.email, user.first_name, user.last_name, user.role, user.user_id].some((v) => String(v || '').toLowerCase().includes(search))
        return matchesRole && matchesQuery
      }).sort((a, b) => {
        const read = (u) => state.sort === 'created_at' ? new Date(u.created_at || 0).getTime() : String(u[state.sort] || '').toLowerCase()
        const av = read(a), bv = read(b)
        return (av < bv ? -1 : av > bv ? 1 : 0) * state.direction
      })
    },
    roleOptions: (state) => [...new Set(state.users.map(accountRole).filter(Boolean))].sort(),
    roleCounts: (state) => ROLE_ORDER.map((role) => ({ role, label: ROLE_LABELS[role], count: state.users.filter((u) => accountRole(u) === (ROLE_LABELS[role] || role)).length })),
    recentUsers: (state) => [...state.users].sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)).slice(0, 5),
    selectedUser: (state) => state.users.find((u) => String(u.user_id || u.id) === String(state.selectedUserId)),
  },

  actions: {
    // ---- navigation (the portal is one page; views are swapped, not routed)
    go(view) {
      this.view = view; this.query = ''; this.notice = null
      if (['users', 'dashboard', 'data'].includes(view)) this.refreshAll()
    },
    openCreate() {
      this.createOrigin = this.view === 'dashboard' ? 'dashboard' : 'users'
      this.view = 'create'; this.query = ''; this.notice = null
      this.fetchSpecialties()
    },
    closeCreate() { this.view = this.createOrigin; this.notice = null },
    openUser(id) { this.selectedUserId = id; this.view = 'userDetail'; this.notice = null },
    sortBy(key) { this.direction = this.sort === key ? -this.direction : 1; this.sort = key },
    setNotice(message, type = 'info') { this.notice = { message, type } },

    // ---- API
    async fetchUsers() {
      try { this.users = toList(await useApi().get('users')); this.usersError = '' }
      catch (error) { this.usersError = error.message || 'Could not load user accounts.'; throw error }
    },
    async fetchSpecialties() {
      try { this.specialties = toList(await useApi().get('specialties')); this.specialtiesError = '' }
      catch (error) { this.specialties = []; this.specialtiesError = error.message || 'Could not load doctor specialties.' }
    },
    async fetchContentCounts() {
      const api = useApi()
      await Promise.all(Object.entries(COUNT_ENDPOINTS).map(async ([label, path]) => {
        try { this.contentCounts[label] = toList(await api.get(path)).length } catch { this.contentCounts[label] = null }
      }))
    },
    async refreshAll() { await Promise.allSettled([this.fetchUsers(), this.fetchContentCounts()]) },

    async createStaff(form) {
      const email = form.email.trim().toLowerCase()
      const apiRole = form.role === 'Pharmacist' ? 'Veterinarian' : form.role // API has no Pharmacist role
      const details = { email, password: form.password, role: apiRole }
      if (form.phone_number.trim()) details.phone_number = form.phone_number.trim()
      if (form.role === 'Veterinarian') details.specialty_id = form.specialty_id
      await useApi().create('users', details)
      if (form.role !== 'Receptionist') saveDesignation(email, form.role === 'Pharmacist' ? 'Pharmacist' : 'Doctor')
      this.audit('Created staff account', `${email} · ${ROLE_LABELS[form.role] || form.role}`)
      this.view = this.createOrigin
      await this.refreshAll()
      this.setNotice('Staff account created successfully.', 'success')
    },
    async checkHealth() {
      try { await useApi().checkHealth(); this.health = true } catch { this.health = false }
      this.audit('Checked API connection', this.health ? 'Connected' : 'Unavailable')
    },
    exportUsersCsv() {
      const rows = this.displayedUsers
      downloadCsv('pawcare-users.csv', [
        ['ID', 'Email', 'First name', 'Last name', 'Role', 'Status', 'Created'],
        ...rows.map((u) => [u.user_id, u.email, u.first_name, u.last_name, accountRole(u), u.is_active === false ? 'Inactive' : 'Active', u.created_at]),
      ])
      this.audit('Exported user list', `${rows.length} account records`)
    },

    // ---- local activity log (browser only; the backend has no audit endpoint)
    loadActivity() { try { this.activity = JSON.parse(localStorage.getItem(ACTIVITY_KEY) || '[]') } catch { this.activity = [] } },
    audit(action, detail) {
      this.loadActivity()
      const by = useAuthStore().profile?.email || 'Administrator'
      this.activity = [{ action, detail, by, at: new Date().toISOString() }, ...this.activity].slice(0, 50)
      try { localStorage.setItem(ACTIVITY_KEY, JSON.stringify(this.activity)) } catch { /* ignore */ }
    },
  },
})
