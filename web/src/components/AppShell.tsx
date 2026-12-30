import { useQueryClient } from "@tanstack/react-query";
import {
  Building2,
  LayoutDashboard,
  LogOut,
  Menu,
  Store,
  Wallet,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";

import { roleLabel, useAuth } from "../lib/auth";
import type { Role } from "../lib/types";

interface NavItem {
  label: string;
  hint: string;
  to: string;
  icon: LucideIcon;
}

const NAV: Record<Role, NavItem[]> = {
  operator: [
    { label: "Overview", hint: "Verification queue", to: "/app/operator", icon: LayoutDashboard },
  ],
  coop_admin: [
    { label: "Cooperative", hint: "Members and credit", to: "/app/cooperative", icon: Building2 },
  ],
  member: [
    { label: "My credit", hint: "Monthly balance", to: "/app/member", icon: Wallet },
  ],
  vendor: [
    { label: "My store", hint: "Storefront profile", to: "/app/vendor", icon: Store },
  ],
};

export default function AppShell() {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  if (!user) return null;

  const items = NAV[user.role];

  function signOut() {
    queryClient.clear();
    logout();
    navigate("/login", { replace: true });
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between px-6 pt-7">
        <div>
          <img src="/brand/logo_wordmark_light.png" alt="CIVACredits" className="w-44" />
          <div className="mt-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-cream/35">
            Cooperative commerce
          </div>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-full p-2 text-cream/60 transition hover:bg-white/10 hover:text-cream lg:hidden"
          aria-label="Close navigation"
        >
          <X size={18} />
        </button>
      </div>

      <div className="mt-8 px-4">
        <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-cream/40">
            <span className="h-1.5 w-1.5 rounded-full bg-orange" />
            Signed in as
          </div>
          <div className="mt-2 truncate text-sm font-semibold text-cream">{user.full_name}</div>
          <div className="mt-0.5 truncate text-xs text-cream/45">{roleLabel(user.role)}</div>
        </div>
      </div>

      <nav className="mt-8 flex-1 space-y-1.5 px-4" aria-label="Main navigation">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end
              className={({ isActive }) =>
                [
                  "group flex items-center gap-3 rounded-xl px-3.5 py-3 transition",
                  isActive
                    ? "bg-cream text-ink shadow-lg shadow-black/10"
                    : "text-cream/65 hover:bg-white/5 hover:text-cream",
                ].join(" ")
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={[
                      "flex h-9 w-9 items-center justify-center rounded-lg",
                      isActive ? "bg-orange text-ink" : "bg-white/5 text-cream/60 group-hover:text-cream",
                    ].join(" ")}
                  >
                    <Icon size={18} strokeWidth={1.9} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold">{item.label}</span>
                    <span className={isActive ? "block text-[11px] text-ink/45" : "block text-[11px] text-cream/35"}>
                      {item.hint}
                    </span>
                  </span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="px-4 pb-4">
        <button
          type="button"
          onClick={signOut}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-semibold text-cream/60 transition hover:bg-white/5 hover:text-cream"
        >
          <LogOut size={18} strokeWidth={1.9} />
          Sign out
        </button>
        <div className="mt-3 border-t border-white/10 px-3 pt-3 text-[10px] uppercase tracking-[0.16em] text-cream/25">
          Phase 1 · Identity &amp; credit foundation
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-paper lg:flex">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 bg-teal-deeper lg:block">
        {sidebar}
      </aside>

      {mobileOpen && (
        <>
          <button
            type="button"
            aria-label="Close navigation"
            className="fixed inset-0 z-40 bg-ink/60 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 bg-teal-deeper shadow-2xl lg:hidden">
            {sidebar}
          </aside>
        </>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:ml-72">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-ink/10 bg-paper/90 px-4 py-3 backdrop-blur sm:px-6 lg:hidden">
          <img src="/brand/logo_wordmark.png" alt="CIVACredits" className="w-36" />
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-xl border border-ink/10 bg-white p-2.5 text-ink"
            aria-label="Open navigation"
          >
            <Menu size={19} />
          </button>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
