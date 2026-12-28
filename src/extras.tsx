import { registerPush, serverPush } from './push'
import { useEffect, useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Data, List, iso, shift, formatDate, formatTime, taskDays, onToday, occurs } from './lib'
import { Icon } from "./icons"
import { isQuiet, summaryDue } from './quiet'
export function ListItem({ list, active, open }: { list: List; active: boolean; open: () => void }) {
const s = useSortable({ id: 'list:' + list.id, data: { list_id: list.id, group_id: null } })
return <div ref={s.setNodeRef} style={{ transform: CSS.Translate.toString(s.transform), transition: s.transition }}
className={`item flex items-center ${active ? 'on' : ''} ${s.isOver ? 'outline-2 outline-dashed outline-(--acc)' : ''}`}>
<button className="grip mut px-2 touch-none cursor-grab" aria-label={'Reorder ' + list.name} {...s.attributes} {...s.listeners}><Icon name="grip" /></button>
<button className="flex-1 text-left py-2" onClick={open}><span className="inline-block w-3 h-3 rounded-full mr-2" style={{ background: hue(list.id) }} />{list.name}</button>
</div>
}
export async function notify(title: string, body: string, tag: string) {
const [kind, taskId] = tag.split(':')
const task = ['reminded', 'due', 'snoozed'].includes(kind) ? taskId : undefined
const options: any = { body, tag, icon: './icon-192.png', data: { taskId: task }, actions: task ? [{ action: 'done', title: 'Mark complete' }, { action: 'snooze', title: 'Snooze 10 min' }] : [] }
// Android browsers only allow notifications through the service worker
const worker = await navigator.serviceWorker?.getRegistration()
if (worker?.active) await worker.showNotification(`Personal Task Manager: ${title}`, options)
else new Notification(`Personal Task Manager: ${title}`, { body, tag })
}
const DAY = 864e5
// Fires while the app is running (open or in the background); missed ones show on return
export function useReminders(data: Data, uid: string) {
useEffect(() => {
const register = () => registerPush().catch(e => console.warn('Push registration', e))
register()
// on by default: browsers only allow the permission question after a click or tap
if (!('Notification' in window) || Notification.permission !== 'default') return
const ask = () => { remove(); Notification.requestPermission().then(p => { if (p === 'granted') register() }) }
const remove = () => { window.removeEventListener('click', ask, true); window.removeEventListener('keydown', ask, true) }
window.addEventListener('click', ask, true)
window.addEventListener('keydown', ask, true)
return remove
}, [uid])
useEffect(() => {
const busy = new Set<string>()
const fire = async (key: string, title: string, body: string, fallback: boolean) => {
if (localStorage.getItem(key) || busy.has(key)) return
busy.add(key)
try {
// when the server is sending push messages, it delivers this one (no duplicates)
if (await serverPush()) { localStorage.setItem(key, '1'); return }
if ('Notification' in window && Notification.permission === 'granted') await notify(title, body, key)
else if (fallback) alert(`${title}: ${body}`)
else return
localStorage.setItem(key, '1')
} catch (e) { console.error('Notification failed', e) } finally { busy.delete(key) }
}
function check() {
if (isQuiet()) return // held back, then shown when quiet hours end
const today = iso()
if (summaryDue()) {
const due = data.tasks.filter(t => !t.is_completed && (t.repeat_rule ? onToday(t, today) && !t.skip_dates?.includes(today) : !!t.due_date && t.due_date <= today))
if (due.length) fire(`summary-${today}`, `${due.length} ${due.length === 1 ? 'task' : 'tasks'} due today`, due.slice(0, 5).map(t => t.title.split('\n')[0]).join('\n') + (due.length > 5 ? `\n+${due.length - 5} more` : ''), false)
}
checkTasks()
}
const checkTasks = () => data.tasks.forEach(t => {
const snooze = 'snooze:' + t.id, until = Number(localStorage.getItem(snooze))
if (t.is_completed) { if (until) localStorage.removeItem(snooze); return }
const now = Date.now()
if (until && until <= now) {
const key = `snoozed:${t.id}:${until}`
// cleared only once shown, unless it was snoozed again meanwhile
fire(key, 'Snoozed reminder', t.title, true).then(() => { if (localStorage.getItem(key) && Number(localStorage.getItem(snooze)) === until) localStorage.removeItem(snooze) })
}
const remind = t.reminder_at ? new Date(t.reminder_at).getTime() : 0
if (remind && remind <= now) fire(`reminded:${t.id}:${remind}`, 'Reminder', t.title, true)
// a missing date means today, a missing time means 12:00 AM
if (t.repeat_rule) {
const today = iso(), days = taskDays(t, today)
if (t.skip_dates?.includes(today)) return
const when = (time?: string | null) => new Date(`${today}T${time?.slice(0, 5) ?? '00:00'}`).getTime()
const due = onToday(t, today) ? when(t.due_time) : 0
if (due && due <= now) fire(`due:${t.id}:${due}`, `Due at ${formatTime(t.due_time?.slice(0, 5) ?? '00:00')}`, t.title, false)
if ((t.remind_time || t.remind_days?.length) && occurs(t.repeat_rule, t.remind_days?.length ? t.remind_days : days, today)) {
const ts = when(t.remind_time)
if (ts <= now && ts !== due) fire(`reminded:${t.id}:${ts}`, 'Reminder', t.title, true)
}
} else if (t.due_date || t.due_time) {
const time = t.due_time?.slice(0, 5) ?? '00:00'
const due = new Date(`${t.due_date ?? iso()}T${time}`).getTime()
if (due <= now && now - due < DAY && due !== remind) fire(`due:${t.id}:${due}`, `Due at ${formatTime(time)}`, t.title, false)
}
})
check()
const timer = setInterval(check, 15000)
document.addEventListener('visibilitychange', check)
return () => { clearInterval(timer); document.removeEventListener('visibilitychange', check) }
}, [data])
}
export function NotifyButton() {
const supported = 'Notification' in window
const [state, setState] = useState(supported ? Notification.permission : 'denied')
const click = async () => {
const p = await Notification.requestPermission()
setState(p)
if (p === 'granted') registerPush().catch(e => console.warn('Push registration', e))
if (p === 'granted') notify('Notifications are on', 'You will be alerted for reminders and due times.', 'test').catch(e => alert('Could not show a notification: ' + e.message))
}
if (!supported) return <p className="mut text-sm">Notifications are not supported here.</p>
if (state === 'denied') return <p className="mut text-sm">Notifications are blocked. Allow them in your system settings.</p>
return <button className="ghost" onClick={click}>{state === 'granted' ? 'Send test notification' : 'Enable notifications'}</button>
}
export function Report({ data }: { data: Data }) {
const days = [-6, -5, -4, -3, -2, -1, 0].map(shift)
const done = data.tasks.filter(t => t.completed_at && days.includes(iso(new Date(t.completed_at))))
const count = (day: string) => done.filter(t => iso(new Date(t.completed_at!)) === day).length
const max = Math.max(1, ...days.map(count))
return <div>
<p className="mb-4">{done.length} tasks completed in the last 7 days.</p>
{days.map(d => <div key={d} className="flex gap-3 items-center mb-2">
<span className="mut w-28 shrink-0">{formatDate(d)}</span>
<div className="h-4 rounded bg-(--acc)" style={{ width: `${count(d) / max * 60}%` }} />
<span>{count(d)}</span></div>)}
<h2 className="font-semibold mt-6 mb-2">By list</h2>
{data.lists.map(l => [l, done.filter(t => t.list_id === l.id).length] as const).filter(x => x[1]).map(([l, n]) => <p key={l.id}>{l.name}: {n}</p>)}
</div>
}
export const hue = (id: string) => `hsl(${[...id].reduce((n, c) => n + c.charCodeAt(0) * 7, 0) % 360} 80% 70%)`
type Ask = { title: string; initial: string; yesNo: boolean; done: (v: string | null) => void }
let show: (a: Ask) => void
export const ask = (title: string, initial = '', yesNo = false) => new Promise<string | null>(done => show({ title, initial, yesNo, done }))
export function Dialogs() {
const [a, setA] = useState<Ask | null>(null)
show = setA
if (!a) return null
const end = (v: string | null) => { a.done(v); setA(null) }
return <dialog ref={el => { if (el && !el.open) el.showModal() }} onCancel={() => end(null)}>
<form className="flex flex-col gap-4" onSubmit={e => { e.preventDefault(); end(a.yesNo ? 'yes' : String(new FormData(e.currentTarget).get('v'))) }}>
<h2 className="text-lg font-bold">{a.title}</h2>
{!a.yesNo && <input name="v" autoFocus required defaultValue={a.initial} aria-label={a.title} />}
<div className="flex justify-end gap-3"><button type="button" className="ghost" onClick={() => end(null)}>Cancel</button><button className="btn">{a.yesNo || a.title.startsWith('Type DELETE') ? 'Delete' : 'Save'}</button></div>
</form>
</dialog>
}
