# Học Payload CMS từng bước — Dự án "Thư viện sách"

Dự án này là template **blank** nguyên bản. Bạn tự viết mọi thứ theo các bài dưới đây.
Mỗi bài có: **Mục tiêu → Việc cần làm → Kiểm tra → Gợi ý** (chỉ mở khi bí).

Chạy dự án:

```bash
cd learn-payload
nvm use          # chuyển sang Node 24 (.nvmrc)
npm run dev      # http://localhost:3004
```

Mẹo: sau mỗi lần sửa schema, chạy `npm run generate:types` để cập nhật `src/payload-types.ts`.
Nếu DB bị rối khi thử nghiệm, tắt server và xoá `learn.db` để làm lại từ đầu.

---

## Bài 0 — Làm quen cấu trúc dự án

**Mục tiêu:** hiểu từng file trong template blank dùng để làm gì.

**Việc cần làm:** đọc các file sau và tự trả lời câu hỏi.

| File | Câu hỏi |
|---|---|
| `src/payload.config.ts` | Config khai báo những gì? DB nào? Editor nào? |
| `src/collections/Users.ts` | Dòng nào biến collection này thành "có đăng nhập"? |
| `src/collections/Media.ts` | Dòng nào biến nó thành nơi upload file? |
| `src/app/(payload)/` | Thư mục này tạo ra những URL nào? |
| `src/app/(frontend)/page.tsx` | Trang chủ lấy thông tin user bằng cách nào? |
| `src/app/my-route/route.ts` | Đây là route của Next.js hay của Payload? |
| `.env` | Hai biến này dùng để làm gì? |

**Kiểm tra:** chạy `npm run dev`, vào `/admin`, tự tạo tài khoản admin đầu tiên.
Mở `/api/users/me` — bạn thấy gì khi đã/chưa đăng nhập?

---

## Bài 1 — Collection đầu tiên

**Mục tiêu:** hiểu Collection, `slug`, field cơ bản và việc Payload tự sinh Admin + API + bảng DB.

**Việc cần làm:**
1. Tạo `src/collections/Books.ts` với slug `books`, các field: `title` (text, bắt buộc), `summary` (textarea).
2. Đăng ký vào mảng `collections` trong `payload.config.ts`.
3. Thêm 2–3 cuốn sách trong admin.

**Kiểm tra:**
- Menu admin có mục "Books".
- Mở `http://localhost:3004/api/books` → thấy JSON.
- `sqlite3 learn.db ".schema books"` → thấy bảng và cột tương ứng.

<details><summary>Gợi ý</summary>

```ts
import type { CollectionConfig } from 'payload'

export const Books: CollectionConfig = {
  slug: 'books',
  fields: [
    { name: 'title', type: 'text', required: true },
    // ...
  ],
}
```
</details>

📖 https://payloadcms.com/docs/configuration/collections

---

## Bài 2 — Các loại Field

**Mục tiêu:** dùng được các field phổ biến và hiểu mỗi loại lưu vào DB ra sao.

**Việc cần làm:** thêm vào `Books`:
- `isbn` — text, `unique: true`
- `pages` — number, `min: 1`
- `publishedDate` — date
- `language` — select (Tiếng Việt / English / Khác)
- `available` — checkbox, mặc định `true`
- `description` — richText
- `tags` — array gồm field `tag` (text)
- `meta` — group gồm `publisher` (text) và `edition` (number)

**Kiểm tra:**
- Thử nhập ISBN trùng → báo lỗi.
- `sqlite3 learn.db ".tables"` → field `array` tạo bảng nào? field `group` có tạo bảng riêng không?

📖 https://payloadcms.com/docs/fields/overview

---

## Bài 3 — Tuỳ biến giao diện Admin

**Mục tiêu:** hiểu thuộc tính `admin` chỉ ảnh hưởng giao diện, không ảnh hưởng dữ liệu.

**Việc cần làm:**
- `admin.useAsTitle: 'title'` — hiện tên sách thay vì ID.
- `admin.defaultColumns` — chọn cột hiển thị ở danh sách.
- Đưa `available`, `language` sang sidebar (`admin: { position: 'sidebar' }`).
- Dùng field `row` để `pages` và `publishedDate` nằm cùng hàng.
- Dùng field `tabs` chia thành tab "Thông tin" và "Mô tả".
- `labels` tiếng Việt cho collection và các field.

