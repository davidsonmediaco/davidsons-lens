import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import PageTitle from '@/components/PageTitle'
import HeroGallery from '@/components/HeroGallery'
import Footer from '@/components/Footer'
import ScrollReveal from '@/components/ScrollReveal'
import PageTransition from '@/components/PageTransition'

export const metadata: Metadata = pageMetadata({
  path: '/photo',
  title: 'Photography in Bernardsville & Northern NJ',
  description:
    'Photography in Bernardsville, NJ: small business and brand, portraits, dogs and music. Browse the galleries and book a shoot anywhere in northern New Jersey.',
})

export default function PhotoPage() {
  return (
    <PageTransition>
      <div className="pt-[72px] bg-[#0D0D0D] min-h-screen">
        {/* Header */}
        <ScrollReveal>
          <div className="max-w-7xl mx-auto px-4 md:px-6 pt-6 md:pt-10 pb-6 md:pb-8">
            <PageTitle
              className="text-4xl sm:text-5xl md:text-7xl mb-4"
              title="Photography"
              subtitle="in Bernardsville, NJ"
            />
            <div className="w-12 h-px bg-[#C9A84C]" />
          </div>
        </ScrollReveal>

        <div className="max-w-7xl mx-auto px-4 md:px-6 pb-16">
          <HeroGallery showDetails />
        </div>

        <Footer />
      </div>
    </PageTransition>
  )
}
