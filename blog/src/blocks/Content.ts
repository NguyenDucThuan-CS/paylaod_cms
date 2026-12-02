import type { Block } from 'payload'

export const ContentBlock: Block = {
  slug: 'content',
  interfaceName: 'ContentBlock',
  labels: { singular: 'Nội dung', plural: 'Nội dung' },
  fields: [
    {
      // Block có thể chứa field phức tạp: array lồng bên trong
      name: 'columns',
      type: 'array',
      minRows: 1,
      maxRows: 3,
      fields: [{ name: 'richText', type: 'richText' }],
    },
  ],
}
