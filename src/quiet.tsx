import { useState } from 'react'
import { TimeField } from './fields'

const KEY = 'notify-prefs'
const defaults = { summary: false, at: '08:00', quiet: false, from: '22:00', to: '07:00' }
// per device, both off until switched on
export const notifyPrefs = (): typeof defaults => { try { return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch { return defaults } }
const clock = () => new Date().toTimeString().slice(0, 5)
export function isQuiet() {
  const p = notifyPrefs(), now = clock()
  if (!p.quiet || p.from === p.to) return false
  return p.from < p.to ? now >= p.from && now < p.to : now >= p.from || now < p.to
}
export const summaryDue = () => { const p = notifyPrefs(); return p.summary && clock() >= p.at }

export function NotifyPrefs({ onChange }: { onChange?: () => void }) {
  const [p, setP] = useState(notifyPrefs)
  const set = (change: Partial<typeof defaults>) => { const next = { ...p, ...change }; setP(next); localStorage.setItem(KEY, JSON.stringify(next)); onChange?.() }
  const time = (label: string, key: 'at' | 'from' | 'to') => <div className="flex justify-between items-center gap-2"><span>{label}</span><TimeField label={label} value={p[key]} onChange={v => { if (v) set({ [key]: v }) }} /></div>
  return <div className="flex flex-col gap-2">
    <label className="flex gap-2 items-center"><input type="checkbox" className="check" checked={p.summary} onChange={e => set({ summary: e.target.checked })} />Daily summary notification</label>
    {p.summary && time('Send at', 'at')}
    <label className="flex gap-2 items-center"><input type="checkbox" className="check" checked={p.quiet} onChange={e => set({ quiet: e.target.checked })} />Quiet hours</label>
    {p.quiet && <>{time('From', 'from')}{time('Until', 'to')}</>}
  </div>
}
