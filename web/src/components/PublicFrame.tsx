import { ArrowLeft, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";

export function PublicFrame({
  title,
  description,
  children,
  backTo = "/login",
  backLabel = "Back to sign in",
  eyebrow = "CIVACredits onboarding",
}: {
  title: string;
  description: string;
  children: ReactNode;
  backTo?: string;
  backLabel?: string;
  eyebrow?: string;
}) {
  return (
    <div className="min-h-screen bg-paper">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5 sm:px-8">
        <Link to="/login" aria-label="CIVACredits home">
          <img src="/brand/logo_wordmark.png" alt="CIVACredits" className="w-44" />
        </Link>
        <Link
          to={backTo}
          className="inline-flex items-center gap-2 text-xs font-semibold text-ink/60 transition hover:text-teal"
        >
          <ArrowLeft size={14} />
          {backLabel}
        </Link>
      </header>

      <main className="mx-auto max-w-3xl px-5 pb-16 pt-6 sm:px-8 sm:pt-10">
        <div className="mb-8">
          <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-teal">
            <span className="h-px w-5 bg-orange" />
            {eyebrow}
          </div>
          <h1 className="max-w-2xl font-display text-3xl leading-[1.08] text-ink sm:text-5xl">
            {title}
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink/60">{description}</p>
        </div>
        {children}
        <div className="mt-8 flex items-start gap-2 text-xs leading-relaxed text-ink/45">
          <ShieldCheck size={15} className="mt-0.5 shrink-0 text-teal" />
          CIVACredits does not hold member funds. Cooperative-approved credit is a monthly
          purchasing limit, not stored value.
        </div>
      </main>
    </div>
  );
}

export function SuccessPanel({
  title,
  message,
  detail,
}: {
  title: string;
  message: string;
  detail?: string;
}) {
  return (
    <div className="card overflow-hidden">
      <div className="h-1.5 bg-orange" />
      <div className="p-6 sm:p-8">
        <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-full bg-teal-soft text-teal">
          <ShieldCheck size={22} />
        </div>
        <h2 className="font-display text-2xl text-ink">{title}</h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink/60">{message}</p>
        {detail && <p className="mt-3 text-sm font-medium text-teal">{detail}</p>}
        <div className="mt-7 flex flex-wrap gap-3">
          <Link to="/login" className="btn btn-teal">
            Go to sign in
          </Link>
          <Link to="/" className="btn btn-secondary">
            Back to the portal
          </Link>
        </div>
      </div>
    </div>
  );
}
