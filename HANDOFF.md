# Handoff — LinkVault (Link Manager)

เอกสารนี้สำหรับส่งต่อโปรเจกต์ให้นักพัฒนาหรือ agent คนถัดไป อัปเดตล่าสุดตามโค้ดใน repo ณ วันที่สร้างเอกสาร

## สรุปภาพรวม

**LinkVault** เป็นแอปเว็บจัดการลิงก์แบบ single-user prototype: ไม่มี authentication จริง ใช้ผู้ใช้ทดสอบคนเดียวที่สร้างอัตโนมัติ, เก็บข้อมูลใน SQLite ผ่าน Prisma, UI เป็น Next.js App Router + client component หลัก

| สถานะ | รายการ |
|--------|--------|
| ทำแล้ว | CRUD ลิงก์ (สร้าง/อ่าน/ลบ), scrape metadata, หมวดหมู่, ค้นหา/กรอง, dark mode |
| มีใน schema แต่ยังไม่ใช้ | `Tag`, many-to-many Link↔Tag |
| ยังไม่ทำ | Login, multi-user, แก้ไขลิงก์, file manager, ใช้ `imageUrl` ใน UI |

## สถาปัตยกรรม

```mermaid
flowchart TB
  subgraph browser [Browser]
    LC[LinkClient.tsx]
  end
  subgraph next [Next.js App Router]
    PAGE[app/page.tsx]
    API[app/api/links/route.ts]
  end
  subgraph data [Data]
    PRISMA[lib/prisma.ts]
    SQLITE[(SQLite)]
  end
  subgraph external [External]
    WEB[Target URLs for metadata]
  end
  PAGE --> PRISMA
  PAGE --> LC
  LC -->|fetch GET POST DELETE| API
  API --> PRISMA
  PRISMA --> SQLITE
  API -->|fetch HTML| WEB
  API -->|cheerio parse| API
```

### การไหลของ request หลัก

1. **`app/page.tsx` (Server)** — `prisma.user.findFirst()` หรือ `create` ด้วย `test@example.com` แล้ว render `<LinkClient userId={...} />`
2. **`LinkClient.tsx` (Client)** — `GET /api/links?userId=...` โหลดรายการ, กรอง/ค้นหาใน memory, `POST` / `DELETE` ผ่าน API
3. **`app/api/links/route.ts`** — POST ดึง HTML จาก URL → parse OG/title/favicon → `prisma.link.create`

## โมเดลข้อมูล (Prisma)

ไฟล์: `prisma/schema.prisma`

| Model | ฟิลด์สำคัญ | หมายเหตุ |
|-------|-------------|----------|
| `User` | `id`, `email` (unique), `name` | ตอนนี้มีแค่ user ทดสอบ |
| `Link` | `url`, `title`, `description`, `category`, `imageUrl`, `faviconUrl`, `userId` | `title` map เป็น `name` ใน API response |
| `Tag` | `name`, `color`, `userId` | ยังไม่มี API/UI |

Migrations ที่มี:

- `20260521033402_init_with_user` — User, Link, Tag, `_LinkToTag`
- `20260521061224_add_category_to_link` — เพิ่ม `category` default `other`

## ไฟล์สำคัญ (แผนที่)

| ไฟล์ | บทบาท |
|------|--------|
| `app/page.tsx` | Bootstrap user + ส่ง `userId` |
| `app/LinkClient.tsx` | State หลักของแอป, filtering, เรียก API |
| `app/api/links/route.ts` | REST + metadata scraping |
| `lib/prisma.ts` | Prisma singleton (dev hot-reload safe) |
| `lib/types.ts` | `LinkItem`, `CATEGORIES` |
| `components/add-link-dialog.tsx` | Validation + ฟอร์มเพิ่มลิงก์ |
| `components/link-card.tsx` | แสดงการ์ด, copy, delete |
| `prisma.config.ts` | Prisma config + dotenv |
| `next.config.mjs` | `ignoreBuildErrors: true`, `images.unoptimized` |

## API contract (รายละเอียด)

### `GET /api/links`

- **Query:** `userId` (required), `page` (default 1), `limit` (default **10**)
- **Response:** `{ data: LinkItem[], pagination: { total, page, limit, totalPages } }`
- **Mapping:** DB `title` → `name`, `faviconUrl` → `favicon`

### `POST /api/links`

- **Body:** `{ url, userId, category?, name?, description? }`
- Scrape ล้มเหลวได้ — ยังสร้าง record ได้ด้วยข้อมูลที่ส่งมา
- Favicon fallback: Google favicon API ตาม hostname

### `DELETE /api/links?id={linkId}`

