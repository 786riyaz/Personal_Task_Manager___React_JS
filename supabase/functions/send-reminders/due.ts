// Which alerts fall inside a time window. Shared by the server job and the mobile app.
export type Task = { id: string; title: string; is_completed: boolean; completed_at?: string | null; reminder_at: string | null; due_date: string | null; due_time: string | null
  repeat_rule?: string | null; repeat_days?: number[] | null; remind_days?: number[] | null; remind_time?: string | null; skip_dates?: string[] | null }
export type Alert = { key: string; at: number; title: string; body: string; taskId?: string }
export type Clock = { toMs: (date: string, time: string) => number; dayOf: (ms: number) => string }

const noon = (d: string) => new Date(`${d}T12:00:00Z`)
export const addDays = (d: string, n: number) => new Date(noon(d).getTime() + n * 864e5).toISOString().slice(0, 10)
const num = (rule: string, d: string) => rule === 'weekly' ? noon(d).getUTCDay() : noon(d).getUTCDate()
export function occurs(rule: string, days: number[], date: string) {
  if (rule === 'daily') return true
  const n = num(rule, date)
  if (days.includes(n)) return true
  if (rule !== 'monthly') return false
  const d = noon(date), last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
  return n === last && days.some(x => x > last)
}
const daysOf = (t: Task, day: string) => t.repeat_days?.length ? t.repeat_days : [num(t.repeat_rule!, t.due_date ?? day)]
export const time12 = (t: string) => { const [h, m] = t.split(':'); return `${String(+h % 12 || 12).padStart(2, '0')}:${m} ${+h < 12 ? 'AM' : 'PM'}` }
export const dueOn = (t: Task, day: string) => t.repeat_rule
  ? (!t.due_date || t.due_date <= day) && occurs(t.repeat_rule, daysOf(t, day), day) && !t.skip_dates?.includes(day)
  : !!t.due_date && t.due_date <= day

/** Alerts with from <= time <= to. One-time reminders use remindFrom, so missed ones are not lost. */
export function alertsBetween(tasks: Task[], from: number, to: number, clock: Clock, remindFrom = from): Alert[] {
  const out: Alert[] = []
  const days: string[] = []
  for (let d = clock.dayOf(from); d <= clock.dayOf(to); d = addDays(d, 1)) days.push(d)
  for (const t of tasks) {
    const done = t.is_completed
    // a finished repeating task still comes round on later days
    if (done && !t.repeat_rule) continue
    const doneDay = done && t.completed_at ? clock.dayOf(Date.parse(t.completed_at)) : ''
    const push = (kind: 'reminded' | 'due', at: number, title: string, low = from) => {
      if (at >= low && at <= to && !out.some(a => a.key.endsWith(`:${t.id}:${at}`))) out.push({ key: `${kind}:${t.id}:${at}`, at, title, body: t.title, taskId: t.id })
    }
    const remind = t.reminder_at ? Date.parse(t.reminder_at) : 0
    if (remind && !done) push('reminded', remind, 'Reminder', remindFrom)
    const time = t.due_time?.slice(0, 5) ?? '00:00'
    if (t.repeat_rule) {
      for (const day of days) {
        if (t.skip_dates?.includes(day) || (done && day <= doneDay)) continue
        const due = dueOn(t, day) ? clock.toMs(day, time) : 0
        if (due) push('due', due, `Due at ${time12(time)}`)
        if ((t.remind_time || t.remind_days?.length) && occurs(t.repeat_rule, t.remind_days?.length ? t.remind_days : daysOf(t, day), day)) push('reminded', clock.toMs(day, t.remind_time?.slice(0, 5) ?? '00:00'), 'Reminder')
      }
    } else if (t.due_date || t.due_time) {
      const due = clock.toMs(t.due_date ?? clock.dayOf(to), time)
      if (due !== remind) push('due', due, `Due at ${time12(time)}`)
    }
  }
  return out
}

export type Prefs = { summary: boolean; at: string; quiet: boolean; from: string; to: string }
export const inQuiet = (p: Partial<Prefs> | null | undefined, hhmm: string) =>
  !!p?.quiet && p.from !== p.to && (p.from! < p.to! ? hhmm >= p.from! && hhmm < p.to! : hhmm >= p.from! || hhmm < p.to!)

export function summaryFor(tasks: Task[], day: string) {
  const due = tasks.filter(t => (!t.is_completed || t.repeat_rule) && dueOn(t, day))
  return due.length ? { title: `${due.length} ${due.length === 1 ? 'task' : 'tasks'} due today`, body: due.slice(0, 5).map(t => t.title.split('\n')[0]).join('\n') + (due.length > 5 ? `\n+${due.length - 5} more` : '') } : null
}
