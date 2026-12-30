export type CsvColumn<T> = { label: string; value: (row: T) => unknown }

/** The byte order mark makes Excel read the file as UTF-8. */
export function csvText<T>(rows: T[], columns: CsvColumn<T>[]) {
  const cell = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`
  return '\uFEFF' + [columns.map(c => cell(c.label)), ...rows.map(r => columns.map(c => cell(c.value(r))))].map(r => r.join(',')).join('\n')
}

export function csvFilename(name: string) {
  return `${name.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '') || 'export'}.csv`
}
