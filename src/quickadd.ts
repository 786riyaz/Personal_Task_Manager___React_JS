import { type Priority, iso, shift } from './lib'
// Reads only the words at the END of the first line, so ordinary titles stay as typed
export function quickAdd(text: string, dates: boolean, labels: boolean) {
  const [first, ...rest] = text.split('\n')
  let line = first.trimEnd(), date = '', time = '', priority: Priority | undefined
  const tags: string[] = []
  const take = (re: RegExp, use: (m: RegExpMatchArray) => void) => {
    const m = line.match(re)
    // never leave the title empty
    if (!m || !line.slice(0, m.index).trim()) return false
    use(m); line = line.slice(0, m.index).trimEnd(); return true
  }
  while (
    (labels && take(/\s#(\p{L}[\p{L}\p{N}_-]*)$/u, m => tags.unshift(m[1].toLowerCase()))) ||
    (labels && !priority && take(/\s!(high|medium|low)$/i, m => { priority = m[1].toLowerCase() as Priority })) ||
    (!time && take(/\s(?:at\s+)?(1[0-2]|0?[1-9])(?::([0-5]\d))?\s?([ap])m$/i, m => { time = `${String(+m[1] % 12 + (m[3].toLowerCase() === 'p' ? 12 : 0)).padStart(2, '0')}:${m[2] ?? '00'}` })) ||
    (!time && take(/\s(?:at\s+)?([01]?\d|2[0-3]):([0-5]\d)$/, m => { time = `${m[1].padStart(2, '0')}:${m[2]}` })) ||
    (dates && !date && take(/\s(today|tomorrow|next week)$/i, m => { const w = m[1].toLowerCase(); date = w === 'today' ? iso() : shift(w === 'tomorrow' ? 1 : 7) }))
  );
  return { title: [line, ...rest].join('\n'), date, time, priority, tags }
}
