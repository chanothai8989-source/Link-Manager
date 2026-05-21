# LinkVault (Link Manager)

แอปจัดการลิงก์ส่วนตัว — บันทึก URL, ดึง metadata อัตโนมัติ, จัดหมวดหมู่, ค้นหา และลบลิงก์ผ่าน UI ที่สร้างด้วย Next.js + Prisma + SQLite

ชื่อใน UI คือ **LinkVault**; โฟลเดอร์โปรเจกต์ชื่อ **Link Manager**

## คุณสมบัติ

- เพิ่มลิงก์พร้อมชื่อ, URL, คำอธิบาย และหมวดหมู่ (work, personal, learning, design, dev, social, other)
- ดึง title / description / OG image / favicon จากหน้าเว็บเมื่อบันทึก (Cheerio)
- แสดงลิงก์เป็นการ์ด พร้อมคัดลอก URL และลบ
- ค้นหาและกรองตามหมวดหมู่ (ฝั่ง client)
- สถิติจำนวนลิงก์, หมวดหมู่ที่ใช้ และลิงก์ล่าสุด
- โหมดสว่าง/มืด (next-themes)

## Tech stack

| ชั้น | เทคโนโลยี |
|------|-----------|
| Framework | Next.js 16 (App Router) |
| UI | React 19, Tailwind CSS 4, shadcn/ui (Radix) |
| Database | SQLite + Prisma 6 |
| Metadata | Cheerio |
| Analytics | Vercel Analytics |

## ความต้องการของระบบ

- Node.js 18+ (แนะนำ 20+)
- npm หรือ pnpm

## เริ่มต้นใช้งาน

```bash
# ติดตั้ง dependencies
npm install

# ตั้งค่า environment (สร้างไฟล์ .env ที่ root)
# DATABASE_URL="file:./prisma/dev.db"

# ตั้ง DATABASE_URL ใน .env (PostgreSQL จาก Neon — ดู .env.example)
npx prisma migrate deploy

# รัน dev server
npm run dev
```

เปิด [http://localhost:3000](http://localhost:3000)

ครั้งแรกที่โหลดหน้าแรก ระบบจะสร้างผู้ใช้ทดสอบ `test@example.com` อัตโนมัติถ้ายังไม่มีในฐานข้อมูล (ยังไม่มีระบบ login จริง)

## สคริปต์

| คำสั่ง | คำอธิบาย |
|--------|----------|
| `npm run dev` | รัน development server |
| `npm run build` | Build สำหรับ production |
| `npm run start` | รัน production server หลัง build |
| `npm run lint` | รัน ESLint |

คำสั่ง Prisma ที่ใช้บ่อย:

```bash
npx prisma studio          # เปิด UI ดู/แก้ข้อมูล
npx prisma migrate dev     # สร้าง migration ใหม่ (dev)
npx prisma db push         # sync schema โดยไม่สร้าง migration (ระวังใน prod)
```

## โครงสร้างโปรเจกต์ (สรุป)

```
app/
  page.tsx              # Server: หา/สร้าง user แล้วส่ง userId ไป client
  LinkClient.tsx        # Client: state, fetch, filter, CRUD UI
  api/links/route.ts    # REST: GET / POST / DELETE ลิงก์
  layout.tsx            # Root layout, theme, toaster
components/
  app-header.tsx        # Header + search
  add-link-dialog.tsx   # ฟอร์มเพิ่มลิงก์
  link-card.tsx         # การ์ดลิงก์
  category-filter.tsx   # แท็บหมวดหมู่
  stats-bar.tsx         # สถิติ
  empty-state.tsx       # หน้าว่าง
  ui/                   # shadcn components
lib/
  prisma.ts             # Prisma client singleton
  types.ts              # LinkItem, CATEGORIES
prisma/
  schema.prisma         # User, Link, Tag
  migrations/           # SQLite migrations
```

## API (สรุป)

Base path: `/api/links`

| Method | Query / Body | คำอธิบาย |
|--------|----------------|----------|
| `GET` | `?userId=` (จำเป็น), `page`, `limit` (ค่าเริ่มต้น limit=10) | รายการลิงก์ + pagination |
| `POST` | JSON: `url`, `userId`, `category`, `name`, `description?` | สร้างลิงก์ + scrape metadata |
| `DELETE` | `?id=` (link id) | ลบลิงก์ |

รายละเอียดเชิงลึก, ข้อจำกัด และงานค้าง — ดู [HANDOFF.md](./HANDOFF.md)

## Environment variables

| ตัวแปร | จำเป็น | ตัวอย่าง |
|--------|--------|----------|
| `DATABASE_URL` | ใช่ | `postgresql://...` จาก [Neon](https://neon.tech) (ดู `.env.example`) |

ไฟล์ `.env` ไม่ถูก commit (ดู `.gitignore`); สร้าง `.env` เองที่ root โปรเจกต์

## หมายเหตุ

- โมเดล `Tag` มีใน schema แต่ยังไม่ได้ใช้ใน UI/API
- Metadata ใน `layout.tsx` ยังอ้าง “File Manager” แต่ฟีเจอร์ไฟล์ยังไม่ implement
- `next.config.mjs` ตั้ง `typescript.ignoreBuildErrors: true` — ควรปิดเมื่อพร้อม deploy จริง

## Deploy (Production)

ดูคู่มือทีละขั้น: **[DEPLOY.md](./DEPLOY.md)** — Vercel + Neon (PostgreSQL ฟรี)

```bash
# ตั้ง DATABASE_URL ใน .env แล้ว
npm run build
```

## เอกสารเพิ่มเติม

- [DEPLOY.md](./DEPLOY.md) — deploy บน Vercel
- [HANDOFF.md](./HANDOFF.md) — สถานะโปรเจกต์, สถาปัตยกรรม, technical debt และลำดับงานถัดไป
