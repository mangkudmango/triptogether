import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** null = ยังไม่ได้ตั้งค่า Supabase แอปจะเก็บข้อมูลในเบราว์เซอร์แทน */
export const supabase = url && key ? createClient(url, key) : null;

// Supabase ต้องการอีเมล แอปนี้ใช้ username จึงสร้างอีเมลจำลองที่ส่งจริงไม่ได้
export const emailOf = (username: string) => `${username}@triptogether.invalid`;
