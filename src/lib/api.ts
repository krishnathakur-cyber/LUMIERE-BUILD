import type {
  Product,
  Order,
  ActivityEvent,
  GiftFinderRequest,
  GiftFinderResult,
  PromptConfig,
  DashboardSummary,
} from "@/types";

const ADMIN_TOKEN_KEY = "lumiere_admin_token";

export function getAdminToken(): string | null {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setAdminToken(token: string | null) {
  if (token) localStorage.setItem(ADMIN_TOKEN_KEY, token);
  else localStorage.removeItem(ADMIN_TOKEN_KEY);
}

async function request<T>(
  url: string,
  options: RequestInit = {},
  auth = false,
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (auth) {
    const token = getAdminToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(url, { ...options, headers });
  if (res.status === 401 && auth) {
    setAdminToken(null);
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${res.status})`);
  }
  if (res.headers.get("content-type")?.includes("text/csv")) {
    return (await res.text()) as unknown as T;
  }
  return res.json();
}

// ---------- Public API ----------

export const api = {
  getProducts: () => request<Product[]>("/api/products"),

  runGiftFinder: (payload: GiftFinderRequest) =>
    request<GiftFinderResult>("/api/recommendations", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  checkout: (
    items: { productId: string; name: string; price: number }[],
    customerName?: string,
    note?: string,
  ) =>
    request<Order>("/api/orders", {
      method: "POST",
      body: JSON.stringify({ items, customerName, note }),
    }),

  logActivity: (
    type: string,
    detail: string,
    meta?: Record<string, string | number | undefined>,
  ) =>
    request<{ ok: boolean }>("/api/activity", {
      method: "POST",
      body: JSON.stringify({ type, detail, meta }),
    }).catch(() => {
      // Activity logging should never block the user's action if it fails.
    }),
};

// ---------- Admin API ----------

export const adminApi = {
  login: (email: string, password: string) =>
    request<{ token: string; email: string }>("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),

  logout: () =>
    request<{ ok: boolean }>("/api/admin/logout", { method: "POST" }, true),

  getDashboard: () =>
    request<DashboardSummary>("/api/admin/dashboard", {}, true),

  getProducts: () => request<Product[]>("/api/admin/products", {}, true),
  createProduct: (payload: Partial<Product>) =>
    request<Product>(
      "/api/admin/products",
      { method: "POST", body: JSON.stringify(payload) },
      true,
    ),
  updateProduct: (id: string, payload: Partial<Product>) =>
    request<Product>(
      `/api/admin/products/${id}`,
      { method: "PUT", body: JSON.stringify(payload) },
      true,
    ),
  deleteProduct: (id: string) =>
    request<{ ok: boolean }>(
      `/api/admin/products/${id}`,
      { method: "DELETE" },
      true,
    ),

  getOrders: () => request<Order[]>("/api/admin/orders", {}, true),
  updateOrderStatus: (id: string, status: Order["status"]) =>
    request<Order>(
      `/api/admin/orders/${id}/status`,
      { method: "PATCH", body: JSON.stringify({ status }) },
      true,
    ),

  getActivity: (filters?: { type?: string }) => {
    const params = new URLSearchParams();
    if (filters?.type) params.set("type", filters.type);
    const qs = params.toString();
    return request<ActivityEvent[]>(
      `/api/admin/activity${qs ? `?${qs}` : ""}`,
      {},
      true,
    );
  },
  exportActivityCsv: async () => {
    const csv = await request<string>(
      "/api/admin/activity/export.csv",
      {},
      true,
    );
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "lumiere-activity.csv";
    a.click();
    URL.revokeObjectURL(url);
  },

  getPrompt: () => request<PromptConfig>("/api/admin/prompts", {}, true),
  setPrompt: (systemInstruction: string) =>
    request<PromptConfig>(
      "/api/admin/prompts",
      { method: "PUT", body: JSON.stringify({ systemInstruction }) },
      true,
    ),
  testPrompt: (payload: GiftFinderRequest) =>
    request<GiftFinderResult>(
      "/api/admin/prompts/test",
      { method: "POST", body: JSON.stringify(payload) },
      true,
    ),
};
