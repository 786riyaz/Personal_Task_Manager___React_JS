import { useEffect, useState } from 'react'
import { Task } from './lib'
import { Store } from './data'
import { notify } from './extras'

const MINUTE = 60000
const LENGTH = { focus: 25 * MINUTE, short: 5 * MINUTE, long: 15 * MINUTE }
type Phase = keyof typeof LENGTH
type Timer = { id: string; phase: Phase; left: number; endsAt: number | null; rounds: number }

const fresh = (id: string): Timer => ({ id, phase: 'focus', left: LENGTH.focus, endsAt: null, rounds: 0 })
const load = (): Timer | null => { try { return JSON.parse(localStorage.getItem('focus')!) } catch { return null } }
const phaseAfter = (t: Timer) => {
  if (t.phase !== 'focus') return { phase: 'focus' as Phase, rounds: t.rounds }
  const rounds = t.rounds + 1
  return { phase: (rounds % 4 ? 'short' : 'long') as Phase, rounds }
}

// Pomodoro for the task marked "Work on this now"
export function FocusTimer({ task, store, open }: { task?: Task; store: Store; open: (id: string) => void }) {
  const [saved, setTimer] = useState<Timer | null>(load)
  const [now, setNow] = useState(Date.now())
  const timer = task ? (saved?.id === task.id ? saved : fresh(task.id)) : null

  // stopping or finishing the task ends its timer
  useEffect(() => {
    // another task became current: its timer starts from zero
    if (timer && saved && saved.id !== timer.id) setTimer(timer)
    else if (timer) localStorage.setItem('focus', JSON.stringify(timer))
    else { localStorage.removeItem('focus'); if (saved) setTimer(null) }
  }, [timer?.id, saved])

  useEffect(() => {
    if (!timer?.endsAt) return
    const tick = () => setNow(Date.now())
    tick()
    const t = setInterval(tick, 500)
    return () => clearInterval(t)
  }, [timer?.endsAt])

  useEffect(() => {
    if (!task || !timer?.endsAt || Date.now() < timer.endsAt) return
    const { phase, rounds } = phaseAfter(timer)
    // the break starts by itself, unless the app was closed when focus ended
    const start = phase !== 'focus' && Date.now() - timer.endsAt < MINUTE
    setTimer({ ...timer, phase, rounds, left: LENGTH[phase], endsAt: start ? Date.now() + LENGTH[phase] : null })
    const [title, body] = phase === 'focus' ? ['Break over', `Back to: ${task.title}`] : ['Focus session done', `Take a ${LENGTH[phase] / MINUTE} minute break.`]
    notify(title, body, `focus:${task.id}`).catch(e => console.error('Notification failed', e))
  }, [now, timer?.endsAt])

  if (!task || !timer) return null
  const left = timer.endsAt ? Math.max(0, timer.endsAt - now) : timer.left
  const seconds = Math.ceil(left / 1000)
  const clock = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
  const running = !!timer.endsAt
  const toggle = () => {
    setNow(Date.now())
    setTimer({ ...timer, left, endsAt: running ? null : Date.now() + left })
  }
  return <section className="focus" aria-label="Focus timer">
    <button type="button" className="focus-task" onClick={() => open(task.id)} title={task.title}>{task.title}</button>
    <div className="flex items-center gap-2">
      <b className="focus-clock">{clock}</b>
      <span className="mut text-xs flex-1">{timer.phase === 'focus' ? `Focus ${timer.rounds + 1}` : 'Break'}</span>
      <button type="button" className="btn sm" onClick={toggle}>{running ? 'Pause' : 'Start'}</button>
      {timer.phase === 'focus'
        ? <button type="button" className="ghost sm" onClick={() => setTimer(fresh(task.id))}>Reset</button>
        : <button type="button" className="ghost sm" onClick={() => setTimer({ ...timer, phase: 'focus', left: LENGTH.focus, endsAt: null })}>Skip break</button>}
      <button type="button" className="ghost sm" title="Stop working on this" aria-label="Stop working on this" onClick={() => store.edit('tasks', task.id, { is_current: false })}>×</button>
    </div>
  </section>
}
