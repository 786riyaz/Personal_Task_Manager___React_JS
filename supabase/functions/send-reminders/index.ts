// Runs every minute: sends due reminders to every registered phone and browser
import { createClient } from 'npm:@supabase/supabase-js@2'
import webpush from 'npm:web-push@3.6.7'
import { alertsBetween, inQuiet, summaryFor, type Alert, type Clock } from './due.ts'

const env = (k: string) => Deno.env.get(k) ?? ''

/** Date and time in the device's own time zone */
function clockFor(timeZone: string): Clock & { timeOf: (ms: number) => string } {
  const parts = (at: number) => Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
    .formatToParts(new Date(at)).map(x => [x.type, x.value]))
  const offset = (at: number) => { const p = parts(at); return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(at / 1000) * 1000 }
  return {
    toMs: (date, time) => { const g = Date.parse(`${date}T${time.slice(0, 5)}:00Z`); return g - offset(g - offset(g)) },
    dayOf: at => { const p = parts(at); return `${p.year}-${p.month}-${p.day}` },
    timeOf: at => { const p = parts(at); return `${p.hour}:${p.minute}` },
  }
}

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
    const [tasks, lists, snoozes] = await Promise.all([
      db.from('tasks').select('*').eq('user_id', user).is('deleted_at', null).or('is_completed.eq.false,repeat_rule.not.is.null'),
      db.from('lists').select('id').eq('user_id', user).not('deleted_at', 'is', null),
      db.from('snoozes').select('*').eq('user_id', user).lte('until', iso(now)).gte('until', iso(now - 864e5)),
    ])
    if (tasks.error || lists.error) return new Response((tasks.error ?? lists.error)!.message, { status: 500 })
    const trashed = new Set(lists.data.map(l => l.id))
    const live = tasks.data.filter(t => !trashed.has(t.list_id))

    for (const d of mine) {
      const clock = clockFor(d.timezone)
      const hhmm = clock.timeOf(now), prefs = d.prefs ?? {}
      if (inQuiet(prefs, hhmm)) continue // sent when quiet hours end
      // just after quiet hours, look back far enough to include what was held
      let window = 15 * 60000
      if (prefs.quiet) {
        const ended = clock.toMs(clock.dayOf(now), prefs.to), length = (ended - clock.toMs(clock.dayOf(now), prefs.from) + 864e5) % 864e5
        if (now >= ended && now - ended < window) window += length
      }
      const alerts: Alert[] = alertsBetween(live, now - window, now, clock)
      for (const s of snoozes.data ?? []) {
        const task = live.find(t => t.id === s.task_id && !t.is_completed), at = Date.parse(s.until)
        if (task && now - at < window) alerts.push({ key: `snoozed:${task.id}:${at}`, at, title: 'Snoozed reminder', body: task.title, taskId: task.id })
      }
      const summary = prefs.summary && hhmm >= prefs.at ? summaryFor(live, clock.dayOf(now)) : null
      if (summary) alerts.push({ key: `summary-${clock.dayOf(now)}`, at: now, ...summary })

      for (const a of alerts) {
        // claim it first, so two runs never send the same alert to a device
        const key = `${a.key}|${d.token}`
        const claim = await db.from('push_sent').insert({ user_id: user, key })
        if (claim.error) continue
        if (await send(db, d, a)) sent++
        else await db.from('push_sent').delete().eq('user_id', user).eq('key', key) // retry next minute
      }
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
      await webpush.sendNotification(d.data, JSON.stringify({ title: `Personal Task Manager: ${a.title}`, body: a.body, tag: a.key, taskId: a.taskId }), { TTL: 86400, urgency: 'high' })
      return true
    }
    const res = await fetch('https://exp.host/--/api/v2/push/send', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to: d.token, title: a.title, body: a.body, sound: 'default', priority: 'high', channelId: 'reminders', data: { taskId: a.taskId }, ...(a.taskId && { categoryId: 'task' }) }),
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
