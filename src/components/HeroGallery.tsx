import Image from 'next/image'
import Link from 'next/link'
import { categories } from '@/lib/categories'

// The wide water portrait fills a tall tile by height. Size its source for
// that crop, otherwise a 360px selection stretches across more than 1200px.
function tileSizes(wide: boolean, showDetails: boolean) {
  if (showDetails) {
    return wide ? '(max-width: 767px) 113vw, 56vw' : '(max-width: 767px) 50vw, 25vw'
  }
  return wide
    ? '(max-width: 767px) max(50vw, 64svh), min(148svh, 101vw)'
    : '(max-width: 767px) 54vw, 38vw'
}

// One tappable photograph per gallery. The photo index adds the service descriptions
// below the pictures so the subjects and links stay visible on narrow screens.
export default function HeroGallery({ showDetails = false }: { showDetails?: boolean }) {
  return (
    <nav aria-label="Photo galleries">
      <ul className={`grid grid-cols-2 md:grid-cols-4 ${showDetails ? 'gap-x-3 gap-y-6 md:gap-4' : 'gap-0.5 short-landscape:grid-cols-4'}`}>
        {categories.map(({ href, label, image, position, wide, alt, audience, description }) => (
          <li key={href}>
            <Link
              href={href}
              aria-label={`View ${label} gallery`}
              className="group block focus-visible:outline-none"
            >
              <div
                className={`relative isolate flex items-end overflow-hidden bg-[#1A1A1A] group-focus-visible:after:absolute group-focus-visible:after:inset-1 group-focus-visible:after:border-2 group-focus-visible:after:border-[#C9A84C] ${
                  showDetails
                    ? 'aspect-[4/5]'
                    : 'h-[clamp(11.5rem,35svh,80vw)] md:h-[clamp(19rem,82svh,56vw)] short-landscape:h-[calc(100svh-6.5rem)]'
                }`}
              >
                <Image
                  src={image}
                  alt={alt}
                  fill
                  loading="eager"
                  sizes={tileSizes(!!wide, showDetails)}
                  style={{ objectPosition: position }}
                  className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out motion-safe:group-hover:scale-105 motion-safe:group-focus-visible:scale-105"
                />
                {!showDetails && (
                  <div className="absolute inset-0 hidden md:block short-landscape:hidden bg-gradient-to-b from-black/80 via-black/60 via-[18%] to-black/0 to-50%" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 via-[20%] to-black/0 to-55%" />
                <div className={`relative w-full flex items-center justify-between gap-1 ${
                  showDetails ? 'p-3 lg:p-5' : 'p-[5vw] md:p-[2.3vw] md:pb-[3.3vw] short-landscape:p-[2vw]'
                }`}>
                  <span
                    className={`leading-tight text-white ${showDetails ? 'text-2xl lg:text-4xl' : 'text-[clamp(1.65rem,7.5vw,2.5rem)] md:text-[clamp(2rem,4vw,5rem)] short-landscape:text-[4vw]'}`}
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {label}
                  </span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 32 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    className={`shrink-0 text-[#C9A84C] motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:translate-x-1 ${showDetails ? 'w-5 lg:w-7' : 'w-5 sm:w-6 lg:w-8 xl:w-10'}`}
                  >
                    <path d="M1 12h29M19 1l11 11-11 11" />
                  </svg>
                </div>
              </div>
              {showDetails && (
                <p className="mt-3 text-sm md:text-base leading-snug text-[#F5F5F5]">
                  <span className="block">{audience}</span>
                  {description}
                </p>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
