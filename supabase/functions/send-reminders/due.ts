export type Task = { id: string; title: string; reminder_at: string | null; due_date: string | null; due_time: string | null }
export type Alert = { key: string; title: string; body: string }

/** Offset of a time zone from UTC, in ms, at a given instant */
function offset(at: number, timeZone: string) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
    .formatToParts(new Date(at)).map(x => [x.type, x.value]))
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(at / 1000) * 1000
}
export function localToUtc(date: string, time: string, timeZone: string) {
  const guess = Date.parse(`${date}T${time.slice(0, 5)}:00Z`)
  return guess - offset(guess - offset(guess, timeZone), timeZone)
}
const time12 = (t: string) => { const [h, m] = t.split(':'); return `${String(+h % 12 || 12).padStart(2, '0')}:${m} ${+h < 12 ? 'AM' : 'PM'}` }

/** Alerts that became due within the last 15 minutes (same keys as the apps use) */
export function dueAlerts(tasks: Task[], timeZone: string, now: number): Alert[] {
  const fresh = (at: number) => at <= now && now - at < 15 * 60000
  return tasks.flatMap(t => {
    const out: Alert[] = []
    const remind = t.reminder_at ? Date.parse(t.reminder_at) : 0
    if (remind && fresh(remind)) out.push({ key: `reminded:${t.id}:${remind}`, title: 'Reminder', body: t.title })
    if (t.due_date && t.due_time) {
      const at = localToUtc(t.due_date, t.due_time, timeZone)
      if (at !== remind && fresh(at)) out.push({ key: `due:${t.id}:${at}`, title: `Due at ${time12(t.due_time)}`, body: t.title })
    }
    return out
  })
}
