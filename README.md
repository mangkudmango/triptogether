# TripTogether

เว็บวางแผนทริปแบบกลุ่ม · Next.js (App Router) + TypeScript + Tailwind + ส่วนประกอบแบบ shadcn/ui

## รันในเครื่อง (Node 20.9 ขึ้นไป)

    npm install
    cp .env.example .env.local
    npm run dev          # http://localhost:3000

## ขึ้น Vercel
1. สร้าง repo ว่างบน github.com แล้วในโฟลเดอร์โปรเจกต์:

       git init
       git add -A
       git commit -m "TripTogether phase 1"
       git branch -M main
       git remote add origin https://github.com/<ชื่อคุณ>/triptogether.git
       git push -u origin main

2. vercel.com > Add New > Project > Import repo (Framework: Next.js ตรวจเจอเอง)
3. กด Deploy (เฟสนี้ยังไม่ต้องใส่ env)

## ใส่ env (ภายหลัง)
1. Vercel > โปรเจกต์ > Settings > Environment Variables
2. เพิ่ม `GEMINI_API_KEY` (หรือ `ANTHROPIC_API_KEY`), `AI_ACCESS_CODE` (รหัสที่ตั้งเอง) และ `AI_MODEL` (ดู .env.example) เลือก Production + Preview
3. Deployments > ··· > Redeploy

## ต่อฐานข้อมูล Supabase (ล็อกอินด้วยรหัสผ่าน + เห็นทริปเดียวกันทุกเครื่อง)
1. supabase.com > New project
2. SQL Editor > วางไฟล์ `supabase/schema.sql` ทั้งหมด > Run
3. Authentication > Sign In / Providers > Email: **ปิด Confirm email** (แอปใช้ username ไม่มีอีเมลจริง)
4. คัดลอก Project URL และ publishable key (ปุ่ม Connect)
5. ใส่ใน Vercel เป็น `NEXT_PUBLIC_SUPABASE_URL` และ `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` แล้ว Redeploy

## ข้อจำกัด
- ไม่ใส่ค่า Supabase = เก็บใน localStorage ของแต่ละเครื่อง ไม่มีรหัสผ่าน ไม่ซิงก์
- ยังไม่มีรีเซ็ตรหัสผ่าน (ไม่มีอีเมลจริง)
- สมาชิกในทริปเดียวกันแก้ข้อมูลของทริปได้ทั้งหมด รวมถึงคะแนนโหวต ควรเชิญเฉพาะคนที่ไว้ใจ
- เห็นการแก้ของเพื่อนเมื่อเปิดหน้าใหม่หรือสลับกลับมาที่แท็บ (ยังไม่อัปเดตสด)
- ลิงก์แชร์เป็นสำเนาแผน ณ ตอนแชร์

## โครงสร้าง
- `src/lib/data/` ชั้นข้อมูล (เลือก localStorage หรือ Supabase ใน `index.ts`)
- `src/lib/session.ts` ล็อกอิน
- `supabase/schema.sql` ตาราง + สิทธิ์การเข้าถึง
- `src/app/api/ai/plan/` server route ของ AI
