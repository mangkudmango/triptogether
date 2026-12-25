"use client";

import { useSyncExternalStore } from "react";

// session ของเฟส 1 (username อย่างเดียว) — เฟส 2 เปลี่ยนเป็น Supabase Auth ที่ไฟล์นี้
const KEY = "triptogether:session";
const listeners = new Set<() => void>();

export const USERNAME_PATTERN = /^[a-z0-9_.]{2,20}$/;

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function getSnapshot(): string | null {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/** undefined = กำลังโหลด (ฝั่ง server), null = ยังไม่ล็อกอิน */
export function useUsername(): string | null | undefined {
  return useSyncExternalStore<string | null | undefined>(subscribe, getSnapshot, () => undefined);
}

export function signIn(username: string) {
  window.localStorage.setItem(KEY, username);
  listeners.forEach((l) => l());
}

export function signOut() {
  window.localStorage.removeItem(KEY);
  listeners.forEach((l) => l());
}
