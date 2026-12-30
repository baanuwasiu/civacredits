export type Role = "operator" | "coop_admin" | "member" | "vendor";

export type CooperativeStatus = "pending" | "active" | "rejected" | "suspended";
export type MemberStatus = "pending" | "active" | "rejected" | "suspended";
export type VendorStatus = "pending" | "active" | "rejected" | "suspended";

export interface CooperativeMini {
  id: number;
  name: string;
  code: string;
  status: CooperativeStatus;
  city: string;
  state: string;
}

export interface User {
  id: number;
  email: string;
  full_name: string;
  phone: string;
  role: Role;
  is_staff: boolean;
  cooperative?: CooperativeMini;
  member?: {
    id: number;
    status: MemberStatus;
    cooperative_id: number;
    cooperative_name: string;
    cooperative_code: string;
  };
  vendor?: {
    id: number;
    status: VendorStatus;
    business_name: string;
  };
}

export interface CooperativeAdminMini {
  id: number;
  is_primary: boolean;
  created_at: string;
  user: {
    id: number;
    full_name: string;
    email: string;
    phone: string;
  };
}

export interface Cooperative {
  id: number;
  name: string;
  registration_number: string;
  code: string;
  email: string;
  phone: string;
  state: string;
  lga: string;
  city: string;
  address: string;
  status: CooperativeStatus;
  recovery_due_day: number;
  recovery_terms: string;
  agreement_reference: string;
  agreement_signed_at: string | null;
  verified_at: string | null;
  rejection_reason: string;
  created_at: string;
  updated_at: string;
  admins?: CooperativeAdminMini[];
}

export interface MemberCreditSummary {
  limit_amount: string;
  spent_amount: string;
  reserved_amount: string;
  available_amount: string;
  cycle_id: number;
}

export interface Member {
  id: number;
  full_name: string;
  email: string;
  phone: string;
  staff_id: string;
  department: string;
  employer: string;
  city: string;
  state: string;
  area: string;
  status: MemberStatus;
  approved_at: string | null;
  rejection_reason: string;
  joined_at: string;
  credit: MemberCreditSummary | null;
}

export interface CreditCycle {
  id: number;
  period_start: string;
  period_end: string;
  status: "open" | "closed";
  closed_at: string | null;
}

export interface CreditAccount {
  id: number;
  cycle: number;
  member: number;
  member_name: string;
  member_email: string;
  limit_amount: string;
  spent_amount: string;
  reserved_amount: string;
  available_amount: string;
  updated_at: string;
}

export interface MemberCreditResponse {
  member: {
    id: number;
    status: MemberStatus;
    cooperative: string;
    cooperative_code: string;
  };
  cycle: CreditCycle | null;
  account: CreditAccount | null;
  minimum_monthly_line: string;
}

export interface CoopCreditSummary {
  cycle: CreditCycle | null;
  total_limit: string;
  total_spent: string;
  total_reserved: string;
  total_available: string;
  accounts: number;
}

export interface Vendor {
  id: number;
  business_name: string;
  category: string;
  contact_name: string;
  phone: string;
  email: string;
  full_name: string;
  address: string;
  city: string;
  state: string;
  lga: string;
  bank_name: string;
  bank_account_name: string;
  bank_account_number: string;
  commission_rate: string;
  payment_terms: "month_end" | "early_payout";
  early_payout_discount: string;
  status: VendorStatus;
  verified_at: string | null;
  rejection_reason: string;
  created_at: string;
}

export interface RecentActivity {
  id: number;
  action: string;
  entity_type: string;
  entity_id: string;
  actor: string;
  created_at: string;
  metadata: Record<string, unknown>;
}

export interface OperatorOverview {
  counts: {
    cooperatives: { total: number; pending: number; active: number; rejected: number; suspended: number };
    vendors: { total: number; pending: number; active: number; rejected: number };
    members: { total: number; pending: number; active: number };
  };
  credit: {
    open_cycles: number;
    total_limit: string;
    total_spent: string;
    total_reserved: string;
    total_available: string;
  };
  pending_cooperatives: Cooperative[];
  pending_vendors: Vendor[];
  recent_activity: RecentActivity[];
}

export interface LoginResponse {
  access: string;
  refresh: string;
  user: User;
}
