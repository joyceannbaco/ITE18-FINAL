export function downloadCsv(filename, rows) {
  const quote = (value) => '"' + String(value ?? '').replace(/"/g, '""') + '"'
  const csv = rows.map((row) => row.map(quote).join(',')).join('\r\n')
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  link.download = filename
  link.click()
  URL.revokeObjectURL(link.href)
}
