import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  Menu,
  Phone,
  ReceiptText,
  ShieldCheck,
  Store,
  Users,
  Wallet,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";

import { CountUp, Reveal } from "../components/LandingMotion";
import "../landing.css";

const NAV_LINKS = [
  { href: "#how-it-works", label: "How it works" },
  { href: "#cooperatives", label: "Cooperatives" },
  { href: "#members", label: "For members" },
  { href: "#vendors", label: "For vendors" },
  { href: "#contact", label: "Contact" },
];

const STEPS = [
  {
    number: "01",
    title: "The cooperative sets the line.",
    copy: (
      <>
        Managers approve the member and set the monthly limit within the cooperative&apos;s
        recovery capacity. The CIVA minimum is <CountUp value={100000} prefix="₦" duration={1200} />.
      </>
    ),
  },
  {
    number: "02",
    title: "The member spends.",
    copy: "Shop the cooperative store first, verified local vendors next and CIVA direct when both cannot supply.",
  },
  {
    number: "03",
    title: "CIVA settles the order.",
    copy: "Credit locks on order. Delivery is confirmed. Every limit, order and movement is recorded in the ledger.",
  },
  {
    number: "04",
    title: "The cooperative recovers.",
    copy: "The month-end Recovery Report closes the cycle. The cooperative settles when due. CIVA does not chase individual members.",
  },
];