**Kiểm tra:** chạy `sqlite3 learn.db ".schema books"` trước và sau khi thêm `row`/`tabs` — schema có thay đổi không? Vì sao?

📖 https://payloadcms.com/docs/admin/collections

---

## Bài 4 — Relationship & Upload

**Mục tiêu:** liên kết dữ liệu giữa các collection và hiểu `depth`.

**Việc cần làm:**
1. Tạo collection `authors` (`name`, `bio`, `photo` upload → `media`).
2. Tạo collection `genres` (`name`).
3. Trong `Books` thêm:
   - `author` — relationship → `authors`
   - `genres` — relationship → `genres`, `hasMany: true`
   - `cover` — upload → `media`

**Kiểm tra:** so sánh kết quả của
- `/api/books?depth=0`
- `/api/books?depth=1`

Khác nhau ở đâu? Bảng `books_rels` trong DB chứa gì?

**Thử thêm:** dùng field `join` trong `Authors` để hiện danh sách sách của tác giả đó.

📖 https://payloadcms.com/docs/fields/relationship · https://payloadcms.com/docs/fields/join

---

## Bài 5 — Access Control

**Mục tiêu:** kiểm soát ai được đọc/tạo/sửa/xoá.

**Việc cần làm:**
1. Thêm field `role` (select: `admin` | `librarian`) vào `Users`, bật `saveToJWT: true`.
2. Tạo `src/access/` với các hàm `anyone`, `loggedIn`, `isAdmin`.
3. Áp dụng:
   - Books/Authors/Genres: ai cũng đọc được; đăng nhập mới tạo/sửa; chỉ admin được xoá.
   - Field `role`: chỉ admin được sửa (field-level access).
4. Thử access trả về **query** thay vì `true/false`: khách chỉ thấy sách có `available = true`.

**Kiểm tra:**
- Mở `/api/books` ở cửa sổ ẩn danh → chỉ thấy sách available.
- Tạo user `librarian`, đăng nhập, thử xoá sách → bị chặn.
- `librarian` tự đổi role thành admin → không đổi được.

📖 https://payloadcms.com/docs/access-control/overview

---

## Bài 6 — Hooks

**Mục tiêu:** chạy logic tại các thời điểm trong vòng đời document.

**Việc cần làm:**
1. **Field hook** `beforeValidate`: thêm field `slug` cho Books, tự tạo từ `title` (bỏ dấu tiếng Việt).
2. **Collection hook** `beforeChange`: tự gán `createdBy` = user đang đăng nhập khi tạo mới.
3. **Collection hook** `afterChange`: ghi log `req.payload.logger.info(...)` mỗi khi có sách mới.
4. **Thử thêm:** `afterRead` — thêm field ảo (`virtual: true`) `ageInYears` tính từ `publishedDate`.

**Kiểm tra:** tạo sách "Dế Mèn Phiêu Lưu Ký" → slug là `de-men-phieu-luu-ky`; log hiện trong terminal.

📖 https://payloadcms.com/docs/hooks/overview

---

## Bài 7 — Ba cách lấy dữ liệu: REST, GraphQL, Local API

**Mục tiêu:** hiểu cả ba dùng chung một logic (access, hooks) bên dưới.

**Việc cần làm:**
1. **REST:** lọc sách theo ngôn ngữ, sắp xếp, phân trang
   `/api/books?where[language][equals]=vi&sort=-publishedDate&limit=5&page=1`
2. **GraphQL:** mở `/api/graphql-playground`, viết query lấy sách kèm tên tác giả.
3. **Local API:** sửa `src/app/(frontend)/page.tsx` để hiển thị danh sách sách bằng `payload.find(...)`.
4. Tạo trang `src/app/(frontend)/books/[slug]/page.tsx` hiển thị chi tiết sách.

**Câu hỏi quan trọng:** Local API mặc định có áp dụng access control không? Tham số `overrideAccess` dùng để làm gì?

📖 https://payloadcms.com/docs/local-api/overview · https://payloadcms.com/docs/queries/overview

---

## Bài 8 — Globals

