"use client";

import { useSyncExternalStore } from "react";
import { repo } from "@/lib/data";
import { registerLocalUser } from "@/lib/data/local-repository";
import { sampleTrips } from "@/lib/data/sample-trips";
import { emailOf, supabase } from "@/lib/supabase";
import { newId } from "@/lib/trip";

const KEY = "triptogether:session";
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

/** true = ใช้ฐานข้อมูลจริง และต้องใส่รหัสผ่าน */
export const needsPassword = !!supabase;
export const USERNAME_PATTERN = /^(?=.{2,20}$)[a-z0-9_]+(\.[a-z0-9_]+)*$/;

let cloudUser: string | null | undefined;
if (supabase && typeof window !== "undefined") {
  supabase.auth.onAuthStateChange((_event, session) => {
    // ห้ามเรียก Supabase ต่อในนี้โดยตรง (จะค้าง) จึงเลื่อนไปรอบถัดไป
    setTimeout(async () => {
      if (!session) cloudUser = null;
      else {
        const { data } = await supabase!.from("profiles").select("username").eq("id", session.user.id).maybeSingle();
        cloudUser = data?.username ?? null;
      }
      notify();
    });
  });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function getSnapshot(): string | null | undefined {
  if (supabase) return cloudUser;
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/** undefined = กำลังโหลด, null = ยังไม่ล็อกอิน */
export function useUsername(): string | null | undefined {
  return useSyncExternalStore<string | null | undefined>(subscribe, getSnapshot, () => undefined);
}

/** ทริปตัวอย่างของบัญชีใหม่บนฐานข้อมูลจริง มีสมาชิกเฉพาะเจ้าของบัญชี */
async function addSamples(username: string) {
  for (const sample of sampleTrips(username)) {
    await repo.createTrip({
      ...sample,
      id: newId() + newId(),
      memberUsernames: [username],
      expenses: [],
      preferences: { [username]: sample.preferences[username] },
      days: sample.days.map((d) => ({ ...d, votes: [] })),
    }, username);
  }
}

/** คืนข้อความ error ภาษาไทย หรือ null เมื่อสำเร็จ */
export async function signIn(username: string, password: string, isNew: boolean): Promise<string | null> {
  if (!supabase) {
    await registerLocalUser(username);
    window.localStorage.setItem(KEY, username);
    notify();
    return null;
  }
  const credentials = { email: emailOf(username), password };
  const { data, error } = isNew ? await supabase.auth.signUp(credentials) : await supabase.auth.signInWithPassword(credentials);
  if (error) {
    if (error.code === "user_already_exists") return "มีชื่อนี้แล้ว ลองชื่ออื่น";
    if (error.code === "invalid_credentials") return "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง";
    if (error.code === "weak_password") return "รหัสผ่านง่ายเกินไป ใช้อย่างน้อย 6 ตัว";
    return `ไม่สำเร็จ: ${error.message}`;
  }
  if (!data.session) return "ยังเข้าไม่ได้: ให้ปิด Confirm email ใน Supabase ก่อน";
  // ใส่ตัวอย่างไม่สำเร็จก็ยังเข้าใช้งานได้
  if (isNew) await addSamples(username).catch(() => {});
  cloudUser = username;
  notify();
  return null;
}

export async function signOut() {
  if (supabase) {
    await supabase.auth.signOut();
    cloudUser = null;
  } else {
    window.localStorage.removeItem(KEY);
  }
  notify();
}
