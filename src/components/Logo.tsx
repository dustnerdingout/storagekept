import { useId } from 'react'

/** Storage Kept box icon (brand/icon.svg). Uses currentColor so it follows light and dark. */
export function LogoIcon({ size = 28 }: { size?: number }) {
  const id = 'sk-cut-' + useId().replace(/:/g, '')
  return (
    <svg width={size * (435 / 320)} height={size} viewBox="0 0 435 320" aria-hidden="true">
      <defs>
        <mask id={id}>
          <rect width="435" height="320" fill="#fff" />
          <rect x="0" y="74" width="435" height="12" fill="#000" />
          <rect x="165" y="52" width="105" height="62" rx="18" fill="#000" />
          <g fill="none" stroke="#000" strokeWidth="13">
            <rect x="156.5" y="151.5" width="42" height="42" rx="8" />
            <rect x="236.5" y="151.5" width="42" height="42" rx="8" />
            <rect x="156.5" y="226.5" width="42" height="42" rx="8" />
          </g>
          <rect x="262" y="218" width="23" height="22" rx="5" fill="#000" />
          <rect x="231" y="246" width="22" height="22" rx="5" fill="#000" />
        </mask>
      </defs>
      <g fill="currentColor" mask={`url(#${id})`}>
        <path d="M5 80C5 36 26 5 84 5H351C409 5 430 36 430 80Z" />
        <path d="M14 80H421L393 280Q389 312 355 312H80Q46 312 42 280Z" />
      </g>
    </svg>
  )
}

export function Logo() {
  return (
    <span className="brand" aria-label="Storage Kept">
      <LogoIcon size={24} />
      <span aria-hidden="true">Storage Kept</span>
    </span>
  )
}
