"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clearAuth, getUser } from "@/lib/auth";
import {
  CalendarDays, Users, ClipboardList, Stethoscope,
  LayoutDashboard, FileText, FlaskConical, LogOut, Heart,
} from "lucide-react";
import clsx from "clsx";

const navByRole: Record<string, { href: string; label: string; icon: React.ElementType }[]> = {
  admin: [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/users", label: "Users", icon: Users },
  ],
  patient: [
    { href: "/appointments", label: "Appointments", icon: CalendarDays },
    { href: "/prescriptions", label: "Prescriptions", icon: FileText },
    { href: "/reports", label: "Reports", icon: FlaskConical },
  ],
  receptionist: [
    { href: "/queue", label: "Queue", icon: ClipboardList },
  ],
  doctor: [
    { href: "/doctor", label: "My Queue", icon: Stethoscope },
  ],
};

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const user = getUser();
  if (!user) return null;
  const links = navByRole[user.role] ?? [];

  const handleLogout = () => {
    clearAuth();
    router.replace("/login");
  };

  return (
    <aside className="w-64 min-h-screen bg-warm-800 flex flex-col">
      {/* Logo */}
      <div className="px-6 py-7 border-b border-warm-700/50">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-terracotta-400 rounded-lg flex items-center justify-center">
            <Heart className="w-4 h-4 text-cream-50" />
          </div>
          <div>
            <p className="font-display font-bold text-cream-100 text-sm leading-tight">ClinicCare</p>
            <p className="text-xs text-warm-700/70 text-cream-200/50 truncate max-w-[120px]">{user.clinicName}</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-5 space-y-1">
        {links.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={clsx(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150",
                active
                  ? "bg-terracotta-500 text-cream-50 shadow-sm"
                  : "text-cream-200/70 hover:bg-warm-700/40 hover:text-cream-100"
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* User + Logout */}
      <div className="px-3 py-4 border-t border-warm-700/50">
        <div className="px-3 py-2 mb-1">
          <p className="text-cream-100 text-sm font-medium truncate">{user.name}</p>
          <p className="text-cream-200/50 text-xs capitalize">{user.role}</p>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm text-red-300/80 hover:bg-red-900/20 hover:text-red-300 transition-all duration-150"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </div>
    </aside>
  );
}
