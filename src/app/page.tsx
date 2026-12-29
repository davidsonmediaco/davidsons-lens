import type { Metadata } from 'next'
import { businessJsonLd, jsonLdHtml, pageMetadata } from '@/lib/seo'
import HomeHeader from '@/components/HomeHeader'
import HeroGallery from '@/components/HeroGallery'
import { categories } from '@/lib/categories'
import SelectedWork from '@/components/SelectedWork'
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
  links?: { href: string; label: string }[]
}[] = [
  {
    id: 'offer-photo',
    href: '/photo',
    title: 'Photography',
    text: 'Photos of your products, your space and the people behind your business. Portraits and family sessions, personality-led dog portraits, and live and studio photos for musicians.',
    links: categories,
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

// Thin full-width line between the text sections below Selected Work, so the intro, the
// services text and the contact invitation read as separate parts (owner, 2026-12-06).
function SectionRule() {
  return (
    <div aria-hidden="true" className="max-w-[1400px] mx-auto px-4 md:px-8 pt-20 md:pt-32">
      <div className="h-px bg-white/10" />
    </div>
  )
}

export default function HomePage() {
  return (
    <>
      {/* Business details for Google; see businessJsonLd in src/lib/seo.ts. */}
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(businessJsonLd)} />
      {/* Interior pages get <main> from PageTransition; the homepage sets its own (footer stays outside). */}
      <main>
      {/* All four photo galleries are direct links in the initial HTML. */}
      <div className="relative z-10 overflow-hidden rounded-b-[28px] md:rounded-b-[48px] bg-[#0D0D0D]">
        <HomeHeader />
        <HeroGallery />
      </div>
      <SelectedWork />

      {/* What the business does and where, with a link to each service and an inquiry button.
          Same grid as the intro below; rendered on the server, so it is in the initial HTML. */}
      <section aria-labelledby="services-heading" className="bg-[#0D0D0D]">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 pt-20 md:pt-32 grid gap-5 md:grid-cols-12 md:gap-8">
          <h2
            id="services-heading"
            className="md:col-span-5 text-3xl md:text-4xl leading-tight text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Photo, video and social media for northern New Jersey
          </h2>
          <div className="md:col-span-7 max-w-xl" style={{ fontFamily: 'var(--font-body)' }}>
            <p className="text-base md:text-lg leading-relaxed text-[#F5F5F5]">
              Davidsons Lens is a photography and video business in Bernardsville, NJ. I help small
              businesses and brands look as good online as they are in person, and I photograph
              people, families and their dogs. I work across Somerset County, Morris County and the
              rest of northern New Jersey.
            </p>
            <div className="mt-10 space-y-10">
              {offerings.map(({ id, href, title, text, links }) => (
                <div key={id}>
                  <h3
                    id={id}
                    className="text-2xl md:text-3xl leading-snug tracking-[0.01em] text-white"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    <Link href={href} className={textLink}>
                      {title}
                    </Link>
                  </h3>
                  <p className="mt-3 text-base md:text-lg leading-relaxed text-[#F5F5F5]">{text}</p>
                  {links && (
                    <ul
                      aria-label={`${title} specialties`}
                      className="mt-3 flex flex-wrap gap-x-6 md:gap-x-8"
                    >
                      {links.map(({ href: linkHref, label }) => (
                        <li key={linkHref}>
                          <Link
                            href={linkHref}
                            className={`inline-block py-2 text-xs md:text-sm tracking-[0.2em] uppercase text-[#F5F5F5] ${textLink}`}
                          >
                            {label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-12">
              <CTAButton href="/contact" label="Book a shoot" />
            </div>
          </div>
        </div>
      </section>

      <SectionRule />
      {/* Introduction — text only until a verified portrait of James is available. */}
      <section aria-labelledby="intro-heading" className="bg-[#0D0D0D]">
        <div className="max-w-[1400px] mx-auto px-4 md:px-8 pt-12 md:pt-16 grid gap-5 md:grid-cols-12 md:gap-8">
          <h2
            id="intro-heading"
            className="md:col-span-5 text-3xl md:text-4xl leading-tight text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            The person behind the camera
          </h2>
          <p
            className="md:col-span-7 max-w-xl text-base md:text-lg leading-relaxed text-[#F5F5F5]"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            I’m James, the photographer behind Davidsons Lens. Every shoot is different. Who you
            are, what you need, and what you have in mind help shape how I approach it. We’ll talk
            through the details and figure out what works for you. Helping you feel comfortable on
            camera is a big part of that.
          </p>
        </div>
      </section>

      {/* Closing contact invitation */}
      <SectionRule />
      <section aria-labelledby="contact-invite-heading" className="bg-[#0D0D0D]">
        <div className="max-w-2xl mx-auto px-6 pt-12 md:pt-16 pb-20 md:pb-28 text-center">
          <h2
            id="contact-invite-heading"
            className="text-3xl md:text-5xl leading-tight text-white"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Let’s talk about the details of your shoot.
          </h2>
          <p
            className="mt-4 text-base md:text-lg text-[#F5F5F5]"
            style={{ fontFamily: 'var(--font-body)' }}
          >
            Click below and tell me what you have in mind.
          </p>
          <div className="mt-8 md:mt-10">
            {/* Tighter on phones so the longer label stays on one line from 375px; balanced if it wraps. */}
            <CTAButton
              href="/contact"
              label="Tell me about your shoot"
              className="max-sm:px-6 max-sm:tracking-[0.15em] max-sm:text-balance"
            />
          </div>
        </div>
      </section>
      </main>

      <Footer />
    </>
  )
}
