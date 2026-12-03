// Shapes of the data the admin panel receives from the backend (see docs/api.md).

export type AdminRole = "OWNER" | "STAFF";
export type AppointmentStatus = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
}

export interface Session {
  admin: AdminUser;
  csrfToken: string;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CustomerSummary {
  id: string;
  name: string;
  phone: string;
  email: string | null;
}

export interface Appointment {
  id: string;
  status: AppointmentStatus;
  serviceId: string | null;
  serviceName: string;
  preferredDate: string; // YYYY-MM-DD
  preferredTime: string;
  notes: string | null;
  adminNote: string | null;
  statusChangedAt: string | null;
  createdAt: string;
  updatedAt: string;
  customer?: CustomerSummary;
}

export interface CustomerListItem extends CustomerSummary {
  appointmentCount: number;
  lastAppointment: { serviceName: string; status: AppointmentStatus; preferredDate: string; requestedAt: string } | null;
  createdAt: string;
}

export interface CustomerDetail extends CustomerSummary {
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  appointments: Appointment[];
}

export interface AdminService {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  price: number | null;
  durationMinutes: number | null;
  imageUrl: string | null;
  imageAlt: string | null;
  hasUploadedImage: boolean;
  isActive: boolean;
  sortOrder: number;
  appointmentCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface AdminGalleryImage {
  id: string;
  title: string;
  description: string | null;
  altText: string;
  imageUrl: string;
  width: number | null;
  height: number | null;
  isVisible: boolean;
  sortOrder: number;
  isUploaded: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardSummary {
  appointments: {
    total: number;
    pending: number;
    confirmed: number;
    completed: number;
    cancelled: number;
    upcomingConfirmed: number;
  };
  customers: { total: number };
  services: { total: number; active: number };
  recentAppointments: Appointment[];
  upcomingAppointments: Appointment[];
  weeklyRequests: { weekStart: string; requests: number }[];
  generatedAt: string;
  today: string;
}

/** An admin panel login, as the owner sees it on the Staff page. */
export interface AdminAccount {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  isActive: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  isYou: boolean;
  /** The main owner login (password kept in the server settings) — can't be edited. */
  isProtected: boolean;
}

export interface AdminReview {
  id: string;
  authorName: string;
  rating: number;
  text: string;
  reviewDate: string | null; // YYYY-MM-DD
  photoUrl: string | null;
  isVisible: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ReviewSettings {
  rating: number | null;
  totalReviews: number | null;
  googleMapsUrl: string | null;
  writeReviewUrl: string | null;
}
