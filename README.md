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
2. เพิ่ม `ANTHROPIC_API_KEY`, `AI_ACCESS_CODE` (รหัสที่ตั้งเอง) และ `AI_MODEL` (ดู .env.example) เลือก Production + Preview
3. Deployments > ··· > Redeploy

## ข้อจำกัดเฟสนี้
- ข้อมูลอยู่ใน localStorage ของแต่ละเครื่อง **ยังไม่ซิงก์ระหว่างคน**
- เพิ่มเพื่อนได้เฉพาะ username ที่เคยเข้าใช้ในเครื่องนั้น
- ลิงก์แชร์เป็นสำเนาแผน ณ ตอนแชร์
- ล็อกอิน username ไม่มีรหัสผ่าน ไม่ใช่การป้องกันจริง อย่าใส่ข้อมูลส่วนตัว

## โครงสร้าง
- `src/lib/data/` ชั้นข้อมูล (เปลี่ยนเป็น Supabase ที่ `index.ts`)
- `src/lib/session.ts` ล็อกอิน
- `src/app/api/ai/plan/` server route ของ AI
