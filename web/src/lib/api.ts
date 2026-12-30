import type {
  CreditAccount,
  CoopCreditSummary,
  Cooperative,
  LoginResponse,
  Member,
  MemberCreditResponse,
  OperatorOverview,
  User,
  Vendor,
} from "./types";

const API_ROOT = `${import.meta.env.VITE_API_URL ?? ""}/api/v1`;

const ACCESS_KEY = "civa_access";
const REFRESH_KEY = "civa_refresh";

export class ApiError extends Error {
  status: number;
  data: unknown;

  constructor(message: string, status: number, data: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

function firstError(value: unknown): string | undefined {
  if (typeof value === "string") return value;
  if (Array.isArray(value)) {
    for (const item of value) {
      const message = firstError(item);
      if (message) return message;
    }
    return undefined;
  }
  if (value && typeof value === "object") {
    for (const item of Object.values(value as Record<string, unknown>)) {
      const message = firstError(item);
      if (message) return message;
    }
  }
  return undefined;
}

function messageFromResponse(data: unknown, fallback: string): string {
  if (typeof data === "string") return data;
  const message = firstError(data);
  return message || fallback;
}

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_KEY);
}

export function setTokens(tokens: { access: string; refresh?: string }): void {
  localStorage.setItem(ACCESS_KEY, tokens.access);
  if (tokens.refresh) localStorage.setItem(REFRESH_KEY, tokens.refresh);
}

export function clearTokens(): void {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

let refreshPromise: Promise<string | null> | null = null;

async function refreshAccessToken(): Promise<string | null> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    const refresh = getRefreshToken();
    if (!refresh) return null;
    try {
      const response = await fetch(`${API_ROOT}/auth/refresh/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh }),
      });
      if (!response.ok) {
        clearTokens();
        return null;
      }
      const data = (await response.json()) as { access: string };
      setTokens({ access: data.access });
      return data.access;
    } catch {
      return null;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  skipAuth?: boolean;
  retryOnUnauthorized?: boolean;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, skipAuth = false, retryOnUnauthorized = true } = options;
  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const access = skipAuth ? null : getAccessToken();
  if (access) headers.Authorization = `Bearer ${access}`;

  let response: Response;
  try {
    response = await fetch(`${API_ROOT}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Could not reach CIVA. Check that the API is running.", 0, null);
  }

  if (response.status === 401 && !skipAuth && retryOnUnauthorized) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      return apiRequest<T>(path, { ...options, retryOnUnauthorized: false });
    }
    clearTokens();
  }

  if (response.status === 204) return undefined as T;

  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    const fallback = response.status === 500 ? "CIVA could not complete that request." : "Request failed.";
    throw new ApiError(messageFromResponse(data, fallback), response.status, data);
  }

  return data as T;
}

export async function login(email: string, password: string): Promise<LoginResponse> {
  const result = await apiRequest<LoginResponse>("/auth/login/", {
    method: "POST",
    body: { email, password },
    skipAuth: true,
  });
  setTokens({ access: result.access, refresh: result.refresh });
  return result;
}

export async function getMe(): Promise<User> {
  return apiRequest<User>("/auth/me/");
}

export function logout(): void {
  clearTokens();
}

export async function registerCooperative(payload: Record<string, unknown>): Promise<Cooperative> {
  const response = await apiRequest<{ cooperative: Cooperative }>("/cooperatives/register/", {
    method: "POST",
    body: payload,
    skipAuth: true,
  });
  return response.cooperative;
}

export async function registerMember(payload: Record<string, unknown>): Promise<Member> {
  const response = await apiRequest<{ member: Member }>("/members/register/", {
    method: "POST",
    body: payload,
    skipAuth: true,
  });
  return response.member;
}

export async function registerVendor(payload: Record<string, unknown>): Promise<Vendor> {
  const response = await apiRequest<{ vendor: Vendor }>("/vendors/register/", {
    method: "POST",
    body: payload,
    skipAuth: true,
  });
  return response.vendor;
}

export async function getOperatorOverview(): Promise<OperatorOverview> {
  return apiRequest<OperatorOverview>("/operator/overview/");
}

export async function approveCooperative(
  id: number,
  payload: { agreement_reference: string; signed_at: string; note?: string },
): Promise<Cooperative> {
  return apiRequest<Cooperative>(`/operator/cooperatives/${id}/approve/`, {
    method: "POST",
    body: payload,
  });
}

export async function rejectCooperative(id: number, reason: string): Promise<Cooperative> {
  return apiRequest<Cooperative>(`/operator/cooperatives/${id}/reject/`, {
    method: "POST",
    body: { reason },
  });
}

export async function approveVendor(id: number): Promise<Vendor> {
  return apiRequest<Vendor>(`/operator/vendors/${id}/approve/`, { method: "POST", body: {} });
}

export async function rejectVendor(id: number, reason: string): Promise<Vendor> {
  return apiRequest<Vendor>(`/operator/vendors/${id}/reject/`, {
    method: "POST",
    body: { reason },
  });
}

export async function getCoopMe(): Promise<Cooperative> {
  return apiRequest<Cooperative>("/coop/me/");
}

export async function getCoopMembers(): Promise<Member[]> {
  return apiRequest<Member[]>("/coop/members/");
}

export async function getCoopCreditSummary(): Promise<CoopCreditSummary> {
  return apiRequest<CoopCreditSummary>("/coop/credit-summary/");
}

export async function approveMember(id: number): Promise<Member> {
  return apiRequest<Member>(`/coop/members/${id}/approve/`, { method: "POST", body: {} });
}

export async function rejectMember(id: number, reason: string): Promise<Member> {
  return apiRequest<Member>(`/coop/members/${id}/reject/`, {
    method: "POST",
    body: { reason },
  });
}

export async function setMemberLimit(
  id: number,
  monthlyLimit: number,
  note = "",
): Promise<CreditAccount> {
  return apiRequest<CreditAccount>(`/coop/members/${id}/limit/`, {
    method: "POST",
    body: { monthly_limit: monthlyLimit, note },
  });
}

export async function getMemberCredit(): Promise<MemberCreditResponse> {
  return apiRequest<MemberCreditResponse>("/member/credit/");
}

export async function getVendorMe(): Promise<Vendor> {
  return apiRequest<Vendor>("/vendor/me/");
}
