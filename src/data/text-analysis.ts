/** Derived text statistics. Raw source records remain in quotes.json. */
export const stopwords = new Set(
  'a an the and or of is are was were be been being to in on at for from with by as it its this that these those their his her he she they them we you your i our not but if then than into about after before over under while when what which who how'.split(' '),
)

export function tokenize(text: string): string[] {
  return text.toLowerCase().match(/[a-z][a-z'-]*/g)?.filter(word => word.length > 2 && !stopwords.has(word)) ?? []
}

export function countWords(records: readonly { text: string }[], limit = 12) {
  const counts = new Map<string, number>()
  records.forEach(record => tokenize(record.text).forEach(word => counts.set(word, (counts.get(word) ?? 0) + 1)))
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, limit).map(([word, count]) => ({ word, count }))
}

export function countTaggedKeywords(records: readonly { keywords: string[] }[], limit = 30) {
  const counts = new Map<string, number>()
  records.forEach(record => record.keywords.forEach(keyword => {
    const normalized = keyword.toLowerCase()
    counts.set(normalized, (counts.get(normalized) ?? 0) + 1)
  }))
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, limit).map(([word, count]) => ({ word, count }))
}
