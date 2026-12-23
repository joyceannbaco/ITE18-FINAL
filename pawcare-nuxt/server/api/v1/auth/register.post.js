export default defineEventHandler(async (event) => {
  const db = useDb()
  const body = await readBody(event)
  const email = String(body.email || '').trim().toLowerCase()
  if (!email || String(body.password || '').length < 8) {
    throw createError({ statusCode: 400, message: 'A valid email and a password of at least 8 characters are required.' })
  }
  if (db.users.some((u) => u.email === email)) {
    throw createError({ statusCode: 409, message: 'An account with this email already exists.' })
  }
  const user = { user_id: newId('U'), email, password: body.password, role: 'Owner', first_name: body.first_name, last_name: body.last_name, phone_number: body.phone_number, is_active: true, created_at: new Date().toISOString() }
  const owner = { owner_id: newId('OW'), user_id: user.user_id, first_name: user.first_name, last_name: user.last_name, email, phone_number: user.phone_number, address: body.address || '' }
  db.users.push(user)
  db.owners.push(owner)
  return { access_token: tokenFor(user), user: publicUser(user), owner }
})
