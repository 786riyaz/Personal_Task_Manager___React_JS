const paths: Record<string, string> = {
daily: 'M4 12a8 8 0 0114-5.3L20 9M20 4v5h-5M20 12a8 8 0 01-14 5.3L4 15M4 20v-5h5',
sun: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
moon: 'M20 15.5A8.5 8.5 0 018.5 4a8.5 8.5 0 1011.5 11.5z',
star: 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2 7.5 14 3 9.6l6.2-.9z',
important: 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2 7.5 14 3 9.6l6.2-.9z',
planned: 'M4 4h16v16H4zM8 12l3 3 5-6',
calendar: 'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',
report: 'M4 20h16M7 20v-7M12 20V5M17 20v-10',
trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5',
menu: 'M4 6h16M4 12h16M4 18h16',
all: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',
streaks: 'M12 3c1 4 6 6 6 11a6 6 0 01-12 0c0-3 2-4 3-6 1 1 1 2 1 3 2-1 3-4 2-8z',
plus: 'M12 5v14M5 12h14',
grip: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01',
}
export const Icon = ({ name, className = '' }: { name: string; className?: string }) =>
<svg className={`icon ${className}`} viewBox="0 0 24 24" aria-hidden="true"><path d={paths[name]} /></svg>
