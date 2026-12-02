import Link from 'next/link'
import { getPayload } from 'payload'
import React from 'react'

import config from '@/payload.config'
import './styles.css'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  // LOCAL API: gọi Payload trực tiếp trên server, không qua HTTP.
  const payload = await getPayload({ config })

  const settings = await payload.findGlobal({ slug: 'site-settings' })

  const posts = await payload.find({
    collection: 'posts',
    where: { _status: { equals: 'published' } },
    sort: '-createdAt',
    depth: 1, // populate relationship 1 cấp (category, author...)
    limit: 20,
  })

  return (
    <div className="blog">
      <header>
        <h1>{settings.siteName}</h1>
        {settings.tagline && <p className="tagline">{settings.tagline}</p>}
        <a href="/admin">→ Admin panel</a>
      </header>

      {posts.docs.length === 0 && <p>Chưa có bài viết nào được publish.</p>}

      <ul className="post-list">
        {posts.docs.map((post) => (
          <li key={post.id}>
            <Link href={`/posts/${post.slug}`}>
              <h2>{post.title}</h2>
            </Link>
            <small>
              {typeof post.category === 'object' && post.category?.name}
              {typeof post.author === 'object' && post.author?.email && ` · ${post.author.email}`}
            </small>
            {post.excerpt && <p>{post.excerpt}</p>}
          </li>
        ))}
      </ul>
    </div>
  )
}
