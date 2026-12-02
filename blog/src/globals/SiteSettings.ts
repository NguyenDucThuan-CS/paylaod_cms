import type { GlobalConfig } from 'payload'

// GLOBAL: chỉ có DUY NHẤT một document (vd: cài đặt site, header, footer).
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings', // API: /api/globals/site-settings
  access: {
    read: () => true,
  },
  fields: [
    { name: 'siteName', type: 'text', required: true, defaultValue: 'Blog của tôi' },
    { name: 'tagline', type: 'text' },
  ],
}
