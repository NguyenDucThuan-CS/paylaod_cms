import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import { RenderBlocks } from '@/components/RenderBlocks'
import config from '@/payload.config'

export const dynamic = 'force-dynamic'

export default async function DynamicPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const payload = await getPayload({ config })

  const { docs } = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug }, _status: { equals: 'published' } },
    depth: 1, // populate ảnh trong Hero, category trong RecentPosts
    limit: 1,
  })

  const page = docs[0]
  if (!page) notFound()

  return <div className="page">{page.layout && <RenderBlocks blocks={page.layout} />}</div>
}
