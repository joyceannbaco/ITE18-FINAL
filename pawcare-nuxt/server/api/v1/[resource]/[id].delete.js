import { findRow } from '../../../utils/resource'
export default defineEventHandler((event) => {
  requireUser(event)
  const { rows, row } = findRow(event)
  rows.splice(rows.indexOf(row), 1)
  return { deleted: true }
})
