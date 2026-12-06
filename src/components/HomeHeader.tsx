'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { navLinks } from '@/components/Navigation'

// Homepage-only header, laid over the top of the hero photo: a compact wordmark,
// the positioning line (the page's H1; it says what and where, the wordmark is only the brand), plain text links on desktop and a "Menu" disclosure on phones. The phone
// dropdown has no panel behind it (owner request): its links sit straight on the photo.
// Other pages keep <Navigation />, which renders nothing on "/".

const linkClass =
  'text-xs tracking-[0.2em] uppercase text-[#F5F5F5] hover:text-[#C9A84C] focus-visible:text-[#C9A84C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A84C] transition-colors duration-300'

export default function HomeHeader() {
  const [open, setOpen] = useState(false)
  const headerRef = useRef<HTMLElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  // While the menu is open: Escape closes it and returns focus to the button;
  // a tap or click outside the header closes it.
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    const onPointer = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  return (
    <header
      ref={headerRef}
      className="relative z-30 [text-shadow:0_0_2px_rgba(0,0,0,0.85),0_1px_14px_rgba(0,0,0,0.75)]"
      style={{ fontFamily: 'var(--font-body)' }}
      // Tabbing past the last menu link closes the menu.
      onBlur={e => {
        if (open && !e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false)
      }}
    >
      <div className="max-w-[1400px] mx-auto px-4 md:px-8 h-14 md:h-[72px] flex items-center justify-between gap-4">
        <p
          className="whitespace-nowrap text-[17px] md:text-xl uppercase tracking-[0.12em] text-white"
          style={{ fontFamily: 'var(--font-page-title)' }}
        >
          Davidsons Lens
        </p>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-8">
            {navLinks.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className={linkClass}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <button
          ref={buttonRef}
          type="button"
          aria-expanded={open}
          aria-controls="home-menu"
          onClick={() => setOpen(o => !o)}
          className={`md:hidden -mr-2 px-2 py-2 ${linkClass} ${open ? 'text-[#C9A84C]' : ''}`}
        >
          Menu
        </button>
      </div>

      {/* Positioning line = the page's H1 (wording approved by the owner 2026-12-06; replaced
          "Photography & film. Northern New Jersey."). It lives here so the phone dropdown
          opens below it. Inline font/color: globals.css styles every h1 in the display face and
          pure white, and this must keep looking like body text. */}
      <h1
        className="max-w-[1400px] mx-auto px-4 md:px-8 text-sm md:text-base"
        style={{ fontFamily: 'var(--font-body)', color: '#F5F5F5' }}
      >
        Photography &amp; Video Production in Bernardsville, NJ
      </h1>

      {/* Phone dropdown: no panel behind it, so the photo stays visible behind the links.
          In normal flow (the hero block has a fixed minimum height, so nothing below moves). */}
      <nav id="home-menu" aria-label="Main" hidden={!open} className="md:hidden">
        <ul className="px-4 pt-3">
          {navLinks.map(({ href, label }) => (
            <li key={href}>
              <Link href={href} className={`block py-3.5 ${linkClass} text-sm`} onClick={() => setOpen(false)}>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  )
}
