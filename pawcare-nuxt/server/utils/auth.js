// Tiny fake-JWT auth for the mock API: the token is "mock." + base64url(user_id).
import { useDb } from './db'

export const tokenFor = (user) => 'mock.' + Buffer.from(user.user_id).toString('base64url')
export const publicUser = ({ password, ...user }) => user

export function requireUser(event, roles) {
  const header = getHeader(event, 'authorization') || ''
  const token = header.replace(/^Bearer\s+/i, '')
  if (!token.startsWith('mock.')) {
    throw createError({ statusCode: 401, message: 'Missing or invalid access token.' })
  }
  const id = Buffer.from(token.slice(5), 'base64url').toString()
  const user = useDb().users.find((item) => item.user_id === id)
  if (!user) throw createError({ statusCode: 401, message: 'Your session is no longer valid.' })
  if (roles && !roles.includes(user.role)) {
    throw createError({ statusCode: 403, message: 'You do not have permission to do that.' })
  }
  return user
}
