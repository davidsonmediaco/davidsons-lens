// Share the order across both portfolio entrances, gallery links and inquiries.
// Home cards use a 4:3 crop. The photo index keeps its taller crop.
export interface PhotoCategory {
  href: string
  label: string
  /** Who the gallery is for (owner-supplied copy; do not reword without approval). */
  audience: string
  /** What is offered (owner-supplied copy; do not reword without approval). */
  description: string
  image: string
  alt: string
  wide?: boolean
  position: string
  homePosition?: string
}

export const portraitCover = {
  src: '/assets/portraits/man-white-beard-flat-cap-motorcycle-field-portrait-nj.jpg',
  alt: 'A man with a white beard and flat cap on a blue motorcycle in a New Jersey field',
}

export const categories: PhotoCategory[] = [
  {
    href: '/photo/portraits',
    label: 'Portraits',
    audience: 'For individuals.',
    description: 'Headshots and personal portraits.',
    image: portraitCover.src,
    alt: portraitCover.alt,
    wide: true,
    position: '20% center',
    homePosition: 'left center',
  },
  {
    href: '/photo/business',
    label: 'Business',
    audience: 'For small businesses.',
    description: 'Products, spaces, and people.',
    image: '/assets/business/sobol-acai-bowls-spread-nj.jpg',
    alt: 'SoBol acai bowls — food and brand photography, Davidsons Lens, New Jersey',
    position: 'center',
  },
  {
    href: '/photo/music',
    label: 'Music',
    audience: 'For bands and artists.',
    description: 'Live, studio, and press.',
    image: '/assets/music/concert-photography-new-jersey.jpg',
    alt: 'Guitarist in sunglasses performing on stage in New Jersey',
    position: 'center 40%',
    homePosition: 'center 26%',
  },
  {
    href: '/photo/dogs',
    label: 'Dogs',
    audience: 'For dog owners.',
    description: 'Personality-led portraits.',
    image: '/assets/dogs/curly-coated-doodle-patio-portrait-nj.jpg',
    alt: 'Smiling red doodle outdoors in New Jersey',
    position: 'center 40%',
  },
]

// Only known galleries can preselect a service. General inquiries stay open.
export function inquiryHref(path: string) {
  const gallery = categories.find(c => c.href === path)
  return gallery ? `/contact?service=${gallery.label.toLowerCase()}` : '/contact'
}
