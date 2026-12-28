import { Fragment } from 'react'
import { Task, weekDays, ordinal, scheduleLabel, taskDays, iso } from './lib'
import { TimeField } from './fields'

export type Plan = Pick<Task, 'repeat_rule' | 'repeat_days' | 'due_time' | 'remind_days' | 'remind_time'>

function Days({ rule, value, onChange }: { rule: string; value: number[]; onChange: (v: number[]) => void }) {
  const all = rule === 'weekly' ? [1, 2, 3, 4, 5, 6, 0] : Array.from({ length: 31 }, (_, i) => i + 1)
  return <div className={`days ${rule}`}>{all.map(d => {
    const on = value.includes(d)
    return <button type="button" key={d} aria-pressed={on} className={on ? 'on' : ''} title={rule === 'monthly' ? ordinal(d) : undefined}
      onClick={() => onChange(on ? value.filter(x => x !== d) : [...value, d].sort((a, b) => a - b))}>{rule === 'weekly' ? weekDays[d] : d}</button>
  })}</div>
}

// days and time only: regular tasks never need a calendar date
export function Schedule({ plan, set }: { plan: Plan; set: (p: Partial<Plan>) => void }) {
  const rule = plan.repeat_rule!
  const days = plan.repeat_days ?? []
  return <div className="flex flex-col gap-2">
    {rule !== 'daily' && <>
      <span className="mut">{rule === 'weekly' ? 'On these days' : 'On these dates every month'}</span>
      <Days rule={rule} value={days} onChange={v => { if (v.length) set({ repeat_days: v }) }} />
    </>}
    {rule === 'weekly' && <button type="button" className="ghost sm self-start" onClick={() => set({ repeat_days: [1, 2, 3, 4, 5] })}>Weekdays only</button>}
    {rule === 'monthly' && <button type="button" className="ghost sm self-start" onClick={() => set({ repeat_days: [31] })}>Last day of month</button>}
    <div className="row"><span>Time</span><TimeField label="Due time" value={plan.due_time?.slice(0, 5) ?? ''} onChange={v => set({ due_time: v || null })} /></div>
    <div className="row"><span>Remind me</span><TimeField label="Reminder time" value={plan.remind_time?.slice(0, 5) ?? ''} onChange={v => set({ remind_time: v || null })} /></div>
    {rule !== 'daily' && <>
      <span className="mut">{rule === 'weekly' ? 'Reminder days' : 'Reminder dates'} (none = same as above)</span>
      <Days rule={rule} value={plan.remind_days ?? []} onChange={v => set({ remind_days: v.length ? v : null })} />
    </>}
    {(plan.remind_time || plan.remind_days?.length) ? <button type="button" className="ghost sm" onClick={() => set({ remind_time: null, remind_days: null })}>Clear reminder</button> : null}
  </div>
}

export const kindName = (rule: string) => rule[0].toUpperCase() + rule.slice(1)

// "Mon, Sat" for weekly; "1st, 15th" with raised suffixes for monthly
export function ScheduleText({ task }: { task: Task }) {
  if (task.repeat_rule === 'weekly') return <>{scheduleLabel(task)}</>
  return <>{taskDays(task, iso()).map((d, i) => <Fragment key={d}>{i > 0 && ', '}{d}<sup>{ordinal(d).slice(String(d).length)}</sup></Fragment>)}</>
}
