import { Task, isRegular, formatDate, weekday } from './lib'
import { history } from './history'
import { kindName } from './regular'

const SHOWN = { daily: 30, weekly: 12, monthly: 12 }

export function Streaks({ tasks, all, open }: { tasks: Task[]; all: Task[]; open: (id: string) => void }) {
  const regular = tasks.filter(isRegular).sort((a, b) => a.position - b.position)
  if (!regular.length) return <p className="mut">Add a daily, weekly or monthly task under Regular Task to start a streak.</p>
  return <div>
    <p className="mut mb-4">Counted from the first time each task was completed. Filled squares are done, empty ones were missed.</p>
    {(['daily', 'weekly', 'monthly'] as const).map(rule => {
      const items = regular.filter(t => t.repeat_rule === rule)
      return items.length > 0 && <section key={rule} className="mb-4">
        <h2 className="font-semibold mb-2">{kindName(rule)}</h2>
        {items.map(t => {
          const h = history(t, all)
          const recent = h.counted.slice(-SHOWN[rule])
          const done = recent.filter(o => o.done).length
          const unit = (n: number) => rule === 'daily' ? `${n} ${n === 1 ? 'day' : 'days'}` : `${n} in a row`
          return <div key={t.id} className={`box mb-2 rep-${rule}`}>
            <button className="w-full text-left font-semibold break-words" onClick={() => open(t.id)}>{t.title}</button>
            {!h.list.length ? <p className="mut text-sm">No completions yet.</p> : <>
              <p className="mut text-sm">Current streak: <b>{unit(h.current)}</b>. Best: <b>{unit(h.best)}</b>.
                {recent.length > 0 && <> Done {done} of the last {recent.length} ({Math.round(done * 100 / recent.length)}%).</>}</p>
              <div className="squares">{h.list.slice(-SHOWN[rule]).map(o => <i key={o.date} className={o.done ? 'done' : ''} title={`${weekday(o.date)} ${formatDate(o.date)}: ${o.done ? 'done' : 'not done'}`} />)}</div>
            </>}
          </div>
        })}
      </section>
    })}
  </div>
}
