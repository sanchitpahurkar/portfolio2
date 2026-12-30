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

/** The CMS has no resume field; it is the nav link labelled "Resume". */
export function findResume(links: { label: string; href: string }[] = []) {
  return links.find((l) => /resume|\bcv\b/i.test(l.label))?.href
}

const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve']
export function numberWord(n: number) {
  return WORDS[n] ?? String(n)
}

/** Splits a headline into display lines: first word, then the rest. */
export function headlineLines(headline?: string | null) {
  const [first = '', ...rest] = (headline ?? '').trim().split(/\s+/)
  return [first, rest.join(' ')].filter(Boolean)
}

/** First sentence of a markdown text, without the markup. Used as the hero blurb. */
export function firstSentence(markdown?: string | null) {
  const text = (markdown ?? '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  return text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text
}

const MONTH = 30.44 * 86400000
const utc = (iso: string) => Date.parse(`${iso}T00:00:00Z`)

export interface TimelineItem { id: string; label: string; left: number; width: number; lane: number; current: boolean }

/** Positions experiences on a to-scale timeline that ends today. All values are percentages. */
export function buildTimeline(rows: any[], now = Date.now()) {
  const dated = rows.filter((r) => r.start_date)
  if (!dated.length) return null

  const first = new Date(Math.min(...dated.map((r) => utc(r.start_date))))
  const start = Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), 1)
  const end = Math.max(now, ...dated.map((r) => utc(r.end_date ?? r.start_date)))
  const pct = (t: number) => ((t - start) / (end - start)) * 100

  const step = [1, 3, 6, 12, 24, 60].find((s) => (end - start) / MONTH / s <= 7) ?? 120
  const ticks: { label: string; left: number }[] = []
  for (let i = 0; ; i += step) {
    const t = Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + i, 1)
    // The last stretch belongs to the "Present" label.
    if (pct(t) > 90) break
    ticks.push({
      left: pct(t),
      label: new Date(t).toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }),
    })
  }

  // Entries that would overlap (including room for their label) go on separate lanes.
  const laneEnds: number[] = []
  const items: TimelineItem[] = [...dated]
    .sort((a, b) => utc(a.start_date) - utc(b.start_date))
    .map((r) => {
      const left = pct(utc(r.start_date))
      const width = r.end_date === r.start_date ? 0 : pct(r.end_date ? utc(r.end_date) : end) - left
      const free = laneEnds.findIndex((e) => e <= left)
      const lane = free === -1 ? laneEnds.length : free
      laneEnds[lane] = left + Math.max(width, 12)
      return { id: r.id, label: r.company || r.role, left, width, lane, current: !r.end_date }
    })
  return { ticks, items, lanes: laneEnds.length, from: ticks[0]?.label ?? '' }
}
