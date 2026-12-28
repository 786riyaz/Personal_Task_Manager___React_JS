import { Task, iso, occurs, nextOn, taskDays } from './lib'

const at = (date: string) => new Date(`${date}T12:00`)

// Days a repeating task was done: the saved list, plus the completed copies the app keeps.
export function doneDates(task: Task, all: Task[]) {
  const days = new Set(task.done_dates ?? [])
  const prefix = task.id.slice(0, -8)
  for (const t of all) {
    const tail = t.id.slice(-8)
    if (t.id !== task.id && t.is_completed && !t.repeat_rule && t.id.startsWith(prefix) && /^20\d{6}$/.test(tail))
      days.add(`${tail.slice(0, 4)}-${tail.slice(4, 6)}-${tail.slice(6)}`)
  }
  if (task.is_completed && task.completed_at) days.add(iso(new Date(task.completed_at)))
  return [...days].sort()
}

export type Occurrence = { date: string; done: boolean }

// every scheduled day from the first completion on, with whether it was done
export function history(task: Task, all: Task[], today = iso()) {
  const rule = task.repeat_rule!, days = taskDays(task, today)
  // a task ticked early counts for the scheduled day that followed
  const done = new Set(doneDates(task, all).map(d => nextOn(rule, days, d)))
  const first = [...done].sort()[0]
  const list: Occurrence[] = []
  if (first) {
    const end = [...done].sort().pop()!
    const last = end > today ? end : today
    for (const d = at(first); iso(d) <= last; d.setDate(d.getDate() + 1)) {
      const date = iso(d)
      if (occurs(rule, days, date) && (done.has(date) || !task.skip_dates?.includes(date)) && (date <= today || done.has(date))) list.push({ date, done: done.has(date) })
    }
  }
  let best = 0, run = 0
  for (const o of list) { run = o.done ? run + 1 : 0; best = Math.max(best, run) }
  // today is still open, so not doing it yet does not end the streak
  const counted = list.length && !list[list.length - 1].done && list[list.length - 1].date === today ? list.slice(0, -1) : list
  let current = 0
  for (let i = counted.length - 1; i >= 0 && counted[i].done; i--) current++
  return { list, counted, current, best }
}
