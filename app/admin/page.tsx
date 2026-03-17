"use client";
import { useEffect, useState } from "react";
import AppShell from "@/components/layout/AppShell";
import { useAuth } from "@/hooks/useAuth";
import { getClinicInfo, listUsers } from "@/lib/api";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { Building2, Users, UserCheck, Stethoscope, User } from "lucide-react";

interface ClinicInfo {
  name: string;
  code: string;
  id: string;
}

export default function AdminDashboard() {
  const user = useAuth(["admin"]);
  const [clinic, setClinic] = useState<ClinicInfo | null>(null);
  const [counts, setCounts] = useState({ total: 0, doctor: 0, receptionist: 0, patient: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([getClinicInfo(), listUsers()])
      .then(([cRes, uRes]) => {
        setClinic(cRes.data);
        const users = uRes.data as { role: string }[];
        setCounts({
          total: users.length,
          doctor: users.filter((u) => u.role === "doctor").length,
          receptionist: users.filter((u) => u.role === "receptionist").length,
          patient: users.filter((u) => u.role === "patient").length,
        });
      })
      .finally(() => setLoading(false));
  }, [user]);

  if (!user || loading) return (
    <AppShell>
      <div className="flex items-center justify-center h-64"><LoadingSpinner /></div>
    </AppShell>
  );



  return (
    <AppShell>
      {/* Header */}
      <div className="mb-8">
        <p className="text-sm text-terracotta-400 font-medium mb-1 uppercase tracking-wide">Admin Dashboard</p>
        <h1 className="page-title">Good day, {user.name.split(" ")[0]} 👋</h1>
        <p className="text-warm-700/60 mt-1">Here's an overview of your clinic.</p>
      </div>

      {/* Clinic card */}
      {clinic && (
        <div className="card mb-8 flex items-center gap-5">
          <div className="w-14 h-14 bg-terracotta-400/10 rounded-2xl flex items-center justify-center flex-shrink-0">
            <Building2 className="w-7 h-7 text-terracotta-500" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-warm-900">{clinic.name}</h2>
            <p className="text-sm text-warm-700/60 mt-0.5">
              Clinic code: <span className="font-medium text-warm-700 bg-cream-100 px-2 py-0.5 rounded-lg">{clinic.code}</span>
            </p>
          </div>
        </div>
      )}

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="card flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 bg-terracotta-400/10 text-terracotta-500">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-warm-900">{counts.total}</p>
            <p className="text-xs text-warm-700/60">Total Users</p>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 bg-sage-300/30 text-sage-600">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-warm-900">{counts.doctor}</p>
            <p className="text-xs text-warm-700/60">Doctors</p>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 bg-amber-100 text-amber-700">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-warm-900">{counts.receptionist}</p>
            <p className="text-xs text-warm-700/60">Receptionists</p>
          </div>
        </div>

        <div className="card flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 bg-blue-50 text-blue-600">
            <User className="w-5 h-5" />
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-warm-900">{counts.patient}</p>
            <p className="text-xs text-warm-700/60">Patients</p>
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="card">
        <h3 className="section-title">Quick Actions</h3>
        <div className="flex flex-wrap gap-3">
          <a href="/admin/users" className="btn-primary">Manage Users</a>
          <a href="/admin/users?create=true" className="btn-secondary">+ Create User</a>
        </div>
      </div>
    </AppShell>
  );
}
