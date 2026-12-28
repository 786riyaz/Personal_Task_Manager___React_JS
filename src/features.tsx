import { ask, hue } from './extras'
import { ScheduleText, kindName } from './regular'
import { PriorityChip, TagChips } from './labels'
import { useRef, useState } from 'react'
import { Data, Task, iso, shift, formatDate, formatTime, weekday, percent, occurs, taskDays } from './lib'
import { Store } from './data'
export function DateChips({ value, set }: { value: string; set: (v: string) => void }) {
const chips = [['Today', iso()], ['Tomorrow', shift(1)], ['Sunday', shift(7 - new Date().getDay())]]
return <>{chips.map(([name, d]) => <button type="button" key={name} aria-pressed={value === d} className={value === d ? 'btn sm' : 'ghost sm'} onClick={() => set(value === d ? '' : d)}>{name}</button>)}</>
}
export function Calendar({ tasks, open, add }: { tasks: Task[]; open: (id: string) => void; add: (day: string) => void }) {
const [mode, setMode] = useState<'week' | 'month'>('month'), [step, setStep] = useState(0)
const [picked, setPicked] = useState(iso())
const touch = useRef<[number, number]>([0, 0])
const now = new Date(), y = now.getFullYear(), m = now.getMonth()
const first = mode === 'week' ? new Date(y, m, now.getDate() - (now.getDay() + 6) % 7 + step * 7) : new Date(y, m + step, 1)
const lead = mode === 'week' ? 0 : (first.getDay() + 6) % 7
const count = mode === 'week' ? 7 : Math.ceil((lead + new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()) / 7) * 7
const days = Array.from({ length: count }, (_, i) => iso(new Date(first.getFullYear(), first.getMonth(), first.getDate() - lead + i)))
// repeating tasks also appear on every later day in their schedule
const later = (t: Task, d: string) => !!t.repeat_rule && d >= iso() && (!t.due_date || d > t.due_date) && occurs(t.repeat_rule, taskDays(t, iso()), d) && !t.skip_dates?.includes(d)
const on = (d: string) => tasks.filter(t => t.due_date === d || later(t, d)).sort((a, b) => (a.due_time ?? '99').localeCompare(b.due_time ?? '99'))
const go = (n: number) => { const s = n ? step + n : 0; setStep(s); setPicked(n ? iso(mode === 'week' ? new Date(y, m, now.getDate() + s * 7) : new Date(y, m + s, 1)) : iso()) }
const event = (t: Task, d: string) => <button key={t.id} className={`event ${t.is_completed && t.due_date === d ? 'is-done' : ''}`} onClick={() => open(t.id)}>
{t.due_time && <small>{formatTime(t.due_time)}</small>}<span>{t.title}</span>{t.is_completed && t.due_date === d && <b className="tick" title="Done" aria-label="Done">✓</b>}</button>
return <div className="cal">
<div className="cal-bar">
<b>{mode === 'month' ? first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : `${formatDate(days[0])} to ${formatDate(days[6])}`}</b>
<div className="seg">{(['week', 'month'] as const).map(v => <button key={v} aria-pressed={mode === v} onClick={() => { setMode(v); setStep(0); setPicked(iso()) }}>{v === 'week' ? 'Week' : 'Month'}</button>)}</div>
<div className="seg"><button aria-label="Previous" onClick={() => go(-1)}>‹</button><button onClick={() => go(0)}>Today</button><button aria-label="Next" onClick={() => go(1)}>›</button></div>
</div>
<div className="cal-body" data-mode={mode} onTouchStart={e => { touch.current = [e.touches[0].clientX, e.touches[0].clientY] }} onTouchEnd={e => {
const dx = e.changedTouches[0].clientX - touch.current[0], dy = e.changedTouches[0].clientY - touch.current[1]
if (Math.abs(dx) > 60 && Math.abs(dx) > 1.5 * Math.abs(dy)) go(dx < 0 ? 1 : -1)
}}>
{mode === 'week' ? <div className="week">{days.map(d => <section key={d} className={d === iso() ? 'today' : ''}>
<div className="day-head"><h3>{weekday(d)} <span>{formatDate(d)}</span></h3><button className="ghost sm" onClick={() => add(d)}>+ Add task</button></div>
<div>{on(d).map(t => event(t, d))}{!on(d).length && <p className="mut">No tasks</p>}</div>
</section>)}</div>
: <>
<div className="month">
{days.slice(0, 7).map(d => <div key={d} className="dow">{weekday(d)}</div>)}
{days.map(d => { const list = on(d); return <div key={d} onClick={() => setPicked(d)} onDoubleClick={e => { if (!(e.target as HTMLElement).closest('.event')) add(d) }} className={`day ${d === iso() ? 'today' : ''} ${d === picked ? 'picked' : ''} ${+d.slice(5, 7) !== first.getMonth() + 1 ? 'outside' : ''}`}>
<button className="num" aria-label={`${formatDate(d)}, ${list.length} tasks`} aria-pressed={d === picked} onClick={() => setPicked(d)}>{+d.slice(8)}</button>
<div className="titles">{list.slice(0, 2).map(t => event(t, d))}{list.length > 2 && <button className="more" onClick={() => setPicked(d)}>+{list.length - 2} more</button>}</div>
<div className="dots">{list.slice(0, 3).map(t => <i key={t.id} />)}</div>
</div> })}
</div>
<section className="agenda"><div className="day-head"><h2>{weekday(picked, true)}, {formatDate(picked)}</h2><button className="ghost sm" onClick={() => add(picked)}>+ Add task</button></div>{on(picked).map(t => event(t, picked))}{!on(picked).length && <p className="mut">Nothing due on this day.</p>}</section>
</>}
</div>
</div>
}
function TrashInfo({ type, x, lists, groups, tasks, subtasks }: { type: string; x: any; lists: Data['lists']; groups: Data['task_groups']; tasks: Data['tasks']; subtasks: Data['subtasks'] }) {
const list = lists.find(l => l.id === x.list_id)
const listChip = list && <span className="chip"><i className="dot" style={{ background: hue(list.id) }} />{list.name}</span>
const chips = 'flex flex-wrap gap-1.5 my-1.5'
if (type !== 'tasks') {
const count = tasks.filter(t => (type === 'lists' ? t.list_id : t.group_id) === x.id).length
return <div className={chips}>{type === 'task_groups' && listChip}<span className="chip">{count} task(s)</span></div>
}
const task = x as Task, group = groups.find(g => g.id === task.group_id), subs = subtasks.filter(s => s.task_id === task.id)
const reminder = task.reminder_at ? new Date(task.reminder_at) : null
return <>
<div className={chips}>
{listChip}
{group && <span className="chip">Group: {group.name}</span>}
<span className="chip">{task.is_completed ? 'Completed' : 'Not completed'}</span>
{task.is_important && <span className="chip">Important</span>}
<PriorityChip value={task.priority} />
<TagChips tags={task.tags} />
{percent(task) > 0 && <span className="chip">Progress: {percent(task)}%</span>}
{task.repeat_rule && <span className="chip">{kindName(task.repeat_rule)}{task.repeat_rule !== 'daily' && <>: <ScheduleText task={task} /></>}</span>}
{!task.repeat_rule && task.due_date && <span className="chip">Due: {formatDate(task.due_date)}</span>}
{task.due_time && <span className="chip">Time: {formatTime(task.due_time.slice(0, 5))}</span>}
{reminder && <span className="chip">Reminder: {formatDate(iso(reminder))}, {formatTime(reminder.toTimeString().slice(0, 5))}</span>}
{task.remind_time && <span className="chip">Reminder time: {formatTime(task.remind_time.slice(0, 5))}</span>}
</div>
{task.notes && <div className="text-sm mut mb-1.5">{task.notes}</div>}
{subs.length > 0 && <ul className="text-sm mb-1.5">{subs.map(s => <li key={s.id} className={s.is_completed ? 'line-through mut' : ''}>• {s.title}</li>)}</ul>}
</>
}
export function Trash({ store }: { store: Store }) {
const { lists, task_groups, tasks } = store.all
const subtasks = store.all.subtasks
const live = new Set(store.data.lists.map(l => l.id))
const items = [
...lists.filter(x => x.deleted_at).map(x => ({ t: 'lists' as const, kind: 'List', name: x.name, x })),
...task_groups.filter(x => x.deleted_at && live.has(x.list_id)).map(x => ({ t: 'task_groups' as const, kind: 'Group', name: x.name, x })),
...tasks.filter(x => x.deleted_at && live.has(x.list_id)).map(x => ({ t: 'tasks' as const, kind: 'Task', name: x.title, x })),
].sort((a, b) => b.x.deleted_at!.localeCompare(a.x.deleted_at!))
const destroy = (t: 'lists' | 'task_groups' | 'tasks', id: string, kind: string) =>
ask(`Permanently delete this ${kind.toLowerCase()}?${t === 'lists' ? ' Its tasks and groups are deleted too.' : ''} This cannot be undone.`, '', true).then(v => { if (v) store.purge(t, [id]) })
const emptyTrash = () => ask('Permanently delete everything in Trash? This cannot be undone.', '', true).then(v => {
if (v) for (const t of ['tasks', 'task_groups', 'lists'] as const) store.purge(t, (store.all[t] as { id: string; deleted_at?: string | null }[]).filter(x => x.deleted_at).map(x => x.id))
})
return <div>
<div className="flex gap-3 items-center justify-between mb-3">
<p className="mut">Items are removed for good after 7 days. Restore a list to get back what was in it.</p>
{items.length > 0 && <button className="danger shrink-0" onClick={emptyTrash}>Empty Trash</button>}
</div>
{!items.length && <p>Trash is empty.</p>}
{items.map(({ t, kind, name, x }) => <div key={x.id} className="box flex gap-3 items-start mb-2">
<div className="flex-1 min-w-0 whitespace-pre-wrap break-words">{name}<TrashInfo type={t} x={x} lists={lists} groups={task_groups} tasks={tasks} subtasks={subtasks} />
<div className="mut text-xs">{kind}, deleted {formatDate(iso(new Date(x.deleted_at!)))}</div></div>
<button className="btn sm" onClick={() => store.edit(t, x.id, { deleted_at: null })}>Restore</button>
<button className="danger sm" onClick={() => destroy(t, x.id, kind)}>Delete</button>
</div>)}
</div>
}
export function Backup({ store, uid }: { store: Store; uid: string }) {
const save = () => {
const a = document.createElement('a')
a.href = URL.createObjectURL(new Blob([JSON.stringify(store.data, null, 2)], { type: 'application/json' }))
a.download = `personal-task-manager-backup-${formatDate(iso())}.json`
a.click()
setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
// adds what is missing and brings back trashed items; never overwrites live ones
const load = async (file?: File) => {
if (!file) return
try {
const d: Data = JSON.parse(await file.text())
const names = ['lists', 'task_groups', 'tasks', 'subtasks'] as const
if (!names.every(n => Array.isArray(d[n]))) throw new Error('This is not a task backup.')
if (d.lists.some(l => l.user_id && l.user_id !== uid)) throw new Error('This backup belongs to another account.')
let n = 0
names.forEach(t => {
const have = new Set<string>(store.data[t].map(r => r.id))
d[t].filter(r => !have.has(r.id)).forEach(r => { store.add(t, { ...r, ...(t !== 'subtasks' && { deleted_at: null }) }); n++ })
})
alert(`Imported ${n} item(s).`)
} catch (e) { alert('Import failed: ' + (e as Error).message) }
}
return <>
<button className="ghost mb-1" onClick={save}>Export backup</button>
<label className="ghost mb-1 text-center cursor-pointer">Import backup<input type="file" accept=".json" hidden onChange={e => { load(e.target.files?.[0]); e.target.value = '' }} /></label>
</>
}
