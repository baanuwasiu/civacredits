import { Eye, EyeOff, Loader2, LockKeyhole, Mail } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import { Button, Field, InlineNotice, TextInput } from "../components/ui";
import { ApiError } from "../lib/api";
import { roleHome, useAuth } from "../lib/auth";

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  if (!loading && user) {
    return <Navigate to={roleHome(user.role)} replace />;
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const signedIn = await login(email.trim(), password);
      navigate(roleHome(signedIn.role), { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Sign in failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper">
        <Loader2 className="animate-spin text-teal" />
      </div>
    );
  }

  return (
    <div className="grid min-h-screen bg-paper lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-teal-deeper px-10 py-10 text-cream lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[30rem] w-[30rem] rounded-full border border-white/10" />
        <div className="pointer-events-none absolute -bottom-52 -left-24 h-[34rem] w-[34rem] rounded-full bg-teal/30 blur-3xl" />
        <div className="relative">
          <img
            src="/brand/logo_full_light.png"
            alt="CIVACredits — Simply settled."
            className="w-56"
          />
        </div>

        <div className="relative max-w-xl">
          <div className="mb-4 text-[10px] font-semibold uppercase tracking-[0.24em] text-orange">
            Cooperative-powered commerce
          </div>
          <h1 className="font-display text-5xl leading-[0.98] xl:text-6xl">
            The credit is already there.
            <span className="mt-2 block italic text-orange">We make it spendable.</span>
          </h1>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-cream/60">
            One monthly limit. One visible balance. The cooperative owns the credit and the
            recovery. CIVA connects it to the store, local vendors and direct fulfilment.
          </p>
        </div>

        <div className="relative flex flex-wrap gap-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-cream/50">
          <span className="rounded-full border border-white/10 px-3 py-1.5">Cooperative admin</span>
          <span className="rounded-full border border-white/10 px-3 py-1.5">Member</span>
          <span className="rounded-full border border-white/10 px-3 py-1.5">Vendor</span>
          <span className="rounded-full border border-white/10 px-3 py-1.5">CIVA operator</span>
        </div>
      </section>

      <section className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-10 block lg:hidden">
            <img src="/brand/logo_wordmark.png" alt="CIVACredits" className="w-48" />
          </Link>

          <div className="mb-8">
            <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-teal">
              <span className="h-px w-5 bg-orange" />
              Welcome back
            </div>
            <h2 className="font-display text-3xl leading-tight text-ink sm:text-4xl">
              Sign in to your workspace.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink/55">
              Use the email address linked to your cooperative, membership or vendor account.
            </p>
          </div>

          {error && (
            <div className="mb-4">
              <InlineNotice tone="danger">{error}</InlineNotice>
            </div>
          )}

          <form onSubmit={onSubmit} className="space-y-4">
            <Field label="Email address" required>
              <div className="relative">
                <Mail
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/30"
                />
                <TextInput
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="pl-10"
                />
              </div>
            </Field>

            <Field label="Password" required>
              <div className="relative">
                <LockKeyhole
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/30"
                />
                <TextInput
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Your password"
                  className="pl-10 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-ink/35 transition hover:bg-ink/5 hover:text-ink"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </Field>

            <Button type="submit" variant="teal" loading={submitting} className="w-full">
              Sign in
            </Button>
          </form>

          <div className="mt-8 border-t border-ink/10 pt-6">
            <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-ink/40">
              New to CIVACredits?
            </div>
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-teal">
              <Link to="/register/cooperative" className="hover:text-orange">
                Register a cooperative
              </Link>
              <Link to="/register/member" className="hover:text-orange">
                Join as a member
              </Link>
              <Link to="/register/vendor" className="hover:text-orange">
                Register a vendor
              </Link>
            </div>
          </div>

          <p className="mt-8 text-xs leading-relaxed text-ink/35">
            CIVA operators are created internally. Contact the CIVA team if you need operator
            access.
          </p>
        </div>
      </section>
    </div>
  );
}
