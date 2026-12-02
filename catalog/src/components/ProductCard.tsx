import Link from 'next/link'

import type { Product } from '@/payload-types'
import { formatVND } from '@/utils'

export function ProductCard({ product: p }: { product: Product }) {
  const img = typeof p.images?.[0] === 'object' ? p.images[0] : null
  const onSale = p.salePrice != null && p.salePrice < p.price
  return (
    <Link href={`/products/${p.slug}`} className="card">
      <div className="thumb">
        {img?.sizes?.thumbnail?.url || img?.url ? (
          <img src={img.sizes?.thumbnail?.url || img.url!} alt={img.alt} />
        ) : (
          <span>📦</span>
        )}
        {p.featured && <em className="badge">Nổi bật</em>}
        {p.stock === 0 && <em className="badge out">Hết hàng</em>}
      </div>
      <small>{typeof p.brand === 'object' && p.brand?.name}</small>
      <h3>{p.name}</h3>
      <div className="price">
        {onSale ? (
          <><strong>{formatVND(p.salePrice!)}</strong> <s>{formatVND(p.price)}</s></>
        ) : (
          <strong>{formatVND(p.price)}</strong>
        )}
      </div>
    </Link>
  )
}
