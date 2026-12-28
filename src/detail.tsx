// Edit a task: the same window and sections as "New task". Every change saves by itself.
import { useEffect, useRef, useState } from 'react'
import { Store } from './data'
import { DateField, TimeField } from './fields'
import { Icon } from './icons'
import { allTags, TagInput } from './labels'
import { friendlyDate, iso, isRegular, isSkipped, nextOn, onToday, percent, shift, Task } from './lib'
import { Chip, Line, Section, Switch } from './newtask'
import { Notes } from './notes'
import { kindName, Schedule } from './regular'
import { Subtasks, subsOf } from './subtasks'

export function Detail({ task, store, close, onDelete }: { task: Task; store: Store; close: () => void; onDelete: () => void }) {
const [title, setTitle] = useState(task.title)
const [drag, setDrag] = useState<number | null>(null) // slider value until released, so one change is saved
const set = (p: Partial<Task>) => store.edit('tasks', task.id, p)
const latest = useRef({ title, task })
latest.current = { title, task }
const saveTitle = () => { const l = latest.current, t = l.title.trim(); if (t && l.title !== l.task.title) { latest.current.task = { ...l.task, title: t }; set({ title: t }) } }
const done = () => { saveTitle(); close() }
const box = useRef<HTMLDivElement>(null)
useEffect(() => { box.current?.focus() }, [])

const today = iso()
const lists = store.data.lists
const groups = store.data.task_groups.filter(g => g.list_id === task.list_id)
const home = lists.find(l => l.is_my_day)?.id === task.list_id
const regular = isRegular(task)
const subs = subsOf(store, task.id)
const progress = subs.length ? Math.round(subs.filter(s => s.is_completed).length * 100 / subs.length) : drag ?? percent(task)
const local = task.reminder_at ? new Date(new Date(task.reminder_at).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''
const rDate = local.slice(0, 10), rTime = local.slice(11, 16)
const remind = (d: string, t: string) => {
if (d && 'Notification' in window && Notification.permission === 'default') Notification.requestPermission()
set({ reminder_at: d ? new Date(`${d}T${t || '09:00'}`).toISOString() : null })
}
const plan = (p: Partial<Task>) => set({ ...p, ...(p.repeat_days && { due_date: nextOn(task.repeat_rule!, p.repeat_days, today) }) })
const repeat = (rule: Task['repeat_rule']) => {
if (rule === task.repeat_rule) return
const now = new Date()
const days = rule === 'weekly' ? [now.getDay()] : rule === 'monthly' ? [now.getDate()] : null
set({ repeat_rule: rule, ...((days || 'repeat_days' in task) && { repeat_days: days, remind_days: null }), ...(!rule && 'remind_time' in task && { remind_time: null }), ...(rule && { due_date: today, reminder_at: null }) })
}
const work = (on: boolean) => {
if (on) store.data.tasks.filter(t => t.is_current && t.id !== task.id).forEach(t => store.edit('tasks', t.id, { is_current: false }))
set({ is_current: on, ...(on && { my_day_date: today }) })
}
const saveProgress = () => {
if (drag === null) return
setDrag(null)
if (drag === 100) store.toggle(task)
else set(drag ? { progress_done: drag, progress_total: 100 } : { progress_done: null, progress_total: null })
}
const skipped = isSkipped(task)
const canSkip = 'skip_dates' in task && regular && !task.is_completed && onToday(task, today)

return <div className="nt-scrim" onPointerDown={e => { if (e.target === e.currentTarget) done() }}>
<div className="nt" ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Task details" onKeyDown={e => {
if (e.key === 'Escape' || (e.key === 'Enter' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); e.stopPropagation(); done() }
}}>
<header>
<button type="button" className="icon-btn" aria-label="Close" onClick={done}>×</button>
<h2>{regular ? 'Edit regular task' : 'Edit task'}</h2>
<button type="button" className={`icon-btn star ${task.is_important ? 'on' : ''}`} aria-label="Important" aria-pressed={task.is_important} onClick={() => set({ is_important: !task.is_important })}><Icon name="important" /></button>
<button type="button" className="btn" onClick={done}>Done</button>
</header>
<div className="nt-body">
<div className="nt-wide">
<textarea className="nt-title" rows={2} value={title} aria-label="Task name" onChange={e => setTitle(e.target.value)} onBlur={saveTitle} />
<p className="mut text-sm">{task.is_completed ? 'Completed. ' : skipped ? 'Skipped today. ' : !regular && task.due_date ? `Due ${friendlyDate(task.due_date)}. ` : ''}Changes are saved automatically.</p>
</div>
<div className="nt-col">
<Section title="Schedule">
<div className="nt-chips" role="group" aria-label="Repeat">
<span className="mut">Repeat</span>
{(['daily', 'weekly', 'monthly'] as const).map(r => <Chip key={r} on={task.repeat_rule === r} onClick={() => repeat(r)}>{kindName(r)}</Chip>)}
{task.repeat_rule && <Chip onClick={() => repeat(null)}>Clear</Chip>}
</div>
{regular ? <Schedule plan={task} set={plan} /> : <>
<div className="nt-chips">
{([['Today', today], ['Tomorrow', shift(1)], ['Next week', shift(7)]] as const).map(([name, d]) => <Chip key={name} on={task.due_date === d} onClick={() => set(task.due_date === d ? { due_date: null, due_time: null } : { due_date: d })}>{name}</Chip>)}
</div>
<Line label="Due date"><DateField label="Due date" value={task.due_date ?? ''} onChange={v => set({ due_date: v || null, ...(!v && { due_time: null }) })} /></Line>
<Line label="Time"><TimeField label="Due time" value={task.due_time?.slice(0, 5) ?? ''} onChange={v => set({ due_time: v || null, due_date: task.due_date ?? today })} /></Line>
<Line label="Reminder date"><DateField label="Reminder date" value={rDate} onChange={v => remind(v, rTime)} /></Line>
<Line label="Reminder time"><TimeField label="Reminder time" value={rTime} onChange={v => remind(v ? rDate || task.due_date || today : '', v)} /></Line>
</>}
</Section>
<Section title="List">
<div className="nt-chips">{lists.map(l => <Chip key={l.id} on={l.id === task.list_id} onClick={() => { if (l.id !== task.list_id) set({ list_id: l.id, group_id: null }) }}>{l.name}</Chip>)}</div>
{groups.length > 0 && <div className="nt-chips">{[{ id: '', name: 'No group' }, ...groups].map(g => <Chip key={g.id} on={g.id === (task.group_id ?? '')} onClick={() => set({ group_id: g.id || null })}>{g.name}</Chip>)}</div>}
</Section>
<Section title="Options">
<Switch label="Important" value={task.is_important} onChange={v => set({ is_important: v })} />
{!home && !regular && <Switch label="Add to My Day" value={task.my_day_date === today} onChange={v => set(v ? { my_day_date: today } : { my_day_date: null, is_current: false })} />}
{!task.is_completed && <Switch label="Work on this now" value={task.is_current} onChange={work} />}
</Section>
</div>
<div className="nt-col">
{store.upgraded && <Section title="Priority and tags">
<div className="nt-chips">{([null, 'high', 'medium', 'low'] as const).map(p => <Chip key={p ?? 'none'} on={(task.priority ?? null) === p} onClick={() => set({ priority: p })}>{p ? kindName(p) : 'None'}</Chip>)}</div>
<TagInput value={task.tags ?? []} onChange={tags => set({ tags: tags.length ? tags : null })} known={allTags(store.data.tasks)} />
</Section>}
<Section title="Subtasks">
<Subtasks taskId={task.id} store={store} />
{!task.is_completed && (subs.length ? <p className="mut text-sm">Progress {progress}%, counted from subtasks.</p> : <label className="block">
<span className="flex justify-between"><span>Progress</span><b>{progress}%</b></span>
<input type="range" min={0} max={100} step={10} value={progress} className="nt-range" onChange={e => setDrag(+e.target.value)} onPointerUp={saveProgress} onKeyUp={saveProgress} onBlur={saveProgress} />
</label>)}
</Section>
{store.upgraded && <Section title="Notes">
<Notes value={task.notes ?? ''} save={notes => set({ notes: notes.trim() ? notes : null })} />
</Section>}
</div>
</div>
<footer className="nt-actions">
<button type="button" className="danger" onClick={onDelete}><Icon name="trash" /> Delete</button>
{canSkip && <button type="button" className="ghost" onClick={() => set({ is_current: false, skip_dates: skipped ? task.skip_dates!.filter(d => d !== today) : [...(task.skip_dates ?? []), today] })}>{skipped ? 'Undo skip' : 'Skip today'}</button>}
<button type="button" className="btn" onClick={() => { saveTitle(); store.toggle(latest.current.task); close() }}>{task.is_completed ? 'Reopen task' : 'Mark complete'}</button>
</footer>
</div>
</div>
}
