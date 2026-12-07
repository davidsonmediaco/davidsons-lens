import type { ReactNode } from 'react'
import CTAButton from '@/components/CTAButton'
import ScrollReveal from '@/components/ScrollReveal'

// "What you can book" block for a service page: offers with starting prices, a practical note,
// the steps from inquiry to delivery, common questions, and an inquiry button. Server-rendered,
// so all of it is in the initial HTML. Every fact shown must be owner-supplied (2026-12-06 rule:
// no invented prices, policies, delivery promises or experience).

export interface ServiceOffer {
  title: string
  price: string
  text: ReactNode
}

export interface ServiceStep {
  title: string
  text: ReactNode
}

export interface ServiceQuestion {
  q: string
  a: ReactNode
}

interface ServiceDetailsProps {
  /** Prefix for heading ids, e.g. "business" -> "business-book". */
  id: string
  intro?: ReactNode
  offers: ServiceOffer[]
  note?: ReactNode
  steps: ServiceStep[]
  questions: ServiceQuestion[]
  cta: { label: string; href: string }
}

const body = { fontFamily: 'var(--font-body)' }
const display = { fontFamily: 'var(--font-display)' }

function SectionHeading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <>
      <div className="w-12 h-px bg-[#C9A84C] mb-8" />
      <h2 id={id} className="text-3xl md:text-4xl leading-tight text-white mb-8" style={display}>
        {children}
      </h2>
    </>
  )
}

export default function ServiceDetails({
  id,
  intro,
  offers,
  note,
  steps,
  questions,
  cta,
}: ServiceDetailsProps) {
  return (
    <div className="border-t border-white/5">
      {/* What you can book */}
      <ScrollReveal>
        <section aria-labelledby={`${id}-book`} className="max-w-4xl mx-auto px-6 pt-16 md:pt-20 pb-12">
          <SectionHeading id={`${id}-book`}>What you can book</SectionHeading>
          {intro && (
            <p className="max-w-2xl text-[#F5F5F5] text-lg leading-relaxed mb-10" style={body}>
              {intro}
            </p>
          )}
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {offers.map(offer => (
              <li key={offer.title} className="border border-white/10 bg-[#1A1A1A] p-6 md:p-8">
                <h3 className="text-2xl md:text-3xl leading-snug text-white" style={display}>
                  {offer.title}
                </h3>
                <p className="mt-2 text-sm md:text-base tracking-[0.2em] uppercase text-[#F5F5F5]" style={body}>
                  {offer.price}
                </p>
                <p className="mt-5 text-[#F5F5F5] text-base md:text-lg leading-relaxed" style={body}>
                  {offer.text}
                </p>
              </li>
            ))}
          </ul>
          {note && (
            <p className="max-w-2xl mt-8 text-[#F5F5F5] text-base md:text-lg leading-relaxed" style={body}>
              {note}
            </p>
          )}
        </section>
      </ScrollReveal>

      {/* How it works */}
      <ScrollReveal>
        <section aria-labelledby={`${id}-steps`} className="max-w-4xl mx-auto px-6 py-12">
          <SectionHeading id={`${id}-steps`}>How it works</SectionHeading>
          <ol className="max-w-2xl">
            {steps.map((step, i) => (
              <li key={step.title} className="flex gap-6 py-5 border-b border-white/5 last:border-b-0">
                <span
                  aria-hidden="true"
                  className="pt-1 text-xs tracking-[0.25em] text-[#C9A84C] tabular-nums"
                  style={body}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3 className="text-xl md:text-2xl leading-snug text-white" style={display}>
                    {step.title}
                  </h3>
                  <p className="mt-2 text-[#F5F5F5] text-base md:text-lg leading-relaxed" style={body}>
                    {step.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </ScrollReveal>

      {/* Questions */}
      <ScrollReveal>
        <section aria-labelledby={`${id}-questions`} className="max-w-4xl mx-auto px-6 py-12">
          <SectionHeading id={`${id}-questions`}>Questions</SectionHeading>
          <div className="max-w-2xl space-y-8">
            {questions.map(({ q, a }) => (
              <div key={q}>
                <h3 className="text-xl md:text-2xl leading-snug text-white" style={display}>
                  {q}
                </h3>
                <p className="mt-2 text-[#F5F5F5] text-base md:text-lg leading-relaxed" style={body}>
                  {a}
                </p>
              </div>
            ))}
          </div>
        </section>
      </ScrollReveal>

      {/* Inquiry */}
      <ScrollReveal>
        <div className="flex justify-center pt-8 pb-16">
          <CTAButton href={cta.href} label={cta.label} />
        </div>
      </ScrollReveal>
    </div>
  )
}
