import { resolveCollection } from '../../../utils/resource'
export default defineEventHandler(async (event) => {
  const { rows, key, prefix } = resolveCollection(event)
  requireUser(event)
  const row = { [key]: newId(prefix), ...(await readBody(event)) }
  rows.push(row)
  setResponseStatus(event, 201)
  return row
})
