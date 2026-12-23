import { useState } from 'react'
import { Data, Task, iso, shift, shortDate } from './lib'
import { Store } from './data'
export function DateChips({ value, set }: { value: string; set: (v: string) => void }) {
const chips = [['Today', iso()], ['Tomorrow', shift(1)], ['Sunday', shift(7 - new Date().getDay())]]
return <>{chips.map(([name, d]) => <button type="button" key={name} aria-pressed={value === d} className={value === d ? 'btn sm' : 'ghost sm'} onClick={() => set(value === d ? '' : d)}>{name}</button>)}</>
}
export function Calendar({ tasks, open }: { tasks: Task[]; open: (id: string) => void }) {
const [mode, setMode] = useState<'week' | 'month'>('week'), [step, setStep] = useState(0)
const now = new Date(), y = now.getFullYear(), m = now.getMonth()
const first = mode === 'week' ? new Date(y, m, now.getDate() - (now.getDay() + 6) % 7 + step * 7) : new Date(y, m + step, 1)
const lead = mode === 'week' ? 0 : (first.getDay() + 6) % 7
const count = mode === 'week' ? 7 : Math.ceil((lead + new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()) / 7) * 7
const days = Array.from({ length: count }, (_, i) => iso(new Date(first.getFullYear(), first.getMonth(), first.getDate() - lead + i)))
return <div>
<div className="flex flex-wrap gap-2 items-center mb-3">
<button className="ghost sm" aria-label="Previous" onClick={() => setStep(step - 1)}>‹</button>
<button className="ghost sm" onClick={() => setStep(0)}>Today</button>
<button className="ghost sm" aria-label="Next" onClick={() => setStep(step + 1)}>›</button>
<b className="flex-1">{mode === 'month' ? first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }) : `${shortDate(days[0])} to ${shortDate(days[6])}`}</b>
<button className="btn sm" onClick={() => { setMode(mode === 'week' ? 'month' : 'week'); setStep(0) }}>{mode === 'week' ? 'Month view' : 'Week view'}</button>
</div>
<div className="overflow-x-auto"><div className="grid grid-cols-7 gap-1 min-w-[40rem]">
{days.map(d => <div key={d} className={`border rounded-lg p-1 min-h-24 min-w-0 ${d === iso() ? 'border-(--acc)' : 'border-(--line)'} ${mode === 'month' && +d.slice(5, 7) !== first.getMonth() + 1 ? 'opacity-40' : ''}`}>
<div className="mut text-xs mb-1">{new Date(d + 'T00:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' })}</div>
{tasks.filter(t => t.due_date === d).map(t => <button key={t.id} className={`block w-full text-left truncate text-sm rounded px-1 mb-1 bg-(--card) ${t.is_completed ? 'line-through mut' : ''}`} onClick={() => open(t.id)}>{t.title}</button>)}
</div>)}
</div></div>
</div>
}
export function Trash({ store }: { store: Store }) {
const { lists, task_groups, tasks } = store.all
const live = new Set(store.data.lists.map(l => l.id))
const items = [
...lists.filter(x => x.deleted_at).map(x => ({ t: 'lists' as const, kind: 'List', name: x.name, x })),
...task_groups.filter(x => x.deleted_at && live.has(x.list_id)).map(x => ({ t: 'task_groups' as const, kind: 'Group', name: x.name, x })),
...tasks.filter(x => x.deleted_at && live.has(x.list_id)).map(x => ({ t: 'tasks' as const, kind: 'Task', name: x.title, x })),
].sort((a, b) => b.x.deleted_at!.localeCompare(a.x.deleted_at!))
return <div>
<p className="mut mb-3">Items are removed for good after 7 days. Restore a list to get back what was in it.</p>
{!items.length && <p>Trash is empty.</p>}
{items.map(({ t, kind, name, x }) => <div key={x.id} className="box flex gap-3 items-start mb-2">
<div className="flex-1 min-w-0 whitespace-pre-wrap break-words">{name}<div className="mut text-xs">{kind}, deleted {shortDate(iso(new Date(x.deleted_at!)))}</div></div>
<button className="btn sm" onClick={() => store.edit(t, x.id, { deleted_at: null })}>Restore</button>
</div>)}
</div>
}
export function Backup({ store, uid }: { store: Store; uid: string }) {
const save = () => {
const a = document.createElement('a')
a.href = URL.createObjectURL(new Blob([JSON.stringify(store.data, null, 2)], { type: 'application/json' }))
a.download = `tasks-backup-${iso()}.json`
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
