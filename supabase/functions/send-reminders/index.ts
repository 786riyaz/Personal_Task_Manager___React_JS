// Runs every minute: sends due reminders to every registered phone and browser
import { createClient } from 'npm:@supabase/supabase-js@2'
import webpush from 'npm:web-push@3.6.7'
import { dueAlerts, type Alert } from './due.ts'

const env = (k: string) => Deno.env.get(k) ?? ''

Deno.serve(async req => {
  if (!env('CRON_SECRET') || req.headers.get('x-cron-secret') !== env('CRON_SECRET')) return new Response('Forbidden', { status: 403 })
  const db = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'))
  webpush.setVapidDetails(env('VAPID_SUBJECT'), env('VAPID_PUBLIC_KEY'), env('VAPID_PRIVATE_KEY'))

  const { data: devices, error } = await db.from('push_devices').select('*').order('updated_at', { ascending: false })
  if (error) return new Response(error.message, { status: 500 })
  const now = Date.now()
  const iso = (ms: number) => new Date(ms).toISOString()
  let sent = 0

  for (const user of new Set(devices.map(d => d.user_id))) {
    const mine = devices.filter(d => d.user_id === user)
    const [tasks, lists] = await Promise.all([
      db.from('tasks').select('id,list_id,title,reminder_at,due_date,due_time').eq('user_id', user).eq('is_completed', false).is('deleted_at', null)
        .or(`and(reminder_at.gte.${iso(now - 9e5)},reminder_at.lte.${iso(now)}),and(due_time.not.is.null,due_date.gte.${iso(now - 2 * 864e5).slice(0, 10)},due_date.lte.${iso(now + 2 * 864e5).slice(0, 10)})`),
      db.from('lists').select('id').eq('user_id', user).not('deleted_at', 'is', null),
    ])
    if (tasks.error || lists.error) return new Response((tasks.error ?? lists.error)!.message, { status: 500 })
    const trashed = new Set(lists.data.map(l => l.id))

    for (const a of dueAlerts(tasks.data.filter(t => !trashed.has(t.list_id)), mine[0].timezone, now)) {
      // claim it first, so two runs never send the same alert
      const claim = await db.from('push_sent').insert({ user_id: user, key: a.key })
      if (claim.error) continue
      const results = await Promise.all(mine.map(d => send(db, d, a)))
      if (results.some(Boolean)) sent++
      else await db.from('push_sent').delete().eq('user_id', user).eq('key', a.key) // retry next minute
    }
  }
  await db.from('push_sent').delete().lt('sent_at', iso(now - 7 * 864e5))
  await db.from('push_status').upsert({ id: 1, last_run: iso(now) })
  return Response.json({ sent })
})

async function send(db: any, d: any, a: Alert): Promise<boolean> {
  const forget = () => db.from('push_devices').delete().eq('token', d.token)
  try {
    if (d.kind === 'web') {
      await webpush.sendNotification(d.data, JSON.stringify({ title: `Personal Task Manager: ${a.title}`, body: a.body, tag: a.key }), { TTL: 86400, urgency: 'high' })
      return true
    }
    const res = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to: d.token, title: a.title, body: a.body, sound: 'default', priority: 'high', channelId: 'reminders' }),
    })
    const { data } = await res.json()
    if (data?.status === 'ok') return true
    console.error('Expo push', data)
    if (data?.details?.error === 'DeviceNotRegistered') await forget()
  } catch (e: any) {
    console.error('Push failed', e?.statusCode, e?.message)
    if (e?.statusCode === 404 || e?.statusCode === 410) await forget()
  }
  return false
}
