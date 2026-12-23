import { findRow } from '../../../utils/resource'
export default defineEventHandler(async (event) => {
  requireUser(event)
  return Object.assign(findRow(event).row, await readBody(event))
})
