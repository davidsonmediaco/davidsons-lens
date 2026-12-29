import Link from 'next/link'
import { categories } from '@/lib/categories'
import { textLink } from '@/lib/text-link'

export default function GalleryLinks({ current }: { current?: string }) {
  return (
    <nav aria-label="Browse galleries" className="px-3">
      <ul className="flex flex-wrap justify-evenly sm:justify-center gap-x-2 sm:gap-x-12">
        {categories.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={current === href ? 'page' : undefined}
              className={`inline-flex items-center min-h-12 text-[11px] min-[375px]:text-xs md:text-sm tracking-[0.1em] min-[375px]:tracking-[0.16em] md:tracking-[0.2em] uppercase text-[#F5F5F5] aria-[current=page]:text-[#C9A84C] aria-[current=page]:decoration-[#C9A84C] ${textLink}`}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
