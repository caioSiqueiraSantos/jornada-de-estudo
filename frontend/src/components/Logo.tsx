import { useId, type SVGProps } from 'react'

export function BrandMark({ className = '', ...props }: SVGProps<SVGSVGElement>) {
  const uid = useId().replace(/:/g, '')
  const bgId = `je-book-bg-${uid}`
  const glossId = `je-book-gloss-${uid}`
  const pageRId = `je-book-page-r-${uid}`

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <defs>
        <linearGradient id={bgId} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E3A8A" />
          <stop offset="52%" stopColor="#1D4ED8" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
        <linearGradient id={glossId} x1="16" y1="6" x2="48" y2="34" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={pageRId} x1="32" y1="20" x2="52" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E8F0FE" />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
      </defs>

      <rect x="3" y="3" width="58" height="58" rx="16" fill={`url(#${bgId})`} />
      <rect x="3.5" y="3.5" width="57" height="57" rx="15.5" stroke="#FFFFFF" strokeOpacity="0.2" />
      <path d="M19 4h26c8.284 0 15 6.716 15 15v5c-15-6-39-6-56 0v-5C4 10.716 10.716 4 19 4Z" fill={`url(#${glossId})`} />

      <path
        d="M11.5 22.5a3 3 0 0 1 3-3H28c2.2 0 4 1.3 4 3.2 0-1.9 1.8-3.2 4-3.2h13.5a3 3 0 0 1 3 3V44a2.5 2.5 0 0 1-2.5 2.5H36.6c-1.8 0-3.2.8-4.6 2-1.4-1.2-2.8-2-4.6-2H14A2.5 2.5 0 0 1 11.5 44V22.5Z"
        fill="#0F2666"
        fillOpacity="0.45"
      />
      <path
        d="M14 20.5c0-1.66 1.34-3 3-3h9.5c3.04 0 5.5 1.9 5.5 4.4V44c-1.35-1.45-3.4-2.2-6-2.2H16.5A2.5 2.5 0 0 1 14 39.3V20.5Z"
        fill="#FFFFFF"
      />
      <path
        d="M50 20.5c0-1.66-1.34-3-3-3h-9.5c-3.04 0-5.5 1.9-5.5 4.4V44c1.35-1.45 3.4-2.2 6-2.2h9.5a2.5 2.5 0 0 0 2.5-2.5V20.5Z"
        fill={`url(#${pageRId})`}
      />
      <path d="M19 25h8M19 30.2h8.5M19 35.4h6.5" stroke="#93B4F5" strokeWidth="2.1" strokeLinecap="round" />
      <path d="M37 25h8M36.5 30.2H45M37 35.4h5.5" stroke="#93B4F5" strokeWidth="2.1" strokeLinecap="round" />
      <line x1="32" y1="21.5" x2="32" y2="43.8" stroke="#1D4ED8" strokeWidth="2" strokeLinecap="round" strokeOpacity="0.35" />
      <path d="M39.5 17.5h5v11.2l-2.5-2-2.5 2V17.5Z" fill="#FBBF24" />
      <path d="M39.5 17.5h5v1.6h-5v-1.6Z" fill="#FDE68A" />
    </svg>
  )
}

export function BrandLogo() {
  return (
    <div className="brand">
      <BrandMark className="brand-mark" />
      <div className="brand-text">
        <span className="brand-name">Jornada de Estudo</span>
        <span className="brand-tagline">Caderno inteligente</span>
      </div>
    </div>
  )
}
