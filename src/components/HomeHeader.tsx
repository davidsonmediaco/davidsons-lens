import { HeaderBar } from '@/components/Navigation'

// Keep the positioning line as the home page H1 and the wordmark as the brand.
export default function HomeHeader() {
  return (
    <header className="relative md:absolute short-landscape:relative md:inset-x-0 md:top-0 z-10 text-[#F5F5F5] md:[text-shadow:0_1px_12px_rgba(0,0,0,0.75)]">
      <HeaderBar home>
        <div>
          <p
            className="whitespace-nowrap text-lg min-[375px]:text-xl sm:text-2xl xl:text-3xl uppercase tracking-[0.12em] text-white"
            style={{ fontFamily: 'var(--font-page-title)' }}
          >
            Davidsons Lens
          </p>
          <h1
            className="mt-3 md:mt-1 text-[clamp(12px,3.55vw,15px)] md:text-xs lg:text-sm xl:text-base"
            style={{ fontFamily: 'var(--font-body)', color: '#F5F5F5' }}
          >
            Photography &amp; Video Production in Bernardsville, NJ
          </h1>
        </div>
      </HeaderBar>
    </header>
  )
}
