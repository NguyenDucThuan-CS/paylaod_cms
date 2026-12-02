import type { CollectionConfig } from 'payload'

// COLLECTION: một "bảng" dữ liệu có nhiều bản ghi (documents).
export const Categories: CollectionConfig = {
  slug: 'categories', // tên định danh -> URL API: /api/categories
  admin: {
    useAsTitle: 'name', // field hiển thị làm tiêu đề trong admin
  },
  access: {
    read: () => true, // ai cũng đọc được (kể cả khách chưa đăng nhập)
  },
  fields: [
    { name: 'name', type: 'text', required: true, unique: true },
  ],
}
