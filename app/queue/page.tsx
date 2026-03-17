"use client";
import { useEffect, useState, useCallback } from "react";
import AppShell from "@/components/layout/AppShell";
import { useAuth } from "@/hooks/useAuth";
import { getDailyQueue, updateQueueStatus, safeFormat } from "@/lib/api";
import { useToast } from "@/hooks/useToast";
import Toast from "@/components/ui/Toast";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import EmptyState from "@/components/ui/EmptyState";
import { ClipboardList, RefreshCw, ChevronRight, Hash, Clock, User } from "lucide-react";
import { QueueEntry } from "@/types";
import { format } from "date-fns";

const STATUS_TRANSITIONS: Record<string, { label: string; next: string; cls: string }[]> = {
  waiting: [
    { label: "Call In", next: "in_progress", cls: "btn-primary" },
    { label: "Skip", next: "skipped", cls: "btn-secondary" },
  ],
  in_progress: [
    { label: "Mark Done", next: "done", cls: "btn-sage" },
  ],
};

const statusBadge: Record<string, string> = {
  waiting: "badge-waiting",
  in_progress: "badge-in_progress",
  done: "badge-done",
  skipped: "badge-skipped",
};

export default function QueuePage() {
  const user = useAuth(["receptionist"]);
  const { toast, showToast, hideToast } = useToast();
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [queue, setQueue] = useState<QueueEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  const fetchQueue = useCallback(() => {
    setLoading(true);
    getDailyQueue(date)
      .then((r) => setQueue(r.data))
      .catch(() => setQueue([]))
      .finally(() => setLoading(false));
  }, [date]);

  useEffect(() => { if (user) fetchQueue(); }, [user, fetchQueue]);

  const handleUpdateStatus = async (id: string, status: string) => {
    setUpdating(id);
    try {
      await updateQueueStatus(id, status);
      showToast(`Status updated to ${status.replace("_", " ")}`);
      fetchQueue();
    } catch {
      showToast("Failed to update status.", "error");
    } finally {
      setUpdating(null);
    }
  };

  const counts = {
    waiting: queue.filter((q) => q.status === "waiting").length,
    in_progress: queue.filter((q) => q.status === "in_progress").length,
    done: queue.filter((q) => q.status === "done").length,
    skipped: queue.filter((q) => q.status === "skipped").length,
  };

  return (
    <AppShell>
      {/* Header */}
      <div className="mb-6 flex items-start justify-between flex-wrap gap-4">
        <div>
          <p className="text-sm text-terracotta-400 font-medium mb-1 uppercase tracking-wide">Receptionist</p>
          <h1 className="page-title">Daily Queue</h1>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="date"
            className="input max-w-[180px]"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <button onClick={fetchQueue} className="btn-secondary flex items-center gap-2">
            <RefreshCw className="w-4 h-4" /> Refresh
          </button>
        </div>
      </div>

      {/* Stat pills */}
      <div className="flex flex-wrap gap-3 mb-7">
        {[
          { label: "Waiting", count: counts.waiting, cls: "bg-amber-100 text-amber-800 border-amber-200" },
          { label: "In Progress", count: counts.in_progress, cls: "bg-blue-100 text-blue-800 border-blue-200" },
          { label: "Done", count: counts.done, cls: "bg-sage-300/40 text-sage-600 border-sage-300/60" },
          { label: "Skipped", count: counts.skipped, cls: "bg-red-50 text-red-600 border-red-200" },
        ].map(({ label, count, cls }) => (
          <div key={label} className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium ${cls}`}>
            <span className="font-bold text-base">{count}</span>
            <span>{label}</span>
          </div>
        ))}
      </div>

      {/* Queue list */}
      {loading ? (
        <div className="flex items-center justify-center h-48"><LoadingSpinner /></div>
      ) : queue.length === 0 ? (
        <EmptyState icon={ClipboardList} title="No queue entries" description={`No appointments are queued for ${safeFormat(date, "dd MMM yyyy")}.`} />
      ) : (
        <div className="space-y-3">
          {queue.map((entry) => {
            const transitions = STATUS_TRANSITIONS[entry.status] ?? [];
            return (
              <div key={entry.id} className="card flex items-center gap-5">
                {/* Token */}
                <div className="w-12 h-12 bg-terracotta-400/10 rounded-xl flex flex-col items-center justify-center flex-shrink-0">
                  <Hash className="w-3.5 h-3.5 text-terracotta-400 mb-0.5" />
                  <span className="font-bold text-terracotta-500 text-sm">{entry.token}</span>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <User className="w-3.5 h-3.5 text-warm-700/40" />
                    <span className="font-medium text-warm-900">{entry.patient?.name ?? "Unknown"}</span>
                    <span className={statusBadge[entry.status] ?? "badge-queued"}>{entry.status.replace("_", " ")}</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-warm-700/50">
                    <Clock className="w-3 h-3" />
                    <span>{entry.timeSlot}</span>
                  </div>
                </div>

                {/* Actions */}
                {transitions.length > 0 && (
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {transitions.map(({ label, next, cls }) => (
                      <button
                        key={next}
                        onClick={() => handleUpdateStatus(entry.id, next)}
                        disabled={updating === entry.id}
                        className={`${cls} text-sm px-4 py-2`}
                      >
                        {updating === entry.id ? "…" : label}
                      </button>
                    ))}
                  </div>
                )}
                {transitions.length === 0 && entry.status !== "waiting" && (
                  <ChevronRight className="w-4 h-4 text-warm-700/20 flex-shrink-0" />
                )}
              </div>
            );
          })}
        </div>
      )}

      {toast.visible && <Toast message={toast.message} type={toast.type} onClose={hideToast} />}
    </AppShell>
  );
}
