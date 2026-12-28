// "New task" window, the same on every page: full screen on phones, a centred dialog on larger screens
import { useState, useRef, type ReactNode } from 'react'
import { Store } from './data'
import { DateField, TimeField } from './fields'
import { Icon } from './icons'
import { allTags, TagInput } from './labels'
import { iso, nextOn, Priority, shift, Task } from './lib'
import { quickAdd } from './quickadd'
import { kindName, Plan, Schedule } from './regular'

const hhmm = () => new Date().toTimeString().slice(0, 5)
/** local Date from "YYYY-MM-DD" and "HH:MM" */
const toDate = (date: string, time = '00:00') => new Date(`${date}T${time}:00`)

type Props = { store: Store; view: string; listId?: string; homeId?: string; day?: string; close: () => void; added: (extra: Partial<Task>, repeats: boolean) => void }

export const Section = ({ title, children }: { title: string; children: ReactNode }) => <section><h3>{title}</h3><div className="nt-card">{children}</div></section>
export const Chip = ({ on, onClick, children }: { on?: boolean; onClick: () => void; children: ReactNode }) =>
<button type="button" className={`nt-chip ${on ? 'on' : ''}`} aria-pressed={!!on} onClick={onClick}>{children}</button>
export const Line = ({ label, children }: { label: string; children: ReactNode }) => <div className="nt-line"><span>{label}</span>{children}</div>
export const Switch = ({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) =>
<label className="nt-line"><span>{label}</span><input type="checkbox" role="switch" className="nt-switch" checked={value} onChange={e => onChange(e.target.checked)} /></label>

export function NewTask({ store, view, listId, homeId, day, close, added }: Props) {
const { lists, task_groups, tasks } = store.data
const today = iso()
const [title, setTitle] = useState(''), [notes, setNotes] = useState('')
const [target, setTarget] = useState(listId ?? homeId ?? ''), [group, setGroup] = useState('')
// date and time start as "now"; the reminder follows them until it is changed by hand
const [now] = useState(() => hhmm())
const [date, setDate] = useState(day ?? today), [time, setTime] = useState(now)
const [own, setOwn] = useState<{ date: string; time: string } | null>(null)
const rDate = own ? own.date : date && time ? date : '', rTime = own ? own.time : date ? time : ''
const [plan, setPlan] = useState<Plan>({ repeat_rule: null, repeat_days: null, due_time: now, remind_days: null, remind_time: now })
const ownRemind = useRef(false)
const [priority, setPriority] = useState<Priority | null>(null), [tagList, setTags] = useState<string[]>([])
const [important, setImportant] = useState(view === 'important'), [myDay, setMyDay] = useState(view === 'myday'), [working, setWorking] = useState(false)
const [progress, setProgress] = useState(0)
const [subs, setSubs] = useState<string[]>([]), [sub, setSub] = useState('')
const [error, setError] = useState('')

const tags = allTags(tasks)
const groups = task_groups.filter(g => g.list_id === target)
const rule = plan.repeat_rule

const repeat = (r: Plan['repeat_rule']) => {
const from = date ? toDate(date) : new Date()
setPlan({ ...plan, repeat_rule: r, repeat_days: r === 'weekly' ? [from.getDay()] : r === 'monthly' ? [from.getDate()] : null, remind_days: null })
}
const change = (p: Partial<Plan>) => {
if ('remind_time' in p || 'remind_days' in p) ownRemind.current = true
setPlan(v => ({ ...v, ...p, ...('due_time' in p && !ownRemind.current && { remind_time: p.due_time }) }))
}
const addSub = () => { if (sub.trim()) { setSubs([...subs, sub.trim()]); setSub('') } }

const save = () => {
if (!title.trim()) return setError('Type a task name first.')
const list_id = lists.some(l => l.id === target) ? target : homeId
if (!list_id) return setError('Create a list first.')
const q = quickAdd(title.trim(), !rule, store.upgraded)
const known = (x: string) => tags.find(k => k.toLowerCase() === x) ?? x
const p = q.priority ?? priority, all = [...new Set([...tagList, ...q.tags.map(known)])]
const extra: Partial<Task> = { ...(p && { priority: p }), ...(all.length && { tags: all }) }
const row: Partial<Task> = { ...extra, title: q.title, list_id, group_id: groups.some(g => g.id === group) ? group : null,
is_important: important, my_day_date: myDay || working ? today : null, ...(working && { is_current: true }),
...(store.upgraded && notes.trim() && { notes: notes.trim() }), ...(progress > 0 && !subs.length && !sub.trim() && { progress_done: progress, progress_total: 100 }) }
if (rule) {
const planned = Object.fromEntries(Object.entries(plan).filter(([, v]) => v !== null)) as Partial<Task>
Object.assign(row, planned, q.time && { due_time: q.time, ...(!ownRemind.current && { remind_time: q.time }) }, { due_date: nextOn(rule, plan.repeat_days ?? [], date || today) })
} else {
const due = q.date || date, at = q.time || (due ? time : '')
const remindDay = own ? own.date : at ? due || today : '', remindAt = own ? own.time : at
Object.assign(row, { due_date: due || (at ? today : null), due_time: at || null, reminder_at: remindDay && (own || toDate(remindDay, remindAt).getTime() > Date.now()) ? toDate(remindDay, remindAt || '09:00').toISOString() : null })
}
if ((row.reminder_at || row.remind_time) && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission()
if (working) tasks.filter(t => t.is_current).forEach(t => store.edit('tasks', t.id, { is_current: false }))
const id = store.newTask(row)
const allSubs = sub.trim() ? [...subs, sub.trim()] : subs
allSubs.forEach((t, i) => store.add('subtasks', { task_id: id, title: t, is_completed: false, position: Date.now() + i }))
added(extra, !!rule)
close()
}

return <div className="nt-scrim" onPointerDown={e => { if (e.target === e.currentTarget && !title.trim()) close() }}>
<div className="nt" role="dialog" aria-modal="true" aria-label="New task" onKeyDown={e => {
if (e.key === 'Escape') { e.stopPropagation(); close() }
if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); save() }
}}>
<header>
<button type="button" className="icon-btn" aria-label="Close" onClick={close}>×</button>
<h2>{rule ? 'New regular task' : 'New task'}</h2>
<button type="button" className="btn" onClick={save}>Save</button>
</header>
<div className="nt-body">
<div className="nt-wide">
<textarea autoFocus className="nt-title" rows={2} value={title} aria-label="Task name" placeholder="What do you want to do?" onChange={e => { setTitle(e.target.value); setError('') }} />
{error && <p role="alert" className="text-(--bad)">{error}</p>}
</div>
<div className="nt-col">
<Section title="Schedule">
<div className="nt-chips" role="group" aria-label="Repeat">
<span className="mut">Repeat</span>
{(['daily', 'weekly', 'monthly'] as const).map(r => <Chip key={r} on={rule === r} onClick={() => repeat(r)}>{kindName(r)}</Chip>)}
{rule && <Chip onClick={() => repeat(null)}>Clear</Chip>}
</div>
{rule ? <Schedule plan={plan} set={change} /> : <>
<div className="nt-chips">
{([['Today', today], ['Tomorrow', shift(1)], ['Next week', shift(7)]] as const).map(([name, d]) => <Chip key={name} on={date === d} onClick={() => { setDate(date === d ? '' : d); if (date !== d && !time) setTime(now) }}>{name}</Chip>)}
</div>
<Line label="Due date"><DateField label="Due date" value={date} onChange={v => { setDate(v); if (!v) setTime(''); else if (!time) setTime(now) }} /></Line>
<Line label="Time"><TimeField label="Due time" value={time} onChange={setTime} /></Line>
<Line label="Reminder date"><DateField label="Reminder date" value={rDate} onChange={v => setOwn({ date: v, time: v ? rTime || now : '' })} /></Line>
<Line label="Reminder time"><TimeField label="Reminder time" value={rTime} onChange={v => setOwn({ date: v ? rDate || date || today : '', time: v })} /></Line>
</>}
</Section>
<Section title="List">
<div className="nt-chips">{lists.map(l => <Chip key={l.id} on={l.id === target} onClick={() => { setTarget(l.id); setGroup('') }}>{l.name}</Chip>)}</div>
{groups.length > 0 && <div className="nt-chips">{[{ id: '', name: 'No group' }, ...groups].map(g => <Chip key={g.id} on={g.id === group} onClick={() => setGroup(g.id)}>{g.name}</Chip>)}</div>}
</Section>
<Section title="Options">
<Switch label="Important" value={important} onChange={setImportant} />
<Switch label="Add to My Day" value={myDay || working} onChange={v => { setMyDay(v); if (!v) setWorking(false) }} />
<Switch label="Work on this now" value={working} onChange={setWorking} />
</Section>
</div>
<div className="nt-col">
{store.upgraded && <Section title="Priority and tags">
<div className="nt-chips">{([null, 'high', 'medium', 'low'] as const).map(p => <Chip key={p ?? 'none'} on={priority === p} onClick={() => setPriority(p)}>{p ? kindName(p) : 'None'}</Chip>)}</div>
<TagInput value={tagList} onChange={setTags} known={tags} />
</Section>}
<Section title="Subtasks">
{subs.map((t, i) => <div key={i} className="nt-line"><span>• {t}</span><button type="button" className="icon-btn mut" aria-label={`Remove subtask ${t}`} onClick={() => setSubs(subs.filter((_, n) => n !== i))}><Icon name="trash" /></button></div>)}
<div className="flex gap-2">
<input className="flex-1 min-w-0" value={sub} aria-label="Add a subtask" placeholder="Add a subtask" onChange={e => setSub(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); addSub() } }} />
<button type="button" className="ghost" onClick={addSub}><Icon name="plus" /> Add</button>
</div>
{!subs.length && <label className="block">
<span className="flex justify-between"><span>Progress</span><b>{progress}%</b></span>
<input type="range" min={0} max={90} step={10} value={progress} className="nt-range" onChange={e => setProgress(+e.target.value)} />
</label>}
</Section>
{store.upgraded && <Section title="Notes">
<textarea rows={4} value={notes} aria-label="Notes" placeholder="Details and links" onChange={e => setNotes(e.target.value)} />
</Section>}
</div>
</div>
<footer><button type="button" className="btn" onClick={save}>Add task</button></footer>
</div>
</div>
}
