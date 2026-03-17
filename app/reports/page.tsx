"use client";
import { useEffect, useState } from "react";
import AppShell from "@/components/layout/AppShell";
import { useAuth } from "@/hooks/useAuth";
import { myReports, safeFormat } from "@/lib/api";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import EmptyState from "@/components/ui/EmptyState";
import { FlaskConical } from "lucide-react";
import { Report } from "@/types";
import { format } from "date-fns";

export default function ReportsPage() {
  const user = useAuth(["patient"]);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    myReports().then((r) => setReports(r.data)).finally(() => setLoading(false));
  }, [user]);

  if (!user || loading) return (
    <AppShell><div className="flex items-center justify-center h-64"><LoadingSpinner /></div></AppShell>
  );

  return (
    <AppShell>
      <div className="mb-8">
        <p className="text-sm text-terracotta-400 font-medium mb-1 uppercase tracking-wide">Patient</p>
        <h1 className="page-title">My Reports</h1>
        <p className="text-warm-700/60">{reports.length} report{reports.length !== 1 ? "s" : ""} on file</p>
      </div>

      {reports.length === 0 ? (
        <EmptyState icon={FlaskConical} title="No reports yet" description="Your diagnostic reports will appear here after your visit." />
      ) : (
        <div className="space-y-4">
          {reports.map((r) => (
            <div key={r.id} className="card">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-sage-300/30 rounded-xl flex items-center justify-center flex-shrink-0">
                  <FlaskConical className="w-5 h-5 text-sage-600" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-display font-semibold text-warm-900">Diagnostic Report</h3>
                    <span className="text-xs text-warm-700/40">
                      {safeFormat(r.createdAt, "dd MMM yyyy")}
                    </span>
                  </div>
                  <div className="grid md:grid-cols-3 gap-4">
                    {[
                      { label: "Diagnosis", value: r.diagnosis },
                      { label: "Tests", value: r.tests },
                      { label: "Remarks", value: r.remarks },
                    ].map(({ label, value }) => value && (
                      <div key={label}>
                        <p className="text-xs font-medium uppercase tracking-wide text-warm-700/50 mb-1">{label}</p>
                        <p className="text-sm text-warm-900 whitespace-pre-wrap">{value}</p>
                      </div>
                    ))}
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
