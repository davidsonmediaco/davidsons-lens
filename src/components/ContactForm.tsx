'use client'

import { Suspense, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { categories } from '@/lib/categories'
import CTAButton from '@/components/CTAButton'

const services = [
  ...categories.map(({ label }) => label),
  'Other photography',
  'Video',
  'Social Media Management',
  'Consulting',
  'Other',
]

// Keep the contact page static. The form is usable even before a gallery is matched.
export default function ContactForm() {
  return (
    <Suspense fallback={<InquiryForm />}>
      <GalleryInquiry />
    </Suspense>
  )
}

function GalleryInquiry() {
  const service = useSearchParams().get('service')
  const gallery = categories.find(c => c.label.toLowerCase() === service)
  return <InquiryForm initialService={gallery?.label} />
}

function InquiryForm({ initialService = '' }: { initialService?: string }) {
  const [form, setForm] = useState({ name: '', email: '', service: initialService, message: '', company: '' })
  const [status, setStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle')

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('sending')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        setStatus('success')
        setForm({ name: '', email: '', service: '', message: '', company: '' })
      } else {
        setStatus('error')
      }
    } catch {
      setStatus('error')
    }
  }

  const inputClass =
    'w-full bg-[#1A1A1A] border border-white/10 text-[#F5F5F5] px-4 py-3 text-base focus:outline-none focus:border-[#C9A84C] transition-colors duration-200 placeholder-[#A0A0A0]'

  if (status === 'success') {
    return (
      <div id="inquiry" role="status" className="scroll-mt-24 py-16 text-center">
        <div className="w-12 h-px bg-[#C9A84C] mx-auto mb-8" />
        <h2
          className="text-3xl text-white mb-4"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Message Sent
        </h2>
        <p
          className="text-[#F5F5F5] text-lg"
          style={{ fontFamily: 'var(--font-body)' }}
        >
          I&apos;ll be in touch soon.
        </p>
      </div>
    )
  }

  return (
    <form id="inquiry" onSubmit={handleSubmit} className="scroll-mt-24 space-y-5" style={{ fontFamily: 'var(--font-body)' }}>
      {/* Honeypot — hidden from humans; bots that fill it are silently dropped */}
      <div className="absolute -left-[9999px] w-px h-px overflow-hidden" aria-hidden="true">
        <label>
          Company
          <input
            type="text"
            name="company"
            tabIndex={-1}
            autoComplete="off"
            value={form.company}
            onChange={handleChange}
          />
        </label>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="name" className="block text-xs tracking-[0.15em] uppercase text-[#A0A0A0] mb-2">
            Name
          </label>
          <input
            id="name"
            name="name"
            autoComplete="name"
            value={form.name}
            onChange={handleChange}
            required
            placeholder="Your name"
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="email" className="block text-xs tracking-[0.15em] uppercase text-[#A0A0A0] mb-2">
            Email
          </label>
          <input
            id="email"
            name="email"
            autoComplete="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            required
            placeholder="your@email.com"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="service" className="block text-xs tracking-[0.15em] uppercase text-[#A0A0A0] mb-2">
          Service (optional)
        </label>
        <select
          id="service"
          name="service"
          value={form.service}
          onChange={handleChange}
          className={`${inputClass} cursor-pointer`}
        >
          <option value="">Select a service…</option>
          {services.map(s => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="message" className="block text-xs tracking-[0.15em] uppercase text-[#A0A0A0] mb-2">
          Message
        </label>
        <textarea
          id="message"
          name="message"
          value={form.message}
          onChange={handleChange}
          required
          rows={4}
          placeholder="Tell me about your project…"
          className={`${inputClass} resize-y`}
        />
      </div>

      {status === 'error' && (
        <p role="alert" className="text-red-400 text-sm">
          Something went wrong. Please try again or email directly at davidsonmediaco@gmail.com.
        </p>
      )}

      <CTAButton
        type="submit"
        label={status === 'sending' ? 'Sending…' : 'Send message'}
        disabled={status === 'sending'}
      />
    </form>
  )
}
