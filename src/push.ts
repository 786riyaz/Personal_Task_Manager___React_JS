import { useEffect, useState } from 'react'
import { Data } from './lib'
const api = `${import.meta.env.BASE_URL}api/push`
// Sends upcoming reminders to the local push server. Does nothing where there is none (e.g. GitHub Pages).
export function usePush(data: Data, loading: boolean) {
const [granted, setGranted] = useState(false)
useEffect(() => {
const check = () => setGranted('Notification' in window && Notification.permission === 'granted')
check()
const t = setInterval(check, 3000)
return () => clearInterval(t)
}, [])
useEffect(() => {
if (loading || !granted || !('serviceWorker' in navigator) || !('PushManager' in window)) return
const sync = async () => {
const res = await fetch(`${api}/key`)
if (!res.ok) return
const { key } = await res.json()
const reg = await navigator.serviceWorker.ready
const sub = await reg.pushManager.getSubscription() ?? await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key })
const reminders = data.tasks.filter(t => t.reminder_at && !t.is_completed && new Date(t.reminder_at).getTime() > Date.now())
.map(t => { const at = new Date(t.reminder_at!).getTime(); return { at, title: t.title, tag: `reminded:${t.id}:${at}` } })
await fetch(`${api}/sync`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sub, reminders }) })
}
sync().catch(() => {})
}, [data, loading, granted])
}
