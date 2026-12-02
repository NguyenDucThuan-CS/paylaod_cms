import type { CollectionConfig } from 'payload'

import { adminOrSelf, isAdmin, isAdminField } from '../access'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: { useAsTitle: 'email', group: 'Hệ thống', defaultColumns: ['email', 'name', 'role'] },
  auth: true,
  access: {
    read: adminOrSelf,
    create: isAdmin,
    update: adminOrSelf,
    delete: isAdmin,
  },
  fields: [
    { name: 'name', type: 'text' },
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      options: [
        { label: 'Quản trị viên', value: 'admin' },
        { label: 'Nhân viên', value: 'editor' },
      ],
      // Field-level access: chỉ admin được đổi role (tránh nhân viên tự nâng quyền).
      access: { create: isAdminField, update: isAdminField },
      saveToJWT: true,
    },
  ],
}
