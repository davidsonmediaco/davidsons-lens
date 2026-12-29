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
      className={`relative flex items-center justify-between mx-auto gap-3 px-4 md:px-6 ${
        home ? 'py-4 md:px-[3vw] md:py-6 short-landscape:py-4' : 'max-w-7xl h-[72px]'
      }`}
    >
      {children}
      <div className={`flex gap-2 items-center whitespace-nowrap lg:gap-8 xl:gap-10 ${home ? 'max-md:absolute max-md:right-0 max-md:pr-3 max-md:top-2.5' : ''}`}>
        <button
          ref={menuButton}
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen(o => !o)}
          className={`lg:hidden flex flex-col items-center justify-center gap-[5px] size-11 -mr-2 ${focus}`}
        >
          <span className={`w-6 h-px bg-current transition-transform ${open ? 'rotate-45 translate-y-[6px]' : ''}`} />
          <span className={`w-6 h-px bg-current ${open ? 'invisible' : ''}`} />
          <span className={`w-6 h-px bg-current transition-transform ${open ? '-rotate-45 -translate-y-[6px]' : ''}`} />
        </button>
        <nav
          id="site-menu"
          aria-label="Main"
          className={`${open ? 'flex' : 'hidden'} lg:flex lg:items-center lg:gap-7 xl:gap-10 max-lg:absolute max-lg:right-0 max-lg:top-full max-lg:flex-col max-lg:bg-[#0D0D0D] max-lg:px-6 max-lg:py-3 max-lg:max-h-[70svh] max-lg:overflow-auto ${home ? 'max-md:mt-7' : ''}`}
        >
          {navLinks.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={`py-4 text-xs tracking-[0.2em] uppercase hover:text-[#C9A84C] transition-colors duration-300 ${focus} ${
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
          className={`max-lg:order-first border border-[#C9A84C] px-3 sm:px-5 py-2.5 text-[11px] sm:text-xs tracking-[0.2em] uppercase text-[#C9A84C] bg-black/30 hover:bg-[#C9A84C] hover:text-[#0D0D0D] transition-colors duration-300 ${focus}`}
        >
          Book<span className="hidden sm:inline"> a Shoot</span>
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
