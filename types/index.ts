export interface Appointment {
  id: string | number;
  appointmentDate: string;
  timeSlot: string;
  status: string;
  queueToken?: number;
  prescription?: Prescription;
  report?: Report;
}

export interface QueueEntry {
  id: string;
  token: number;
  status: "waiting" | "in_progress" | "done" | "skipped";
  patient: { id: string; name: string };
  appointmentId: string;
  timeSlot: string;
}

export interface Prescription {
  id: string | number;
  medicines: string[];
  notes?: string;
  createdAt: string;
}

export interface Report {
  id: string;
  diagnosis: string;
  tests: string;
  remarks: string;
  createdAt: string;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: string;
}
