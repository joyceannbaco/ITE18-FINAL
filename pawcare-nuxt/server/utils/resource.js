import { RESOURCE_KEYS, useDb } from './db'

export function resolveCollection(event) {
  const name = getRouterParam(event, 'resource')
  const key = RESOURCE_KEYS[name]
  if (!key) throw createError({ statusCode: 404, message: `Unknown resource "${name}".` })
  return { rows: useDb()[name], key, prefix: key.split('_')[0].slice(0, 3).toUpperCase() }
}

export function findRow(event) {
  const collection = resolveCollection(event)
  const id = getRouterParam(event, 'id')
  const row = collection.rows.find((item) => String(item[collection.key]) === id)
  if (!row) throw createError({ statusCode: 404, message: 'Record not found.' })
  return { ...collection, row }
}
