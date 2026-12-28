import { useState } from 'react'
import { Priority, Task } from './lib'
import { Icon } from './icons'

const NAMES: Record<Priority, string> = { high: 'High', medium: 'Medium', low: 'Low' }
const LEVELS = Object.keys(NAMES) as Priority[]

export const PriorityChip = ({ value }: { value?: Priority | null }) => value ? <span className={`chip prio-${value}`}>{NAMES[value]}</span> : null
export const TagChips = ({ tags }: { tags?: string[] | null }) => <>{tags?.map(t => <span key={t} className="chip tag">#{t}</span>)}</>

export const allTags = (tasks: Task[]) => [...new Set(tasks.flatMap(t => t.tags ?? []))].sort((a, b) => a.localeCompare(b))

export function PrioritySelect({ value, onChange }: { value?: Priority | null; onChange: (v: Priority | null) => void }) {
  return <select aria-label="Priority" value={value ?? ''} onChange={e => onChange((e.target.value || null) as Priority | null)}>
    <option value="">None</option>{LEVELS.map(l => <option key={l} value={l}>{NAMES[l]}</option>)}
  </select>
}

export function TagInput({ value, onChange, known }: { value: string[]; onChange: (v: string[]) => void; known: string[] }) {
  const [text, setText] = useState('')
  const commit = () => {
    const next = [...value]
    for (const part of text.split(',')) {
      const tag = part.trim().replace(/^#+/, '').slice(0, 30)
      if (!tag || next.some(t => t.toLowerCase() === tag.toLowerCase())) continue
      // reuse the spelling already in use
      next.push(known.find(t => t.toLowerCase() === tag.toLowerCase()) ?? tag)
    }
    setText('')
    if (next.length !== value.length) onChange(next)
  }
  return <div className="flex flex-col gap-1.5">
    {value.length > 0 && <div className="flex flex-wrap gap-1.5">{value.map(t => <button type="button" key={t} className="chip tag" title="Remove tag" aria-label={`Remove tag ${t}`} onClick={() => onChange(value.filter(x => x !== t))}>#{t} ×</button>)}</div>}
    <input value={text} list="known-tags" aria-label="Add a tag" placeholder="Add a tag and press Enter" onChange={e => setText(e.target.value)} onBlur={commit}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); commit() } }} />
    <datalist id="known-tags">{[...new Set(known)].filter(t => !value.includes(t)).map(t => <option key={t} value={t} />)}</datalist>
  </div>
}

export type Meta = { priority: Priority | null; tags: string[] }
export const noMeta: Meta = { priority: null, tags: [] }

// priority and tags for a task being added
export function MetaPicker({ value, onChange, known }: { value: Meta; onChange: (v: Meta) => void; known: string[] }) {
  const [open, setOpen] = useState(false)
  const set = value.priority || value.tags.length
  return <>
    <button type="button" className="toggle" aria-expanded={open} onClick={() => setOpen(!open)}><Icon name="plus" /> {set ? 'Priority and tags set' : 'Priority and tags'}</button>
    {(open || !!set) && <div className="flex flex-col gap-2 max-w-xl">
      <label className="flex gap-2 items-center">Priority <PrioritySelect value={value.priority} onChange={priority => onChange({ ...value, priority })} /></label>
      <TagInput value={value.tags} onChange={tags => onChange({ ...value, tags })} known={known} />
    </div>}
  </>
}

export type Filter = { priority: Priority | ''; tag: string }
export const noFilter: Filter = { priority: '', tag: '' }
export const matches = (t: Partial<Task>, f: Filter) => (!f.priority || t.priority === f.priority) && (!f.tag || !!t.tags?.includes(f.tag))

export function FilterBar({ filter, set, tags }: { filter: Filter; set: (f: Filter) => void; tags: string[] }) {
  return <div className="filters" role="group" aria-label="Filter tasks">
    <span className="mut">Filter</span>
    {LEVELS.map(l => <button type="button" key={l} aria-pressed={filter.priority === l} className={filter.priority === l ? 'btn sm' : 'ghost sm'} onClick={() => set({ ...filter, priority: filter.priority === l ? '' : l })}>{NAMES[l]}</button>)}
    {tags.length > 0 && <select aria-label="Filter by tag" value={filter.tag} onChange={e => set({ ...filter, tag: e.target.value })}>
      <option value="">All tags</option>{tags.map(t => <option key={t} value={t}>#{t}</option>)}
    </select>}
    {(filter.priority || filter.tag) && <button type="button" className="ghost sm" onClick={() => set(noFilter)}>Clear filter</button>}
  </div>
}
