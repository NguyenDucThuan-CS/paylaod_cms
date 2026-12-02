import type { Block } from 'payload'

// BLOCK = một "khuôn" gồm nhóm field. Editor có thể thêm nhiều khối, sắp xếp tuỳ ý.
export const HeroBlock: Block = {
  slug: 'hero', // lưu vào DB dưới dạng blockType: 'hero'
  interfaceName: 'HeroBlock', // tên type TS được sinh ra trong payload-types.ts
  labels: { singular: 'Hero', plural: 'Heroes' },
  fields: [
    { name: 'heading', type: 'text', required: true },
    { name: 'subheading', type: 'textarea' },
    { name: 'image', type: 'upload', relationTo: 'media' },
    {
      name: 'theme',
      type: 'select',
      defaultValue: 'dark',
      options: [
        { label: 'Tối', value: 'dark' },
        { label: 'Sáng', value: 'light' },
      ],
    },
  ],
}
