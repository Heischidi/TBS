"use client";

import { useState, Suspense } from "react";
import { signIn, signOut, useSession } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Eye, EyeOff, Lock, Mail, Loader2 } from "lucide-react";

function AdminLoginForm() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(
    searchParams.get("error") === "unauthorized"
      ? "That account does not have admin access. Sign in with an admin account."
      : ""
  );

  const signedInCustomerEmail =
    session?.user &&
    session.user.role !== "ADMIN" &&
    session.user.role !== "SUPER_ADMIN"
      ? session.user.email
      : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await signIn("credentials", {
        email: email.trim(),
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Invalid email or password");
        setLoading(false);
        return;
      }

      const sessionRes = await fetch("/api/auth/session", { cache: "no-store" });
      const sessionData = await sessionRes.json().catch(() => null);
      const role = sessionData?.user?.role;

      if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
        await signOut({ redirect: false });
        setError("This account does not have admin permissions. Please use an admin account.");
        setLoading(false);
        return;
      }

      window.location.assign("/admin/dashboard");
    } catch {
      setError("Sign in failed. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      {/* Background */}
      <div className="absolute inset-0 bg-linear-to-br from-black via-surface-2 to-neon-pink/5 pointer-events-none" />
      <div className="absolute top-20 right-20 w-72 h-72 bg-brand-pink/5 rounded-full blur-3xl pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative z-10 w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-10">
          <h1 className="font-brand text-5xl text-white tracking-widest">TBS</h1>
          <p className="text-text-muted text-xs uppercase tracking-[0.4em] mt-2">Admin Portal</p>
        </div>

        {/* Card */}
        <div className="glass rounded-sm p-8">
          <h2 className="font-display text-2xl text-white tracking-wider mb-8">SIGN IN</h2>

          {signedInCustomerEmail && !error && (
            <div className="bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs px-4 py-3 mb-6 rounded-sm">
              Signed in on storefront as {signedInCustomerEmail}. Enter admin credentials below to switch to the Admin Panel.
            </div>
          )}

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm px-4 py-3 mb-6 rounded-sm"
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-xs uppercase tracking-wider text-text-secondary block mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="admin@tbs.com"
                  className="w-full input-dark pl-9 pr-4 py-3 text-sm"
                  id="admin-email"
                />
              </div>
            </div>

            <div>
              <label className="text-xs uppercase tracking-wider text-text-secondary block mb-2">
                Password
              </label>
              <div className="relative">
                <Lock size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  className="w-full input-dark pl-9 pr-10 py-3 text-sm"
                  id="admin-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-white transition-colors"
                >
                  {showPass ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-pink text-white py-3.5 font-medium uppercase tracking-widest text-sm hover:bg-brand-pink/80 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 mt-2"
              id="admin-login-btn"
            >
              {loading ? (
                <><Loader2 size={16} className="animate-spin" /> Signing in...</>
              ) : (
                "Sign In"
              )}
            </button>
          </form>
        </div>

        <p className="text-text-muted text-xs text-center mt-6">
          Unauthorized access is prohibited and monitored.
        </p>
      </motion.div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-black" />}>
      <AdminLoginForm />
    </Suspense>
  );
}
