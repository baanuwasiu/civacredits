import type { CooperativeStatus, MemberStatus, VendorStatus } from "./types";

export function naira(value: string | number | null | undefined): string {
  const numeric = Number(value ?? 0);
  if (Number.isNaN(numeric)) return "₦0";
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(numeric);
}

export function dateLabel(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function monthLabel(value: string | null | undefined): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-NG", { month: "long", year: "numeric" }).format(date);
}

export function titleCase(value: string): string {
  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export function statusTone(
  status: CooperativeStatus | MemberStatus | VendorStatus,
): "warning" | "success" | "danger" | "muted" {
  switch (status) {
    case "active":
      return "success";
    case "pending":
      return "warning";
    case "rejected":
      return "danger";
    case "suspended":
      return "danger";
    default:
      return "muted";
  }
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}
