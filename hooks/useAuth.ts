"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getUser, User } from "@/lib/auth";

export function useAuth(allowedRoles?: User["role"][]) {
  const router = useRouter();
  const user = getUser();

  useEffect(() => {
    if (!user) { router.replace("/login"); return; }
    if (allowedRoles && !allowedRoles.includes(user.role)) {
      router.replace("/login");
    }
  }, [user, router, allowedRoles]);

  return user;
}
