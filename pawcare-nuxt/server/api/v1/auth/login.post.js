export default defineEventHandler(async (event) => {
  const { email, password } = await readBody(event)
  const user = useDb().users.find((u) => u.email === String(email || '').trim().toLowerCase() && u.password === password)
  if (!user) throw createError({ statusCode: 401, message: 'Invalid email or password.' })
  if (user.is_active === false) throw createError({ statusCode: 403, message: 'This account is inactive.' })
  return { access_token: tokenFor(user) }
})
