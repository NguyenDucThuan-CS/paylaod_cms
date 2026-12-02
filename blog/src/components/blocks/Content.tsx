import { RichText } from '@payloadcms/richtext-lexical/react'

import type { ContentBlock as ContentBlockProps } from '@/payload-types'

export function ContentBlock({ columns }: ContentBlockProps) {
  if (!columns?.length) return null
  return (
    <section className="block-content" style={{ gridTemplateColumns: `repeat(${columns.length}, 1fr)` }}>
      {columns.map((col) => (
        <div key={col.id}>{col.richText && <RichText data={col.richText} />}</div>
      ))}
    </section>
  )
}
