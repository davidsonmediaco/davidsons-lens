import type { Metadata } from 'next'
import { businessJsonLd, jsonLdHtml, pageMetadata } from '@/lib/seo'
import HomeHeader from '@/components/HomeHeader'
import HeroGallery from '@/components/HeroGallery'
import Link from 'next/link'
import CTAButton from '@/components/CTAButton'
import Footer from '@/components/Footer'
import { textLink } from '@/lib/text-link'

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
  text: string
}[] = [
  {
    id: 'offer-photo',
    href: '/photo',
    title: 'Photography',
    text: 'Photos of your products, your space and the people behind your business. Portraits and family sessions, personality-led dog portraits, and live and studio photos for musicians.',
  },
  {
    id: 'offer-video',
    href: '/video',
    title: 'Video production',
    text: 'Short-form social video, branding and UGC content for businesses, and music videos for artists.',
  },
  {
    id: 'offer-social',
    href: '/creative-services',
    title: 'Social media management',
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
          <div className="grid gap-5 md:grid-cols-2 md:gap-8">
            <h2
              id="services-heading"
              className="text-3xl md:text-4xl leading-tight text-balance text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Photo, video and social media for northern New Jersey
            </h2>
            <p className="text-base md:text-lg leading-relaxed text-[#F5F5F5]">
              Davidsons Lens is a photography and video business in Bernardsville, NJ. I help small
              businesses and brands look as good online as they are in person, and I photograph
              people, families and their dogs. I work across Somerset County, Morris County and the
              rest of northern New Jersey.
            </p>
          </div>
          <div className="mt-10 md:mt-12 grid gap-8 md:grid-cols-3 border-t border-white/15 pt-8 md:pt-10">
            {offerings.map(({ id, href, title, text }) => (
              <div key={id}>
                <h3
                  id={id}
                  className="text-2xl md:text-[clamp(1.25rem,2.8cqw,1.875rem)] leading-snug text-white"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  <Link href={href} className={textLink}>{title}</Link>
                </h3>
                <p className="mt-3 text-base leading-relaxed text-[#F5F5F5]">{text}</p>
              </div>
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
