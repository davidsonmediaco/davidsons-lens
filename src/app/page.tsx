import type { Metadata } from 'next'
import { businessJsonLd, jsonLdHtml, pageMetadata } from '@/lib/seo'
import HomeHeader from '@/components/HomeHeader'
import HeroGallery from '@/components/HeroGallery'
import Link from 'next/link'
import CTAButton from '@/components/CTAButton'
import Footer from '@/components/Footer'

export const metadata: Metadata = pageMetadata({
  path: '/',
  title: 'Photographer & Videographer in Bernardsville, NJ | Davidsons Lens',
  titleIsComplete: true,
  description:
    'Photography and video production in Bernardsville, NJ for small businesses, brands, people and their dogs, plus social media management. Northern New Jersey.',
})

const offerings: {
  id: string
  href: string
  title: string
  action: string
  text: string
}[] = [
  {
    id: 'offer-photo',
    href: '/photo',
    title: 'Photography',
    action: 'View galleries',
    text: 'Photos of your products, your space and the people behind your business. Portraits and family sessions, personality-led dog portraits, and live and studio photos for musicians.',
  },
  {
    id: 'offer-video',
    href: '/video',
    title: 'Videography',
    action: 'Watch video',
    text: 'Short-form social video, branding and UGC content for businesses, and music videos for artists.',
  },
  {
    id: 'offer-social',
    href: '/creative-services',
    title: 'Social Media Management',
    action: 'View services',
    text: 'Consistent posting, content creation and strategy, built around what your business needs. Or book a one-hour consulting session and run it yourself.',
  },
]

export default function HomePage() {
  return (
    <>
      {/* Business details for Google; see businessJsonLd in src/lib/seo.ts. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(businessJsonLd)} />
      {/* Interior pages get <main> from PageTransition; the homepage sets its own (footer stays outside). */}
      <main className="home-content">
        <HomeHeader />
        <HeroGallery />

        <section aria-labelledby="services-heading" className="@container py-12 md:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <h2
              id="services-heading"
              className="text-[clamp(1.375rem,8cqw,2.25rem)] leading-tight text-balance text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Photo, video and social media for northern New Jersey
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-pretty text-[#F5F5F5]">
              Davidsons Lens is a photography and video business in Bernardsville, NJ. I help small
              businesses and brands look as good online as they are in person, and I photograph
              people, families and their dogs. I work across Somerset County, Morris County and the
              rest of <span className="inline-block">northern New Jersey.</span>
            </p>
          </div>
          <div className="mt-8 @2xl:mt-10 grid grid-cols-1 @2xl:grid-cols-3 gap-3 @2xl:gap-x-4">
            {offerings.map(({ id, href, title, text, action }) => (
              <Link
                key={id}
                href={href}
                aria-labelledby={`${id} ${id}-action`}
                className="group grid gap-3 @2xl:row-span-3 @2xl:grid-rows-subgrid border border-white/25 bg-bg-card p-5 @2xl:p-[2.25cqw] transition-colors duration-300 hover:border-gold focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
              >
                <h3
                  id={id}
                  className="text-[clamp(1.375rem,7.2cqw,1.75rem)] @2xl:text-[clamp(1.125rem,2.5cqw,1.75rem)] leading-tight text-white"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {title}
                </h3>
                <p className="text-base leading-normal text-pretty text-[#F5F5F5]">{text}</p>
                <span
                  id={`${id}-action`}
                  className="mt-2 flex items-center gap-3 text-xs uppercase tracking-[0.2em] text-gold group-hover:text-gold-light"
                >
                  {action}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 32 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="w-5 motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
                  >
                    <path d="M1 12h29M19 1l11 11-11 11" />
                  </svg>
                </span>
              </Link>
            ))}
          </div>
          <div className="mt-10 md:mt-12 text-center">
            <CTAButton href="/contact" label="Contact Now" />
          </div>
        </section>
      </main>

      <Footer path="/" />
    </>
  )
}
