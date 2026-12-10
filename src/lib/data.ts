import "server-only";
import { cache } from "react";
import { BackendError, adminGet, adminGetOrNull, publicGet, publicGetOrNull, request } from "./api";
import type { SiteContent } from "./content-schema";
import type { Category, CategoryRef, Product } from "@/types";

// ---------------------------------------------------------------------------
// Storefront
// ---------------------------------------------------------------------------

/** Cached per request: the layout, page and metadata all need it. */
export const getSiteContent = cache(() => publicGet<SiteContent>("/api/content"));

export type ProductSort = "featured" | "newest" | "price_asc" | "price_desc" | "name";
export const PRODUCT_SORTS: ProductSort[] = ["featured", "newest", "price_asc", "price_desc", "name"];

export interface ProductQuery {
  categorySlug?: string;
  q?: string;
  sort?: ProductSort;
  onSale?: boolean;
  featured?: boolean;
  limit?: number;
}

/** Published products. */
export function listProducts(query: ProductQuery = {}) {
  const p = new URLSearchParams();
  if (query.categorySlug) p.set("category", query.categorySlug);
  if (query.q) p.set("q", query.q);
  if (query.sort) p.set("sort", query.sort);
  if (query.onSale) p.set("sale", "1");
  if (query.featured) p.set("featured", "1");
  if (query.limit) p.set("limit", String(query.limit));
  const qs = p.toString();
  return publicGet<Product[]>(`/api/products${qs ? `?${qs}` : ""}`);
}

export const getPublishedProduct = cache((slugOrId: string) =>
  publicGetOrNull<Product>(`/api/products/${encodeURIComponent(slugOrId)}`),
);

export function listCategories(opts: { nav?: boolean; home?: boolean } = {}) {
  const p = new URLSearchParams();
  if (opts.nav) p.set("nav", "1");
  if (opts.home) p.set("home", "1");
  const qs = p.toString();
  return publicGet<Category[]>(`/api/categories${qs ? `?${qs}` : ""}`);
}

export const getCategory = cache((slug: string) => publicGetOrNull<Category>(`/api/categories/${encodeURIComponent(slug)}`));

// ---------------------------------------------------------------------------
// Admin (requests carry the admin's session cookie)
// ---------------------------------------------------------------------------

export interface CurrentAdmin {
  id: string;
  username: string;
  displayName: string;
  passwordChangedAt: string | null;
}

/** The signed-in admin; redirects to the login page when signed out. */
export const getCurrentAdmin = cache(() => adminGet<CurrentAdmin>("/api/admin/me"));

/** The signed-in admin, or null (no redirect). */
export async function findCurrentAdmin(): Promise<CurrentAdmin | null> {
  try {
    return await request<CurrentAdmin>("/api/admin/me", { admin: true });
  } catch (err) {
    if (err instanceof BackendError && err.status === 401) return null;
    throw err;
  }
}

export interface WhatsAppStatus {
  provider: "meta" | "twilio" | null;
  usesTemplate: boolean;
  templateName: string | null;
  number: string;
  enabled: boolean;
  ready: boolean;
}

export interface OrderFeed {
  unseen: {
    id: string;
    orderNumber: string;
    customerName: string;
    phone: string;
    city: string;
    totalCents: number;
    createdAt: string;
    items: { name: string; quantity: number }[];
  }[];
  unseenCount: number;
  pendingCount: number;
  whatsappFailed: number;
}

export const getOrderFeed = () => adminGet<OrderFeed>("/api/admin/notifications");

export interface Dashboard {
  days: number;
  whatsapp: WhatsAppStatus;
  revenueCents: number;
  orderCount: number;
  pending: number;
  productCount: number;
  publishedCount: number;
  outOfStock: { id: string; name: string }[];
  subscribers: number;
  recentOrders: { id: string; orderNumber: string; customerName: string; createdAt: string; status: string; totalCents: number }[];
  recentWindow: { createdAt: string; totalCents: number }[];
  topItems: { name: string; quantity: number }[];
}

export const getDashboard = () => adminGet<Dashboard>("/api/admin/dashboard");

export interface OrderListItem {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  city: string;
  createdAt: string;
  status: string;
  whatsappStatus: string;
  totalCents: number;
  seenAt: string | null;
  items: { name: string; quantity: number }[];
}

export interface OrderList {
  orders: OrderListItem[];
  total: number;
  page: number;
  pages: number;
  counts: Record<string, number>;
  all: number;
  unseenCount: number;
}

export function listOrders(query: { status?: string; q?: string; page?: number; view?: string }) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) if (v) p.set(k, String(v));
  const qs = p.toString();
  return adminGet<OrderList>(`/api/admin/orders${qs ? `?${qs}` : ""}`);
}

export interface OrderDetail {
  id: string;
  orderNumber: string;
  status: string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  notes: string;
  paymentMethod: string;
  subtotalCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  seenAt: string | null;
  whatsappStatus: string;
  whatsappAttempts: number;
  whatsappError: string;
  whatsappSentAt: string | null;
  createdAt: string;
  items: {
    id: string;
    productId: string | null;
    product: { id: string } | null;
    name: string;
    image: string;
    unitPriceCents: number;
    quantity: number;
    size: string;
    color: string;
  }[];
  events: { id: string; type: string; message: string; createdAt: string }[];
}

/** Opening an order in the admin panel also clears its "new order" alert. */
export const getOrderAndMarkSeen = (id: string) =>
  adminGetOrNull<OrderDetail>(`/api/admin/orders/${encodeURIComponent(id)}?markSeen=1`);

export interface DeliveryLogEntry {
  id: string;
  orderNumber: string;
  customerName: string;
  createdAt: string;
  whatsappStatus: string;
  whatsappError: string;
  whatsappAttempts: number;
}

export const getWhatsAppStatus = () => adminGet<WhatsAppStatus>("/api/admin/notifications/settings");
export const getDeliveryLog = () => adminGet<DeliveryLogEntry[]>("/api/admin/notifications/log");

export const listAdminProducts = () => adminGet<Product[]>("/api/admin/products");
export const getAdminProduct = (id: string) => adminGetOrNull<Product>(`/api/admin/products/${encodeURIComponent(id)}`);

/** All categories with their product counts (published or not). */
export const listAdminCategories = () => adminGet<Category[]>("/api/admin/categories");

export async function listCategoryRefs(): Promise<CategoryRef[]> {
  const categories = await listAdminCategories();
  return categories.map(({ id, name, slug }) => ({ id, name, slug }));
}

export const getAdminSiteContent = () => adminGet<SiteContent>("/api/admin/content");

export const listSubscribers = () => adminGet<{ id: string; email: string; createdAt: string }[]>("/api/admin/subscribers");
