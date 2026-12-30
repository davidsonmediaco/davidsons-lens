import type { ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import Footer from '@/components/Footer'
import GalleryGrid, { type GalleryImage } from '@/components/GalleryGrid'
import CTAButton from '@/components/CTAButton'
import ScrollReveal from '@/components/ScrollReveal'
import PageTransition from '@/components/PageTransition'
import PageTitle from '@/components/PageTitle'
import GalleryLinks from '@/components/GalleryLinks'
import { categories, inquiryHref } from '@/lib/categories'
import { textLink } from '@/lib/text-link'

const SITE = 'https://davidsonslens.com'

interface GallerySubPageProps {
  /** The gallery's address, e.g. '/photo/dogs'. Used for the breadcrumb and the cross-links. */
  path: string
  /** Short gallery name, used in the breadcrumb (e.g. "Dogs"). */
  category: string
  /** Big title over the hero photo, e.g. "Dog Photography". */
  heading: string
  /** Smaller line under it, completing the H1, e.g. "in Bernardsville and northern New Jersey". */
  subheading: string
  /** Cover photo. `position` is the CSS object-position focal point (default center); the
   *  cover is a wide band, so a tall photo needs the vertical value set to keep its subject. */
  heroImage?: { src: string; alt: string; position?: string; titleSide?: 'left' | 'right' }
  description: string
  aboutBlurb: string
  images: GalleryImage[]
  /** Optional booking details (offers, steps, questions) shown after the gallery. When set, it
   *  brings its own inquiry button, so the generic one is not shown. */
  details?: ReactNode
}

export default function GallerySubPage({
  path,
  category,
  heading,
  subheading,
  heroImage,
  description,
  aboutBlurb,
  images,
  details,
}: GallerySubPageProps) {
  const otherGalleries = categories.filter(c => c.href !== path)
  const titleSide = heroImage?.titleSide
  const shade = {
    left: 'sm:bg-linear-to-r sm:from-black/75 sm:via-black/50 sm:via-[34%] sm:to-[64%]',
    right: 'sm:bg-linear-to-l sm:from-black/75 sm:via-black/55 sm:via-[47%] sm:to-[76%]',
  }

  // Breadcrumb trail for search engines; it mirrors the visible trail on the hero.
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE },
      { '@type': 'ListItem', position: 2, name: 'Photo', item: `${SITE}/photo` },
      { '@type': 'ListItem', position: 3, name: category, item: `${SITE}${path}` },
    ],
  }

  return (
    <PageTransition>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, '\\u003c'),
        }}
      />

      <div className="relative isolate flex items-end min-h-[38svh] md:min-h-[46svh] mt-[72px] bg-[#1A1A1A]">
        {heroImage && (
          <Image
            src={heroImage.src}
            alt={heroImage.alt}
            fill
            priority
            className="object-cover"
            style={{ objectPosition: heroImage.position }}
            sizes="100vw"
          />
        )}
        <div className={`absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/5 ${titleSide ? shade[titleSide] : ''}`} />
        {/* Keep titles below faces on phones and beside them on wide screens. */}
        <div className={`relative px-5 md:px-6 py-7 md:py-10 ${titleSide === 'left' ? 'max-sm:pt-44' : ''} ${titleSide === 'right'
          ? 'w-full max-sm:pt-36 sm:w-1/2 sm:ml-auto'
          : 'w-full max-w-7xl mx-auto'
        }`}>
          <nav
            aria-label="Breadcrumb"
            className="mb-4 md:mb-6 text-[11px] md:text-xs tracking-[0.2em] uppercase"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            <ol className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <li>
                <Link href="/" className={`inline-block py-2 -my-2 text-[#F5F5F5] ${textLink}`}>
                  Home
                </Link>
              </li>
              <li aria-hidden="true" className="text-[#F5F5F5]">
                /
              </li>
              <li>
                <Link href="/photo" className={`inline-block py-2 -my-2 text-[#F5F5F5] ${textLink}`}>
                  Photo
                </Link>
              </li>
              <li aria-hidden="true" className="text-[#F5F5F5]">
                /
              </li>
              <li aria-current="page" className="text-[#F5F5F5]">
                {category}
              </li>
            </ol>
          </nav>
          <PageTitle
            className={`text-4xl tracking-wide text-balance ${titleSide
              ? 'sm:text-[min(4.8vw,3.75rem)]'
              : 'sm:text-5xl lg:text-6xl'
            }`}
            title={heading}
            subtitle={subheading}
          />
          {details && (
            <a href="#pricing" className={`inline-block mt-5 text-sm text-[#F5F5F5] ${textLink}`}>
              View packages and pricing
            </a>
          )}
        </div>
      </div>

      <div className="bg-[#0D0D0D]">
        <div className="py-2 md:py-4">
          <GalleryLinks current={path} />
        </div>
        <div className="px-3 md:px-8">
          <GalleryGrid images={images} masonry />
        </div>

        <ScrollReveal>
          <div className="max-w-3xl mx-auto px-6 pt-12 md:pt-16">
            <div className="w-12 h-px bg-[#C9A84C] mb-8" />
            <p
              className="text-[#F5F5F5] text-lg md:text-xl leading-relaxed whitespace-pre-line"
              style={{ fontFamily: 'var(--font-body)' }}
            >
              {description}
            </p>
          </div>
        </ScrollReveal>

        {/* Booking details (with their own inquiry button), or the gallery inquiry */}
        {details ? (
          <div id="pricing" className="mt-12 scroll-mt-[72px]">{details}</div>
        ) : (
          <ScrollReveal>
            <div className="flex justify-center pt-8 pb-16">
              <CTAButton href={inquiryHref(path)} label="Contact Now" />
            </div>
          </ScrollReveal>
        )}

        {/* Links to the other galleries, so every gallery leads to the rest. */}
        <ScrollReveal delay={0.1}>
          <nav
            aria-label="More galleries"
            className="max-w-3xl mx-auto px-6 pt-4 pb-16 text-center"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            <p className="text-xs tracking-[0.3em] uppercase text-[#C9A84C] mb-3">More galleries</p>
            <ul className="flex flex-wrap justify-center gap-x-8 md:gap-x-12">
              {otherGalleries.map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className={`inline-block py-3 text-xs md:text-sm tracking-[0.2em] uppercase text-[#F5F5F5] ${textLink}`}
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </ScrollReveal>

        {/* About blurb */}
        <ScrollReveal delay={0.1}>
          <div className="max-w-2xl mx-auto px-6 py-12 border-t border-white/5 text-center">
            <p
              className="text-[#A0A0A0] text-sm leading-relaxed"
              style={{ fontFamily: 'var(--font-body)' }}
            >
              {aboutBlurb}
            </p>
          </div>
        </ScrollReveal>

        <Footer path={path} />
      </div>
    </PageTransition>
  )
}