const PROMISES = [
  {
    icon: ShieldCheck,
    title: "Signed before commitment",
    copy: "The recovery process is agreed before any credit line is set or any order is placed.",
  },
  {
    icon: ReceiptText,
    title: "Capacity before credit",
    copy: "Limits are set within the cooperative's confirmed recovery capacity, not against a generic score.",
  },
  {
    icon: Wallet,
    title: "No member chasing",
    copy: "CIVA expects recovery when due. It does not chase individual members.",
  },
  {
    icon: Building2,
    title: "Not a lender",
    copy: "CIVA does not lend or hold member funds. The cooperative remains the lender of record.",
  },
];

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const year = new Date().getFullYear();

  return (
    <div className="lp-page min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-50 border-b border-ink/5 bg-paper/90 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1400px] items-center justify-between px-5 sm:px-8">
          <Link to="/" aria-label="CIVACredits home" onClick={() => setMenuOpen(false)}>
            <img src="/brand/logo_wordmark.png" alt="CIVACredits" className="w-40 sm:w-48" />
          </Link>

          <nav className="hidden items-center gap-7 lg:flex" aria-label="Landing navigation">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="text-[13px] font-semibold text-ink/55 transition hover:text-teal"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <Link to="/login" className="btn btn-black btn-sm sm:px-5 sm:py-2.5">
              Sign in
              <ArrowUpRight size={15} />
            </Link>
            <button
              type="button"
              className="rounded-full border border-ink/10 bg-white p-2.5 text-ink lg:hidden"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="border-t border-ink/5 bg-paper px-5 py-4 lg:hidden" aria-label="Mobile navigation">
            <div className="flex flex-col">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-ink/5 py-3 text-sm font-semibold text-ink/70 last:border-0 hover:text-teal"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </nav>
        )}
      </header>

      <main>
        {/* Hero */}
        <section className="lp-hero">
          <div className="lp-hero-panel" aria-hidden="true">
            <div className="lp-blur" />
          </div>

          <div className="relative mx-auto grid max-w-7xl gap-12 px-5 pb-14 pt-10 sm:px-8 sm:pb-20 sm:pt-14 lg:grid-cols-[1.06fr_0.94fr] lg:items-center lg:gap-3 lg:pb-20 lg:pt-16">
            <div className="relative z-10 max-w-3xl">
              <div className="mb-5 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-teal">
                <span className="h-px w-5 bg-orange" />
                Cooperative-powered commerce
                <span className="h-1 w-1 rounded-full bg-orange" />
                Abuja
              </div>

              <h1 className="font-display text-[clamp(3.3rem,7.4vw,6.5rem)] leading-[0.92] tracking-[-0.075em] text-ink">
                The credit
                <br />
                is already
                <br />
                <em className="italic text-orange">there.</em>
              </h1>

              <div className="mt-7 max-w-xl font-display text-[clamp(1.45rem,2.3vw,2rem)] italic leading-[1.12] text-teal">
                We're building the rails
                <br />
                that make it work.
              </div>

              <p className="mt-5 max-w-xl text-[15px] leading-[1.65] text-ink/60">
                CIVACredits turns salary-backed cooperative credit into a trusted monthly
                marketplace — with local fulfilment and month-end settlement built in.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link to="/login" className="btn btn-black px-6 py-3">
                  Sign in
                  <ArrowRight size={16} />
                </Link>
                <a href="#how-it-works" className="btn btn-secondary px-6 py-3">
                  See how it works
                </a>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink/45">
                <span className="inline-flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-teal" />
                  For cooperative managers, members and vendors
                </span>
                <span className="hidden h-3 w-px bg-ink/15 sm:block" />
                <span>Starting with government staff cooperatives</span>
              </div>
            </div>

            <div className="lp-hero-visual relative z-10">
              <HeroVisual />
            </div>
          </div>
        </section>

        {/* Market proof */}
        <section className="lp-stat-band text-cream">
          <div className="relative mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
            <div className="grid gap-10 lg:grid-cols-[0.84fr_1.16fr] lg:gap-16">
              <Reveal>
                <div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-orange">
                  <span className="h-px w-5 bg-orange" />
                  The market
                </div>
                <h2 className="max-w-md font-display text-[clamp(2.1rem,3.4vw,3.2rem)] leading-[0.98] tracking-[-0.045em]">
                  The market is already
                  <br />
                  <em className="italic text-orange">organised.</em>
                </h2>
                <p className="mt-5 max-w-md text-sm leading-relaxed text-cream/60">
                  Millions of Nigerians already belong to cooperatives. Their credit is approved.
                  What has been missing is a reliable place to spend it.
                </p>
              </Reveal>

              <div className="grid gap-4 sm:grid-cols-3">
                <Stat value={370} suffix="k+" label="Registered cooperative societies" />
                <Stat value={30} suffix="m+" label="Cooperative members" delay={90} />
                <Stat
                  value={1.7}
                  decimals={1}
                  prefix="₦"
                  suffix="trn"
                  label="Estimated annual cooperative turnover"
                  delay={180}
                />
              </div>
            </div>

            <Reveal delay={200}>
              <p className="mt-10 border-t border-white/10 pt-4 text-[11px] leading-relaxed text-cream/35">
                Source: Federal Ministry of Agriculture and Food Security, 10 July 2026. Figures are
                national estimates.
              </p>
            </Reveal>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-24 bg-[#fbf8f1]">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
            <Reveal className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end lg:gap-16">
              <div>
                <div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-teal">
                  <span className="h-px w-5 bg-orange" />
                  How it works
                </div>
                <h2 className="font-display text-[clamp(2.2rem,3.8vw,3.5rem)] leading-[0.98] tracking-[-0.05em] text-ink">
                  One monthly loop.
                  <br />
                  <em className="italic text-teal">Four moves.</em>
                </h2>
              </div>
              <p className="max-w-xl text-sm leading-relaxed text-ink/55 lg:justify-self-end">
                The cooperative keeps the member and the credit relationship. CIVA sits between
                that approved limit and the places it can be spent.
              </p>
            </Reveal>

            <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-ink/10 bg-ink/10 sm:grid-cols-2 xl:grid-cols-4">
              {STEPS.map((step, index) => (
                <Reveal key={step.number} className="h-full" delay={index * 90}>
                  <article className="h-full bg-white p-6 sm:p-7">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-lg italic text-orange">{step.number}</span>
                      <span className="h-px w-8 bg-orange/30" />
                    </div>
                    <h3 className="mt-8 max-w-[15rem] font-display text-2xl leading-[1.02] tracking-[-0.035em] text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-ink/55">{step.copy}</p>
                  </article>
                </Reveal>
              ))}
            </div>

            <Reveal delay={120}>
              <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                <p className="flex items-center gap-2 text-xs font-semibold text-teal">
                  <ShieldCheck size={15} />
                  No chasing. No new lending product. One clean monthly loop.
                </p>
                <Link to="/login" className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-teal transition hover:text-orange">
                  Sign in to your workspace
                  <ArrowRight size={14} />
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Roles */}
        <section className="bg-paper">
          <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
            <Reveal className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end lg:gap-16">
              <div>
                <div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-teal">
                  <span className="h-px w-5 bg-orange" />
                  Built for the loop
                </div>
                <h2 className="font-display text-[clamp(2.2rem,3.8vw,3.5rem)] leading-[0.98] tracking-[-0.05em] text-ink">
                  Three roles.
                  <br />
                  <em className="italic text-orange">One trusted cycle.</em>
                </h2>
              </div>
              <p className="max-w-xl text-sm leading-relaxed text-ink/55 lg:justify-self-end">
                The cooperative manages the member and the limit. The member spends. The vendor
                fulfils. CIVA keeps the credit, order and settlement legible.
              </p>
            </Reveal>

            <div className="mt-14 grid gap-4 xl:grid-cols-3">
              <Reveal className="h-full">
                <article
                  id="cooperatives"
                  className="scroll-mt-28 flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-teal-deeper p-7 text-cream shadow-card sm:p-8"
                >
                <RoleIcon icon={Building2} tone="dark" />
                <div className="mt-8 text-[10px] font-bold uppercase tracking-[0.2em] text-orange">
                  For cooperative managers
                </div>
                <h3 className="mt-3 max-w-xs font-display text-3xl leading-[1] tracking-[-0.04em]">
                  Control stays
                  <br />
                  with the cooperative.
                </h3>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/60">
                  Approve members, set limits you can recover and see every month-end position in
                  one report.
                </p>
                <RoleList
                  tone="dark"
                  items={[
                    "Member approval",
                    "Limits from ₦100,000",
                    "Monthly Recovery Report",
                    "No member chasing",
                  ]}
                />
                <RoleLink to="/register/cooperative" tone="dark">
                  Register your cooperative
                </RoleLink>
                </article>
              </Reveal>

              <Reveal className="h-full" delay={90}>
                <article
                  id="members"
                  className="scroll-mt-28 flex h-full flex-col rounded-[1.75rem] bg-teal p-7 text-cream shadow-card sm:p-8"
                >
                <RoleIcon icon={Users} tone="teal" />
                <div className="mt-8 text-[10px] font-bold uppercase tracking-[0.2em] text-cream/70">
                  For members
                </div>
                <h3 className="mt-3 max-w-xs font-display text-3xl leading-[1] tracking-[-0.04em] text-cream">
                  One limit.
                  <br />
                  More places to use it.
                </h3>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-cream/80">
                  Shop the cooperative store, verified local vendors and CIVA direct — all against
                  one visible monthly balance.
                </p>
                <RoleList
                  tone="teal"
                  items={[
                    "One visible balance",
                    "CIVA coupons when available",
                    "Local and direct fulfilment",
                    "No stored funds",
                  ]}
                />
                <RoleLink to="/register/member" tone="teal">Join your cooperative</RoleLink>
                </article>
              </Reveal>

              <Reveal className="h-full" delay={180}>
                <article
                  id="vendors"
                  className="scroll-mt-28 flex h-full flex-col rounded-[1.75rem] bg-orange p-7 text-ink shadow-card sm:p-8"
                >
                <RoleIcon icon={Store} tone="orange" />
                <div className="mt-8 text-[10px] font-bold uppercase tracking-[0.2em] text-ink/65">
                  For vendors
                </div>
                <h3 className="mt-3 max-w-xs font-display text-3xl leading-[1] tracking-[-0.04em] text-ink">
                  Reach members
                  <br />
                  who already have credit.
                </h3>
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink/75">
                  Join a verified local network, fulfil member orders and settle on the agreed
                  cycle.
                </p>
                <RoleList
                  tone="orange"
                  items={[
                    "Verified local demand",
                    "Month-end settlement",
                    "Early payout option",
                    "Commission only on vendor orders",
                  ]}
                />
                <RoleLink to="/register/vendor" tone="orange">Register your store</RoleLink>
                </article>
              </Reveal>
            </div>
          </div>
        </section>

        {/* Promise */}
        <section className="relative overflow-hidden bg-teal-deeper text-cream">
          <div className="pointer-events-none absolute -right-40 top-1/2 h-[34rem] w-[34rem] -translate-y-1/2 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -left-40 bottom-0 h-[26rem] w-[26rem] rounded-full bg-teal/25 blur-3xl" />
          <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 sm:py-28 lg:grid-cols-[1fr_1fr] lg:gap-20">
            <Reveal>
              <div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-orange">
                <span className="h-px w-5 bg-orange" />
                The CIVA promise
              </div>
              <h2 className="max-w-xl font-display text-[clamp(2.4rem,4.2vw,4.2rem)] leading-[0.95] tracking-[-0.055em]">
                The cooperative owns the credit.
                <br />
                <em className="italic text-orange">We make it spendable.</em>
              </h2>
              <p className="mt-6 max-w-md text-sm leading-relaxed text-cream/60">
                CIVA is not a lender and not a cooperative. It is the marketplace and settlement
                layer around cooperative-approved credit.
              </p>
              <div className="mt-8 inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs text-cream/55">
                <span className="h-1.5 w-1.5 rounded-full bg-orange" />
                Head Office: Central Business District (CBD), FCT - Abuja
              </div>
            </Reveal>

            <div className="grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 sm:grid-cols-2">
              {PROMISES.map((promise, index) => {
                const Icon = promise.icon;
                return (
                  <Reveal key={promise.title} className="h-full" delay={index * 80}>
                    <article className="h-full bg-teal-deeper p-6 sm:p-7">
                      <Icon size={19} className="text-orange" strokeWidth={1.8} />
                      <h3 className="mt-5 font-display text-xl leading-tight text-cream">{promise.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-cream/55">{promise.copy}</p>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* CTA + contact */}
        <section id="contact" className="scroll-mt-24 bg-paper">
          <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20">
            <Reveal>
            <div className="lp-cta-band relative overflow-hidden rounded-[2rem] px-6 py-10 text-cream sm:px-10 sm:py-14 lg:px-14">
              <img src="/brand/swoosh.png" alt="" className="lp-cta-swoosh" aria-hidden="true" />
              <div className="relative grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
                <div>
                  <div className="mb-3 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-orange">
                    <span className="h-px w-5 bg-orange" />
                    Ready when you are
                  </div>
                  <h2 className="max-w-2xl font-display text-[clamp(2.4rem,4.2vw,4.2rem)] leading-[0.95] tracking-[-0.055em]">
                    Ready to put the credit
                    <br />
                    <em className="italic text-orange">to work?</em>
                  </h2>
                  <p className="mt-5 max-w-lg text-sm leading-relaxed text-cream/60">
                    Sign in if your cooperative is already on CIVA, or register your cooperative
                    and we will take it from there.
                  </p>
                  <div className="mt-7 flex flex-wrap gap-3">
                    <Link to="/login" className="btn btn-black px-6 py-3">
                      Sign in
                      <ArrowRight size={16} />
                    </Link>
                    <Link
                      to="/register/cooperative"
                      className="btn border border-white/20 bg-white/5 px-6 py-3 text-cream hover:bg-white/10"
                    >
                      Register a cooperative
                    </Link>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-black/10 p-5 sm:p-6">
                  <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-cream/40">
                    Talk to CIVA
                  </div>
                  <div className="mt-4 space-y-4">
                    <ContactLine icon={Phone} label="Phone" value="+234 803 156 0865" href="tel:+2348031560865" />
                    <ContactLine
                      icon={Building2}
                      label="Head Office"
                      value="Central Business District (CBD), FCT - Abuja"
                    />
                  </div>
                  <div className="mt-5 border-t border-white/10 pt-4 text-xs leading-relaxed text-cream/40">
                    Built for well-organised cooperatives, beginning with government staff
                    societies.
                  </div>
                </div>
              </div>
            </div>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="lp-footer text-cream">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_0.6fr_0.6fr_0.8fr]">
            <div>
              <img src="/brand/logo_wordmark_light.png" alt="CIVACredits" className="w-44" />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-cream/50">
                Cooperative-powered commerce. One monthly credit, one visible balance, one
                settlement.
              </p>
              <div className="mt-5 font-display text-lg italic text-orange">Simply settled.</div>
            </div>

            <FooterColumn
              title="Platform"
              links={[
                { label: "How it works", href: "#how-it-works" },
                { label: "Cooperatives", href: "#cooperatives" },
                { label: "Members", href: "#members" },
                { label: "Vendors", href: "#vendors" },
              ]}
            />

            <FooterColumn
              title="Access"
              links={[
                { label: "Sign in", to: "/login" },
                { label: "Register a cooperative", to: "/register/cooperative" },
                { label: "Join as a member", to: "/register/member" },
                { label: "Register a vendor", to: "/register/vendor" },
              ]}
            />

            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-cream/35">
                Contact
              </div>
              <div className="mt-4 space-y-3 text-sm">
                <div className="flex items-start gap-2 text-cream/55">
                  <Building2 size={15} className="mt-0.5 shrink-0 text-orange" />
                  <span>
                    Head Office
                    <br />
                    Central Business District (CBD)
                    <br />
                    FCT - Abuja
                  </span>
                </div>
                <a
                  href="tel:+2348031560865"
                  className="flex items-center gap-2 text-cream/55 transition hover:text-cream"
                >
                  <Phone size={15} className="shrink-0 text-orange" />
                  +234 803 156 0865
                </a>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-5 text-[11px] text-cream/35 sm:flex-row sm:items-center sm:justify-between">
            <span>© {year} CIVACredits. All rights reserved.</span>
            <span>Cooperative credit, simply settled.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function HeroVisual() {
  return (
    <div className="lp-stage" aria-label="Illustrative CIVACredits monthly credit and Recovery Report">
      <div className="lp-halo" aria-hidden="true" />

      <div className="lp-report">
        <div className="lp-report-top">
          <span>Cooperative view</span>
          <span className="lp-dot" />
        </div>
        <div className="lp-report-title">
          Recovery
          <br />
          Report
        </div>
        <div className="lp-report-meta">Monthly</div>
        <div className="lp-report-bars">
          <div className="lp-report-row">
            <span>Limits</span>
            <div className="lp-report-track">
              <i style={{ width: "72%" }} />
            </div>
          </div>
          <div className="lp-report-row">
            <span>Spend</span>
            <div className="lp-report-track">
              <i style={{ width: "91%" }} />
            </div>
          </div>
          <div className="lp-report-row">
            <span>Recover</span>
            <div className="lp-report-track">
              <i style={{ width: "64%" }} />
            </div>
          </div>
        </div>
        <div className="lp-report-foot">
          Cooperative recovery
          <br />
          closes the loop.
        </div>
      </div>

      <div className="lp-credit">
        <div className="lp-credit-top">
          <img src="/brand/logo_wordmark_light.png" alt="CIVACredits" />
          <span className="lp-chip" />
        </div>
        <div className="lp-credit-label">Monthly credit</div>
        <CountUp value={500000} prefix="₦" duration={1600} className="lp-credit-amount" />
        <div className="lp-credit-note">Approved by your cooperative</div>
        <div className="lp-credit-divider" />
        <div className="lp-credit-row">
          <span>Shop</span>
          <b>Cooperative store + local vendors</b>
        </div>
        <div className="lp-credit-row">
          <span>Pay</span>
          <b>Credit locked on order</b>
        </div>
        <div className="lp-credit-row">
          <span>Settle</span>
          <b>Month-end settlement</b>
        </div>
        <div className="lp-credit-bottom">
          <span className="lp-credit-dot" />
          Simply settled.
        </div>
      </div>

      <img src="/brand/swoosh.png" alt="" className="lp-swoosh" aria-hidden="true" />
      <div className="lp-stage-caption">Illustrative product view</div>
    </div>
  );
}

function Stat({
  value,
  label,
  prefix = "",
  suffix = "",
  decimals = 0,
  delay = 0,
}: {
  value: number;
  label: string;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  delay?: number;
}) {
  const formatter = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  return (
    <Reveal
      className="h-full rounded-2xl border border-white/10 bg-white/[0.035] p-5"
      delay={delay}
    >
      <div className="font-display text-[clamp(2.2rem,4vw,3.4rem)] leading-none tracking-[-0.06em] text-orange tabular-nums">
        {prefix}
        {formatter.format(value)}
        {suffix}
      </div>
      <div className="mt-3 max-w-[11rem] text-xs leading-relaxed text-cream/55">{label}</div>
    </Reveal>
  );
}

type RoleTone = "dark" | "teal" | "orange";

function RoleIcon({ icon: Icon, tone }: { icon: LucideIcon; tone: RoleTone }) {
  const styles: Record<RoleTone, string> = {
    dark: "bg-orange text-ink",
    teal: "bg-cream text-teal",
    orange: "bg-ink text-orange",
  };
  return (
    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${styles[tone]}`}>
      <Icon size={21} strokeWidth={1.8} />
    </div>
  );
}

function RoleList({ items, tone }: { items: string[]; tone: RoleTone }) {
  const text = tone === "orange" ? "text-ink/75" : tone === "teal" ? "text-cream/80" : "text-cream/70";
  const check = tone === "orange" ? "text-ink" : "text-orange";
  return (
    <ul className="mt-6 space-y-2.5">
      {items.map((item) => (
        <li
          key={item}
          className={`flex items-start gap-2 text-sm leading-snug ${text}`}
        >
          <Check size={15} className={`mt-0.5 shrink-0 ${check}`} />
          {item}
        </li>
      ))}
    </ul>
  );
}

function RoleLink({
  to,
  children,
  tone,
}: {
  to: string;
  children: ReactNode;
  tone: RoleTone;
}) {
  const styles: Record<RoleTone, string> = {
    dark: "text-orange hover:text-orange-soft",
    teal: "text-cream hover:text-orange-soft",
    orange: "text-ink hover:text-ink/70",
  };
  return (
    <Link
      to={to}
      className={`mt-auto inline-flex items-center gap-2 pt-8 text-xs font-bold uppercase tracking-[0.12em] transition ${styles[tone]}`}
    >
      {children}
      <ArrowRight size={14} />
    </Link>
  );
}

function ContactLine({
  icon: Icon,
  label,
  value,
  href,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  href?: string;
}) {
  const content = (
    <>
      <Icon size={15} className="mt-0.5 shrink-0 text-orange" />
      <span>
        <span className="block text-[10px] font-bold uppercase tracking-[0.15em] text-cream/35">
          {label}
        </span>
        <span className="mt-1 block text-sm font-medium text-cream/85">{value}</span>
      </span>
    </>
  );

  return href ? (
    <a href={href} className="flex items-start gap-2.5 transition hover:opacity-80">
      {content}
    </a>
  ) : (
    <div className="flex items-start gap-2.5">{content}</div>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: Array<{ label: string; href?: string; to?: string }>;
}) {
  return (
    <div>
      <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-cream/35">{title}</div>
      <div className="mt-4 space-y-2.5">
        {links.map((link) =>
          link.to ? (
            <Link
              key={link.label}
              to={link.to}
              className="block text-sm text-cream/55 transition hover:text-cream"
            >
              {link.label}
            </Link>
          ) : (
            <a
              key={link.label}
              href={link.href}
              className="block text-sm text-cream/55 transition hover:text-cream"
            >
              {link.label}
            </a>
          ),
        )}
      </div>
    </div>
  );
}
