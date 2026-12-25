// Serves the built app and sends Web Push (VAPID) reminders. No Supabase changes needed.
import express from 'express'
import webpush from 'web-push'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'

const BASE = '/Personal_Task_Manager___React_JS/' // must match vite.config.ts
const PORT = process.env.PORT || 4173
const load = (file, fallback) => (existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : fallback)
const save = (file, value) => writeFileSync(file, JSON.stringify(value))

let keys = load('.vapid.json', null)
if (!keys) save('.vapid.json', (keys = webpush.generateVAPIDKeys()))
webpush.setVapidDetails(process.env.VAPID_SUBJECT || 'mailto:admin@example.com', keys.publicKey, keys.privateKey)

const devices = load('.push.json', {}) // endpoint -> { sub, reminders, sent }
const PUSH_HOSTS = /(\.googleapis\.com|\.push\.services\.mozilla\.com|\.push\.apple\.com|\.notify\.windows\.com)$/

const app = express()
app.use(express.json({ limit: '200kb' }))
app.get(`${BASE}api/push/key`, (_, res) => res.json({ key: keys.publicKey }))
app.post(`${BASE}api/push/sync`, (req, res) => {
  const { sub, reminders } = req.body ?? {}
  let host = ''
  try { host = new URL(sub.endpoint).hostname } catch {}
  if (!PUSH_HOSTS.test(host) || !Array.isArray(reminders)) return res.sendStatus(400)
  devices[sub.endpoint] = { sub, reminders, sent: devices[sub.endpoint]?.sent ?? [] }
  save('.push.json', devices)
  res.sendStatus(204)
})
app.use(BASE, express.static('dist'))
app.get('/', (_, res) => res.redirect(BASE))

setInterval(async () => {
  for (const [endpoint, d] of Object.entries(devices)) {
    for (const r of d.reminders.filter((r) => r.at <= Date.now() && !d.sent.includes(r.tag))) {
      d.sent = [...d.sent, r.tag].slice(-500)
      try {
        await webpush.sendNotification(d.sub, JSON.stringify(r), { TTL: 86400 })
      } catch (e) {
        if (e.statusCode === 404 || e.statusCode === 410) delete devices[endpoint]
        else console.error('Push failed:', e.message)
      }
      save('.push.json', devices)
    }
  }
}, 15000)

app.listen(PORT, () => console.log(`Running at http://localhost:${PORT}${BASE}`))
