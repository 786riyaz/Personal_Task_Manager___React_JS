import { createClient } from '@supabase/supabase-js'
export const sb = createClient(import.meta.env.VITE_SUPABASE_URL || 'http://missing.local', import.meta.env.VITE_SUPABASE_ANON_KEY || 'missing')
export type List = { id: string; name: string; position: number; is_my_day?: boolean; deleted_at?: string | null; user_id?: string }
export type Group = List & { list_id: string }
export type Task = { id: string; list_id: string; group_id: string | null; title: string; is_important: boolean; is_completed: boolean; completed_at: string | null; due_date: string | null; my_day_date: string | null; repeat_rule: 'daily' | 'weekly' | 'monthly' | null; position: number; is_current: boolean; due_time: string | null; reminder_at: string | null; deleted_at?: string | null }
export type Sub = { id: string; task_id: string; title: string; is_completed: boolean; position: number }
export type Data = { lists: List[]; task_groups: Group[]; tasks: Task[]; subtasks: Sub[] }
export const iso = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
export const shift = (days: number) => { const d = new Date(); d.setDate(d.getDate() + days); return iso(d) }
export function nextDate(from: string, rule: string) {
const [y, m, d] = from.split('-').map(Number)
if (rule === 'monthly') return iso(new Date(y, m, Math.min(d, new Date(y, m + 1, 0).getDate())))
return iso(new Date(y, m - 1, d + (rule === 'weekly' ? 7 : 1)))
}
export const shortDate = (s: string) => {
const [y, m, d] = s.split('-').map(Number)
const text = `${String(d).padStart(2, '0')} ${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][m - 1]}`
return y === new Date().getFullYear() ? text : `${text} ${y}`
}
// Today, Tomorrow, Yesterday, a weekday within the coming week, else "05 Dec"
export const friendlyDate = (s: string) => {
if (s === iso()) return 'Today'
if (s === shift(1)) return 'Tomorrow'
if (s === shift(-1)) return 'Yesterday'
for (let i = 2; i < 7; i++) if (s === shift(i)) return new Date(s + 'T00:00').toLocaleDateString('en-GB', { weekday: 'long' })
return shortDate(s)
}
