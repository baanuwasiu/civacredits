import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-paper px-6 text-center">
      <img src="/brand/logo_wordmark.png" alt="CIVACredits" className="mb-10 w-48" />
      <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-teal">404</div>
      <h1 className="mt-2 font-display text-4xl text-ink">This page is not part of the loop.</h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-ink/55">
        The link may have changed. Return to the portal and sign in to your workspace.
      </p>
      <Link to="/" className="btn btn-teal mt-7">
        Back to CIVACredits
      </Link>
    </div>
  );
}
