export default defineEventHandler(async (event) => {
  requireUser(event, ['Admin'])
  const db = useDb()
  const body = await readBody(event)
  const email = String(body.email || '').trim().toLowerCase()
  if (!email || String(body.password || '').length < 8) {
    throw createError({ statusCode: 400, message: 'A valid email and a password of at least 8 characters are required.' })
  }
  if (!['Veterinarian', 'Receptionist'].includes(body.role)) {
    throw createError({ statusCode: 400, message: 'Staff accounts must be Veterinarian or Receptionist.' })
  }
  if (db.users.some((u) => u.email === email)) {
    throw createError({ statusCode: 409, message: 'An account with this email already exists.' })
  }
  const user = { user_id: newId('U'), email, password: body.password, role: body.role, first_name: '', last_name: '', phone_number: body.phone_number || '', is_active: true, created_at: new Date().toISOString() }
  db.users.push(user)
  if (body.role === 'Veterinarian') db.veterinarians.push({ veterinarian_id: newId('VT'), user_id: user.user_id, specialty_id: body.specialty_id || '' })
  setResponseStatus(event, 201)
  return publicUser(user)
})
