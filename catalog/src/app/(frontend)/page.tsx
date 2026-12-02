import Link from 'next/link'
import { getPayload, type Where } from 'payload'
import React from 'react'

import { ProductCard } from '@/components/ProductCard'
import config from '@/payload.config'
import './styles.css'

export const dynamic = 'force-dynamic'

type Props = { searchParams: Promise<{ category?: string; q?: string }> }

export default async function CatalogPage({ searchParams }: Props) {
  const { category, q } = await searchParams
  const payload = await getPayload({ config })

  const categories = await payload.find({ collection: 'categories', sort: 'name', limit: 100, depth: 0 })

  // Lọc theo danh mục: bao gồm cả danh mục con của danh mục được chọn
  const selected = categories.docs.find((c) => c.slug === category)
  const where: Where = { status: { equals: 'active' } }
  if (selected) {
    const ids = [selected.id, ...categories.docs.filter((c) => c.parent === selected.id).map((c) => c.id)]
    where.category = { in: ids }
  }
  if (q) where.or = [{ name: { like: q } }, { sku: { like: q } }]

  const products = await payload.find({
    collection: 'products',
    where,
    sort: ['-featured', 'name'],
    depth: 1,
    limit: 48,
  })

  const roots = categories.docs.filter((c) => !c.parent)

  return (
    <div className="shop">
      <header className="shop-header">
        <Link href="/"><h1>Danh mục sản phẩm</h1></Link>
        <form className="search">
          {category && <input type="hidden" name="category" value={category} />}
          <input name="q" defaultValue={q} placeholder="Tìm theo tên hoặc SKU…" />
        </form>
        <a href="/admin" className="admin-link">Quản trị →</a>
      </header>

      <div className="shop-body">
        <aside>
          <h3>Danh mục</h3>
          <ul>
            <li><Link href="/" className={!selected ? 'active' : ''}>Tất cả</Link></li>
            {roots.map((root) => (
              <li key={root.id}>
                <Link href={`/?category=${root.slug}`} className={selected?.id === root.id ? 'active' : ''}>{root.name}</Link>
                <ul>
                  {categories.docs.filter((c) => c.parent === root.id).map((child) => (
                    <li key={child.id}>
                      <Link href={`/?category=${child.slug}`} className={selected?.id === child.id ? 'active' : ''}>{child.name}</Link>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </aside>

        <main>
          <p className="count">
            {products.totalDocs} sản phẩm{selected && ` trong "${selected.name}"`}{q && ` khớp "${q}"`}
          </p>
          <div className="grid">
            {products.docs.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </main>
      </div>
    </div>
  )
}
