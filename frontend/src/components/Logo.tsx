import { useId, type SVGProps } from 'react'

export function BrandMark({ className = '', ...props }: SVGProps<SVGSVGElement>) {
  const uid = useId().replace(/:/g, '')
  const clipId = `je-exlibris-${uid}`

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
        <clipPath id={clipId}>
          <rect x="3" y="3" width="58" height="58" rx="14" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect x="3" y="3" width="58" height="58" rx="14" fill="#1E4D3B" />
        <rect x="6.5" y="6.5" width="51" height="51" rx="10.5" stroke="#E8E0CE" strokeOpacity="0.28" strokeWidth="1.2" />
        <path
          d="M12.5 22.5a2.5 2.5 0 0 1 2.5-2.5h12.2c2.1 0 3.9 1.2 4.8 2.9.9-1.7 2.7-2.9 4.8-2.9H49a2.5 2.5 0 0 1 2.5 2.5V43a2.2 2.2 0 0 1-2.2 2.2H37.2c-2 0-3.7.9-5.2 2.2-1.5-1.3-3.2-2.2-5.2-2.2H14.7A2.2 2.2 0 0 1 12.5 43V22.5Z"
          fill="#123125"
          fillOpacity="0.6"
        />
        <path
          d="M15 20.4c0-1.45 1.18-2.6 2.6-2.6h8.9c3.1 0 5.5 1.85 5.5 4.35V43.5c-1.5-1.4-3.7-2.2-6.3-2.2h-8.4a2.3 2.3 0 0 1-2.3-2.3V20.4Z"
          fill="#FCF9F4"
        />
        <path
          d="M49 20.4c0-1.45-1.18-2.6-2.6-2.6h-8.9c-3.1 0-5.5 1.85-5.5 4.35V43.5c1.5-1.4 3.7-2.2 6.3-2.2h8.4a2.3 2.3 0 0 0 2.3-2.3V20.4Z"
          fill="#EFE9DC"
        />
        <path d="M19.5 24.8h8M19.5 29.6h8.5M19.5 34.4h6.2" stroke="#1E4D3B" strokeOpacity="0.35" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M36.5 24.8h8M36 29.6h8.5M36.5 34.4h5.8" stroke="#1E4D3B" strokeOpacity="0.3" strokeWidth="1.8" strokeLinecap="round" />
        <line x1="32" y1="22" x2="32" y2="43.3" stroke="#1E4D3B" strokeOpacity="0.28" strokeWidth="1.4" />
        <path d="M40.5 17.8h4.6v12.4l-2.3-2-2.3 2V17.8Z" fill="#B3472F" />
        <path d="M40.5 17.8h4.6v1.5h-4.6v-1.5Z" fill="#D97B66" />
      </g>
    </svg>
  )
}

export function BrandLogo() {
  return (
    <>
      <BrandMark className="brand-mark" />
      <span className="brand-text">
        <span className="brand-name">Jornada de Estudo</span>
        <span className="brand-tagline">caderno de leitura &amp; notas</span>
      </span>
    </>
  )
}
