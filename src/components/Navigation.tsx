'use client'

import { useState, useEffect, useRef, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { inquiryHref } from '@/lib/categories'

const navLinks = [
  { href: '/photo', label: 'Photo' },
  { href: '/video', label: 'Video' },
  { href: '/creative-services', label: 'Creative Services' },
  { href: '/about', label: 'About' },
]

const focus = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C9A84C]'

export function HeaderBar({ home = false, children }: { home?: boolean; children: ReactNode }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const bar = useRef<HTMLDivElement>(null)
  const contact = inquiryHref(pathname)

  useEffect(() => {
    if (!open) return
    const onPointer = (e: PointerEvent) => {
      if (!bar.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    return () => document.removeEventListener('pointerdown', onPointer)
  }, [open])

  return (
    <div
      ref={bar}
      onBlur={e => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOpen(false)
      }}
      onKeyDown={e => {
        if (open && e.key === 'Escape') {
          setOpen(false)
          menuButton.current?.focus()
        }
      }}
      className={`@container relative flex items-center justify-between mx-auto gap-1 sm:gap-3 ${
        home ? 'py-4 md:py-5' : 'max-w-7xl h-[72px] px-3 sm:px-6'
      }`}
    >
      {children}
      <div className={`flex gap-1 min-[360px]:gap-2 items-center whitespace-nowrap @3xl:gap-4 @4xl:gap-7 @5xl:gap-9 ${home ? 'max-md:absolute max-md:right-0 max-md:top-1.5 min-[390px]:max-md:top-2' : ''}`}>
        <button
          ref={menuButton}
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen(o => !o)}
          className={`@3xl:hidden flex flex-col items-center justify-center gap-[5px] size-11 -mr-2 ${focus}`}
        >
          <span className={`w-6 h-px bg-current transition-transform ${open ? 'rotate-45 translate-y-[6px]' : ''}`} />
          <span className={`w-6 h-px bg-current ${open ? 'invisible' : ''}`} />
          <span className={`w-6 h-px bg-current transition-transform ${open ? '-rotate-45 -translate-y-[6px]' : ''}`} />
        </button>
        <nav
          id="site-menu"
          aria-label="Main"
          className={`${open ? 'flex' : 'hidden'} @3xl:flex @3xl:items-center @3xl:gap-4 @4xl:gap-7 @5xl:gap-9 @max-3xl:absolute @max-3xl:right-0 @max-3xl:top-full @max-3xl:flex-col @max-3xl:bg-[#0D0D0D] @max-3xl:px-6 @max-3xl:py-3 @max-3xl:max-h-[70svh] @max-3xl:overflow-auto ${home ? 'max-md:mt-7' : ''}`}
        >
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={`py-4 text-[11px] @4xl:text-xs tracking-[0.16em] @4xl:tracking-[0.2em] uppercase hover:text-[#C9A84C] transition-colors duration-300 ${focus} ${
                pathname.startsWith(href) ? 'text-[#C9A84C]' : 'text-[#F5F5F5]'
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>
        <Link
          href={pathname === '/contact' ? '#inquiry' : contact}
          onClick={() => setOpen(false)}
          className={`@max-3xl:order-first border border-[#C9A84C] px-2 min-[360px]:px-3 sm:px-4 py-2.5 text-[10px] min-[360px]:text-[11px] @4xl:text-xs tracking-[0.12em] sm:tracking-[0.18em] uppercase text-[#C9A84C] hover:bg-[#C9A84C] hover:text-[#0D0D0D] transition-colors duration-300 ${focus}`}
        >
          Contact Now
        </Link>
      </div>
    </div>
  )
}

export default function Navigation() {
  const pathname = usePathname()
  if (pathname === '/coming-soon' || pathname === '/') return null

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-[#0D0D0D]/95 backdrop-blur-sm border-b border-white/5">
      <HeaderBar key={pathname}>
        <Link
          href="/"
          className={`text-base md:text-2xl text-white tracking-[0.12em] uppercase hover:text-[#C9A84C] transition-colors duration-300 ${focus}`}
          style={{ fontFamily: 'var(--font-page-title)' }}
        >
          Davidsons Lens
        </Link>
      </HeaderBar>
    </header>
  )
}
