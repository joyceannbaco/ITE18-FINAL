import { resolveCollection } from '../../../utils/resource'
export default defineEventHandler((event) => {
  const { rows } = resolveCollection(event) // unknown resource -> 404 before the auth check
  requireUser(event)
  return [...rows]
})
