import { supabase } from "@/lib/supabase";
import { localRepository } from "./local-repository";
import type { TripRepository } from "./repository";
import { supabaseRepository } from "./supabase-repository";

// มีค่า Supabase = ใช้ฐานข้อมูลจริง, ไม่มี = เก็บในเบราว์เซอร์
export const repo: TripRepository = supabase ? supabaseRepository(supabase) : localRepository;
export { canEditTrip } from "./repository";
