import { useEffect } from 'react'
import { Task, iso, isSkipped, onToday } from './lib'
import { Store } from './data'

export type MenuAt = { id: string; x: number; y: number }

export function TaskMenu({ at, store, close, edit, remove }: { at: MenuAt; store: Store; close: () => void; edit: () => void; remove: (t: Task) => void }) {
  useEffect(() => {
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    addEventListener('keydown', key); addEventListener('resize', close)
    return () => { removeEventListener('keydown', key); removeEventListener('resize', close) }
  }, [])
  const task = store.data.tasks.find(t => t.id === at.id)
  if (!task) return null
  const run = (fn: () => void) => () => { fn(); close() }
  const set = (p: Partial<Task>) => store.edit('tasks', task.id, p)
  const work = () => {
    store.data.tasks.filter(t => t.is_current && t.id !== task.id).forEach(t => store.edit('tasks', t.id, { is_current: false }))
    set({ is_current: !task.is_current, my_day_date: iso() })
  }
  return <>
    <div className="fixed inset-0 z-40" onPointerDown={close} onContextMenu={e => { e.preventDefault(); close() }} />
    <div role="menu" className="box fixed z-50 flex flex-col gap-1 w-56 max-h-[90vh] overflow-y-auto"
      style={{ left: Math.max(8, Math.min(at.x, innerWidth - 232)), top: Math.max(8, Math.min(at.y, innerHeight - 320)) }}>
      <button className="item" onClick={run(edit)}>Edit</button>
      {!task.is_completed && <button className="item" onClick={run(work)}>{task.is_current ? 'Stop working on this' : 'Work on this'}</button>}
      {'skip_dates' in task && task.repeat_rule && !task.is_completed && onToday(task, iso()) && <button className="item" onClick={run(() => set({ is_current: false,
        skip_dates: isSkipped(task) ? task.skip_dates!.filter(d => d !== iso()) : [...(task.skip_dates ?? []), iso()] }))}>{isSkipped(task) ? 'Undo skip' : 'Skip today'}</button>}
      <label className="mut text-xs">Move to
        <select className="w-full" value={task.list_id} onChange={e => { set({ list_id: e.target.value, group_id: null }); close() }}>
          {store.data.lists.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </label>
      {store.upgraded && <label className="mut text-xs">Priority
        <select className="w-full" value={task.priority ?? ''} onChange={e => { set({ priority: (e.target.value || null) as Task['priority'] }); close() }}>
          <option value="">None</option><option value="high">High</option><option value="medium">Medium</option><option value="low">Low</option>
        </select>
      </label>}
      <button className="danger" onClick={run(() => remove(task))}>Delete</button>
    </div>
  </>
}
