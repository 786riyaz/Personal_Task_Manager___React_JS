// "Mark done" and "Snooze" pressed on a notification
import { useEffect, useRef, useState } from 'react'
import { Store } from './data'
import { sb } from './lib'

export async function snooze(taskId: string, minutes: number) {
const until = Date.now() + minutes * 60000
localStorage.setItem('snooze:' + taskId, String(until)) // used when server push is off
const { error } = await sb.from('snoozes').upsert({ task_id: taskId, until: new Date(until).toISOString() })
if (error) console.warn('Snooze stays on this device', error.message)
}

export function useNotificationActions(store: Store) {
// a notification that was clicked: show all the choices inside the app
const [asked, setAsked] = useState<string | null>(null)
const latest = useRef(store)
latest.current = store
const waiting = useRef<{ action: string; taskId: string }[]>([])
const run = () => {
const s = latest.current
if (s.loading) return
waiting.current.splice(0).forEach(({ action, taskId }) => {
if (action === 'snooze') snooze(taskId, 10)
if (action === 'open') setAsked(taskId)
const task = s.data.tasks.find(t => t.id === taskId)
if (action === 'done' && task && !task.is_completed) s.toggle(task)
})
}
useEffect(run, [store.data, store.loading])
useEffect(() => {
// opened by the notification while the app was closed
const q = new URLSearchParams(location.search), action = q.get('action'), taskId = q.get('task')
if (action && taskId) { waiting.current.push({ action, taskId }); history.replaceState(null, '', location.pathname); run() }
const message = (e: MessageEvent) => { if (e.data?.action) { waiting.current.push(e.data); run() } }
navigator.serviceWorker?.addEventListener('message', message)
return () => navigator.serviceWorker?.removeEventListener('message', message)
}, [])
const task = store.data.tasks.find(t => t.id === asked && !t.is_completed)
return { task, close: () => setAsked(null),
done: () => { if (task) store.toggle(task); setAsked(null) },
later: (minutes: number) => { if (task) snooze(task.id, minutes); setAsked(null) } }
}
