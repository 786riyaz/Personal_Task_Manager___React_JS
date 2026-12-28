// Web Push: lets the server notify this browser even when the site is closed
import { sb } from './lib'
import { notifyPrefs } from './quiet'

const VAPID = import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined
let endpoint = ''
let cache = { at: 0, ok: false }

export async function registerPush() {
if (!VAPID || !('serviceWorker' in navigator) || !('PushManager' in window) || Notification.permission !== 'granted') return
const worker = await navigator.serviceWorker.ready
const key = Uint8Array.from(atob(VAPID.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))
const sub = await worker.pushManager.getSubscription() ?? await worker.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key })
const { error } = await sb.rpc('register_device', { p_token: sub.endpoint, p_kind: 'web', p_data: sub.toJSON(), p_timezone: Intl.DateTimeFormat().resolvedOptions().timeZone })
if (error) throw error
endpoint = sub.endpoint
cache.at = 0
await savePrefs()
}

/** True only if this browser is registered AND the server job ran in the last 5 minutes */
export async function serverPush() {
if (!endpoint) return false
if (Date.now() - cache.at < 60000) return cache.ok
const { data } = await sb.from('push_status').select('last_run').maybeSingle()
cache = { at: Date.now(), ok: !!data && Date.now() - Date.parse(data.last_run) < 300000 }
return cache.ok
}

export async function signOut() {
if (endpoint) await sb.from('push_devices').delete().eq('token', endpoint)
endpoint = ''
await sb.auth.signOut()
}

/** The server needs this device's quiet hours and daily summary choice */
export async function savePrefs() {
if (!endpoint) return
const { error } = await sb.from('push_devices').update({ prefs: notifyPrefs() }).eq('token', endpoint)
if (error) console.warn('Could not save notification settings', error.message)
}
