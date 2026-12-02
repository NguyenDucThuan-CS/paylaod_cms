import Link from 'next/link'
import { getPayload, type Where } from 'payload'

import type { RecentPostsBlock as RecentPostsProps } from '@/payload-types'
import config from '@/payload.config'

// Server Component: block tự query dữ liệu dựa trên cấu hình editor đã chọn.
export async function RecentPostsBlock({ heading, limit, category }: RecentPostsProps) {
  const payload = await getPayload({ config })
  const categoryId = typeof category === 'object' ? category?.id : category

  const where: Where = { _status: { equals: 'published' } }
  if (categoryId) where.category = { equals: categoryId }

  const { docs } = await payload.find({
    collection: 'posts',
    where,
    sort: '-createdAt',
    limit: limit ?? 3,
    depth: 0,
  })

  return (
    <section className="block-recent">
      {heading && <h2>{heading}</h2>}
      <div className="cards">
        {docs.map((post) => (
          <Link key={post.id} href={`/posts/${post.slug}`} className="card">
            <h3>{post.title}</h3>
            {post.excerpt && <p>{post.excerpt}</p>}
          </Link>
        ))}
        {docs.length === 0 && <p>Chưa có bài viết.</p>}
      </div>
    </section>
  )
}
