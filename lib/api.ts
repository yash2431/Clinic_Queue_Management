import axios from "axios";
import Cookies from "js-cookie";
import { format } from "date-fns";

const BASE_URL = "https://cmsback.sampaarsh.cloud";

export const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use((config) => {
  const token = Cookies.get("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  console.log(`[API REQUEST] ${config.method?.toUpperCase()} ${config.url}`, config.data);
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error("[API ERROR RESPONSE]", err.response?.data);
    return Promise.reject(err);
  }
);

export function safeFormat(dateStr: string | undefined | null, formatStr: string, fallback: string = "—") {
  if (!dateStr) return fallback;
  try {
    const d = new Date(dateStr.includes('T') ? dateStr : dateStr + "T00:00:00");
    if (isNaN(d.getTime())) return fallback;
    return format(d, formatStr);
  } catch (e) {
    return fallback;
  }
}

// --- Auth ---
export const login = (email: string, password: string) =>
  api.post("/auth/login", { email, password });

// Admin endpoints
export const getClinicInfo = () => api.get("/admin/clinic");
export const listUsers = () => api.get("/admin/users");
export const createUser = (data: {
  name: string;
  email: string;
  password: string;
  role: string;
}) => api.post("/admin/users", data);

// Appointments & scheduling
export const bookAppointment = (data: { appointmentDate: string; timeSlot: string }) =>
  api.post("/appointments", data);
export const myAppointments = () => api.get("/appointments/my");
export const appointmentDetails = (id: string) =>
  api.get(`/appointments/${id}`);

// Receptionist queue endpoints
export const getDailyQueue = (date: string) =>
  api.get("/queue", { params: { date } });
export const updateQueueStatus = (id: string, status: string) =>
  api.patch(`/queue/${id}`, { status });

// Doctor specific
export const getDoctorQueue = () => api.get("/doctor/queue");
export const addPrescription = (
  appointmentId: string | number,
  data: { medicines: string[]; notes: string }
) => api.post(`/prescriptions/${appointmentId}`, data);
export const addReport = (
  appointmentId: string | number,
  data: { diagnosis: string; tests: string; remarks: string }
) => api.post(`/reports/${appointmentId}`, data);

// Patient stuff
export const myPrescriptions = () => api.get("/prescriptions/my");
export const myReports = () => api.get("/reports/my");
