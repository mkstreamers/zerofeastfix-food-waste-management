export type UserRole = "admin" | "donor" | "ngo" | "driver";
export type UserStatus = "active" | "suspended";

export interface AdminUser {
  id: string;
  role: UserRole;
  name: string;
  email: string;
  status: UserStatus;
  createdAt: string; // ISO
  lastActive: string; // ISO
}

export type DonationStatus =
  | "pending"
  | "matched"
  | "picked_up"
  | "completed"
  | "expired";

export interface AdminDonation {
  id: string;
  title: string;
  category: string;
  quantity: string;
  donorName: string;
  status: DonationStatus;
  expiryAt: string; // ISO
  assignedNgo?: string | null;
}

export type ApplicationStatus = "pending" | "approved" | "rejected";

export interface PartnerApplication {
  id: string;
  orgName: string;
  orgType: string;
  website?: string | null;
  contactName: string;
  email: string;
  phone?: string | null;
  capacity: number;
  serviceRadius: number;
  serviceAreas: string[];
  licenseId: string;
  address: string;
  lat?: number | null;
  lng?: number | null;
  about: string;
  filesMeta?: { name: string; sizeKB: number }[];
  userId?: string | null;
  status: ApplicationStatus;
  createdAt: string; // ISO
}

export interface AuditEvent {
  id: string;
  actor: string; // email or user id
  action: string;
  target?: string;
  meta?: Record<string, any> | null;
  at: string; // ISO
}
