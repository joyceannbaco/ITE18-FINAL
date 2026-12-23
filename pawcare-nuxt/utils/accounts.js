// Helpers for showing user accounts in the Admin portal.
export const ROLE_LABELS = { Admin: 'Admin', Administrator: 'Admin', Owner: 'Client', Veterinarian: 'Doctor', Receptionist: 'Front Desk', Pharmacist: 'Pharmacist' }
export const ROLE_ORDER = ['Owner', 'Veterinarian', 'Receptionist', 'Pharmacist', 'Admin']
const DESIGNATION_KEY = 'pawcare-admin-staff-designations'

// The API has no Pharmacist role, so pharmacists are Veterinarian accounts
// with a "designation" remembered in this browser.
export function getDesignation(email) {
  try { return JSON.parse(localStorage.getItem(DESIGNATION_KEY) || '{}')[String(email || '').toLowerCase()] || '' } catch { return '' }
}
export function saveDesignation(email, designation) {
  try {
    const saved = JSON.parse(localStorage.getItem(DESIGNATION_KEY) || '{}')
    saved[String(email || '').toLowerCase()] = designation
    localStorage.setItem(DESIGNATION_KEY, JSON.stringify(saved))
  } catch { /* storage unavailable */ }
}

export function accountRole(user) {
  if (normalizeRole(user.role) === 'veterinarian') return getDesignation(user.email) || 'Doctor'
  return ROLE_LABELS[user.role] || ROLE_LABELS[String(user.role || '').toLowerCase()] || user.role || 'Unknown'
}

export const fullName = (user, fallback = '') => [user?.first_name, user?.last_name].filter(Boolean).join(' ') || fallback
export const initialsOf = (name) => name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()
export const dateText = (value) => {
  const date = value ? new Date(value) : null
  return date && !Number.isNaN(date.valueOf()) ? date.toLocaleDateString() : '—'
}
// The API may answer with an array or wrap it ({ data: [...] }, { users: [...] }).
export const toList = (value) => Array.isArray(value) ? value : Array.isArray(value?.data) ? value.data : Array.isArray(value?.users) ? value.users : Array.isArray(value?.requests) ? value.requests : []
