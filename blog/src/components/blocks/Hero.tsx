import type { HeroBlock as HeroBlockProps } from '@/payload-types'

export function HeroBlock({ heading, subheading, image, theme }: HeroBlockProps) {
  const bg = typeof image === 'object' && image?.url ? `url(${image.url})` : undefined
  return (
    <section className={`block-hero hero-${theme ?? 'dark'}`} style={{ backgroundImage: bg }}>
      <h1>{heading}</h1>
      {subheading && <p>{subheading}</p>}
    </section>
  )
}
