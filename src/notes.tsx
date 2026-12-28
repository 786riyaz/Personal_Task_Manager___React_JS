import { useEffect, useRef, useState } from 'react'

const LINK = /\b(?:https?:\/\/|www\.)[^\s<>"]+/gi
const linksIn = (text: string) => [...new Set((text.match(LINK) ?? []).map(l => l.replace(/[.,;:!?)\]}']+$/, '')))]

export function Notes({ value, save }: { value: string; save: (v: string) => void }) {
  const [text, setText] = useState(value)
  const typed = useRef(value), saved = useRef(value), saver = useRef(save)
  saver.current = save
  // saves only what was typed here, so an untouched box never overwrites newer notes
  const flush = () => { if (typed.current !== saved.current) { saved.current = typed.current; saver.current(typed.current) } }
  // picks up changes made on another device while this box has no unsaved typing
  useEffect(() => { if (typed.current === saved.current) { typed.current = saved.current = value; setText(value) } }, [value])
  useEffect(() => { if (typed.current === saved.current) return; const t = setTimeout(flush, 1000); return () => clearTimeout(t) }, [text])
  useEffect(() => flush, []) // closing the panel with Esc keeps the text
  const links = linksIn(text)
  return <div className="flex flex-col gap-1.5">
    <span className="mut">Notes</span>
    <textarea rows={4} aria-label="Notes" placeholder="Details and links" value={text} onChange={e => { typed.current = e.target.value; setText(e.target.value) }} onBlur={flush} />
    {links.map(l => <a key={l} className="link" href={/^www\./i.test(l) ? 'https://' + l : l} target="_blank" rel="noreferrer">{l}</a>)}
  </div>
}
