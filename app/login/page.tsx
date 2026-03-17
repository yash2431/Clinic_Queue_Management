"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { login } from "@/lib/api";
import { saveAuth, roleHome } from "@/lib/auth";
import { Heart, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passVisible, setPassVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errMsg, setErrMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrMsg("");
    try {
      const res = await login(email, password);
      const { token, user } = res.data;
      saveAuth(token, user);
      router.replace(roleHome[user.role as keyof typeof roleHome] || "/");
    } catch (err: any) {
      setErrMsg(err?.response?.data?.message || "Oops, wrong email or password.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream-50 flex">
      {/* Left decorative panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-warm-800 flex-col justify-between p-12 relative overflow-hidden">
        {/* Decorative circles */}
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-terracotta-500/20 rounded-full" />
        <div className="absolute -bottom-32 -left-20 w-80 h-80 bg-sage-500/15 rounded-full" />
        <div className="absolute top-1/3 right-8 w-40 h-40 bg-cream-200/5 rounded-full" />

        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-terracotta-400 rounded-xl flex items-center justify-center">
              <Heart className="w-5 h-5 text-cream-50" />
            </div>
            <span className="font-display text-xl font-bold text-cream-50">ClinicCare</span>
          </div>
        </div>

        <div className="relative z-10">
          <h1 className="font-display text-4xl font-bold text-cream-50 leading-tight mb-4">
            Compassionate care,<br />
            <span className="text-terracotta-400">streamlined.</span>
          </h1>
          <p className="text-cream-200/60 text-lg leading-relaxed max-w-sm">
            A warm, unified platform for clinics, doctors, and patients — bringing everyone together.
          </p>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-4">
          {[
            { label: "Patients", value: "∞" },
            { label: "Roles", value: "4" },
            { label: "Uptime", value: "99%" },
          ].map((stat) => (
            <div key={stat.label} className="bg-warm-700/30 rounded-2xl px-4 py-4 border border-cream-200/10">
              <p className="font-display text-2xl font-bold text-cream-100">{stat.value}</p>
              <p className="text-xs text-cream-200/50 mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Right login form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-10 lg:hidden">
            <div className="w-8 h-8 bg-terracotta-400 rounded-lg flex items-center justify-center">
              <Heart className="w-4 h-4 text-cream-50" />
            </div>
            <span className="font-display text-lg font-bold text-warm-900">ClinicCare</span>
          </div>

          <h2 className="font-display text-3xl font-bold text-warm-900 mb-2">Welcome back</h2>
          <p className="text-warm-700/60 mb-8">Sign in to your clinic account</p>

          {errMsg && (
            <div className="mb-5 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
              {errMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="label">Email address</label>
              <input
                className="input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@clinic.com"
                required
              />
            </div>

            <div>
              <label className="label">Password</label>
              <div className="relative">
                <input
                  className="input pr-11"
                  type={passVisible ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setPassVisible(!passVisible)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-warm-700/40 hover:text-warm-700"
                >
                  {passVisible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={isLoading} className="btn-primary w-full text-center mt-2">
              {isLoading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="mt-8 text-xs text-warm-700/40 text-center">
            No public registration — accounts are created by your clinic admin.
          </p>
        </div>
      </div>
    </div>
  );
}
