// Illustrations de l'écran d'inscription (US11) : avatar neutre + livres.
export function AvatarNeutre() {
  return (
    <svg className="illustration avatar" viewBox="0 0 160 160" role="img" aria-label="Avatar neutre">
      <defs>
        <clipPath id="avatar-clip"><circle cx="80" cy="80" r="76" /></clipPath>
      </defs>
      <circle cx="80" cy="80" r="76" fill="#d7efe6" stroke="currentColor" strokeWidth="3" />
      <g clipPath="url(#avatar-clip)">
        <path d="M28 160 C30 112 56 100 80 100 C104 100 130 112 132 160 Z" fill="#fff" stroke="currentColor" strokeWidth="3" />
      </g>
      <circle cx="80" cy="66" r="26" fill="#fff" stroke="currentColor" strokeWidth="3" />
    </svg>
  )
}

export function Livres() {
  return (
    <svg className="illustration livres" viewBox="0 0 200 190" role="img" aria-label="Pile de livres">
      <circle cx="105" cy="62" r="46" fill="currentColor" opacity="0.18" />
      <g stroke="currentColor" strokeWidth="3" strokeLinejoin="round">
        <rect x="22" y="148" width="92" height="22" rx="2" fill="#fff" />
        <rect x="30" y="126" width="76" height="22" rx="2" fill="#bfe6d6" />
        <rect x="26" y="106" width="84" height="20" rx="2" fill="#fff" />
        <rect x="128" y="88" width="16" height="82" rx="2" fill="currentColor" />
        <rect x="148" y="100" width="16" height="70" rx="2" fill="#fff" />
        <rect x="168" y="82" width="14" height="88" rx="2" fill="#bfe6d6" />
        <rect x="8" y="170" width="184" height="9" rx="4.5" fill="currentColor" />
      </g>
      <g stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round">
        <path d="M36 159h60M44 137h44M38 116h56" />
        <path d="M132 112h8M132 126h8M152 118h8" />
        <path d="M36 52l8 8m0-8l-8 8M168 40l7 7m0-7l-7 7" />
      </g>
      <circle cx="150" cy="58" r="6" fill="currentColor" />
    </svg>
  )
}