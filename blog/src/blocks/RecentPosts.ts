import type { Block } from 'payload'

// Block không chỉ chứa nội dung tĩnh: nó có thể là "cấu hình" để frontend tự query dữ liệu.
export const RecentPostsBlock: Block = {
  slug: 'recentPosts',
  interfaceName: 'RecentPostsBlock',
  labels: { singular: 'Bài viết mới', plural: 'Bài viết mới' },
  fields: [
    { name: 'heading', type: 'text', defaultValue: 'Bài viết mới nhất' },
    { name: 'limit', type: 'number', defaultValue: 3, min: 1, max: 12 },
    {
      name: 'category',
      type: 'relationship',
      relationTo: 'categories',
      admin: { description: 'Để trống = tất cả danh mục' },
    },
  ],
}
