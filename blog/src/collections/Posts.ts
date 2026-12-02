import type { Access, CollectionConfig } from 'payload'

// ACCESS CONTROL: hàm trả về true/false, hoặc một điều kiện query (Where).
const isLoggedIn: Access = ({ req: { user } }) => Boolean(user)

// Đã đăng nhập -> thấy tất cả. Khách -> chỉ thấy bài đã publish.
const publishedOrLoggedIn: Access = ({ req: { user } }) => {
  if (user) return true
  return { _status: { equals: 'published' } }
}

const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // bỏ dấu tiếng Việt
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

export const Posts: CollectionConfig = {
  slug: 'posts',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'author', '_status', 'updatedAt'],
  },
  access: {
    read: publishedOrLoggedIn,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  // VERSIONS & DRAFTS: thêm trạng thái Draft/Published và lịch sử phiên bản.
  versions: {
    drafts: true,
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: 'Để trống sẽ tự tạo từ tiêu đề',
      },
      // FIELD HOOK: chạy trước khi validate giá trị của riêng field này.
      hooks: {
        beforeValidate: [
          ({ value, data }) => (value ? slugify(value) : data?.title ? slugify(data.title) : value),
        ],
      },
    },
    {
      // RELATIONSHIP: liên kết tới document của collection khác.
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      admin: { position: 'sidebar' },
    },
    {
      name: 'author',
      type: 'relationship',
      relationTo: 'users',
      admin: { position: 'sidebar', readOnly: true },
    },
    {
      // UPLOAD: liên kết tới collection có `upload: true` (Media).
      name: 'coverImage',
      type: 'upload',
      relationTo: 'media',
    },
    { name: 'excerpt', type: 'textarea' },
    {
      // RICH TEXT: dùng editor Lexical đã khai báo trong payload.config.ts
      name: 'content',
      type: 'richText',
    },
    {
      // ARRAY: danh sách các nhóm field lặp lại.
      name: 'tags',
      type: 'array',
      fields: [{ name: 'tag', type: 'text', required: true }],
    },
  ],
  // COLLECTION HOOK: chạy ở các thời điểm trong vòng đời của document.
  hooks: {
    beforeChange: [
      ({ req, operation, data }) => {
        // Khi tạo mới, tự gán tác giả là user đang đăng nhập.
        if (operation === 'create' && req.user) {
          data.author = req.user.id
        }
        return data
      },
    ],
    afterChange: [
      ({ doc, operation, req }) => {
        req.payload.logger.info(`[posts] ${operation}: "${doc.title}" (${doc._status})`)
      },
    ],
  },
}
