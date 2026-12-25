"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { repo } from "@/lib/data";
import { signIn, USERNAME_PATTERN } from "@/lib/session";

export default function LoginPage() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const username = value.trim().toLowerCase();
    if (!USERNAME_PATTERN.test(username)) {
      setError("ใช้ a–z, 0–9, _ หรือ . ความยาว 2–20 ตัว");
      return;
    }
    setBusy(true);
    try {
      await repo.registerUser(username);
      signIn(username);
      router.replace("/");
    } catch {
      setError("บันทึกข้อมูลในเบราว์เซอร์ไม่ได้ ลองปิดโหมดส่วนตัวแล้วเข้าใหม่");
      setBusy(false);
    }
  }

  return (
    <main className="flex flex-1 flex-col justify-center px-8 py-10">
      <h1 className="sr-only">เข้าสู่ระบบ TripTogether</h1>
      <Logo />
      <p className="mt-3 mb-9 text-center text-sm text-muted-foreground">วางแผนทริปกับเพื่อน ๆ ในที่เดียว</p>
      <form onSubmit={submit} noValidate className="flex flex-col gap-3">
        <label htmlFor="username" className="text-xs font-semibold text-muted-foreground">ชื่อผู้ใช้ (username)</label>
        <Input
          id="username"
          value={value}
          onChange={(e) => { setValue(e.target.value); setError(""); }}
          placeholder="เช่น mangkud"
          autoCapitalize="none"
          autoComplete="username"
          spellCheck={false}
          aria-invalid={!!error}
          aria-describedby={error ? "username-error" : undefined}
        />
        {error && <p id="username-error" role="alert" className="text-xs text-destructive">{error}</p>}
        <Button type="submit" disabled={busy} className="mt-1">เข้าใช้งาน</Button>
      </form>
      <p className="mt-4 text-center text-xs text-muted-foreground">ยังไม่มีบัญชี? พิมพ์ชื่อที่ต้องการแล้วเข้าได้เลย</p>
    </main>
  );
}
