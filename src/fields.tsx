import { formatDate } from './lib'
import { Icon } from './icons'
// Native date picker underneath, DD-MMM-YYYY on top (native inputs follow the device locale)
export function DateField({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
return <span className="date-field">
<span aria-hidden="true">{value ? formatDate(value) : 'DD-MMM-YYYY'}</span><Icon name="calendar" />
<input type="date" aria-label={label} value={value} onChange={e => onChange(e.target.value)} onClick={e => { try { e.currentTarget.showPicker() } catch { /* unsupported */ } }} />
</span>
}
// Always 12-hour, whatever the device setting. Value is "HH:MM" or ''
export function TimeField({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
const h24 = value ? +value.slice(0, 2) : 9
const hour = h24 % 12 || 12, minute = value ? value.slice(3, 5) : '00', half = h24 < 12 ? 'AM' : 'PM'
const emit = (h: number, m: string, p: string) => onChange(`${String(h % 12 + (p === 'PM' ? 12 : 0)).padStart(2, '0')}:${m}`)
return <span className="time-field" role="group" aria-label={label}>
<select aria-label={`${label} hour`} value={value ? hour : ''} onChange={e => e.target.value ? emit(+e.target.value, minute, half) : onChange('')}>
<option value="">--</option>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>{String(i + 1).padStart(2, '0')}</option>)}</select>
<b>:</b>
<select aria-label={`${label} minute`} value={value ? minute : ''} onChange={e => emit(hour, e.target.value || '00', half)}>
{!value && <option value="">--</option>}{Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0')).map(m => <option key={m}>{m}</option>)}</select>
<select aria-label={`${label} AM or PM`} value={half} onChange={e => emit(hour, minute, e.target.value)}><option>AM</option><option>PM</option></select>
</span>
}
