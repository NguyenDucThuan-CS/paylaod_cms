import type { CollectionConfig } from 'payload'

export const Books: CollectionConfig = {
  slug: 'books',
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      name: 'summary',
      type: 'textarea',
    },
  ],
}