import type { CollectionConfig } from 'payload'

import { activeOrLoggedIn, isAdmin, loggedIn } from '../access'
import { slugField } from '../fields/slug'

export const Products: CollectionConfig = {
  slug: 'products',
  labels: { singular: 'Sản phẩm', plural: 'Sản phẩm' },
  admin: {
    useAsTitle: 'name',
    group: 'Danh mục sản phẩm',
    defaultColumns: ['name', 'sku', 'category', 'price', 'stock', 'status'],
    listSearchableFields: ['name', 'sku'],
  },
  access: {
    read: activeOrLoggedIn,
    create: loggedIn,
    update: loggedIn,
    delete: isAdmin, // chỉ admin được xoá sản phẩm
  },
  fields: [
    { name: 'name', label: 'Tên sản phẩm', type: 'text', required: true },
    // ----- Sidebar -----
    slugField('name'),
    {
      name: 'status',
      label: 'Trạng thái',
      type: 'select',
      required: true,
      defaultValue: 'draft',
      options: [
        { label: 'Nháp', value: 'draft' },
        { label: 'Đang bán', value: 'active' },
        { label: 'Ngừng kinh doanh', value: 'archived' },
      ],
      admin: { position: 'sidebar' },
    },
    { name: 'category', label: 'Danh mục', type: 'relationship', relationTo: 'categories', required: true, index: true, admin: { position: 'sidebar' } },
    { name: 'brand', label: 'Thương hiệu', type: 'relationship', relationTo: 'brands', admin: { position: 'sidebar' } },
    { name: 'featured', label: 'Sản phẩm nổi bật', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    // ----- Tabs: chỉ để sắp xếp giao diện admin, không ảnh hưởng cấu trúc dữ liệu -----
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Thông tin chung',
          fields: [
            { name: 'shortDescription', label: 'Mô tả ngắn', type: 'textarea' },
            { name: 'description', label: 'Mô tả chi tiết', type: 'richText' },
          ],
        },
        {
          label: 'Giá & Kho',
          fields: [
            { name: 'sku', label: 'Mã SKU', type: 'text', required: true, unique: true },
            {
              type: 'row', // hiển thị các field trên cùng một hàng
              fields: [
                { name: 'price', label: 'Giá bán (VNĐ)', type: 'number', required: true, min: 0 },
                {
                  name: 'salePrice',
                  label: 'Giá khuyến mãi (VNĐ)',
                  type: 'number',
                  min: 0,
                  // Validate tuỳ chỉnh: giá KM phải nhỏ hơn giá gốc
                  validate: (value: number | null | undefined, { siblingData }: { siblingData: { price?: number } }) => {
                    if (value == null) return true
                    if (siblingData.price != null && value >= siblingData.price) {
                      return 'Giá khuyến mãi phải nhỏ hơn giá bán'
                    }
                    return true
                  },
                },
              ],
            },
            { name: 'stock', label: 'Tồn kho', type: 'number', required: true, defaultValue: 0, min: 0 },
          ],
        },
        {
          label: 'Hình ảnh',
          fields: [{ name: 'images', label: 'Ảnh sản phẩm', type: 'upload', relationTo: 'media', hasMany: true }],
        },
        {
          label: 'Thông số kỹ thuật',
          fields: [
            {
              name: 'specs',
              label: 'Thông số',
              type: 'array',
              labels: { singular: 'Thông số', plural: 'Thông số' },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', label: 'Tên', type: 'text', required: true },
                    { name: 'value', label: 'Giá trị', type: 'text', required: true },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  hooks: {
    // Hết hàng mà vẫn để "Đang bán" -> ghi cảnh báo ra log
    afterChange: [
      ({ doc, req }) => {
        if (doc.status === 'active' && doc.stock === 0) {
          req.payload.logger.warn(`[products] "${doc.name}" (${doc.sku}) đang bán nhưng hết hàng`)
        }
      },
    ],
  },
}
