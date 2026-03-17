"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import AppShell from "@/components/layout/AppShell";
import { useAuth } from "@/hooks/useAuth";
import { appointmentDetails, safeFormat } from "@/lib/api";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { ArrowLeft, CalendarDays, Clock, Hash, FileText, FlaskConical } from "lucide-react";
import { Appointment } from "@/types";
import { format } from "date-fns";

const statusBadge: Record<string, string> = {
  queued: "badge-queued", waiting: "badge-waiting",
  in_progress: "badge-in_progress", done: "badge-done", skipped: "badge-skipped",
};

export default function AppointmentDetailPage() {
  const user = useAuth(["patient"]);
  const { id } = useParams<{ id: string }>();
  const [appt, setAppt] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || !id) return;
    appointmentDetails(id).then((r) => setAppt(r.data)).finally(() => setLoading(false));
  }, [user, id]);

  if (!user || loading) return (
    <AppShell><div className="flex items-center justify-center h-64"><LoadingSpinner /></div></AppShell>
  );

  if (!appt) return (
    <AppShell><p className="text-warm-700/60">Appointment not found.</p></AppShell>
  );

  return (
    <AppShell>
      <Link href="/appointments" className="inline-flex items-center gap-2 text-sm text-warm-700/60 hover:text-warm-700 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to appointments
      </Link>

      <div className="mb-6">
        <h1 className="page-title">Appointment Details</h1>
      </div>

      {/* Summary card */}
      <div className="card mb-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <Detail
            icon={CalendarDays}
            label="Date"
            value={safeFormat(appt.appointmentDate, "dd MMM yyyy")}
          />
          <Detail icon={Clock} label="Time" value={appt.timeSlot} />
          <Detail icon={Hash} label="Queue Token" value={appt.queueToken ? `#${appt.queueToken}` : "—"} />
          <div>
            <p className="text-xs text-warm-700/50 mb-1">Status</p>
            <span className={statusBadge[appt.status] ?? "badge-queued"}>{appt.status}</span>
          </div>
        </div>
      </div>

      {/* Prescription */}
      <div className="card mb-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 bg-terracotta-400/10 rounded-xl flex items-center justify-center">
            <FileText className="w-4 h-4 text-terracotta-500" />
          </div>
          <h3 className="section-title mb-0">Prescription</h3>
        </div>
        {appt.prescription ? (
          <div className="space-y-4">
            <InfoBlock label="Medicines" value={appt.prescription.medicines.join("\n")} />
            <InfoBlock label="Notes" value={appt.prescription.notes} />
            <p className="text-xs text-warm-700/40">
              Added {safeFormat(appt.prescription.createdAt, "dd MMM yyyy, HH:mm")}
            </p>
          </div>
        ) : (
          <p className="text-sm text-warm-700/50 italic">No prescription added yet.</p>
        )}
      </div>

      {/* Report */}
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 bg-sage-300/30 rounded-xl flex items-center justify-center">
            <FlaskConical className="w-4 h-4 text-sage-600" />
          </div>
          <h3 className="section-title mb-0">Report</h3>
        </div>
        {appt.report ? (
          <div className="space-y-4">
            <InfoBlock label="Diagnosis" value={appt.report.diagnosis} />
            <InfoBlock label="Tests" value={appt.report.tests} />
            <InfoBlock label="Remarks" value={appt.report.remarks} />
            <p className="text-xs text-warm-700/40">
              Added {safeFormat(appt.report.createdAt, "dd MMM yyyy, HH:mm")}
            </p>
          </div>
        ) : (
          <p className="text-sm text-warm-700/50 italic">No report added yet.</p>
        )}
      </div>
    </AppShell>
  );
}

function Detail({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 mb-1">
        <Icon className="w-3.5 h-3.5 text-warm-700/40" />
        <p className="text-xs text-warm-700/50">{label}</p>
      </div>
      <p className="font-medium text-warm-900">{value}</p>
    </div>
  );
}

function InfoBlock({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-warm-700/50 uppercase tracking-wide mb-1">{label}</p>
      <p className="text-warm-900 text-sm leading-relaxed whitespace-pre-wrap">{value}</p>
    </div>
  );
}
