import { HeaderBar } from '@/components/Navigation'

// Keep the positioning line as the home page H1 and the wordmark as the brand.
export default function HomeHeader() {
  return (
    <header className="relative z-10 text-[#F5F5F5]">
      <HeaderBar home>
        <div>
          <p
            className="whitespace-nowrap text-base min-[360px]:text-lg min-[390px]:text-xl sm:text-2xl uppercase tracking-[0.12em] text-white"
            style={{ fontFamily: 'var(--font-page-title)' }}
          >
            Davidsons Lens
          </p>
          <h1
            className="mt-3 md:mt-1 text-[clamp(12px,3.55vw,15px)] md:text-xs @4xl:text-sm"
            style={{ fontFamily: 'var(--font-body)', color: '#F5F5F5' }}
          >
            Photography &amp; Video Production in Bernardsville, NJ
          </h1>
        </div>
      </HeaderBar>
    </header>
  )
}
