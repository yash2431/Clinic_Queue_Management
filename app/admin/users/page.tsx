"use client";
import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import { useAuth } from "@/hooks/useAuth";
import { listUsers, createUser } from "@/lib/api";
import { useToast } from "@/hooks/useToast";
import Toast from "@/components/ui/Toast";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import EmptyState from "@/components/ui/EmptyState";
import { Users, X, Plus, Stethoscope, UserCheck, User } from "lucide-react";
import { AppUser } from "@/types";

const roleIcon: Record<string, React.ElementType> = {
  doctor: Stethoscope,
  receptionist: UserCheck,
  patient: User,
  admin: Users,
};

const roleBadge: Record<string, string> = {
  doctor: "bg-sage-300/30 text-sage-600",
  receptionist: "bg-amber-100 text-amber-700",
  patient: "bg-blue-50 text-blue-600",
  admin: "bg-terracotta-400/10 text-terracotta-500",
};

function UsersContent() {
  const user = useAuth(["admin"]);
  const params = useSearchParams();
  const { toast, showToast, hideToast } = useToast();
  const [users, setUsers] = useState<AppUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    if (params.get("create") === "true") {
      setShowModal(true);
    }
  }, [params]);

  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "patient" });
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("all");

  const fetchUsers = () => {
    listUsers()
      .then((r) => setUsers(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { if (user) fetchUsers(); }, [user]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createUser(form);
      showToast("User created successfully!");
      setShowModal(false);
      setForm({ name: "", email: "", password: "", role: "patient" });
      fetchUsers();
    } catch (err: any) {
      console.error("User creation error:", err);
      const respData = err?.response?.data;
      const msg = respData?.error || respData?.message || err.message || "Failed to create user.";
      const debugDetails = typeof respData === 'object' ? JSON.stringify(respData) : "";
      showToast(`${msg} ${debugDetails}`, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = users.filter((u) => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = filterRole === "all" || u.role === filterRole;
    return matchSearch && matchRole;
  });

  if (!user || loading) return (
    <AppShell><div className="flex items-center justify-center h-64"><LoadingSpinner /></div></AppShell>
  );

  return (
    <AppShell>
      <div className="mb-8 flex items-start justify-between">
        <div>
          <p className="text-sm text-terracotta-400 font-medium mb-1 uppercase tracking-wide">Admin</p>
          <h1 className="page-title">Users</h1>
          <p className="text-warm-700/60">{users.length} total members in your clinic</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> New User
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <input
          className="input max-w-xs"
          placeholder="Search name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="input max-w-[160px]"
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
        >
          <option value="all">All roles</option>
          <option value="doctor">Doctor</option>
          <option value="receptionist">Receptionist</option>
          <option value="patient">Patient</option>
        </select>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState icon={Users} title="No users found" description="Try adjusting your search or filters." />
      ) : (
        <div className="card p-0 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-cream-200 bg-cream-50">
                <th className="text-left px-6 py-3.5 font-medium text-warm-700">Name</th>
                <th className="text-left px-6 py-3.5 font-medium text-warm-700">Email</th>
                <th className="text-left px-6 py-3.5 font-medium text-warm-700">Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-100">
              {filtered.map((u) => {
                const Icon = roleIcon[u.role] ?? User;
                return (
                  <tr key={u.id} className="hover:bg-cream-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${roleBadge[u.role] ?? "bg-cream-100"}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="font-medium text-warm-900">{u.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-warm-700/70">{u.email}</td>
                    <td className="px-6 py-4">
                      <span className={`badge ${roleBadge[u.role] ?? "bg-cream-100 text-warm-700"} capitalize`}>
                        {u.role}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-warm-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-warm w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-xl font-bold text-warm-900">Create New User</h2>
              <button onClick={() => setShowModal(false)} className="text-warm-700/40 hover:text-warm-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              {[
                { label: "Full name", key: "name", type: "text", placeholder: "Dr. Jane Smith" },
                { label: "Email", key: "email", type: "email", placeholder: "jane@clinic.com" },
                { label: "Password", key: "password", type: "password", placeholder: "Min 8 characters" },
              ].map(({ label, key, type, placeholder }) => (
                <div key={key}>
                  <label className="label">{label}</label>
                  <input
                    className="input"
                    type={type}
                    placeholder={placeholder}
                    value={form[key as keyof typeof form]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    required
                  />
                </div>
              ))}
              <div>
                <label className="label">Role</label>
                <select
                  className="input"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  <option value="patient">Patient</option>
                  <option value="doctor">Doctor</option>
                  <option value="receptionist">Receptionist</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn-primary flex-1">
                  {submitting ? "Creating…" : "Create User"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast.visible && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </AppShell>
  );
}

export default function UsersPage() {
  return (
    <Suspense>
      <UsersContent />
    </Suspense>
  );
}
