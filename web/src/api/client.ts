const BASE_URL = "http://localhost:8080";

type ApiSuccess<T> = { success: true; data: T };
type ApiError = { success: false; code: string; message: string; timestamp: string };

export type PageResponse<T> = {
  content: T[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
};

export type Account = {
  id?: number;
  accountNumber: string;
  balance: number;
};

export type Transaction = {
  id?: number;
  type: string;
  amount: number;
  createdAt?: string;
};

function getToken() {
  return localStorage.getItem("accessToken");
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getToken();

  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
  });

  if (res.status === 401) {
    localStorage.removeItem("accessToken");
    throw new Error("로그인이 필요합니다.");
  }

  const json = (await res.json()) as ApiSuccess<T> | ApiError;

  if ("success" in json && json.success === false) {
    throw new Error(json.message || "요청 실패");
  }

  if ("success" in json && json.success === true) {
    return json.data;
  }

  return json as unknown as T;
}

export async function signup(email: string, password: string, name: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/api/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, name }),
  });

  const json = await res.json().catch(() => ({}));

  if (!res.ok) {
    const msg = json?.message || json?.error || "Signup failed";
    throw new Error(msg);
  }

  if (json?.success === false) {
    throw new Error(json?.message || "Signup failed");
  }
}

export async function login(email: string, password: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });

  const json = (await res.json()) as any;

  if (json?.success === false) {
    throw new Error(json.message || "로그인 실패");
  }

  const token = json?.accessToken ?? json?.data?.accessToken;
  if (!token) throw new Error("accessToken이 없습니다.");

  localStorage.setItem("accessToken", token);
  return token;
}

export function logout() {
  localStorage.removeItem("accessToken");
}

// =========================
// Account API
// =========================

export async function fetchAccounts(): Promise<Account[]> {
  return api<Account[]>("/api/accounts", {
    method: "GET",
  });
}

export async function fetchAccount(accountNumber: string): Promise<Account> {
  return api<Account>(`/api/accounts/${accountNumber}`, { method: "GET" });
}

export async function fetchTransactions(accountNumber: string): Promise<Transaction[]> {
  return api<Transaction[]>(`/api/accounts/${accountNumber}/transactions`, { method: "GET" });
}

export async function fetchTransactionsPaged(
  accountNumber: string,
  page = 0,
  size = 10
): Promise<PageResponse<Transaction>> {
  return api<PageResponse<Transaction>>(
    `/api/accounts/${accountNumber}/transactions/paged?page=${page}&size=${size}`,
    { method: "GET" }
  );
}

export async function deposit(accountNumber: string, amount: number): Promise<string> {
  return api<string>(
    `/api/accounts/${accountNumber}/deposit?amount=${encodeURIComponent(amount)}`,
    { method: "POST" }
  );
}

export async function withdraw(accountNumber: string, amount: number): Promise<string> {
  return api<string>(
    `/api/accounts/${accountNumber}/withdraw?amount=${encodeURIComponent(amount)}`,
    { method: "POST" }
  );
}

export async function transfer(from: string, to: string, amount: number): Promise<string> {
  const qs =
    `from=${encodeURIComponent(from)}` +
    `&to=${encodeURIComponent(to)}` +
    `&amount=${encodeURIComponent(amount)}`;

  return api<string>(`/api/accounts/transfer?${qs}`, { method: "POST" });
}