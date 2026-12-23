import { findRow } from '../../../utils/resource'
export default defineEventHandler((event) => { requireUser(event); return findRow(event).row })
