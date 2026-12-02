// Chạy: npm run seed  — tạo dữ liệu mẫu bằng Local API
import { getPayload } from 'payload'

import config from './payload.config'

const payload = await getPayload({ config })

const existing = await payload.count({ collection: 'products' })
if (existing.totalDocs > 0) {
  payload.logger.info('Đã có dữ liệu, bỏ qua seed.')
  process.exit(0)
}

await payload.create({
  collection: 'users',
  data: { email: 'admin@example.com', password: 'admin123', name: 'Quản trị viên', role: 'admin' },
})
await payload.create({
  collection: 'users',
  data: { email: 'staff@example.com', password: 'staff123', name: 'Nhân viên', role: 'editor' },
})

const cat = async (name: string, parent?: number) =>
  (await payload.create({ collection: 'categories', data: { name, parent } })).id

const dienTu = await cat('Điện tử')
const dienThoai = await cat('Điện thoại', dienTu)
const laptop = await cat('Laptop', dienTu)
const giaDung = await cat('Gia dụng')
const nhaBep = await cat('Nhà bếp', giaDung)

const brand = async (name: string) => (await payload.create({ collection: 'brands', data: { name } })).id
const apple = await brand('Apple')
const samsung = await brand('Samsung')
const dell = await brand('Dell')
const philips = await brand('Philips')

type Seed = {
  name: string; sku: string; price: number; salePrice?: number; stock: number
  category: number; brand: number; featured?: boolean; status?: 'draft' | 'active' | 'archived'
  shortDescription: string; specs: { label: string; value: string }[]
}
const products: Seed[] = [
  { name: 'iPhone 16 Pro 256GB', sku: 'APL-IP16P-256', price: 30990000, salePrice: 28490000, stock: 15, category: dienThoai, brand: apple, featured: true,
    shortDescription: 'Chip A18 Pro, camera 48MP, khung titan.', specs: [{ label: 'Màn hình', value: '6.3" OLED 120Hz' }, { label: 'Chip', value: 'A18 Pro' }, { label: 'Bộ nhớ', value: '256GB' }] },
  { name: 'Samsung Galaxy S25', sku: 'SS-S25-128', price: 22990000, stock: 8, category: dienThoai, brand: samsung,
    shortDescription: 'Snapdragon 8 Elite, Galaxy AI.', specs: [{ label: 'Màn hình', value: '6.2" AMOLED' }, { label: 'Pin', value: '4000 mAh' }] },
  { name: 'MacBook Air M3 13"', sku: 'APL-MBA-M3', price: 27990000, salePrice: 25990000, stock: 5, category: laptop, brand: apple, featured: true,
    shortDescription: 'Mỏng nhẹ, pin 18 giờ.', specs: [{ label: 'CPU', value: 'Apple M3 8 nhân' }, { label: 'RAM', value: '16GB' }, { label: 'SSD', value: '256GB' }] },
  { name: 'Dell XPS 14', sku: 'DELL-XPS14', price: 45990000, stock: 0, category: laptop, brand: dell,
    shortDescription: 'Intel Core Ultra 7, màn hình OLED 3.2K.', specs: [{ label: 'CPU', value: 'Core Ultra 7 155H' }, { label: 'RAM', value: '32GB' }] },
  { name: 'Nồi chiên không dầu Philips 6.2L', sku: 'PHI-AF-62', price: 3290000, salePrice: 2690000, stock: 30, category: nhaBep, brand: philips,
    shortDescription: 'Công nghệ Rapid Air, dung tích lớn.', specs: [{ label: 'Dung tích', value: '6.2 lít' }, { label: 'Công suất', value: '2000W' }] },
  { name: 'Máy xay sinh tố Philips (mẫu mới)', sku: 'PHI-BL-NEW', price: 1590000, stock: 0, category: nhaBep, brand: philips, status: 'draft',
    shortDescription: 'Sản phẩm sắp ra mắt — đang ở trạng thái nháp.', specs: [] },
]

for (const p of products) {
  await payload.create({ collection: 'products', data: { status: 'active', ...p } })
}

payload.logger.info(`Seed xong: ${products.length} sản phẩm, 5 danh mục, 4 thương hiệu, 2 user.`)
process.exit(0)
