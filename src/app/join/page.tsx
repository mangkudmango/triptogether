"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { forgetInvite, joinTrip, parseInvite, pendingInvite, rememberInvite } from "@/lib/invite";
import { useUsername } from "@/lib/session";

const subscribe = () => () => {};
const readHash = () => window.location.hash || pendingInvite();

export default function JoinPage() {
  const router = useRouter();
  const username = useUsername();
  const hash = useSyncExternalStore(subscribe, readHash, () => null);
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const invite = hash === null ? null : parseInvite(hash);

  async function join() {
    if (!invite) return;
    setState("busy");
    try {
      await joinTrip(invite);
      forgetInvite();
      router.replace(`/trips/${invite.trip}`);
    } catch {
      setState("failed");
    }
  }

  return (
    <main className="flex flex-1 flex-col justify-center gap-4 px-8 py-10 text-center">
      <Logo />
      {hash === null || username === undefined ? (
        <p className="text-sm text-muted-foreground">กำลังโหลด…</p>
      ) : !invite ? (
        <p className="text-sm text-muted-foreground">ลิงก์ชวนนี้ไม่ถูกต้อง ขอลิงก์ใหม่จากเพื่อนนะ</p>
      ) : (
        <>
          <h1 className="text-xl font-extrabold">เพื่อนชวนคุณไปเที่ยว{invite.name && ` “${invite.name}”`}</h1>
          {username ? (
            <Button disabled={state === "busy"} onClick={join}>{state === "busy" ? "กำลังเข้าร่วม…" : `เข้าร่วมทริปในชื่อ ${username}`}</Button>
          ) : (
            <Button onClick={() => { rememberInvite(hash); router.push("/login"); }}>สมัคร / เข้าสู่ระบบ เพื่อเข้าร่วม</Button>
          )}
          {state === "failed" && <p role="alert" className="text-sm text-destructive">เข้าร่วมไม่สำเร็จ ลิงก์อาจถูกยกเลิกแล้ว ขอลิงก์ใหม่จากเพื่อนนะ</p>}
          <Link href="/" onClick={forgetInvite} className="py-2 text-xs text-muted-foreground">ไม่เข้าร่วม กลับหน้าแรก</Link>
        </>
      )}
    </main>
  );
}
