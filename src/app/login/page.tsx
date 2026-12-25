"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { pendingInvite } from "@/lib/invite";
import { needsPassword, signIn, USERNAME_PATTERN } from "@/lib/session";

export default function LoginPage() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState("");
  const [isNew, setIsNew] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const username = value.trim().toLowerCase();
    if (!USERNAME_PATTERN.test(username)) {
      setError("ใช้ได้เฉพาะตัวอักษรอังกฤษ ตัวเลข _ หรือจุด ยาว 2–20 ตัว");
      return;
    }
    if (needsPassword && password.length < 6) {
      setError("รหัสผ่านอย่างน้อย 6 ตัว");
      return;
    }
    setBusy(true);
    try {
      const message = await signIn(username, password, isNew);
      if (!message) return router.replace(pendingInvite() ? "/join" : "/");
      setError(message);
    } catch {
      setError("เข้าใช้งานไม่ได้ เช็กอินเทอร์เน็ต หรือปิดโหมดส่วนตัวแล้วลองใหม่");
    }
    setBusy(false);
  }

  return (
    <main className="flex flex-1 flex-col justify-center px-8 py-10">
      <h1 className="sr-only">เข้าสู่ระบบ TripTogether</h1>
      <Logo />
      <p className="mt-3 mb-9 text-center text-sm text-muted-foreground">วางแผนทริปกับเพื่อน ๆ ในที่เดียว</p>
      <form onSubmit={submit} noValidate className="flex flex-col gap-3">
        <label htmlFor="username" className="text-xs font-semibold text-muted-foreground">ชื่อที่ใช้ในแอป</label>
        <Input
          id="username"
          value={value}
          onChange={(e) => { setValue(e.target.value); setError(""); }}
          placeholder="เช่น mangkud"
          autoCapitalize="none"
          autoComplete="username"
          spellCheck={false}
          aria-invalid={!!error}
          aria-describedby={error ? "username-hint username-error" : "username-hint"}
        />
        <p id="username-hint" className="text-[11px] text-muted-foreground">ใช้ตัวอักษรอังกฤษหรือตัวเลข 2–20 ตัว ห้ามเว้นวรรค เช่น mango99</p>
        {needsPassword && (
          <>
            <label htmlFor="password" className="text-xs font-semibold text-muted-foreground">รหัสผ่าน</label>
            <Input id="password" type="password" value={password} onChange={(e) => { setPassword(e.target.value); setError(""); }} autoComplete={isNew ? "new-password" : "current-password"} aria-describedby="password-hint" />
            <p id="password-hint" className="text-[11px] text-muted-foreground">ตั้งอย่างน้อย 6 ตัว จะเป็นตัวเลขหรือตัวอักษรก็ได้{isNew && " · ยังไม่มีปุ่มลืมรหัสผ่าน จดเก็บไว้ด้วย"}</p>
          </>
        )}
        {error && <p id="username-error" role="alert" className="text-xs text-destructive">{error}</p>}
        <Button type="submit" disabled={busy} className="mt-1">{needsPassword && isNew ? "สมัครสมาชิก" : "เข้าใช้งาน"}</Button>
      </form>
      {needsPassword ? (
        <button type="button" onClick={() => { setIsNew(!isNew); setError(""); }} className="mt-4 py-2 text-center text-xs font-semibold text-primary">
          {isNew ? "มีบัญชีแล้ว? เข้าสู่ระบบ" : "ยังไม่มีบัญชี? สมัครสมาชิก"}
        </button>
      ) : (
        <p className="mt-4 text-center text-xs text-muted-foreground">ยังไม่มีบัญชี? พิมพ์ชื่อที่ต้องการแล้วเข้าได้เลย</p>
      )}
    </main>
  );
}
