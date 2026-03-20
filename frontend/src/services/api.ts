import { getOrCreateSessionId, getSessionId } from "@/lib/session";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public body?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

function apiBase(): string {
  const u = process.env.NEXT_PUBLIC_API_URL;
  if (!u) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }
  return u.replace(/\/$/, "");
}

/** Server-side catalog base (RSC); no trailing slash. */
export function serverApiBase(): string {
  const u = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL;
  if (!u) {
    throw new Error("API_URL or NEXT_PUBLIC_API_URL is not configured");
  }
  return u.replace(/\/$/, "");
}

export type ProductListItem = {
  id: string;
  name: string;
  price: string;
  image: string;
  category: string;
};

export type ProductDetail = ProductListItem & {
  description: string;
};

export type PaginatedProducts = {
  count: number;
  next: string | null;
  previous: string | null;
  results: ProductListItem[];
};

export type CartItem = {
  id: string;
  quantity: number;
  line_total: string;
  product: ProductListItem;
};

export type CartResponse = {
  items: CartItem[];
  total: string;
};

export type ProductQuery = {
  search?: string;
  category?: string;
  min_price?: string;
  max_price?: string;
  ordering?: string;
  page?: number;
  page_size?: number;
};

function buildAuthHeaders(): Record<string, string> {
  const h: Record<string, string> = {};
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem("smartrem_token");
    if (token) h["Authorization"] = `Bearer ${token}`;
  }
  const sid = getSessionId() ?? getOrCreateSessionId();
  if (sid) h["X-Session-Id"] = sid;
  return h;
}

async function parseError(res: Response): Promise<string> {
  try {
    const j = await res.json();
    if (typeof j?.detail === "string") return j.detail;
    if (Array.isArray(j?.detail)) return JSON.stringify(j.detail);
    return res.statusText;
  } catch {
    return res.statusText;
  }
}

export async function apiFetch<T>(
  path: string,
  init?: RequestInit & { skipSession?: boolean },
): Promise<T> {
  const url = `${apiBase()}${path.startsWith("/") ? path : `/${path}`}`;
  const headers: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/json",
  };
  if (!init?.skipSession) {
    Object.assign(headers, buildAuthHeaders());
  }
  if (init?.headers && typeof init.headers === "object" && !(init.headers instanceof Headers)) {
    Object.assign(headers, init.headers as Record<string, string>);
  }

  const res = await fetch(url, {
    ...init,
    headers,
  });

  if (res.status === 204) {
    return undefined as T;
  }

  if (!res.ok) {
    throw new ApiError(res.status, await parseError(res));
  }

  return res.json() as Promise<T>;
}

export function buildProductsQuery(q: ProductQuery): string {
  const p = new URLSearchParams();
  if (q.search) p.set("search", q.search);
  if (q.category) p.set("category", q.category);
  if (q.min_price) p.set("min_price", q.min_price);
  if (q.max_price) p.set("max_price", q.max_price);
  if (q.ordering) p.set("ordering", q.ordering);
  if (q.page != null) p.set("page", String(q.page));
  if (q.page_size != null) p.set("page_size", String(q.page_size));
  const s = p.toString();
  return s ? `?${s}` : "";
}

export function getProducts(q: ProductQuery): Promise<PaginatedProducts> {
  const qs = buildProductsQuery(q);
  return apiFetch<PaginatedProducts>(`/api/products/${qs}`);
}

export function getProduct(id: string): Promise<ProductDetail> {
  return apiFetch<ProductDetail>(`/api/products/${id}/`);
}

export function getCart(): Promise<CartResponse> {
  return apiFetch<CartResponse>("/api/cart/");
}

export function addCartItem(
  productId: string,
  quantity: number,
): Promise<CartResponse> {
  return apiFetch<CartResponse>("/api/cart/", {
    method: "POST",
    body: JSON.stringify({ product_id: productId, quantity: quantity }),
  });
}

export function updateCartItem(
  itemId: string,
  quantity: number,
): Promise<CartResponse> {
  return apiFetch<CartResponse>(`/api/cart/${itemId}/`, {
    method: "PUT",
    body: JSON.stringify({ quantity }),
  });
}

export function deleteCartItem(itemId: string): Promise<void> {
  return apiFetch<void>(`/api/cart/${itemId}/`, { method: "DELETE" });
}

export type TokenResponse = { access_token: string; token_type: string };

export function registerUser(
  email: string,
  password: string,
): Promise<{ id: string; email: string }> {
  return apiFetch("/api/auth/register/", {
    method: "POST",
    body: JSON.stringify({ email, password }),
    skipSession: true,
  });
}

export function loginUser(
  email: string,
  password: string,
): Promise<TokenResponse> {
  return apiFetch<TokenResponse>("/api/auth/login/", {
    method: "POST",
    body: JSON.stringify({ email, password }),
    skipSession: true,
  });
}
