import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import GallerySubPage from '@/components/GallerySubPage'

const heroImage = {
  src: '/assets/portraits/water-portrait-bernardsville-nj.jpg',
  alt: 'Cinematic waterside portrait photography in Bernardsville, NJ — Davidsons Lens',
  position: 'center 21%',
}

export const metadata: Metadata = pageMetadata({
  path: '/photo/portraits',
  title: 'Portrait Photographer in Bernardsville, NJ',
  description:
    'Portrait photography in Bernardsville, NJ: headshots, personal portraits and family sessions for individuals and families across northern New Jersey.',
  image: heroImage,
})

const images = [
  { src: '/assets/portraits/outdoor-headshot-portrait-nj.jpg', width: 2048, height: 1214, alt: 'Outdoor mens headshot portrait in New Jersey — Davidsons Lens' },
  { src: '/assets/portraits/man-white-beard-flat-cap-motorcycle-field-portrait-nj.jpg', width: 2400, height: 1600, alt: 'Man with a long white beard, flat cap and plaid vest beside a blue motorcycle in an open field — portrait photography in New Jersey — Davidsons Lens' },
  { src: '/assets/portraits/denim-headshot-portrait-nj.jpg', width: 1600, height: 2400, alt: 'Denim headshot portrait session in New Jersey — Davidsons Lens' },
  { src: '/assets/portraits/woman-eyes-close-up-portrait-nj.jpg', width: 1600, height: 2400, alt: "Extreme close-up of a woman's green eyes framed between her hands — portrait photography in New Jersey — Davidsons Lens" },
  { src: '/assets/portraits/water-portrait-bernardsville-nj.jpg', width: 2048, height: 1137, alt: 'Cinematic waterside portrait in Bernardsville, NJ — Davidsons Lens' },
  { src: '/assets/portraits/man-dark-suit-white-backdrop-portrait-nj.jpg', width: 1600, height: 2400, alt: 'Man with long curly hair in a dark suit, seated at a small wooden table against a white backdrop — portrait photography in New Jersey — Davidsons Lens' },
  { src: '/assets/portraits/studio-headshot-portrait-nj.jpg', width: 1365, height: 2048, alt: 'Studio-style headshot portrait in New Jersey — Davidsons Lens' },
  { src: '/assets/portraits/creative-portrait-nj.webp', width: 1920, height: 1280, alt: 'Creative portrait photography in New Jersey — Davidsons Lens' },
  { src: '/assets/portraits/family-of-five-beneath-tree-autumn-park-portrait-nj.jpg', width: 2400, height: 1600, alt: 'Family of five gathered beneath a large tree in an autumn park, one boy perched in its branches — family portrait photography in New Jersey — Davidsons Lens' },
  { src: '/assets/portraits/woman-stethoscope-autumn-portrait-nj.jpg', width: 2304, height: 1536, alt: 'Smiling woman wearing a stethoscope outdoors beneath autumn willow trees — portrait photography in New Jersey — Davidsons Lens' },
  { src: '/assets/portraits/seated-portrait-session-nj.jpg', width: 1600, height: 2400, alt: 'Seated outdoor portrait session in New Jersey — Davidsons Lens' },
  { src: '/assets/portraits/man-hugging-young-boy-autumn-park-family-portrait-nj.jpg', width: 1600, height: 2400, alt: 'Smiling man hugging a young boy from behind in a sunlit autumn park — family portrait photography in New Jersey — Davidsons Lens' },
  { src: '/assets/portraits/man-lifting-smiling-boy-autumn-park-family-portrait-nj.jpg', width: 1600, height: 2400, alt: 'Smiling man lifting a laughing young boy in a sunlit autumn park — family portrait photography, New Jersey — Davidsons Lens' },
  { src: '/assets/portraits/man-red-plaid-shirt-crouching-portrait-nj.jpg', width: 1600, height: 2400, alt: 'Man in a red plaid shirt crouching on a sidewalk beneath bare trees — portrait photography in New Jersey — Davidsons Lens' },
  { src: '/assets/portraits/woman-white-pullover-jacket-outdoor-portrait-nj.jpg', width: 1600, height: 2400, alt: 'Woman with long dark hair in a white pullover jacket, photographed outside a building — portrait photography in New Jersey — Davidsons Lens' },
  { src: '/assets/portraits/man-navy-hoodie-concrete-steps-portrait-nj.jpg', width: 1662, height: 2400, alt: 'Man in a navy hoodie and tan joggers seated on concrete steps — portrait photography in New Jersey — Davidsons Lens' },
  { src: '/assets/portraits/woman-coral-dress-hugging-boy-autumn-park-family-portrait-nj.jpg', width: 1656, height: 2400, alt: 'Woman in a coral dress and a boy hugging and smiling in a sunlit autumn park — family portrait photography in New Jersey — Davidsons Lens' },
  { src: '/assets/portraits/man-sunglasses-stone-wall-autumn-portrait-nj.jpg', width: 1603, height: 2400, alt: 'Man in sunglasses leaning against a stone wall beneath autumn foliage — portrait photography in New Jersey — Davidsons Lens' },
  { src: '/assets/portraits/environmental-portrait-nj.jpg', width: 2048, height: 1365, alt: 'Environmental portrait with guitar in New Jersey — Davidsons Lens' },
  { src: '/assets/portraits/man-microphone-boxing-ring-portrait-nj.jpg', width: 1600, height: 2400, alt: 'Man in a sleeveless black shirt holding a microphone in a dimly lit boxing ring — portrait photography in New Jersey — Davidsons Lens' },
]

export default function PortraitsPage() {
  return (
    <GallerySubPage
      path="/photo/portraits"
      category="Portraits"
      heading="Portrait Photography"
      subheading="in Bernardsville and northern New Jersey"
      heroImage={heroImage}
      description={`My goal with every portrait session is simple. I want you to leave feeling more confident than when you showed up. Not just in the photos we made, but in yourself.

A big part of that is making sure you're comfortable in front of the camera from the start, and that the location actually means something. Sometimes I'll suggest a spot based on what the shoot calls for. Sometimes you'll know exactly where you want to be. Either way we figure it out together.

Based in Bernardsville, NJ serving musicians, creatives, and individuals across Somerset County, Morris County, and northern New Jersey.`}
      aboutBlurb="Professional portrait photography in Bernardsville, NJ. Serving musicians, creatives, and individuals across Somerset County, Morris County, and northern New Jersey."
      images={images}
    />
  )
}
