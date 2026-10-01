function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

/** "June 22, 2026 - Present", "Jan 5 … - Apr 6 …", or the manual label when one is set. */
export function formatDateRange(start?: string | null, end?: string | null, label?: string | null) {
  if (label) return label
  if (!start) return end ? formatDate(end) : ''
  if (end === start) return formatDate(start)
  return `${formatDate(start)} - ${end ? formatDate(end) : 'Present'}`
}

export function formatSingleDate(date?: string | null, label?: string | null) {
  if (label) return label
  return date ? formatDate(date) : ''
}
