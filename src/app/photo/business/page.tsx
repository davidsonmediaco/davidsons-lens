import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import Link from 'next/link'
import GallerySubPage from '@/components/GallerySubPage'
import ServiceDetails from '@/components/ServiceDetails'
import { inquiryHref } from '@/lib/categories'
import { textLink } from '@/lib/text-link'

// Cover chosen by the owner (2026-12-06). Tall photo in a wide band: `position` keeps the
// turntable cookie and both hands in frame on desktop and phones.
const heroImage = {
  src: '/assets/business/baker-decorating-baseball-cookies-overhead-nj.jpg',
  alt: 'Overhead view of a baker piping red stitches on baseball-themed cookies — small business food photography NJ — Davidsons Lens',
  position: 'center 42%',
}

export const metadata: Metadata = pageMetadata({
  path: '/photo/business',
  title: 'Small Business & Brand Photographer in NJ',
  description:
    'Small business and brand photography and video in Bernardsville, NJ. Products, spaces and people, shot to build trust and pull customers in. Northern NJ.',
  image: heroImage,
})

const images = [
  { src: '/assets/business/sobol-acai-bowls-spread-nj.jpg', width: 1600, height: 2400, alt: 'SoBol acai bowls spread — food and brand photography in New Jersey — Davidsons Lens' },
  { src: '/assets/business/sobol-blue-acai-bowl-nj.jpg', width: 1600, height: 2400, alt: 'SoBol blue majik acai bowl product photography in New Jersey — Davidsons Lens' },
  { src: '/assets/business/sobol-acai-bowl-dragonfruit-patio-nj.jpg', width: 1600, height: 2400, alt: 'SoBol dragonfruit acai bowl product photography in New Jersey — Davidsons Lens' },
  { src: '/assets/business/san-remo-coffee-bar-wide-nj.jpg', width: 2400, height: 1600, alt: 'Coffee bar interior brand photography in New Jersey — Davidsons Lens' },
  { src: '/assets/business/barrister-coffee-house-brand-photography-basking-ridge-nj.jpg', width: 2400, height: 1600, alt: 'Barrister Coffee House brand photography in Basking Ridge, NJ — Davidsons Lens' },
  { src: '/assets/business/barrister-coffee-roasting-nj.jpg', width: 2400, height: 1385, alt: 'Coffee roasting process — small business photography NJ — Davidsons Lens' },
  { src: '/assets/business/san-remo-espresso-machine-nj.jpg', width: 2400, height: 1600, alt: 'San Remo espresso machine at a New Jersey coffee house — Davidsons Lens' },
  { src: '/assets/business/rose-decorated-heart-cookies-nj.jpg', width: 1600, height: 2400, alt: 'Heart-shaped sugar cookie with a piped coral rose and gold flecks, beside two rose cookies — small business food photography NJ — Davidsons Lens' },
  { src: '/assets/business/patriotic-star-decorated-cookies-nj.jpg', width: 1600, height: 2400, alt: 'Red, white and blue decorated cookies with a sprinkled blue star and web-patterned rounds — small business food photography NJ — Davidsons Lens' },
  { src: '/assets/business/baker-decorating-baseball-cookies-overhead-nj.jpg', width: 1600, height: 2400, alt: 'Overhead view of a baker piping red stitches on baseball-themed cookies — small business food photography NJ — Davidsons Lens' },
  { src: '/assets/business/cookie-decorator-piping-baseball-stitches-nj.jpg', width: 1569, height: 2400, alt: 'Hands piping red baseball stitches onto an iced cookie on a turntable — small business food photography NJ — Davidsons Lens' },
]

// Booking details. Every fact here is owner-supplied (2026-12-06): starting prices shown on purpose
// (owner: to weed out people who aren't serious), twice-a-month visits, 14+ pieces per two weeks,
// previews same day/night, first piece in 48-72 hours, phone call 15-30 min, $50 beyond 25 miles,
// usage agreed on the call, tag or collab, portfolio unless NDA, no guaranteed results.
// Do not add promises, policies or numbers that are not in drafts/service-pages-draft.md answers.
const businessDetails = (
  <ServiceDetails
    id="business"
    intro="Two ways to work together. The price depends on what your business needs, and we settle the details on a quick call before anything is booked."
    offers={[
      {
        title: 'One-time shoot',
        price: 'From $500',
        text: 'Photo and video from the same shoot, for a specific need: an ad campaign, new team headshots, fresh photos for your website, or whatever you need covered.',
      },
      {
        title: 'Monthly content',
        price: 'From $1,500 a month',
        text: (
          <>
            I come in twice a month and capture new content. You get at least 14 pieces for every
            two weeks of posting: 14 videos, with photos on top. I send it to you to post, or I post
            it for you if I&apos;m also{' '}
            <Link href="/creative-services" className={textLink}>
              managing your social media
            </Link>
            .
          </>
        ),
      },
    ]}
    note="Shoots happen at your business. If you'd rather use a rented studio or another location, that works too, and any rental cost is yours. Locations more than 25 miles from Bernardsville add a flat $50 for tolls, gas and time."
    steps={[
      {
        title: 'A free phone call',
        text: "15 to 30 minutes. We talk through what you need and whether we're the right fit. I talk to every business before booking anything.",
      },
      {
        title: 'Shoot day',
        text: 'At your business, or wherever we agreed.',
      },
      {
        title: 'Previews that night',
        text: 'You see previews the same day or that night. Your first finished piece arrives 48 to 72 hours after the shoot.',
      },
      {
        title: 'Put it to work',
        text: 'Use it the way we agreed on the call. When it goes on social media, tag me in the photo and the caption.',
      },
    ]}
    questions={[
      {
        q: 'How can we use the photos and video?',
        a: "However we agree on our call. I'm flexible, and I'm here to work in your favor. On social media I ask for a tag in the photo and the caption, or a collab post if it doesn't get in the way of what you're promoting.",
      },
      {
        q: 'Will you post our content before we do?',
        a: "No. Nothing goes up on my end until you've had your use out of it. After that I may show the work in my portfolio, unless we've signed an NDA.",
      },
      {
        q: 'Can you guarantee more followers or sales?',
        a: 'No, unless we set a specific goal together. What I deliver is a sharper look for your brand, more awareness, and a steady presence in front of your customers.',
      },
      {
        q: 'How often should we post?',
        a: 'I suggest two to three times a day. It keeps you in front of your customers, keeps you moving through the algorithms, and keeps eyes on your brand.',
      },
    ]}
    cta={{ label: 'Book a free call', href: inquiryHref('/photo/business') }}
  />
)

export default function BusinessPage() {
  return (
    <GallerySubPage
      path="/photo/business"
      category="Business"
      heading="Small Business & Brand Photography"
      subheading="in Bernardsville and northern New Jersey"
      heroImage={heroImage}
      description={`First impressions happen before a customer ever walks through your door. The photos and videos representing your business tell people whether you take pride in what you do before they've had a chance to find out for themselves.

High quality visuals build trust. They pull people in. They turn someone scrolling past into someone who stops, looks, and decides they want to come in.

Whether it's your products, your space, or the people behind the counter that make your place what it is, I'm here to capture it in a way that makes people feel like they already know you before they've ever met you.

Based in Bernardsville, NJ working with small businesses and brands across Somerset County, Morris County, and northern New Jersey.`}
      aboutBlurb="Small business photography and video in Bernardsville, NJ. Building trust and pulling customers in through high quality visuals. Serving businesses across northern New Jersey."
      images={images}
      details={businessDetails}
    />
  )
}
