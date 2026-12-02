import type { Access, CollectionConfig } from 'payload'

import { CallToActionBlock } from '../blocks/CallToAction'
import { ContentBlock } from '../blocks/Content'
import { HeroBlock } from '../blocks/Hero'
import { RecentPostsBlock } from '../blocks/RecentPosts'

const isLoggedIn: Access = ({ req: { user } }) => Boolean(user)
const publishedOrLoggedIn: Access = ({ req: { user } }) =>
  user ? true : { _status: { equals: 'published' } }

export const Pages: CollectionConfig = {
  slug: 'pages',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
  },
  access: {
    read: publishedOrLoggedIn,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  versions: { drafts: true },
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: { position: 'sidebar', description: 'URL của trang, vd: "gioi-thieu" -> /gioi-thieu' },
    },
    {
      // FIELD KIỂU BLOCKS: một mảng các khối, mỗi khối thuộc 1 trong các loại cho phép.
      name: 'layout',
      type: 'blocks',
      blocks: [HeroBlock, ContentBlock, CallToActionBlock, RecentPostsBlock],
    },
  ],
}
