import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import PageTitle from '@/components/PageTitle'
import Footer from '@/components/Footer'
import ScrollReveal from '@/components/ScrollReveal'
import PageTransition from '@/components/PageTransition'
import ContactForm from '@/components/ContactForm'

export const metadata: Metadata = pageMetadata({
  path: '/contact',
  title: 'Book a Shoot in Bernardsville, NJ',
  description:
    'Book a photo or video shoot, or ask about social media management. Davidsons Lens is based in Bernardsville, NJ and works across northern New Jersey.',
})

export default function ContactPage() {
  return (
    <PageTransition>
      <div className="pt-[72px] bg-[#0D0D0D] min-h-screen">
        <div className="max-w-3xl mx-auto px-5 md:px-6 pt-7 md:pt-12 pb-16">
          <ScrollReveal>
            <PageTitle
              className="text-4xl sm:text-5xl md:text-6xl mb-5"
              title="Book a Shoot"
              subtitle="Photo and video across northern New Jersey"
            />
            <div className="w-12 h-px bg-[#C9A84C] mb-5" />
            <p
              className="text-[#F5F5F5] text-base md:text-lg leading-relaxed mb-7 max-w-xl"
              style={{ fontFamily: 'var(--font-body)' }}
            >
              Tell me a little about your project. If you have a date or location in mind, include that too.
            </p>
          </ScrollReveal>

          <ContactForm />
        </div>

        <Footer />
      </div>
    </PageTransition>
  )
}
