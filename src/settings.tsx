import { useEffect, useState } from 'react'
import { Data, iso, formatDate } from './lib'

// One dated copy per day into a folder you choose. Browsers allow this in Chrome and Edge on computers.
const supported = 'showDirectoryPicker' in window

function store<T>(run: (s: IDBObjectStore) => IDBRequest) {
return new Promise<T>((resolve, reject) => {
const open = indexedDB.open('tasks-backup', 1)
open.onupgradeneeded = () => open.result.createObjectStore('kv')
open.onerror = () => reject(open.error)
open.onsuccess = () => {
const req = run(open.result.transaction('kv', 'readwrite').objectStore('kv'))
req.onsuccess = () => resolve(req.result as T)
req.onerror = () => reject(req.error)
}
})
}
const folder = () => supported ? store<any>(s => s.get('folder')) : Promise.resolve(undefined)

async function backup(data: Data) {
const dir = await folder()
if (!dir || !data.lists.length) return ''
if (await dir.queryPermission({ mode: 'readwrite' }) !== 'granted') return 'Permission needed. Press "Allow folder again".'
const file = await dir.getFileHandle(`personal-task-manager-backup-${formatDate(iso())}.json`, { create: true })
const out = await file.createWritable()
await out.write(JSON.stringify(data, null, 2))
await out.close()
return ''
}

export function useAutoBackup(data: Data, ready: boolean) {
useEffect(() => {
if (!ready) return
const run = () => { backup(data).catch(console.error) }
run()
const t = setInterval(run, 600000)
return () => clearInterval(t)
}, [data, ready])
}

export function AutoBackup({ data }: { data: Data }) {
const [name, setName] = useState(''), [error, setError] = useState('')
const refresh = async () => { const dir = await folder(); setName(dir?.name ?? ''); setError(await backup(data).catch(e => e.message)) }
useEffect(() => { refresh() }, [])
if (!supported) return <p className="mut text-sm">Automatic backup needs Chrome or Edge on a computer. Use Export backup here.</p>
const choose = async () => {
try { const dir = await (window as any).showDirectoryPicker({ mode: 'readwrite' }); await store(s => s.put(dir, 'folder')); await refresh() } catch { /* cancelled */ }
}
const allow = async () => { const dir = await folder(); await dir.requestPermission({ mode: 'readwrite' }); await refresh() }
return <div className="flex flex-col gap-1">
<p className="mut text-sm break-all">{name ? `Daily automatic backup to ${name}` : 'Daily automatic backup is off.'}</p>
{error && <p role="alert" className="text-sm text-(--bad)">Backup failed: {error}</p>}
{error && name && <button className="ghost" onClick={allow}>Allow folder again</button>}
<button className="ghost" onClick={choose}>{name ? 'Change folder' : 'Choose backup folder'}</button>
{name && <button className="ghost" onClick={async () => { await store(s => s.delete('folder')); await refresh() }}>Turn off automatic backup</button>}
</div>
}
