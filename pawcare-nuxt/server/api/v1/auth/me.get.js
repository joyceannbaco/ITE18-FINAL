export default defineEventHandler((event) => publicUser(requireUser(event)))
