import { RichText } from '@payloadcms/richtext-lexical/react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPayload } from 'payload'

import config from '@/payload.config'
import { formatVND } from '@/utils'

export const dynamic = 'force-dynamic'

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const payload = await getPayload({ config })

  // Access control vẫn áp dụng: khách không đọc được sản phẩm nháp
  // (overrideAccess: false + không có user => dùng quyền của khách)
  const { docs } = await payload.find({
    collection: 'products',
    where: { slug: { equals: slug } },
    overrideAccess: false,
    depth: 2, // populate category -> parent
    limit: 1,
  })
  const p = docs[0]
  if (!p) notFound()

  const category = typeof p.category === 'object' ? p.category : null
  const parent = category && typeof category.parent === 'object' ? category.parent : null
  const brand = typeof p.brand === 'object' ? p.brand : null
  const images = (p.images ?? []).filter((i) => typeof i === 'object')
  const onSale = p.salePrice != null && p.salePrice < p.price

  return (
    <div className="shop product">
      <nav className="breadcrumb">
        <Link href="/">Tất cả</Link>
        {parent && <> / <Link href={`/?category=${parent.slug}`}>{parent.name}</Link></>}
        {category && <> / <Link href={`/?category=${category.slug}`}>{category.name}</Link></>}
      </nav>

      <div className="product-layout">
        <div className="gallery">
          {images.length ? images.map((img) => <img key={img.id} src={img.sizes?.large?.url || img.url!} alt={img.alt} />) : <div className="thumb big">📦</div>}
        </div>
        <div>
          {brand && <small>{brand.name}</small>}
          <h1>{p.name}</h1>
          <p className="sku">SKU: {p.sku}</p>
          <div className="price big">
            {onSale ? <><strong>{formatVND(p.salePrice!)}</strong> <s>{formatVND(p.price)}</s></> : <strong>{formatVND(p.price)}</strong>}
          </div>
          <p className={p.stock > 0 ? 'stock in' : 'stock out'}>
            {p.stock > 0 ? `Còn ${p.stock} sản phẩm` : 'Hết hàng'}
          </p>
          {p.shortDescription && <p>{p.shortDescription}</p>}
          {p.specs && p.specs.length > 0 && (
            <table className="specs">
              <tbody>
                {p.specs.map((s) => <tr key={s.id}><th>{s.label}</th><td>{s.value}</td></tr>)}
              </tbody>
            </table>
          )}
        </div>
      </div>
      {p.description && <section className="description"><RichText data={p.description} /></section>}
    </div>
  )
}
