import { RichText } from '@payloadcms/richtext-lexical/react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'
import React from 'react'

import config from '@/payload.config'

export const dynamic = 'force-dynamic'

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const payload = await getPayload({ config })

  const { docs } = await payload.find({
    collection: 'posts',
    where: {
      slug: { equals: slug },
      _status: { equals: 'published' },
    },
    depth: 1,
    limit: 1,
  })

  const post = docs[0]
  if (!post) notFound()

  const cover = typeof post.coverImage === 'object' ? post.coverImage : null

  return (
    <article className="blog">
      <Link href="/">← Trang chủ</Link>
      <h1>{post.title}</h1>
      <small>{typeof post.category === 'object' && post.category?.name}</small>
      {cover?.url && <img src={cover.url} alt={cover.alt} className="cover" />}
      {post.content && <RichText data={post.content} />}
      {post.tags && post.tags.length > 0 && (
        <p className="tags">{post.tags.map((t) => `#${t.tag}`).join(' ')}</p>
      )}
    </article>
  )
}
