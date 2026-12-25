import { InputHTMLAttributes, useState } from 'react'

/** Password box with a show/hide button */
export function PasswordInput(props: InputHTMLAttributes<HTMLInputElement>) {
const [show, setShow] = useState(false)
const label = show ? 'Hide password' : 'Show password'
return (
<div style={{ position: 'relative', display: 'grid' }}>
<input {...props} type={show ? 'text' : 'password'} autoCapitalize="none" spellCheck={false} style={{ paddingRight: 48, width: '100%' }} />
<button type="button" aria-label={label} title={label} onClick={() => setShow(!show)}
style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 46, display: 'grid', placeItems: 'center', background: 'none', border: 0, color: 'var(--mut)', cursor: 'pointer' }}>
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" /><circle cx="12" cy="12" r="3" />
{show && <path d="M4 4l16 16" />}
</svg>
</button>
</div>
)
}
