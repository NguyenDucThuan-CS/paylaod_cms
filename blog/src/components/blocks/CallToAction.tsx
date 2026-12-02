import type { CallToActionBlock as CTAProps } from '@/payload-types'

export function CallToActionBlock({ text, buttons }: CTAProps) {
  return (
    <section className="block-cta">
      <p>{text}</p>
      <div className="buttons">
        {buttons?.map((b) => (
          <a key={b.id} href={b.url} className={`btn btn-${b.variant}`}>
            {b.label}
          </a>
        ))}
      </div>
    </section>
  )
}
