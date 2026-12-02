import type { Access, FieldAccess } from 'payload'

export const anyone: Access = () => true
export const loggedIn: Access = ({ req: { user } }) => Boolean(user)
export const isAdmin: Access = ({ req: { user } }) => user?.role === 'admin'
export const isAdminField: FieldAccess = ({ req: { user } }) => user?.role === 'admin'

// Khách chỉ thấy sản phẩm đang bán; nhân viên thấy tất cả.
export const activeOrLoggedIn: Access = ({ req: { user } }) =>
  user ? true : { status: { equals: 'active' } }

// Admin sửa được mọi user; người khác chỉ sửa được chính mình.
export const adminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if (user.role === 'admin') return true
  return { id: { equals: user.id } }
}
