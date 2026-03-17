"use client";
import { useEffect, useState } from "react";
import AppShell from "@/components/layout/AppShell";
import { useAuth } from "@/hooks/useAuth";
import { getDoctorQueue, addPrescription, addReport } from "@/lib/api";
import { useToast } from "@/hooks/useToast";
import Toast from "@/components/ui/Toast";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import EmptyState from "@/components/ui/EmptyState";
import { Stethoscope, FileText, FlaskConical, X, Hash, User, Clock } from "lucide-react";
import { QueueEntry } from "@/types";

type ModalType = "prescription" | "report" | null;

export default function DoctorQueuePage() {
  const user = useAuth(["doctor"]);
  const { toast, showToast, hideToast } = useToast();
  const [queue, setQueue] = useState<QueueEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState<{ type: ModalType; entry: QueueEntry } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [rxForm, setRxForm] = useState({ medicines: "", notes: "" });
  const [rpForm, setRpForm] = useState({ diagnosis: "", tests: "", remarks: "" });

  const fetchQueue = () => {
    getDoctorQueue()
      .then((r) => setQueue(r.data))
      .catch(() => setQueue([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { if (user) fetchQueue(); }, [user]);

  const openModal = (type: ModalType, entry: QueueEntry) => {
    setRxForm({ medicines: "", notes: "" });
    setRpForm({ diagnosis: "", tests: "", remarks: "" });
    setModal({ type, entry });
  };

  const handlePrescription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modal) return;
    setSubmitting(true);
    try {
      const medicinesArray = rxForm.medicines
        .split("\n")
        .map((m) => m.trim())
        .filter((m) => m !== "");
      await addPrescription(modal.entry.appointmentId, {
        medicines: medicinesArray,
        notes: rxForm.notes
      });
      showToast("Prescription added!");
      setModal(null);
    } catch (err: any) {
      console.error("Prescription error:", err);
      const respData = err?.response?.data;
      const msg = respData?.error || respData?.message || err.message || "Failed to add prescription.";
      const debugDetails = typeof respData === 'object' ? JSON.stringify(respData) : "";
      showToast(`${msg} ${debugDetails}`, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modal) return;
    setSubmitting(true);
    try {
      await addReport(modal.entry.appointmentId, rpForm);
      showToast("Report added!");
      setModal(null);
    } catch (err: any) {
      console.error("Report error:", err);
      const respData = err?.response?.data;
      const msg = respData?.error || respData?.message || err.message || "Failed to add report.";
      const debugDetails = typeof respData === 'object' ? JSON.stringify(respData) : "";
      showToast(`${msg} ${debugDetails}`, "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (!user || loading) return (
    <AppShell><div className="flex items-center justify-center h-64"><LoadingSpinner /></div></AppShell>
  );

  return (
    <AppShell>
      <div className="mb-8">
        <p className="text-sm text-terracotta-400 font-medium mb-1 uppercase tracking-wide">Doctor</p>
        <h1 className="page-title">Today's Queue</h1>
        <p className="text-warm-700/60">
          {queue.length} patient{queue.length !== 1 ? "s" : ""} scheduled today
        </p>
      </div>

      {queue.length === 0 ? (
        <EmptyState icon={Stethoscope} title="No patients today" description="Your queue is empty for today." />
      ) : (
        <div className="space-y-4">
          {queue.map((entry) => (
            <div key={entry.id} className="card">
              <div className="flex items-center gap-4 mb-4">
                {/* Token */}
                <div className="w-12 h-12 bg-terracotta-400/10 rounded-xl flex flex-col items-center justify-center flex-shrink-0">
                  <Hash className="w-3.5 h-3.5 text-terracotta-400 mb-0.5" />
                  <span className="font-bold text-terracotta-500 text-sm">{entry.token}</span>
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <User className="w-3.5 h-3.5 text-warm-700/40" />
                    <span className="font-semibold text-warm-900">{entry.patient?.name ?? "Patient"}</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-warm-700/50">
                    <Clock className="w-3 h-3" />
                    <span>{entry.timeSlot}</span>
                    <span className="mx-1">·</span>
                    <span className="text-warm-700/40 font-mono text-xs">{entry.appointmentId}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 border-t border-cream-100 pt-4">
                <button
                  onClick={() => openModal("prescription", entry)}
                  className="btn-primary flex items-center gap-2 text-sm"
                >
                  <FileText className="w-4 h-4" />
                  Add Prescription
                </button>
                <button
                  onClick={() => openModal("report", entry)}
                  className="btn-sage flex items-center gap-2 text-sm"
                >
                  <FlaskConical className="w-4 h-4" />
                  Add Report
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Prescription Modal */}
      {modal?.type === "prescription" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-warm-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-warm w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-1">
              <h2 className="font-display text-xl font-bold text-warm-900">Add Prescription</h2>
              <button onClick={() => setModal(null)} className="text-warm-700/40 hover:text-warm-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-warm-700/60 mb-5">
              Patient: <span className="font-medium text-warm-800">{modal.entry.patient?.name}</span>
            </p>
            <form onSubmit={handlePrescription} className="space-y-4">
              <div>
                <label className="label">Medicines</label>
                <textarea
                  className="input h-28 resize-none"
                  placeholder="List medicines with dosage…"
                  value={rxForm.medicines}
                  onChange={(e) => setRxForm({ ...rxForm, medicines: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label">Notes</label>
                <textarea
                  className="input h-20 resize-none"
                  placeholder="Additional instructions…"
                  value={rxForm.notes}
                  onChange={(e) => setRxForm({ ...rxForm, notes: e.target.value })}
                />
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setModal(null)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={submitting} className="btn-primary flex-1">
                  {submitting ? "Saving…" : "Save Prescription"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {modal?.type === "report" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-warm-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-warm w-full max-w-lg p-6">
            <div className="flex items-center justify-between mb-1">
              <h2 className="font-display text-xl font-bold text-warm-900">Add Report</h2>
              <button onClick={() => setModal(null)} className="text-warm-700/40 hover:text-warm-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-warm-700/60 mb-5">
              Patient: <span className="font-medium text-warm-800">{modal.entry.patient?.name}</span>
            </p>
            <form onSubmit={handleReport} className="space-y-4">
              {[
                { label: "Diagnosis", key: "diagnosis", placeholder: "Primary diagnosis…" },
                { label: "Tests", key: "tests", placeholder: "Tests ordered or results…" },
                { label: "Remarks", key: "remarks", placeholder: "Additional observations…" },
              ].map(({ label, key, placeholder }) => (
                <div key={key}>
                  <label className="label">{label}</label>
                  <textarea
                    className="input h-20 resize-none"
                    placeholder={placeholder}
                    value={rpForm[key as keyof typeof rpForm]}
                    onChange={(e) => setRpForm({ ...rpForm, [key]: e.target.value })}
                    required={key === "diagnosis"}
                  />
                </div>
              ))}
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setModal(null)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={submitting} className="btn-sage flex-1">
                  {submitting ? "Saving…" : "Save Report"}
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
