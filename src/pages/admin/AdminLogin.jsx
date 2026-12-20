import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, Lock, Loader2, AlertCircle } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { isApiConfigured } from "../../services/api";
import PageMeta from "../../components/layout/PageMeta";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateLoginForm({ email, password }) {
  const nextErrors = {};
  const trimmedEmail = email.trim();

  if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
    nextErrors.email = "Enter a valid email address";
  }
  if (!password || password.length < 6) {
    nextErrors.password = "Password must be at least 6 characters";
  }
  return nextErrors;
}

export default function AdminLogin() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const apiReady = isApiConfigured();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/admin", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const onSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateLoginForm({ email, password });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      toast.success("Welcome back to Admin CMS");
      navigate("/admin", { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <PageMeta title="Admin Login" path="/admin/login" noindex />
      <div className="dot-grid-bg flex min-h-screen items-center justify-center bg-[#0a0a0a] pt-[calc(3rem+env(safe-area-inset-top,0px))] pr-[max(1rem,env(safe-area-inset-right,0px))] pb-[calc(3rem+env(safe-area-inset-bottom,0px))] pl-[max(1rem,env(safe-area-inset-left,0px))]">
        <div className="studio-panel w-full max-w-md p-7 sm:p-9">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2 font-mono-code text-xs tracking-[0.22em] text-[#EAE4D5] uppercase">
              <span className="h-2 w-2 rounded-full bg-[#E8470A]" />
              NARESH.DEV // CMS
            </div>
            <Link
              to="/"
              className="font-mono-code inline-flex items-center gap-1 text-[11px] text-[#EAE4D5]/70 uppercase hover:text-[#E8470A]"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Portfolio
            </Link>
          </div>

          <div className="mt-6">
            <h1 className="font-display text-4xl font-black text-[#EAE4D5]">
              ADMIN <span className="text-[#E8470A]">ACCESS</span>
            </h1>
            <p className="mt-1.5 text-sm text-[#EAE4D5]/65">
              Sign in to manage projects, certificates, Dev Log posts, and
              resume settings.
            </p>
          </div>

          {!apiReady && (
            <div className="mt-5 flex items-start gap-2.5 border border-amber-500/40 bg-amber-500/10 p-3.5 text-xs text-amber-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <div>
                <strong>API URL not configured.</strong> Set{" "}
                <code className="font-mono-code">VITE_API_URL</code> in your{" "}
                <code className="font-mono-code">.env</code> file and start{" "}
                <code className="font-mono-code">server/</code> to log in.
              </div>
            </div>
          )}

          <form onSubmit={onSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="font-mono-code mb-1.5 block text-[11px] text-[#EAE4D5]/75 uppercase"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email)
                    setErrors((prev) => ({ ...prev, email: "" }));
                }}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? "admin-email-error" : undefined
                }
                className="w-full border border-white/15 bg-white/[0.02] px-3.5 py-2.5 text-sm text-[#EAE4D5] outline-none transition focus:border-[#E8470A]"
              />
              {errors.email && (
                <p
                  id="admin-email-error"
                  role="alert"
                  className="mt-1 text-xs text-rose-400"
                >
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="font-mono-code mb-1.5 block text-[11px] text-[#EAE4D5]/75 uppercase"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) {
                    setErrors((prev) => ({ ...prev, password: "" }));
                  }
                }}
                aria-invalid={Boolean(errors.password)}
                aria-describedby={
                  errors.password ? "admin-password-error" : undefined
                }
                className="w-full border border-white/15 bg-white/[0.02] px-3.5 py-2.5 text-sm text-[#EAE4D5] outline-none transition focus:border-[#E8470A]"
              />
              {errors.password && (
                <p
                  id="admin-password-error"
                  role="alert"
                  className="mt-1 text-xs text-rose-400"
                >
                  {errors.password}
                </p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !apiReady}
              className="font-mono-code inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#c83a06] px-5 py-3 text-xs font-semibold tracking-[0.18em] text-white uppercase transition hover:bg-[#a83004] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing In...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" />
                  Sign In to CMS
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
