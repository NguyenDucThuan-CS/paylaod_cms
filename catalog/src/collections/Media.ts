import type { CollectionConfig } from 'payload'

import { anyone, loggedIn } from '../access'

export const Media: CollectionConfig = {
  slug: 'media',
  admin: { group: 'Hệ thống' },
  access: { read: anyone, create: loggedIn, update: loggedIn, delete: loggedIn },
  fields: [{ name: 'alt', type: 'text', required: true }],
  upload: {
    // Payload tự tạo các kích thước ảnh bằng sharp
    imageSizes: [
      { name: 'thumbnail', width: 400, height: 400, position: 'centre' },
      { name: 'large', width: 1200 },
    ],
    mimeTypes: ['image/*'],
  },
}
