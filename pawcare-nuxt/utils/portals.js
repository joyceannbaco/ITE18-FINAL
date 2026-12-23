// Single source of truth for portals: URL path and the API role allowed in.
export const PORTALS = {
  client:    { label: 'Client',     path: '/client',     role: 'owner' },
  doctor:    { label: 'Doctor',     path: '/doctor',     role: 'veterinarian' },
  frontdesk: { label: 'Front Desk', path: '/front-desk', role: 'receptionist' },
  pharmacy:  { label: 'Pharmacy',   path: '/pharmacy',   role: 'veterinarian' },
  admin:     { label: 'Admin',      path: '/admin',      role: 'admin' },
}

const ROLE_ALIASES = { client: 'owner', petowner: 'owner', vet: 'veterinarian', doctor: 'veterinarian', frontdesk: 'receptionist', frontdeskstaff: 'receptionist', pharmacy: 'pharmacist' }

// "Front Desk" / "front-desk" / "Receptionist" -> a comparable lowercase role
export function normalizeRole(value) {
  const role = String(value || '').trim().toLowerCase().replace(/[\s_-]+/g, '')
  return ROLE_ALIASES[role] || role
}

export function portalForRole(role) {
  return { Veterinarian: 'doctor', Receptionist: 'frontdesk', Pharmacist: 'pharmacy' }[role] || ''
}
