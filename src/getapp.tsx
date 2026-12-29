// Links to the other Personal Task Manager apps
import { useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'

export const APPS = [
  { platform: 'Web', name: 'Personal Task Manager Web', url: 'https://786riyaz.github.io/Personal_Task_Manager___React_JS/' },
  { platform: 'Windows', name: 'Personal Task Manager Windows', url: 'https://github.com/786riyaz/Personal_Task_Manager___ElectronJS/releases/tag/v1.4.4' },
  { platform: 'Android', name: 'Personal Task Manager APK', url: 'https://github.com/786riyaz/Personal_Task_Manager___React_Native/releases/tag/v1.2.1' },
]

export function GetApp() {
  const [at, setAt] = useState<{ left: number; bottom: number } | null>(null)
  const open = (el: HTMLElement) => {
    const r = el.getBoundingClientRect()
    setAt({ left: r.right + 10, bottom: Math.max(8, window.innerHeight - r.bottom) })
  }
  return <>
    <button type="button" className="ghost get-app" aria-haspopup="menu" aria-expanded={!!at} onClick={e => at ? setAt(null) : open(e.currentTarget)}>📱 Get App ▾</button>
    {at && createPortal(<>
      <div className="get-app-scrim" onClick={() => setAt(null)} />
      <div className="get-app-menu" role="menu" style={{ '--x': at.left + 'px', '--y': at.bottom + 'px' } as CSSProperties} onKeyDown={e => { if (e.key === 'Escape') { e.stopPropagation(); setAt(null) } }}>
        {APPS.map(a => <div key={a.platform}>
          <h4>{a.platform}</h4>
          <a role="menuitem" href={a.url} target="_blank" rel="noopener noreferrer" onClick={() => setAt(null)}>{a.name} <span aria-hidden="true">↗</span></a>
        </div>)}
      </div>
    </>, document.body)}
  </>
}
