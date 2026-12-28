import { useState, ReactNode, CSSProperties } from 'react'
import { DndContext, DragEndEvent, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Sub } from './lib'
import { Store } from './data'
import { Icon } from './icons'

export const subsOf = (store: Store, taskId: string) => store.data.subtasks.filter(s => s.task_id === taskId).sort((a, b) => a.position - b.position)

// wraps anything that can be dragged by the grip it is given
export function Draggable({ id, children }: { id: string; children: (grip: ReactNode) => ReactNode }) {
  const s = useSortable({ id })
  const grip = <button type="button" className="mut touch-none cursor-grab" aria-label="Drag to reorder" {...s.attributes} {...s.listeners}><Icon name="grip" /></button>
  return <div ref={s.setNodeRef} style={{ transform: CSS.Translate.toString(s.transform), transition: s.transition, opacity: s.isDragging ? .5 : 1 } as CSSProperties}>{children(grip)}</div>
}

function SubRow({ sub, store }: { sub: Sub; store: Store }) {
  return <Draggable id={sub.id}>{grip => <div className="flex gap-2 items-center py-0.5">
    {grip}
    <input type="checkbox" className="check" aria-label={sub.title} checked={sub.is_completed} onChange={() => store.edit('subtasks', sub.id, { is_completed: !sub.is_completed })} />
    <span className={`flex-1 min-w-0 break-words ${sub.is_completed ? 'line-through mut' : ''}`}>{sub.title}</span>
    <button type="button" className="ghost sm" onClick={() => store.remove('subtasks', sub.id)}>Remove</button>
  </div>}</Draggable>
}

export function Subtasks({ taskId, store }: { taskId: string; store: Store }) {
  const [text, setText] = useState('')
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }))
  const subs = subsOf(store, taskId)
  const dragEnd = ({ active, over }: DragEndEvent) => {
    const i = subs.findIndex(s => s.id === active.id), j = subs.findIndex(s => s.id === over?.id)
    if (i < 0 || j < 0 || i === j) return
    arrayMove(subs, i, j).forEach((s, n) => { if (s.position !== n) store.edit('subtasks', s.id, { position: n }) })
  }
  const add = () => { if (text.trim()) { store.add('subtasks', { task_id: taskId, title: text.trim(), is_completed: false }); setText('') } }
  return <div className="flex flex-col gap-1">
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={dragEnd}>
      <SortableContext items={subs.map(s => s.id)} strategy={verticalListSortingStrategy}>{subs.map(s => <SubRow key={s.id} sub={s} store={store} />)}</SortableContext>
    </DndContext>
    <div className="flex gap-2">
      <input className="flex-1 min-w-0" value={text} aria-label="Add a subtask" placeholder="Add a subtask" onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) add() }} />
      <button type="button" className="ghost" onClick={add}><Icon name="plus" /> Add</button>
    </div>
  </div>
}

// subtasks typed before the task itself is saved
export function DraftSubtasks({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const [open, setOpen] = useState(false), [text, setText] = useState('')
  const commit = () => { if (text.trim()) { onChange([...value, text.trim()]); setText('') } }
  return <div className="mt-2 flex flex-col gap-1 max-w-xl">
    <button type="button" className="toggle self-start" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name="plus" /> {value.length ? `Subtasks (${value.length})` : 'Add subtasks'}</button>
    {(open || value.length > 0) && <>
      {value.map((title, i) => <div key={i} className="flex gap-2 items-center">
        <span className="flex-1 min-w-0 break-words">• {title}</span>
        <button type="button" className="ghost sm" onClick={() => onChange(value.filter((_, n) => n !== i))}>Remove</button>
      </div>)}
      <input value={text} placeholder="Type a subtask and press Enter" onChange={e => setText(e.target.value)} onBlur={commit} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); commit() } }} />
    </>}
  </div>
}
