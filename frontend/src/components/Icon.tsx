import React from 'react'

type Props = { name: 'refresh'|'plus'|'download'|'users'|'user'|'settings'|'trash'|'sync'|'login'|'home'|'book'|'classroom'|'eye'|'search'|'chart'|'check'|'clock'|'info'|'warning'|'save'|'box'|'lock'|'tool'; size?: number; className?: string }

export default function Icon({ name, size=16, className }: Props){
  const sz = { width: size, height: size }
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' as const }
  switch(name){
    case 'refresh':
      return <svg {...sz} className={className} viewBox="0 0 24 24"><path {...common} d="M4 4v6h6M20 20v-6h-6"/><path {...common} d="M20 14a8 8 0 10-2.34 5.66L20 20"/></svg>
    case 'plus':
      return <svg {...sz} className={className} viewBox="0 0 24 24"><path {...common} d="M12 5v14M5 12h14"/></svg>
    case 'download':
      return <svg {...sz} className={className} viewBox="0 0 24 24"><path {...common} d="M12 3v12"/><path {...common} d="M8 11l4 4 4-4"/><path {...common} d="M4 20h16"/></svg>
    case 'users':
      return <svg {...sz} className={className} viewBox="0 0 24 24"><path {...common} d="M17 21v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2"/><circle {...common} cx="9" cy="7" r="4"/><path {...common} d="M23 21v-2a4 4 0 00-3-3.87"/><path {...common} d="M16 3.13a4 4 0 010 7.75"/></svg>
    case 'user':
      return <svg {...sz} className={className} viewBox="0 0 24 24"><circle {...common} cx="12" cy="8" r="4"/><path {...common} d="M4 21v-1a7 7 0 0116 0v1"/></svg>
    case 'settings':
      return <svg {...sz} className={className} viewBox="0 0 24 24"><path {...common} d="M12 8a4 4 0 100 8 4 4 0 000-8z"/><path {...common} d="M2 12h2M20 12h2M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>
    case 'trash':
      return <svg {...sz} className={className} viewBox="0 0 24 24"><path {...common} d="M3 6h18"/><path {...common} d="M8 6v14a2 2 0 002 2h4a2 2 0 002-2V6"/><path {...common} d="M10 6V4h4v2"/></svg>
    case 'sync':
      return <svg {...sz} className={className} viewBox="0 0 24 24"><path {...common} d="M4 4v6h6"/><path {...common} d="M20 20v-6h-6"/><path {...common} d="M20 14a8 8 0 10-2.34 5.66L20 20"/></svg>
    case 'login':
      return <svg {...sz} className={className} viewBox="0 0 24 24"><path {...common} d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4"/><path {...common} d="M10 17l5-5-5-5"/></svg>
    case 'home':
      return <svg {...sz} className={className} viewBox="0 0 24 24"><path {...common} d="M3 11l9-7 9 7"/><path {...common} d="M5 12v8h14v-8"/></svg>
    case 'book':
      return <svg {...sz} className={className} viewBox="0 0 24 24"><path {...common} d="M4 4h12a2 2 0 012 2v14H6a2 2 0 01-2-2z"/><path {...common} d="M6 18V6a2 2 0 012-2h10"/></svg>
    case 'classroom':
      return <svg {...sz} className={className} viewBox="0 0 24 24"><rect {...common} x="3" y="4" width="18" height="12" rx="2"/><path {...common} d="M3 16l9 4 9-4"/></svg>
    case 'eye':
      return <svg {...sz} className={className} viewBox="0 0 24 24"><path {...common} d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle {...common} cx="12" cy="12" r="3"/></svg>
    case 'search':
      return <svg {...sz} className={className} viewBox="0 0 24 24"><circle {...common} cx="11" cy="11" r="7"/><path {...common} d="M21 21l-4.35-4.35"/></svg>
    case 'chart':
      return <svg {...sz} className={className} viewBox="0 0 24 24"><path {...common} d="M4 19V5"/><path {...common} d="M8 19V9"/><path {...common} d="M12 19v-6"/><path {...common} d="M16 19v-3"/><path {...common} d="M20 19V4"/></svg>
    case 'check':
      return <svg {...sz} className={className} viewBox="0 0 24 24"><path {...common} d="M20 6L9 17l-5-5"/></svg>
    case 'clock':
      return <svg {...sz} className={className} viewBox="0 0 24 24"><circle {...common} cx="12" cy="12" r="9"/><path {...common} d="M12 7v5l3 3"/></svg>
    case 'info':
      return <svg {...sz} className={className} viewBox="0 0 24 24"><circle {...common} cx="12" cy="12" r="10"/><path {...common} d="M12 8h.01"/><path {...common} d="M11 12h2v6h-2z"/></svg>
    case 'warning':
      return <svg {...sz} className={className} viewBox="0 0 24 24"><path {...common} d="M12 2l10 18H2L12 2z"/><path {...common} d="M12 9v4"/><path {...common} d="M12 17h.01"/></svg>
    case 'save':
      return <svg {...sz} className={className} viewBox="0 0 24 24"><rect {...common} x="4" y="4" width="16" height="16" rx="2"/><path {...common} d="M8 4v6h8V4"/><path {...common} d="M8 14h8"/></svg>
    case 'box':
      return <svg {...sz} className={className} viewBox="0 0 24 24"><path {...common} d="M3 7l9-4 9 4-9 4-9-4z"/><path {...common} d="M3 7v10l9 4 9-4V7"/></svg>
    case 'lock':
      return <svg {...sz} className={className} viewBox="0 0 24 24"><rect {...common} x="5" y="11" width="14" height="10" rx="2"/><path {...common} d="M7 11V7a5 5 0 0110 0v4"/></svg>
    case 'tool':
      return <svg {...sz} className={className} viewBox="0 0 24 24"><path {...common} d="M14.7 6.3a4 4 0 105.66 5.66L13 19l-4-4 7.36-7.36z"/></svg>
    default:
      return null
  }
}
