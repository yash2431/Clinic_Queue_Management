"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/layout/AppShell";
import { useAuth } from "@/hooks/useAuth";
import { myAppointments, bookAppointment, safeFormat } from "@/lib/api";
import { useToast } from "@/hooks/useToast";
import Toast from "@/components/ui/Toast";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import EmptyState from "@/components/ui/EmptyState";
import { CalendarDays, Plus, X, ChevronRight, Clock } from "lucide-react";
import { Appointment } from "@/types";
import { format } from "date-fns";

const TIME_SLOTS = [
  "09:00-09:30", "09:30-10:00", "10:00-10:30", "10:30-11:00", "11:00-11:30", "11:30-12:00",
  "12:00-12:30", "14:00-14:30", "14:30-15:00", "15:00-15:30", "15:30-16:00", "16:00-16:30", "16:30-17:00",
];

const statusBadge: Record<string, string> = {
  queued: "badge-queued",
  waiting: "badge-waiting",
  in_progress: "badge-in_progress",
  done: "badge-done",
  skipped: "badge-skipped",
};

export default function AppointmentsPage() {
  const user = useAuth(["patient"]);
  const { toast, showToast, hideToast } = useToast();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ appointmentDate: "", timeSlot: "" });

  const fetchAppointments = () => {
    myAppointments()
      .then((r) => setAppointments(r.data))
      .finally(() => setLoading(false));
  };

  useEffect(() => { if (user) fetchAppointments(); }, [user]);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await bookAppointment(form);
      showToast("Appointment booked!");
      setShowModal(false);
      setForm({ appointmentDate: "", timeSlot: "" });
      fetchAppointments();
    } catch (err: any) {
      console.error("Booking error:", err);
      const respData = err?.response?.data;
      const msg = respData?.error || respData?.message || err.message || "Failed to book appointment.";
      const debugDetails = typeof respData === 'object' ? JSON.stringify(respData) : "";
      showToast(`${msg} ${debugDetails}`, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const today = format(new Date(), "yyyy-MM-dd");

  if (!user || loading) return (
    <AppShell><div className="flex items-center justify-center h-64"><LoadingSpinner /></div></AppShell>
  );

  const upcoming = appointments.filter((a) => a.appointmentDate >= today);
  const past = appointments.filter((a) => a.appointmentDate < today);

  return (
    <AppShell>
      <div className="mb-8 flex items-start justify-between">
        <div>
          <p className="text-sm text-terracotta-400 font-medium mb-1 uppercase tracking-wide">Patient</p>
          <h1 className="page-title">My Appointments</h1>
          <p className="text-warm-700/60">Track your visits and queue status</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Book
        </button>
      </div>

      {appointments.length === 0 ? (
        <EmptyState icon={CalendarDays} title="No appointments yet" description="Book your first appointment to get started." />
      ) : (
        <div className="space-y-8">
          {upcoming.length > 0 && (
            <section>
              <h2 className="section-title">Upcoming</h2>
              <div className="space-y-3">
                {upcoming.map((appt) => (
                  <AppointmentCard key={appt.id} appt={appt} />
                ))}
              </div>
            </section>
          )}
          {past.length > 0 && (
            <section>
              <h2 className="section-title">Past</h2>
              <div className="space-y-3">
                {past.map((appt) => (
                  <AppointmentCard key={appt.id} appt={appt} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Book Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-warm-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-warm w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-xl font-bold text-warm-900">Book Appointment</h2>
              <button onClick={() => setShowModal(false)} className="text-warm-700/40 hover:text-warm-700">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleBook} className="space-y-5">
              <div>
                <label className="label">Date</label>
                <input
                  className="input"
                  type="date"
                  min={today}
                  value={form.appointmentDate}
                  onChange={(e) => setForm({ ...form, appointmentDate: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="label">Time Slot</label>
                <div className="grid grid-cols-4 gap-2">
                  {TIME_SLOTS.map((slot) => (
                    <button
                      key={slot}
                      type="button"
                      onClick={() => setForm({ ...form, timeSlot: slot })}
                      className={`py-2 rounded-xl text-sm border transition-all ${form.timeSlot === slot
                          ? "bg-terracotta-500 text-cream-50 border-terracotta-500"
                          : "border-cream-200 text-warm-700 hover:border-terracotta-400"
                        }`}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 pt-1">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={submitting || !form.timeSlot} className="btn-primary flex-1">
                  {submitting ? "Booking…" : "Confirm"}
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

function AppointmentCard({ appt }: { appt: Appointment }) {
  return (
    <Link href={`/appointments/${appt.id}`}>
      <div className="card hover:shadow-warm transition-shadow cursor-pointer flex items-center gap-4">
        <div className="w-12 h-12 bg-terracotta-400/10 rounded-xl flex flex-col items-center justify-center flex-shrink-0">
          <CalendarDays className="w-5 h-5 text-terracotta-500" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <p className="font-medium text-warm-900">
              {safeFormat(appt.appointmentDate, "dd MMM yyyy")}
            </p>
            <span className={statusBadge[appt.status] ?? "badge-queued"}>
              {appt.status}
            </span>
          </div>
          <div className="flex items-center gap-1 text-sm text-warm-700/60">
            <Clock className="w-3.5 h-3.5" />
            <span>{appt.timeSlot}</span>
            {appt.queueToken && (
              <span className="ml-3 font-medium text-terracotta-500">Token #{appt.queueToken}</span>
            )}
          </div>
        </div>
        <ChevronRight className="w-4 h-4 text-warm-700/30 flex-shrink-0" />
      </div>
    </Link>
  );
}
