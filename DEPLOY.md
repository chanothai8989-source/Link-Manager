# Deploy LinkVault บน Vercel + Neon

SQLite (`dev.db`) **ใช้บน Vercel ไม่ได้** — โปรเจกต์ใช้ **PostgreSQL** แล้ว

## มีบัญชี Vercel แล้ว — ทำแค่นี้

| ลำดับ | ทำอะไร | ใช้เวลา |
|-------|---------|---------|
| 1 | สร้าง Postgres (Neon) + copy `DATABASE_URL` | ~3 นาที |
| 2 | อัปโหลดโค้ด (GitHub หรือ Vercel CLI) | ~5 นาที |
| 3 | ใส่ `DATABASE_URL` ใน Vercel → Deploy | ~2 นาที |

### สร้างฐานข้อมูลจาก Vercel (ง่ายสุด)

1. เข้า [vercel.com/dashboard](https://vercel.com/dashboard)
2. **Storage** → **Create Database** → เลือก **Neon** (หรือ Postgres)
3. สร้างแล้ว copy **Connection string** (`postgresql://...`)
4. ตอน Import โปรเจกต์ → **Environment Variables** → วางเป็น `DATABASE_URL`

หรือสร้างที่ [neon.tech](https://neon.tech) โดยตรงก็ได้ (เหมือนกัน)

### Deploy ด้วย Vercel CLI (login แล้ว)

ใน PowerShell ที่โฟลเดอร์โปรเจกต์:

```powershell
# 1) แก้ .env ให้เป็น postgresql://... จาก Neon ก่อน
npx prisma migrate deploy
npm run build

# 2) ผูกโปรเจกต์กับ Vercel (ครั้งแรก)
npx vercel link

# 3) ใส่ DATABASE_URL บน Vercel (จะถามค่า — วาง connection string)
npx vercel env add DATABASE_URL production
npx vercel env add DATABASE_URL preview

# 4) Deploy production
npx vercel --prod
```

URL จะขึ้นหลัง deploy เสร็จ (เช่น `https://linkvault-xxx.vercel.app`)

---

## สิ่งที่ต้องมี

- บัญชี [Vercel](https://vercel.com) ✅
- บัญชี [GitHub](https://github.com) (แนะนำ — deploy อัตโนมัติเมื่อ push)
- ฐานข้อมูล Postgres (Neon ฟรี — สร้างจาก Vercel Storage ได้)

---

## ขั้นที่ 1 — สร้างฐานข้อมูล Neon

1. เข้า [console.neon.tech](https://console.neon.tech) → **New Project**
2. ตั้งชื่อโปรเจกต์ → สร้าง
3. ไปที่ **Connection string** → เลือก **Prisma**
4. Copy ค่า `DATABASE_URL` (ขึ้นต้นด้วย `postgresql://...`)

---

## ขั้นที่ 2 — ทดสอบ build ในเครื่อง (แนะนำ)

```bash
# แก้ .env — เปลี่ยนจาก file:./dev.db เป็น postgresql://... จาก Neon
# ดู .env.example

npm install
npx prisma migrate deploy
npm run build
```

> **ตอนนี้ `.env` ยังเป็น SQLite** (`file:./dev.db`) — ต้องเปลี่ยนก่อน deploy ไม่งั้น build บน Vercel จะล้ม

ถ้า `npm run build` ผ่าน แปลว่าพร้อม deploy

---

## ขั้นที่ 3 — อัปโหลดโค้ดขึ้น GitHub

```bash
git init
git add .
git commit -m "Prepare LinkVault for Vercel deploy"
```

สร้าง repo ใหม่บน GitHub (เช่น `linkvault`) แล้ว:

```bash
git remote add origin https://github.com/YOUR_USERNAME/linkvault.git
git branch -M main
git push -u origin main
```

อย่า commit ไฟล์ `.env` (มีใน `.gitignore` แล้ว)

---

## ขั้นที่ 4 — Deploy บน Vercel

1. เข้า [vercel.com/new](https://vercel.com/new)
2. **Import** repo จาก GitHub
3. ตั้งค่าโปรเจกต์:
   - **Framework Preset:** Next.js (ตรวจจับอัตโนมัติ)
   - **Build Command:** `npm run build` (ค่าเริ่มต้น)
   - **Install Command:** `npm install`
4. **Environment Variables** → Add:
   | Name | Value |
   |------|--------|
   | `DATABASE_URL` | connection string จาก Neon (ทั้ง Production และ Preview) |
5. กด **Deploy**

ครั้งแรก Vercel จะรัน `prisma migrate deploy` ใน build เพื่อสร้างตารางบน Neon

---

## ขั้นที่ 5 — ตรวจหลัง deploy

1. เปิด URL ที่ Vercel ให้ (เช่น `https://linkvault-xxx.vercel.app`)
2. ควรเห็นหน้า **Your Links** (ว่างหรือมีข้อมูลใหม่บน Neon)
3. ลอง **Add Link** → ควรมี toast สำเร็จ

รันทดสอบ API กับ production (แทน localhost):

```bash
node scripts/smoke-test.mjs https://YOUR_APP.vercel.app
```

---

## หมายเหตุสำคัญ

| หัวข้อ | รายละเอียด |
|--------|-------------|
| ข้อมูลเก่าใน `dev.db` | **ไม่ย้ายอัตโนมัติ** — production เป็นฐานข้อมูลใหม่บน Neon |
| ผู้ใช้ทดสอบ | ครั้งแรกที่เปิดเว็บจะสร้าง `test@example.com` เหมือน local |
| Auth | ยังไม่มี login — อย่าเปิด production สาธารณะถ้าเป็นข้อมูลสำคัญ |
| พอร์ต local | `npm run dev` ต้องมี `DATABASE_URL` ชี้ไป Neon (หรือ Postgres อื่น) แทน SQLite |

---

## Deploy ซ้ำ / อัปเดตโค้ด

```bash
git add .
git commit -m "Your change"
git push
```

Vercel จะ build และ deploy ใหม่อัตโนมัติ

---

## แก้ปัญหา build ล้ม

**`prisma migrate deploy` failed**

- ตรวจว่า `DATABASE_URL` ใน Vercel ถูกต้อง และมี `?sslmode=require` (Neon มักใส่ให้แล้ว)
- ลองรัน `npx prisma migrate deploy` ในเครื่องด้วย URL เดียวกัน

**`Can't reach database`**

- ใน Neon → Settings → เปิดให้รับ connection จากภายนอก (ค่าเริ่มต้นเปิดอยู่)

**Build ช้า / timeout**

- ลดการ scrape URL ใน POST หรือเพิ่ม timeout ใน `app/api/links/route.ts` (งานถัดไป)

---

## ทางเลือกอื่น (ไม่แนะนำสำหรับมือใหม่)

- **Railway / Render** + Postgres — คล้าย Neon
- **Self-host VPS** + Docker + Postgres — ควบคุมเองทั้งหมด

สำหรับ stack นี้ **Vercel + Neon** ตรงกับ Next.js + Prisma มากที่สุด
