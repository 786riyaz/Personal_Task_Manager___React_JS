import { GetApp } from './getapp'
import { Draggable, DraftSubtasks } from './subtasks'
import { Schedule, Plan } from './regular'
import { PasswordField } from './fields'
import { useEffect, useState } from 'react'
import { DndContext, DragEndEvent, PointerSensor, KeyboardSensor, useSensor, useSensors, pointerWithin } from '@dnd-kit/core'
import { SortableContext, arrayMove, verticalListSortingStrategy, rectSortingStrategy, sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { sb, Task, isSkipped, isRegular, onToday, nextOn, iso, shift, formatDate, weekday } from './lib'
import { useData } from './data'
import { Row, Zone } from './ui'
import { Detail } from './detail'
import { NewTask } from './newtask'
import { ListItem, Report, useReminders, NotifyButton, Dialogs, ask, hue } from './extras'
import { Calendar, Trash, Backup, DateChips } from './features'
import { DateField, TimeField } from './fields'
import { Icon } from './icons'
import { Filter, noFilter, matches, FilterBar, MetaPicker, Meta, noMeta, allTags } from './labels'
import { Streaks } from './streaks'
import { FocusTimer } from './focus'
import { AutoBackup, useAutoBackup } from './settings'
import { signOut, savePrefs } from './push'
import { useNotificationActions } from './actions'
import { quickAdd } from './quickadd'
import { NotifyPrefs } from './quiet'
import { TaskMenu, MenuAt } from './menu'
// email links come back to this site
const AUTH_LINK = window.location.origin + window.location.pathname
const logo = './logo.svg'
const PAGES = ['report', 'streaks', 'calendar', 'trash', 'settings'] // views that are not task lists
export function Login() {
const [email, setEmail] = useState(''), [password, setPassword] = useState(''), [msg, setMsg] = useState('')
const go = async (signup: boolean) => {
const { data, error } = signup ? await sb.auth.signUp({ email, password, options: { emailRedirectTo: AUTH_LINK } }) : await sb.auth.signInWithPassword({ email, password })
setMsg(error ? error.message : signup && !data.session ? 'Check your email to confirm your account.' : '')
}
return <form className="hero w-[min(92vw,22rem)] mx-auto mt-20 flex flex-col gap-3" onSubmit={e => { e.preventDefault(); go(false) }}>
<img src={logo} alt="" className="w-16 h-16 rounded-2xl" /><h1 className="text-2xl font-extrabold">Personal Task Manager</h1><p className="mut mb-2">Plan your day, one task at a time.</p>
<input type="email" required placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
<PasswordField required minLength={6} placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
<button className="btn">Log in</button>
<button type="button" className="ghost" onClick={e => { if (e.currentTarget.form!.reportValidity()) go(true) }}>Sign up</button>
<button type="button" className="mut underline" onClick={async () => {
if (!email) return setMsg('Enter your email above first.')
const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: AUTH_LINK })
setMsg(error ? error.message : 'If an account exists for this email, a reset link is on its way.')
}}>Forgot password?</button>
<p role="alert">{msg}</p>
</form>
}
export default function Main({ uid }: { uid: string }) {
const store = useData(uid)
useReminders(store.data, uid)
const alerted = useNotificationActions(store)
const [drawer, setDrawer] = useState(false) // phone and tablet menu
useAutoBackup(store.data, !store.loading && !store.error)
const [date, setDate] = useState(''), [time, setTime] = useState('')
const [more, setMore] = useState(false)
const { lists, task_groups, tasks } = store.data
const [view, setView] = useState('myday')
const [search, setSearch] = useState(''), [openId, setOpenId] = useState<string | null>(null)
const [closed, setClosed] = useState<Record<string, boolean>>({})
const [undo, setUndo] = useState<null | (() => void)>(null)
const [today, setToday] = useState(iso())
const [target, setTarget] = useState(''), [group, setGroup] = useState('')
const [cols, setCols] = useState(localStorage.getItem('columns') === '1' ? 1 : 2)
useEffect(() => localStorage.setItem('columns', String(cols)), [cols])
const [theme, setTheme] = useState(localStorage.getItem('theme') || 'dark')
useEffect(() => { document.documentElement.dataset.theme = theme; document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme === 'dark' ? '#0f171c' : '#f2f5f6'); localStorage.setItem('theme', theme) }, [theme])
useEffect(() => { const t = setInterval(() => setToday(iso()), 30000); return () => clearInterval(t) }, [])
useEffect(() => { if (!undo) return; const t = setTimeout(() => setUndo(null), 8000); return () => clearTimeout(t) }, [undo])
const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }), useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }))
const home = lists.find(l => l.is_my_day), others = lists.filter(l => !l.is_my_day)
const list = view === 'myday' ? home : lists.find(l => l.id === view)
const smart: Record<string, [string, (t: Task) => boolean]> = {
myday: ['My Day', t => t.my_day_date === today], report: ['Weekly report', () => false], calendar: ['Calendar', () => false], trash: ['Trash', () => false], settings: ['Settings', () => false], important: ['Important', t => t.is_important],
planned: ['Planned', t => !!t.due_date], all: ['All tasks', () => true], streaks: ['Streaks and history', () => false], daily: ['Regular Task', isRegular], search: ['Search', t => !!search && [t.title, t.notes ?? '', ...(t.tags ?? [])].some(s => s.toLowerCase().includes(search.toLowerCase()))],
}
const [chosen, setFilter] = useState<Filter>(noFilter)
const tags = allTags(tasks)
// a tag that no longer exists must not keep hiding tasks
const filter: Filter = { priority: chosen.priority, tag: tags.includes(chosen.tag) ? chosen.tag : '' }
const filtering = !!(filter.priority || filter.tag)
const inView = tasks.filter(view === 'myday' ? t => isRegular(t) ? onToday(t, today) && !isSkipped(t, today) : t.list_id === home?.id || t.my_day_date === today : list ? t => t.list_id === list.id : smart[view]?.[1] ?? (() => false)).sort((a, b) =>
view === 'myday' ? +b.is_current - +a.is_current || a.position - b.position
: view === 'planned' ? (a.due_date! + (a.due_time ?? '')).localeCompare(b.due_date! + (b.due_time ?? '')) || a.position - b.position : a.position - b.position)
const shown = filtering ? inView.filter(t => matches(t, filter)) : inView
const active = shown.filter(t => !t.is_completed), completed = shown.filter(t => t.is_completed)
// finished daily tasks leave My Day until tomorrow (they stay on the Daily tasks page)
const done = view === 'myday' ? completed.filter(t => !isRegular(t)) : completed
const clearable = done.filter(t => !isRegular(t))
const groups = task_groups.filter(g => g.list_id === list?.id).sort((a, b) => a.position - b.position)
const suggestions = view === 'myday' ? tasks.filter(t => !t.is_completed && !isRegular(t) && t.my_day_date !== today && t.list_id !== home?.id && (t.my_day_date === shift(-1) || t.due_date === today)) : []
const open = tasks.find(t => t.id === openId)
const doneToday = inView.filter(t => t.is_completed).filter(t => t.completed_at && iso(new Date(t.completed_at)) === today).length
const total = inView.filter(t => !t.is_completed).length + doneToday
const accent = view === 'myday' ? '#ffc857' : view === 'important' ? '#ff8fab' : view === 'planned' ? '#5eead4' : lists.some(l => l.id === view) ? hue(view) : '#a78bfa'
function dragEnd({ active: a, over }: DragEndEvent) {
const task = tasks.find(t => t.id === a.id), to = over?.data.current as any
const from = String(a.id), dest = String(over?.id)
if (from.startsWith('list:')) {
const i = others.findIndex(l => 'list:' + l.id === from), j = others.findIndex(l => 'list:' + l.id === dest)
if (i < 0 || j < 0 || i === j) return
arrayMove(others, i, j).forEach((l, n) => { if (l.position !== n) store.edit('lists', l.id, { position: n }) })
return
}
if (from.startsWith('grp:')) {
const i = groups.findIndex(g => 'grp:' + g.id === from), j = groups.findIndex(g => 'grp:' + g.id === dest)
if (i < 0 || j < 0 || i === j) return
arrayMove(groups, i, j).forEach((g, n) => { if (g.position !== n) store.edit('task_groups', g.id, { position: n }) })
return
}
if (!task || !to || a.id === over!.id) return
const other: Task | undefined = to.task
// views that mix lists: reorder within the same section, without moving the task to another list
if (other && (!list || (view === 'myday' && (task.list_id !== home?.id || other.list_id !== home?.id)))) {
const section = (t: Task) => [t.is_completed, view === 'myday' ? [t.list_id === home?.id, t.is_current] : view === 'daily' ? t.repeat_rule : view === 'planned' ? [t.due_date, t.due_time] : ''].join()
if (section(task) !== section(other)) return
const rows = shown.filter(t => section(t) === section(task))
const i = rows.findIndex(t => t.id === task.id), j = rows.findIndex(t => t.id === other.id)
if (i < 0 || j < 0) return
const moved = arrayMove(rows, i, j), prev = moved[j - 1]?.position, next = moved[j + 1]?.position
store.edit('tasks', task.id, { position: prev == null ? next - 1000 : next == null ? prev + 1000 : (prev + next) / 2 })
return
}
// a gap in My Day must not pull a task out of its own list
if (view === 'myday' && over!.id === 'none' && task.list_id !== home?.id) return
const list_id = other?.list_id ?? to.list_id, group_id = other ? other.group_id : to.group_id
let position = Date.now()
if (other) {
const rows = tasks.filter(t => t.list_id === list_id && t.group_id === group_id && t.id !== task.id).sort((x, y) => x.position - y.position)
let i = rows.findIndex(t => t.id === other.id)
if (task.group_id === group_id && task.position < other.position) i++
const prev = rows[i - 1]?.position, next = rows[i]?.position
position = prev == null ? next - 1000 : next == null ? prev + 1000 : (prev + next) / 2
} else if (task.list_id === list_id && task.group_id === group_id) return
store.edit('tasks', task.id, { list_id, group_id, position })
}
const [adding, setAdding] = useState<null | { day?: string }>(null)
const [menu, setMenu] = useState<MenuAt | null>(null)
const addOn = (day: string) => setAdding({ day })
const remove = (t: Task) => { store.remove('tasks', t.id); setUndo(() => () => store.edit('tasks', t.id, { deleted_at: null })); setOpenId(null) }
const rename = (t: 'lists' | 'task_groups', id: string, old: string) => ask('Rename', old).then(v => { if (v?.trim()) store.edit(t, id, { name: v.trim() }) })
useEffect(() => {
const keys = (e: KeyboardEvent) => {
if (document.querySelector('.nt')) return // the New task window handles its own keys
if (e.key === 'Escape') return setOpenId(null)
if (e.ctrlKey || e.metaKey || e.altKey || (e.target as HTMLElement).closest('input,textarea,select')) return
const views: Record<string, string> = { '1': 'myday', '2': 'important', '3': 'planned', r: 'report' }
if (views[e.key]) setView(views[e.key])
else if (e.key === 't') setTheme(v => v === 'dark' ? 'light' : 'dark')
else if (e.key === 'n') { e.preventDefault(); setAdding({}) }
else if (e.key === '/') { e.preventDefault(); document.querySelector<HTMLInputElement>('#search')?.focus() }
}
addEventListener('keydown', keys)
return () => removeEventListener('keydown', keys)
}, [])
const newList = () => ask('New list').then(v => { if (v?.trim()) { setView(store.add('lists', { name: v.trim() })); setDrawer(false) } })
const rows = (items: Task[]) => <SortableContext items={items.map(t => t.id)} strategy={rectSortingStrategy}>
<div className="tasks">{items.map(t => <Row key={t.id} task={t} store={store} showList={t.list_id !== list?.id && !(view === 'daily' && t.list_id === home?.id)} menu={(x, y) => setMenu({ id: t.id, x, y })} open={() => setOpenId(t.id)} />)}</div></SortableContext>
const nav = (id: string) => `item nav ${view === id ? 'on' : ''}`
if (store.loading) return <p className="p-6">Loading your tasks…</p>
if (store.error) return <p className="p-6">Could not load tasks: {store.error.message}. Check that supabase/schema.sql has been run.</p>
const current = tasks.find(t => t.is_current && !t.is_completed)
return <DndContext sensors={sensors} collisionDetection={args => pointerWithin({ ...args, droppableContainers: args.droppableContainers.filter(c => { const a = String(args.active.id), id = String(c.id); return a.startsWith('list:') || a.startsWith('grp:') ? id.startsWith(a.slice(0, a.indexOf(':') + 1)) : !id.startsWith('grp:') }) })} onDragEnd={dragEnd}>
<div className={`shell ${current ? 'has-focus' : ''}`} style={{ '--acc': accent } as React.CSSProperties}>
<nav className={`side ${drawer ? 'open' : ''}`} onClick={e => { if ((e.target as HTMLElement).closest('.nav, .item button:not(.grip)')) setDrawer(false) }}>
<h2 className="brand flex items-center gap-2 !text-base whitespace-nowrap"><img src={logo} alt="" className="w-7 h-7 rounded-lg" />Personal Task Manager</h2>
<input id="search" type="search" placeholder="Search tasks" value={search} onChange={e => { setSearch(e.target.value); setView('search') }} onFocus={() => { if (drawer) { setDrawer(false); setView('search') } }} />
<Zone id="myday" data={{ list_id: home?.id, group_id: null }}><button className={nav('myday')} onClick={() => setView('myday')}><Icon name="sun" /> My Day</button></Zone>
{['daily', 'important', 'planned', 'all', 'calendar', 'report', 'streaks', 'trash'].map(k => <button key={k} className={nav(k)} onClick={() => setView(k)}><Icon name={k} /> {smart[k][0]}</button>)}
<h3 className="side-title">My lists</h3>
<SortableContext items={others.map(l => 'list:' + l.id)} strategy={verticalListSortingStrategy}>
{others.map(l => <ListItem key={l.id} list={l} active={view === l.id} open={() => setView(l.id)} />)}</SortableContext>
<button className="ghost" onClick={newList}><Icon name="plus" /> New list</button>
{!others.length && <button className="btn" onClick={() => ['Work', 'Personal', 'Grocery', 'Learning', 'Entertainment'].forEach((name, i) => store.add('lists', { name, position: i }))}>Add default lists</button>}
<div className="side-foot">
<GetApp />
<button className={nav('settings')} onClick={() => setView('settings')}>Settings</button>
</div>
</nav>
<main className={`cols-${cols}`}>
<header className="top">
<div className="top-title">
<h1>{list?.name ?? smart[view]?.[0]}</h1>
{!PAGES.includes(view) && <div className="actions">
<button className="ghost cols-toggle" onClick={() => setCols(cols === 2 ? 1 : 2)}>{cols === 2 ? 'Single column' : 'Two columns'}</button>
{list && <>
<button className="ghost" onClick={() => ask('New group').then(v => { if (v?.trim()) store.add('task_groups', { name: v.trim(), list_id: list.id }) })}>+ Group</button>
{!list.is_my_day && <><button className="ghost" onClick={() => rename('lists', list.id, list.name)}>Rename</button>
<button className="danger" onClick={() => ask('Move this list and its tasks to Trash?', '', true).then(v => { if (v) { store.remove('lists', list.id); setView('myday') } })}>Delete</button></>}
</>}
</div>}
{!['trash', 'settings'].includes(view) && <button type="button" className="btn new-top" title="New task (N)" onClick={() => setAdding({})}><Icon name="plus" /> New task</button>}
</div>
{view === 'myday' && <>
<p className="mut">{weekday(today, true)}, {formatDate(today)}. {total ? `${doneToday} of ${total} done today.` : 'Nothing planned yet.'}</p>
<div className="bar"><i style={{ width: `${total ? doneToday / total * 100 : 0}%` }} /></div>
</>}
</header>
{view === 'search' && <input className="only-mobile" type="search" autoFocus placeholder="Search tasks" aria-label="Search tasks" value={search} onChange={e => setSearch(e.target.value)} />}
{store.needsUpgrade && <p className="box mb-3" role="status">To turn on notes, priority and tags, run <b>supabase/006_features.sql</b> once in the Supabase SQL Editor, then reopen the app.</p>}
{!PAGES.includes(view) && store.upgraded && (filtering || tags.length > 0 || tasks.some(t => t.priority)) && <FilterBar filter={filter} set={setFilter} tags={tags} />}
{view === 'report' && <Report data={store.data} />}
{view === 'streaks' && <Streaks tasks={tasks} all={store.all.tasks} open={setOpenId} />}
{view === 'calendar' && <Calendar tasks={tasks} open={setOpenId} add={addOn} />}
{view === 'trash' && <Trash store={store} />}
{view === 'settings' && <div className="box side flex flex-col gap-2 max-w-md" style={{ position: 'static', height: 'auto' }}>
<NotifyButton />
<NotifyPrefs onChange={savePrefs} />
<button className="ghost" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}><Icon name={theme === 'dark' ? 'sun' : 'moon'} /> {theme === 'dark' ? 'Light mode' : 'Dark mode'}</button>
<button className="ghost" onClick={() => signOut()}>Log out</button>
<details open><summary>Backup and cleanup</summary>
<AutoBackup data={store.data} />
<Backup store={store} uid={uid} />
<button className="danger" onClick={() => ask('Delete completed tasks from all lists?', '', true).then(v => { if (v) { store.wipeDone(); setOpenId(null); setUndo(null) } })}>Delete completed</button>
<button className="danger mt-1" onClick={() => ask('Type DELETE to remove every task in all lists').then(v => { if (v?.trim() === 'DELETE') { store.wipe(); setOpenId(null); setUndo(null) } })}>Delete all tasks</button>
<button className="danger mt-1" onClick={() => ask('Type DELETE to remove all tasks, groups and lists').then(v => { if (v?.trim() === 'DELETE') { store.wipeData(); setView('myday'); setOpenId(null); setUndo(null) } })}>Delete all data</button>
</details>
</div>}
{list ? <>
<Zone id="none" data={{ list_id: list.id, group_id: null }} className={groups.length ? 'min-h-2' : ''}>{rows(active.filter(t => !t.group_id && t.list_id === list.id))}</Zone>
<div className="groups"><SortableContext items={groups.map(g => 'grp:' + g.id)} strategy={rectSortingStrategy}>{groups.map(g => {
const all = inView.filter(t => t.group_id === g.id), visible = shown.filter(t => t.group_id === g.id)
return <Draggable key={g.id} id={'grp:' + g.id}>{grip => <Zone id={'g:' + g.id} data={{ list_id: list.id, group_id: g.id }} className="box">
<div className="bar mb-3"><i style={{ width: `${all.length ? all.filter(t => t.is_completed).length / all.length * 100 : 0}%` }} /></div>
<div className="flex gap-3 mb-2 items-center">
{grip}
<button className="flex-1 text-left font-semibold" onClick={() => setClosed({ ...closed, [g.id]: !closed[g.id] })}>{closed[g.id] ? '▸' : '▾'} <span className="group-name">{g.name}</span> <span className="mut font-normal">{all.filter(t => t.is_completed).length}/{all.length} done</span></button>
<button className="ghost sm" onClick={() => rename('task_groups', g.id, g.name)}>Rename</button>
<button className="danger sm" onClick={() => ask('Delete group? Its tasks stay in the list.', '', true).then(v => { if (v) store.remove('task_groups', g.id) })}>Delete</button>
</div>
{!closed[g.id] && rows(visible.filter(t => !t.is_completed))}
</Zone>}</Draggable>
})}</SortableContext></div>
{view === 'myday' && active.some(t => t.list_id !== home?.id) && <section className={groups.length || active.some(t => t.list_id === home?.id) ? 'mt-3' : ''}><h2 className="font-semibold mb-2">From your lists</h2>{rows(active.filter(t => t.list_id !== home?.id))}</section>}
</> : view === 'daily' ? ['daily', 'weekly', 'monthly'].map(rule => {
const items = shown.filter(t => t.repeat_rule === rule)
return items.length > 0 && <section key={rule} className="mt-3"><h2 className="font-semibold mb-2 capitalize">{rule} ({items.length})</h2>{rows([...items].sort((a, b) => +(a.is_completed || isSkipped(a, today)) - +(b.is_completed || isSkipped(b, today))))}</section>
}) : rows(active)}
{!PAGES.includes(view) && !shown.length && <div className="text-center mut py-10"><Icon name={view === 'search' ? 'search' : 'sun'} className="big" />{filtering && inView.length ? 'No tasks match these filters.' : view === 'search' ? 'Type to find a task.' : 'All clear. Add a task to get started.'}</div>}
{view !== 'daily' && done.length > 0 && <div className="flex items-start gap-3 mt-4">
<details className="flex-1 min-w-0"><summary className="mut mb-2">Completed ({done.length})</summary>{rows(done)}</details>
{clearable.length > 0 && <button className="danger sm shrink-0" onClick={() => ask(`Delete ${clearable.length} completed task(s) shown here? You can restore them from Trash for 7 days.`, '', true).then(v => { if (v) { store.removeTasks(clearable.map(t => t.id)); setOpenId(null) } })}>Clear completed</button>}
</div>}
{suggestions.length > 0 && <section className="mt-6">
<div className="flex justify-between mb-2"><h2 className="font-semibold">Suggestions</h2><button className="ghost sm" onClick={() => suggestions.forEach(t => store.edit('tasks', t.id, { my_day_date: today }))}>Add all</button></div>
{suggestions.map(t => <button key={t.id} className="suggest" onClick={() => store.edit('tasks', t.id, { my_day_date: today })}>+ {t.title}</button>)}
</section>}
</main>
{!['trash', 'settings'].includes(view) && <button type="button" className="fab" aria-label="New task" title="New task (N)" onClick={() => setAdding({})}><Icon name="plus" /><span>New task</span></button>}
{adding && <NewTask store={store} view={view} listId={view === 'myday' ? home?.id : list?.id} homeId={home?.id} day={adding.day} close={() => setAdding(null)}
added={(extra, repeats) => {
if (filtering && !matches(extra, filter)) setFilter(noFilter)
// a one-time task would not show on the Regular Task page
if (view === 'daily' && !repeats) setView('myday')
}} />}
{alerted.task && <div className="alert-card" role="alertdialog" aria-label="Task reminder">
<strong>{alerted.task.title}</strong>
<div>
<button type="button" className="ghost" onClick={alerted.close}>Close</button>
<button type="button" className="btn" onClick={alerted.done}>Mark complete</button>
<button type="button" className="ghost" onClick={() => alerted.later(10)}>Snooze 10 min</button>
<button type="button" className="ghost" onClick={() => alerted.later(60)}>Snooze 1 hour</button>
</div>
</div>}
<nav className="tabs" aria-label="Main">
{[['myday', 'My Day', 'sun'], ['daily', 'Regular', 'daily'], ['planned', 'Planned', 'planned'], ['calendar', 'Calendar', 'calendar']].map(([id, name, icon]) => {
const button = <button key={id} aria-current={!drawer && view === id ? 'page' : undefined} onClick={() => { setView(id); setDrawer(false) }}><Icon name={icon} />{name}</button>
return id === 'myday' ? <Zone key={id} id="myday-tab" data={{ list_id: home?.id, group_id: null }}>{button}</Zone> : button
})}
<button aria-expanded={drawer} onClick={() => setDrawer(!drawer)}><Icon name="menu" />Menu</button>
</nav>
</div>
<Dialogs />
{menu && <TaskMenu at={menu} store={store} close={() => setMenu(null)} edit={() => setOpenId(menu.id)} remove={remove} />}
<FocusTimer task={current} store={store} open={setOpenId} />
{open && <Detail key={open.id} task={open} store={store} close={() => setOpenId(null)} onDelete={() => remove(open)} />}
{undo && <div className="toast" role="status">Task deleted <button className="ml-3 btn sm" onClick={() => { undo(); setUndo(null) }}>Undo</button></div>}
</DndContext>
}
