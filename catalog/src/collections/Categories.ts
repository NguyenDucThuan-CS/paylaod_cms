import type { CollectionConfig } from 'payload'

import { anyone, isAdmin, loggedIn } from '../access'
import { slugField } from '../fields/slug'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: { singular: 'Danh mục', plural: 'Danh mục' },
  admin: { useAsTitle: 'name', group: 'Danh mục sản phẩm', defaultColumns: ['name', 'parent', 'slug'] },
  access: { read: anyone, create: loggedIn, update: loggedIn, delete: isAdmin },
  fields: [
    { name: 'name', label: 'Tên danh mục', type: 'text', required: true },
    slugField('name'),
    {
      // Quan hệ tự tham chiếu -> danh mục cha/con (cây danh mục)
      name: 'parent',
      label: 'Danh mục cha',
      type: 'relationship',
      relationTo: 'categories',
      admin: { position: 'sidebar' },
      // Không cho chọn chính nó làm cha
      filterOptions: ({ id }) => (id ? { id: { not_equals: id } } : true),
    },
    { name: 'description', label: 'Mô tả', type: 'textarea' },
    {
      // JOIN field: không lưu gì vào DB, chỉ hiển thị ngược các Product trỏ tới danh mục này
      name: 'products',
      label: 'Sản phẩm thuộc danh mục',
      type: 'join',
      collection: 'products',
      on: 'category',
    },
  ],
}
