import type {
  AdminAccount,
  AdminGalleryImage,
  AdminReview,
  AdminRole,
  AdminService,
  ReviewSettings,
  Appointment,
  AppointmentStatus,
  CustomerDetail,
  CustomerListItem,
  DashboardSummary,
  Paginated,
  Session,
} from "@/types/admin";
import { api, ApiError } from "./api";

// One function per admin API endpoint (see docs/api.md).

interface UploadSignature {
  uploadUrl: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  allowedFormats: string;
}

/**
 * Uploads one photo straight to Cloudinary, using a signed permission from our server.
 * The photo never passes through the website's server (so large photos are fine).
 * Returns the photo's Cloudinary ID, which the server then checks and saves.
 */
async function uploadPhoto(file: File, purpose: "services" | "gallery"): Promise<string> {
  const signed = await api<UploadSignature>("/admin/uploads/signature", { method: "POST", body: { purpose } });

  const form = new FormData();
  form.append("file", file);
  form.append("api_key", signed.apiKey);
  form.append("timestamp", String(signed.timestamp));
  form.append("signature", signed.signature);
  form.append("folder", signed.folder);
  form.append("allowed_formats", signed.allowedFormats);
  form.append("unique_filename", "true");
  form.append("overwrite", "false");

  let response: Response;
  try {
    response = await fetch(signed.uploadUrl, { method: "POST", body: form });
  } catch {
    throw new ApiError(0, "The photo could not be uploaded. Check your internet connection and try again.", { image: ["The photo could not be uploaded."] });
  }
  const json = (await response.json().catch(() => null)) as { public_id?: string; error?: { message?: string } } | null;
  if (!response.ok || !json?.public_id) {
    const message = json?.error?.message ?? "The photo could not be uploaded. Please try again.";
    throw new ApiError(response.status, message, { image: [message] });
  }
  return json.public_id;
}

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
  create: (input: NewAppointmentInput) => api<Appointment>("/admin/appointments", { method: "POST", body: input }),
  update: (id: string, input: AppointmentUpdateInput) =>
    api<Appointment>(`/admin/appointments/${encodeURIComponent(id)}`, { method: "PATCH", body: input }),
  remove: (id: string) => api<{ deleted: boolean }>(`/admin/appointments/${encodeURIComponent(id)}`, { method: "DELETE" }),
};

export interface NewAppointmentInput {
  name: string;
  phone: string;
  email?: string | null;
  serviceId: string;
  date: string;
  time: string;
  notes?: string;
  adminNote?: string;
  status?: AppointmentStatus;
}

export interface AppointmentUpdateInput {
  serviceId?: string;
  date?: string;
  time?: string;
  notes?: string | null;
  adminNote?: string | null;
}

export interface CustomerInput {
  name: string;
  phone: string;
  email: string | null;
  notes: string | null;
}

export const customersApi = {
  list: (filters: { q?: string; page?: number; pageSize?: number }) =>
    api<Paginated<CustomerListItem>>(`/admin/customers${query(filters)}`),
  get: (id: string) => api<CustomerDetail>(`/admin/customers/${encodeURIComponent(id)}`),
  create: (input: CustomerInput) => api<CustomerDetail>("/admin/customers", { method: "POST", body: input }),
  update: (id: string, input: Partial<CustomerInput>) =>
    api<CustomerDetail>(`/admin/customers/${encodeURIComponent(id)}`, { method: "PATCH", body: input }),
  remove: (id: string) =>
    api<{ deleted: boolean; appointmentsDeleted: number }>(`/admin/customers/${encodeURIComponent(id)}`, { method: "DELETE" }),
};

export interface AdminAccountInput {
  name: string;
  email: string;
  role: AdminRole;
  isActive?: boolean;
  password?: string;
}

export const usersApi = {
  list: () => api<AdminAccount[]>("/admin/users"),
  create: (input: AdminAccountInput & { password: string }) => api<AdminAccount>("/admin/users", { method: "POST", body: input }),
  update: (id: string, input: Partial<AdminAccountInput>) =>
    api<AdminAccount>(`/admin/users/${encodeURIComponent(id)}`, { method: "PATCH", body: input }),
  remove: (id: string) => api<{ deleted: boolean }>(`/admin/users/${encodeURIComponent(id)}`, { method: "DELETE" }),
};

export interface ReviewInput {
  authorName: string;
  rating: number;
  text: string;
  reviewDate: string | null;
  photoUrl: string | null;
  isVisible: boolean;
}

export const reviewsApi = {
  list: () => api<AdminReview[]>("/admin/reviews"),
  create: (input: ReviewInput) => api<AdminReview>("/admin/reviews", { method: "POST", body: input }),
  update: (id: string, input: Partial<ReviewInput> & { sortOrder?: number }) =>
    api<AdminReview>(`/admin/reviews/${encodeURIComponent(id)}`, { method: "PATCH", body: input }),
  remove: (id: string) => api<{ deleted: boolean }>(`/admin/reviews/${encodeURIComponent(id)}`, { method: "DELETE" }),
  getSettings: () => api<ReviewSettings>("/admin/reviews/settings"),
  saveSettings: (input: { rating: string; totalReviews: string; googleMapsUrl: string; writeReviewUrl: string }) =>
    api<ReviewSettings>("/admin/reviews/settings", { method: "PATCH", body: input }),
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
  uploadImage: async (id: string, file: File) => {
    const publicId = await uploadPhoto(file, "services");
    return api<AdminService>(`/admin/services/${encodeURIComponent(id)}/image`, { method: "POST", body: { publicId } });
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
  upload: async (file: File, input: GalleryInput) => {
    const publicId = await uploadPhoto(file, "gallery");
    return api<AdminGalleryImage>("/admin/gallery", {
      method: "POST",
      body: {
        publicId,
        title: input.title,
        altText: input.altText,
        ...(input.description ? { description: input.description } : {}),
        isVisible: input.isVisible,
      },
    });
  },
  update: (id: string, input: Omit<Partial<GalleryInput>, "description"> & { description?: string | null }) =>
    api<AdminGalleryImage>(`/admin/gallery/${encodeURIComponent(id)}`, { method: "PATCH", body: input }),
  replaceImage: async (id: string, file: File) => {
    const publicId = await uploadPhoto(file, "gallery");
    return api<AdminGalleryImage>(`/admin/gallery/${encodeURIComponent(id)}/image`, { method: "POST", body: { publicId } });
  },
  remove: (id: string) => api<{ deleted: boolean }>(`/admin/gallery/${encodeURIComponent(id)}`, { method: "DELETE" }),
};

/** New services: leave out empty optional fields instead of sending null. */
function stripNulls<T extends object>(input: T): Partial<T> {
  return Object.fromEntries(Object.entries(input).filter(([, value]) => value !== null && value !== "")) as Partial<T>;
}
