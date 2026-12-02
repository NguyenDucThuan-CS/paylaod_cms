import React from 'react'

import type { Page } from '@/payload-types'

import { CallToActionBlock } from './blocks/CallToAction'
import { ContentBlock } from './blocks/Content'
import { HeroBlock } from './blocks/Hero'
import { RecentPostsBlock } from './blocks/RecentPosts'

// Bản đồ: blockType (slug của block) -> React component tương ứng.
const blockComponents = {
  hero: HeroBlock,
  content: ContentBlock,
  cta: CallToActionBlock,
  recentPosts: RecentPostsBlock,
}

export function RenderBlocks({ blocks }: { blocks: NonNullable<Page['layout']> }) {
  return (
    <>
      {blocks.map((block) => {
        const Component = blockComponents[block.blockType] as React.FC<typeof block>
        if (!Component) return null
        return <Component key={block.id} {...block} />
      })}
    </>
  )
}
