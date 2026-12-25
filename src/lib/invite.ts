import { supabase } from "@/lib/supabase";

// จำลิงก์ชวนไว้ระหว่างที่เพื่อนไปสมัคร/ล็อกอิน
const KEY = "triptogether:invite";

export interface Invite {
  trip: string;
  code: string;
  name: string;
}

export const inviteLink = (i: Invite) => `${window.location.origin}/join#${new URLSearchParams({ t: i.trip, c: i.code, n: i.name })}`;

export function parseInvite(hash: string): Invite | null {
  const p = new URLSearchParams(hash.replace(/^#/, ""));
  const trip = p.get("t");
  const code = p.get("c");
  return trip && code ? { trip, code, name: p.get("n") ?? "" } : null;
}

export function rememberInvite(hash: string) {
  window.sessionStorage.setItem(KEY, hash);
}

export function pendingInvite(): string {
  return window.sessionStorage.getItem(KEY) ?? "";
}

export function forgetInvite() {
  window.sessionStorage.removeItem(KEY);
}

export async function joinTrip(i: Invite) {
  if (!supabase) throw new Error("ต้องต่อฐานข้อมูลก่อน");
  const { error } = await supabase.rpc("join_trip", { trip_id: i.trip, code: i.code });
  if (error) throw error;
}
