export default defineEventHandler(async (event) => {
  const db = useDb()
  const body = await readBody(event)
  const invite = db.invites.find((i) => i.token === body.token)
  if (!invite) throw createError({ statusCode: 404, message: 'This account invitation is invalid or expired.' })
  const user = { user_id: newId('U'), email: invite.email, password: body.password, role: invite.role, first_name: body.first_name, last_name: body.last_name, phone_number: body.phone_number, is_active: true, created_at: new Date().toISOString() }
  db.users.push(user)
  db.invites = db.invites.filter((i) => i !== invite)
  return { access_token: tokenFor(user), user: publicUser(user) }
})
