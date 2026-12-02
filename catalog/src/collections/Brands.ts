import type { CollectionConfig } from 'payload'

import { anyone, isAdmin, loggedIn } from '../access'
import { slugField } from '../fields/slug'

export const Brands: CollectionConfig = {
  slug: 'brands',
  labels: { singular: 'Thương hiệu', plural: 'Thương hiệu' },
  admin: { useAsTitle: 'name', group: 'Danh mục sản phẩm' },
  access: { read: anyone, create: loggedIn, update: loggedIn, delete: isAdmin },
  fields: [
    { name: 'name', label: 'Tên thương hiệu', type: 'text', required: true },
    slugField('name'),
    { name: 'logo', type: 'upload', relationTo: 'media' },
  ],
}
