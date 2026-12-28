import { Subtasks, subsOf } from './subtasks'
import { hue } from './extras'
import { ScheduleText, kindName } from './regular'
import { Schedule } from './regular'
import { useState, KeyboardEvent, CSSProperties } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { useDroppable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import { Task, percent, isRegular, onToday, nextOn, iso, isSkipped, friendlyDate, formatTime, shift } from './lib'
import { Store } from './data'
import { DateField, TimeField } from './fields'
import { PriorityChip, TagChips, PrioritySelect, TagInput } from './labels'
import { Notes } from './notes'
import { Icon } from './icons'
export const submitKey = (fn: () => void) => (e: KeyboardEvent) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); fn() } }
export function Composer({ onSave, placeholder }: { onSave: (text: string) => void; placeholder: string }) {
const [text, setText] = useState('')
const save = () => { if (text.trim()) { onSave(text.trim()); setText('') } }
return <div className="flex gap-2 items-end">
<textarea className="flex-1" rows={Math.min(6, text.split('\n').length)} value={text} placeholder={placeholder} onChange={e => setText(e.target.value)} onKeyDown={submitKey(save)} />
<button className="btn" onClick={save}><Icon name="plus" /> Add</button>
</div>
}
export function Zone({ id, data, children, className = '' }: any) {
const { setNodeRef, isOver } = useDroppable({ id, data })
return <div ref={setNodeRef} className={`${className} rounded-lg ${isOver ? 'outline-2 outline-dashed outline-(--acc)' : ''}`}>{children}</div>
}
export function Row({ task, store, open, showList, menu }: { task: Task; store: Store; open: () => void; showList: boolean; menu: (x: number, y: number) => void }) {
const s = useSortable({ id: task.id, data: { task } })
const today = iso()
const time = task.due_time?.slice(0, 5)
const regular = isRegular(task)
const skipped = isSkipped(task)
const late = regular ? !skipped && !task.is_completed && !!time && onToday(task, today) && time < new Date().toTimeString().slice(0, 5) : !!task.due_date && !task.is_completed && (task.due_date < today || (task.due_date === today && !!time && time < new Date().toTimeString().slice(0, 5)))
const due = regular ? time && `${late ? 'Overdue: ' : ''}${formatTime(time)}` : task.due_date && `${late ? 'Overdue: ' : ''}${friendlyDate(task.due_date)}${time ? ', ' + formatTime(time) : ''}`
const subs = subsOf(store, task.id), subsDone = subs.filter(x => x.is_completed).length
// with subtasks, progress is counted from them
const pct = task.is_completed ? 0 : subs.length ? Math.round(subsDone * 100 / subs.length) : percent(task)
const showPie = !task.is_completed && (subs.length > 0 || pct > 0)
const [expanded, setExpanded] = useState(false)
const list = showList ? store.data.lists.find(l => l.id === task.list_id) : undefined
const kind = task.repeat_rule
return <div ref={s.setNodeRef} onContextMenu={e => { if ((e.target as HTMLElement).closest('input[type=text],textarea')) return; e.preventDefault(); menu(e.clientX, e.clientY) }} style={{ transform: CSS.Translate.toString(s.transform), transition: s.transition, opacity: s.isDragging ? .5 : 1, ...(list && { '--list': hue(list.id) }) } as CSSProperties}
className={`task flex gap-2.5 items-start p-2.5 ${task.is_current ? 'now' : ''} ${kind ? 'rep-' + kind : ''} ${list ? 'from-list' : ''}`}>
<button className="mut touch-none cursor-grab" aria-label="Drag task" {...s.attributes} {...s.listeners}><Icon name="grip" /></button>
{showPie ? <button className="pie mt-0.5" style={{ '--p': `${pct}%` } as CSSProperties} onClick={() => store.toggle(task)} aria-label={`Complete (${pct}% done)`} title="Mark complete" />
: <input type="checkbox" className="check mt-0.5" checked={task.is_completed} onChange={() => store.toggle(task)} aria-label="Complete" />}
<div className="flex-1 min-w-0">
<button className="w-full text-left" onClick={open}>
<div className={`whitespace-pre-wrap break-words ${task.is_completed ? 'mut' : ''}`}>{task.title}</div>
{task.is_current && <div className="text-xs text-(--now)">Working on now</div>}
{(task.is_completed || showPie || list || skipped || due || kind || task.priority || !!task.tags?.length || task.notes) && <div className="flex flex-wrap gap-1.5 mt-1.5">
{task.is_completed && <span className="chip done">✓ {regular ? 'Done today' : 'Done'}</span>}
{showPie && <span className="chip">{pct}%</span>}
<PriorityChip value={task.priority} />
{list && <span className="chip"><i className="dot" style={{ background: hue(list.id) }} />{list.name}</span>}
{regular && kind !== 'daily' && <span className="chip"><ScheduleText task={task} /></span>}
{skipped && <span className="chip">Skipped today</span>}
{due && <span className={`chip ${late ? 'late' : ''}`}>{due}</span>}
{kind && <span className="chip kind">{kindName(kind)}</span>}
<TagChips tags={task.tags} />
{task.notes && <span className="chip">Notes</span>}
</div>}
</button>
{late && !regular && <div className="flex flex-wrap gap-1.5 mt-1.5">
{([['Today', 0], ['Tomorrow', 1], ['Next week', 7]] as const).filter(([, n]) => n > 0 || task.due_date! < today).map(([label, n]) => <button type="button" key={label} className="ghost sm" onClick={() => store.edit('tasks', task.id, { due_date: shift(n) })}>{label}</button>)}
</div>}
{subs.length > 0 && <button type="button" className="mut text-xs font-semibold mt-1.5" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? '▾' : '▸'} {subsDone}/{subs.length} subtasks</button>}
{expanded && subs.length > 0 && <div className="mt-1.5"><Subtasks taskId={task.id} store={store} /></div>}
</div>
<div className="row-actions">
<button className="icon-btn only-touch" aria-label="Task actions" onClick={e => menu(e.clientX, e.clientY)}>⋮</button>
<button className={`icon-btn star ${task.is_important ? 'on' : ''}`} aria-label="Important" aria-pressed={task.is_important} onClick={() => store.edit('tasks', task.id, { is_important: !task.is_important })}><Icon name="star" /></button>
</div>
</div>
}
