import type {
  AdminGalleryImage,
  AdminService,
  Appointment,
  AppointmentStatus,
  CustomerDetail,
  CustomerListItem,
  DashboardSummary,
  Paginated,
  Session,
} from "@/types/admin";
import { api } from "./api";

// One function per admin API endpoint (see docs/api.md).

const query = (params: Record<string, string | number | undefined | null>) => {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `?${text}` : "";
};

export const authApi = {
  setupStatus: () => api<{ available: boolean }>("/auth/setup-status"),
  setup: (name: string, email: string, password: string) =>
    api<{ created: true }>("/auth/setup", { method: "POST", body: { name, email, password } }),
  login: (email: string, password: string, rememberMe = false) =>
    api<Session>("/auth/login", { method: "POST", body: { email, password, rememberMe } }),
  me: () => api<Session>("/auth/me"),
  logout: () => api<{ loggedOut: boolean }>("/auth/logout", { method: "POST" }),
  logoutEverywhere: () => api<{ loggedOut: boolean }>("/auth/logout-all", { method: "POST" }),
  changePassword: (currentPassword: string, newPassword: string) =>
    api<{ passwordChanged: boolean }>("/auth/password", { method: "PATCH", body: { currentPassword, newPassword } }),
};

export const dashboardApi = {
  summary: () => api<DashboardSummary>("/admin/dashboard"),
};

export interface AppointmentFilters {
  q?: string;
  status?: AppointmentStatus | "";
  from?: string;
  to?: string;
  sort?: "newest" | "oldest" | "upcoming";
  page?: number;
  pageSize?: number;
}

export const appointmentsApi = {
  list: (filters: AppointmentFilters) => api<Paginated<Appointment>>(`/admin/appointments${query({ ...filters })}`),
  get: (id: string) => api<Appointment>(`/admin/appointments/${encodeURIComponent(id)}`),
  setStatus: (id: string, status: AppointmentStatus, adminNote?: string) =>
    api<Appointment>(`/admin/appointments/${encodeURIComponent(id)}/status`, { method: "PATCH", body: { status, adminNote } }),
  saveNote: (id: string, adminNote: string) =>
    api<Appointment>(`/admin/appointments/${encodeURIComponent(id)}`, { method: "PATCH", body: { adminNote } }),
};

export const customersApi = {
  list: (filters: { q?: string; page?: number; pageSize?: number }) =>
    api<Paginated<CustomerListItem>>(`/admin/customers${query(filters)}`),
  get: (id: string) => api<CustomerDetail>(`/admin/customers/${encodeURIComponent(id)}`),
};

export interface ServiceInput {
  name: string;
  category: string;
  description: string;
  price: number | null;
  durationMinutes: number | null;
  imageUrl: string | null;
  imageAlt: string | null;
  isActive: boolean;
  sortOrder?: number;
}

export const servicesApi = {
  list: () => api<AdminService[]>("/admin/services"),
  create: (input: ServiceInput) => api<AdminService>("/admin/services", { method: "POST", body: stripNulls(input) }),
  update: (id: string, input: Partial<ServiceInput>) =>
    api<AdminService>(`/admin/services/${encodeURIComponent(id)}`, { method: "PATCH", body: input }),
  uploadImage: (id: string, file: File) => {
    const form = new FormData();
    form.append("image", file);
    return api<AdminService>(`/admin/services/${encodeURIComponent(id)}/image`, { method: "POST", form });
  },
  remove: (id: string) => api<{ deleted: boolean }>(`/admin/services/${encodeURIComponent(id)}`, { method: "DELETE" }),
};

export interface GalleryInput {
  title: string;
  altText: string;
  description: string;
  isVisible: boolean;
  sortOrder?: number;
}

export const galleryApi = {
  list: () => api<AdminGalleryImage[]>("/admin/gallery"),
  upload: (file: File, input: GalleryInput) => {
    const form = new FormData();
    form.append("image", file);
    form.append("title", input.title);
    form.append("altText", input.altText);
    if (input.description) form.append("description", input.description);
    form.append("isVisible", String(input.isVisible));
    return api<AdminGalleryImage>("/admin/gallery", { method: "POST", form });
  },
  update: (id: string, input: Omit<Partial<GalleryInput>, "description"> & { description?: string | null }) =>
    api<AdminGalleryImage>(`/admin/gallery/${encodeURIComponent(id)}`, { method: "PATCH", body: input }),
  replaceImage: (id: string, file: File) => {
    const form = new FormData();
    form.append("image", file);
    return api<AdminGalleryImage>(`/admin/gallery/${encodeURIComponent(id)}/image`, { method: "POST", form });
  },
  remove: (id: string) => api<{ deleted: boolean }>(`/admin/gallery/${encodeURIComponent(id)}`, { method: "DELETE" }),
};

/** New services: leave out empty optional fields instead of sending null. */
function stripNulls<T extends object>(input: T): Partial<T> {
  return Object.fromEntries(Object.entries(input).filter(([, value]) => value !== null && value !== "")) as Partial<T>;
}
