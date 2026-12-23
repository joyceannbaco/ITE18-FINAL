export default defineEventHandler((event) => {
  requireUser(event, ['Admin'])
  return useDb().users.map(publicUser)
})
