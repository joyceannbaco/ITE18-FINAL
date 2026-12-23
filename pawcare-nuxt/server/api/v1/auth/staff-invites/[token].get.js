export default defineEventHandler((event) => {
  const invite = useDb().invites.find((i) => i.token === getRouterParam(event, 'token'))
  if (!invite) throw createError({ statusCode: 404, message: 'This account invitation is invalid or expired.' })
  return invite
})
