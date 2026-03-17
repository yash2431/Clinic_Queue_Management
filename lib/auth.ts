import Cookies from "js-cookie";

export interface User {
  id: string;
  name: string;
  email: string;
  role: "admin" | "patient" | "receptionist" | "doctor";
  clinicId: string;
  clinicName: string;
  clinicCode: string;
}

export const saveAuth = (token: string, user: User) => {
  Cookies.set("token", token, { expires: 7 });
  Cookies.set("user", JSON.stringify(user), { expires: 7 });
};

export const clearAuth = () => {
  Cookies.remove("token");
  Cookies.remove("user");
};

export const getUser = (): User | null => {
  const raw = Cookies.get("user");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const getToken = () => Cookies.get("token") ?? null;

export const roleHome: Record<User["role"], string> = {
  admin: "/admin",
  patient: "/appointments",
  receptionist: "/queue",
  doctor: "/doctor",
};