- ลบตาม `id` เท่านั้น — **ไม่ตรวจ** ว่า link เป็นของ `userId` ใด (ช่องโหว่ถ้าเปิด multi-user)

## การรันและตรวจสอบ

```bash
npm install
# .env: DATABASE_URL="file:./prisma/dev.db"
npx prisma migrate deploy && npx prisma generate
npm run dev
```

**Smoke test ด้วยมือ**

1. เปิด `http://localhost:3000` — ควรเห็นหน้า Your Links (ว่างหรือมีข้อมูลเดิม)
2. Add Link — ใส่ name, URL, category → toast success, การ์ดโผล่
3. ค้นหาใน header — กรองชื่อ/URL/description
4. เปลี่ยนหมวดหมู่ใน CategoryFilter
5. ลบลิงก์จากเมนูการ์ด
6. `npx prisma studio` — ตรวจ `User`, `Link`

## Technical debt และ bugs ที่รู้แล้ว

### สำคัญ (ควรแก้ก่อน production)

1. **Pagination ไม่ต่อกับ UI** — API default `limit=10` แต่ `LinkClient` ไม่ส่ง `page`/`limit` → ผู้ใช้เห็นได้สูงสุด 10 ลิงก์แม้มีมากกว่านั้น  
   - แก้: ส่ง `limit` สูงพอ, infinite scroll, หรือเอา default limit ออก

2. **ไม่มี authentication** — ใครรู้ `userId` ก็เรียก API ได้; DELETE ไม่ผูก owner

3. **`ignoreBuildErrors: true`** ใน `next.config.mjs` — build ผ่านแม้มี type error

### ปานกลาง

4. **`addDialogRef` ใน `LinkClient.tsx`** — ประกาศ ref แต่ไม่ได้ส่งเข้า `AddLinkDialog` → ปุ่มใน `EmptyState` (`onAddClick`) ไม่เปิด dialog

5. **`description` อาจเป็น `null`** จาก API แต่ `filteredLinks` เรียก `link.description.toLowerCase()` — อาจ error ถ้า description ว่าง

6. **ชื่อไม่สอดคล้อง** — โฟลเดอร์ “Link Manager”, UI “LinkVault”, `package.json` name `my-project`

7. **โมเดล Tag** — schema พร้อม แต่ไม่มี migration path ใน product

### เล็กน้อย / คุณภาพ

8. POST metadata fetch ไม่มี timeout ชัดเจน (comment ในโค้ดแนะนำ production)
9. `imageUrl` เก็บแล้วแต่ `LinkCard` ไม่แสดง preview
10. ไม่มี `PATCH` สำหรับแก้ไขลิงก์
11. `.env` ไม่ถูก ignore ทั้งหมด (มีแค่ `.env*.local` ใน `.gitignore`) — ระวัง commit secrets

## งานถัดไป (แนะนำลำดับ)

1. **แก้ pagination** — ให้ frontend โหลดลิงก์ครบหรือใช้ pagination จริง  
2. **Auth** — NextAuth / Clerk / custom session; ส่ง `userId` จาก session ไม่ hardcode  
3. **เชื่อม `addDialogRef`** หรือ lift state เปิด dialog จาก EmptyState  
4. **แก้ null-safe** ใน search filter (`description ?? ''`)  
5. **Tags** — API + UI ผูกกับ `_LinkToTag`  
6. **Edit link** — `PATCH /api/links`  
7. **Security** — DELETE/GET ตรวจ `userId` ตรงกับ session  
8. **Production** — ปิด `ignoreBuildErrors`, ใส่ fetch timeout, พิจารณา Postgres แทน SQLite  
9. **ตั้งชื่อ** — ตัดสินใจชื่อเดียว (LinkVault vs Link Manager) แล้ว sync metadata/package name  

## การ deploy

- คู่มือเต็ม: **[DEPLOY.md](./DEPLOY.md)** (Vercel + Neon Postgres)
- Schema ใช้ `postgresql` — SQLite ใช้บน Vercel ไม่ได้
- `npm run build` รัน `prisma migrate deploy` ก่อน `next build`
- Analytics เปิดอยู่ผ่าน `@vercel/analytics` ใน `layout.tsx`

## คำถามที่ยังไม่ตัดสินใจ (ให้ product/owner ตอบ)

- จะรองรับหลาย user จริงหรือเป็น personal tool คนเดียว?
- ต้องการ “File Manager” ตาม metadata หรือตัดออกจาก branding?
- หมวดหมู่ fixed list (`lib/types.ts`) หรือให้ user สร้างเอง?

## อ้างอิง

- คู่มือผู้ใช้ / setup สั้นๆ: [README.md](./README.md)
- Schema: `prisma/schema.prisma`
- API implementation: `app/api/links/route.ts`
