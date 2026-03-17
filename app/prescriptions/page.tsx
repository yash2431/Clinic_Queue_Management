"use client";
import { useEffect, useState } from "react";
import AppShell from "@/components/layout/AppShell";
import { useAuth } from "@/hooks/useAuth";
import { myPrescriptions, safeFormat } from "@/lib/api";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import EmptyState from "@/components/ui/EmptyState";
import { FileText } from "lucide-react";
import { Prescription } from "@/types";
import { format } from "date-fns";

export default function PrescriptionsPage() {
  const user = useAuth(["patient"]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    myPrescriptions().then((r) => setPrescriptions(r.data)).finally(() => setLoading(false));
  }, [user]);

  if (!user || loading) return (
    <AppShell><div className="flex items-center justify-center h-64"><LoadingSpinner /></div></AppShell>
  );

  return (
    <AppShell>
      <div className="mb-8">
        <p className="text-sm text-terracotta-400 font-medium mb-1 uppercase tracking-wide">Patient</p>
        <h1 className="page-title">My Prescriptions</h1>
        <p className="text-warm-700/60">{prescriptions.length} prescription{prescriptions.length !== 1 ? "s" : ""} on file</p>
      </div>

      {prescriptions.length === 0 ? (
        <EmptyState icon={FileText} title="No prescriptions yet" description="Your doctor's prescriptions will appear here." />
      ) : (
        <div className="space-y-4">
          {prescriptions.map((p) => (
            <div key={p.id} className="card">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-terracotta-400/10 rounded-xl flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5 text-terracotta-500" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-display font-semibold text-warm-900">Prescription</h3>
                    <span className="text-xs text-warm-700/40">
                      {safeFormat(p.createdAt, "dd MMM yyyy")}
                    </span>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wide text-warm-700/50 mb-1">Medicines</p>
                      <p className="text-sm text-warm-900 whitespace-pre-wrap">{p.medicines.join("\n")}</p>
                    </div>
                    {p.notes && (
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wide text-warm-700/50 mb-1">Notes</p>
                        <p className="text-sm text-warm-900 whitespace-pre-wrap">{p.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
