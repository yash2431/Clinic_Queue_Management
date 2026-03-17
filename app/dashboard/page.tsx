"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getUser, roleHome } from "@/lib/auth";

export default function DashboardPage() {
  const router = useRouter();
  useEffect(() => {
    const user = getUser();
    if (!user) { router.replace("/login"); return; }
    router.replace(roleHome[user.role]);
  }, [router]);
  return null;
}