**Mục tiêu:** dữ liệu chỉ có một bản duy nhất.

**Việc cần làm:** tạo global `library-settings`: `libraryName`, `address`, `openingHours` (array: `day`, `hours`), `maxLoanDays` (number). Hiển thị tên thư viện trên trang chủ bằng `payload.findGlobal(...)`.

**Kiểm tra:** `/api/globals/library-settings`. Trong DB, bảng của global có bao nhiêu dòng?

📖 https://payloadcms.com/docs/configuration/globals

---

## Bài 9 — Versions & Drafts

**Mục tiêu:** bản nháp, xuất bản và lịch sử thay đổi.

**Việc cần làm:** bật `versions: { drafts: true }` cho Books. Cập nhật access và frontend để khách chỉ thấy sách đã publish.

**Kiểm tra:**
- Sửa sách đã publish rồi bấm "Save Draft" → trang công khai chưa đổi.
- Tab "Versions" → xem và khôi phục bản cũ.
- DB xuất hiện bảng `_books_v` — so sánh với bảng `books`.

📖 https://payloadcms.com/docs/versions/overview

---

## Bài 10 — Blocks & dựng trang

**Mục tiêu:** cho người quản trị tự dựng layout trang.

**Việc cần làm:**
1. Tạo `src/blocks/`: `Hero`, `RichContent`, `FeaturedBooks` (chọn nhiều sách), `BookList` (lọc theo genre + limit).
2. Collection `pages` có field `layout` kiểu `blocks`.
3. Frontend: `RenderBlocks` map `blockType` → React component; route `/[slug]`.

**Kiểm tra:** tạo trang "gioi-thieu" với 3 block, đổi thứ tự trong admin → frontend đổi theo.

📖 https://payloadcms.com/docs/fields/blocks

---

## Bài 11 — Nghiệp vụ thật: Mượn / trả sách

**Mục tiêu:** kết hợp mọi thứ đã học.

**Việc cần làm:** collection `loans`:
- `book` (relationship), `borrowerName`, `borrowedAt` (date), `dueDate`, `returnedAt`, `status` (select: borrowing/returned/overdue).
- Hook: khi tạo loan → `dueDate` = `borrowedAt` + `maxLoanDays` (đọc từ global); set `book.available = false`.
- Hook: khi có `returnedAt` → `status = returned`, `book.available = true`.
- Validate: không cho mượn sách đang `available = false`.

**Kiểm tra:** mượn → sách biến mất khỏi danh sách khách; trả → xuất hiện lại.

💡 Khi gọi `req.payload.update(...)` trong hook, luôn truyền `req` để dùng chung transaction.

---

## Bài 12 — Mở rộng nâng cao (chọn bất kỳ)

- **Custom endpoint:** `GET /api/books/stats` trả về số sách theo genre (`endpoints` trong collection).
- **Custom admin component:** thêm component React vào dashboard admin (`admin.components`), nhớ chạy `npm run generate:importmap`.
- **Plugin:** cài `@payloadcms/plugin-seo` cho Books.
- **Localization:** bật `localization` để có bản tiếng Việt / tiếng Anh cho `title`.
- **Seed script:** viết `src/seed.ts`, chạy bằng `npx payload run src/seed.ts`.
- **Migrations:** `npx payload migrate:create` → hiểu vì sao production cần migration.
- **Đổi DB sang Postgres:** chạy Postgres bằng Docker, đổi adapter — schema không cần sửa.

---

## Tham khảo nhanh

| Lệnh | Tác dụng |
|---|---|
| `npm run dev` | Chạy dev server (cổng 3004) |
| `npm run generate:types` | Sinh lại TypeScript types |
| `npm run generate:importmap` | Cập nhật import map khi thêm custom component |
| `npx payload generate:db-schema` | Xuất schema DB ra file TS |
| `sqlite3 learn.db ".tables"` | Xem các bảng |
| `npx tsc --noEmit` | Kiểm tra lỗi TypeScript |

Code tham khảo trong cùng thư mục cha:
- `../blog` — Posts, Pages, Blocks (bài 1–10)
- `../catalog` — RBAC, join, tabs, validate, seed (bài 3–6, 12)
- `../website`, `../ecommerce` — template chính thức của Payload
