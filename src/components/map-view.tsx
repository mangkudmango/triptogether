"use client";

import { useEffect, useRef } from "react";
import "leaflet/dist/leaflet.css";
import { CATEGORIES, categoryOf } from "@/lib/category";
import type { Activity } from "@/lib/types";
import { cn } from "@/lib/utils";

/** แผนที่ OpenStreetMap (ไม่ต้องใช้ key) */
export function MapView({ points, className }: { points: Activity[]; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const key = JSON.stringify(points.filter((p) => p.lat !== undefined && p.lng !== undefined).map((p) => [p.lat, p.lng, CATEGORIES[categoryOf(p)].color]));

  useEffect(() => {
    let cancelled = false;
    let remove = () => {};
    // leaflet ใช้ window จึงโหลดเฉพาะฝั่งเบราว์เซอร์
    import("leaflet").then(({ default: L }) => {
      const pins = JSON.parse(key) as [number, number, string][];
      const coords = pins.map(([lat, lng]) => [lat, lng] as [number, number]);
      if (cancelled || !ref.current || coords.length === 0) return;
      const map = L.map(ref.current);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(map);
      coords.forEach((c, i) =>
        L.marker(c, { icon: L.divIcon({ className: "", iconSize: [28, 28], html: `<div style="width:28px;height:28px;border-radius:50%;background:${pins[i][2]};border:2px solid #fff;color:#fff;font:700 13px sans-serif;display:flex;align-items:center;justify-content:center">${i + 1}</div>` }) }).addTo(map),
      );
      L.polyline(coords, { color: "#7c5cfc", dashArray: "6 8" }).addTo(map);
      map.fitBounds(L.latLngBounds(coords), { padding: [40, 40], maxZoom: 15 });
      remove = () => map.remove();
    });
    return () => {
      cancelled = true;
      remove();
    };
  }, [key]);

  return <div ref={ref} className={cn("isolate shrink-0 bg-[#e9eef0]", className)} />;
}
