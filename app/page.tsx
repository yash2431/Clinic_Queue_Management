"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getUser } from "@/lib/auth";

export default function Home() {
  const router = useRouter();
  useEffect(() => {
    const user = getUser();
    if (!user) { router.replace("/login"); return; }
    const map: Record<string, string> = {
      admin: "/admin", patient: "/appointments",
      receptionist: "/queue", doctor: "/doctor",
    };
    router.replace(map[user.role] ?? "/login");
  }, [router]);
  return null;
}
