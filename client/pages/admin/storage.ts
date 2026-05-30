import {
  AdminDonation,
  AdminUser,
  AuditEvent,
  PartnerApplication,
} from "./types";

const USERS_KEY = "fs.admin.users";
const DONATIONS_KEY = "fs.admin.donations";
const AUDIT_KEY = "fs.admin.audit";
const APPS_KEY = "fs.admin.partnerApplications";

export const loadUsers = (): AdminUser[] => {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
};
export const saveUsers = (users: AdminUser[]) =>
  localStorage.setItem(USERS_KEY, JSON.stringify(users));

export const loadDonations = (): AdminDonation[] => {
  try {
    return JSON.parse(localStorage.getItem(DONATIONS_KEY) || "[]");
  } catch {
    return [];
  }
};
export const saveDonations = (items: AdminDonation[]) =>
  localStorage.setItem(DONATIONS_KEY, JSON.stringify(items));

export const loadAudit = (): AuditEvent[] => {
  try {
    return JSON.parse(localStorage.getItem(AUDIT_KEY) || "[]");
  } catch {
    return [];
  }
};
export const appendAudit = (ev: AuditEvent) => {
  const cur = loadAudit();
  cur.unshift(ev);
  localStorage.setItem(AUDIT_KEY, JSON.stringify(cur.slice(0, 500)));
};

export const loadPartnerApplications = (): PartnerApplication[] => {
  try {
    return JSON.parse(localStorage.getItem(APPS_KEY) || "[]");
  } catch {
    return [];
  }
};
export const savePartnerApplications = (apps: PartnerApplication[]) =>
  localStorage.setItem(APPS_KEY, JSON.stringify(apps));

// Bootstrap from existing donor/partner flows for a better first run UX
export function bootstrapFromExisting() {
  try {
    const singleDonationRaw = localStorage.getItem("fs.donation");
    if (singleDonationRaw) {
      const d = JSON.parse(singleDonationRaw);
      const existing = loadDonations();
      if (
        !existing.find((e) => e.title === d.title && e.expiryAt === d.expiryAt)
      ) {
        existing.unshift({
          id: crypto.randomUUID(),
          title: d.title,
          category: d.category,
          quantity: d.quantity,
          donorName: "Donor",
          status: "pending",
          expiryAt: d.expiryAt,
          assignedNgo: null,
        });
        saveDonations(existing);
      }
    }
  } catch {}

  try {
    const partnerRaw = localStorage.getItem("fs.partnerApplication");
    if (partnerRaw) {
      const p = JSON.parse(partnerRaw);
      const apps = loadPartnerApplications();
      if (!apps.find((a) => a.email === p.email && a.orgName === p.orgName)) {
        apps.unshift({
          id: crypto.randomUUID(),
          orgName: p.orgName,
          orgType: p.orgType,
          website: p.website || null,
          contactName: p.contactName,
          email: p.email,
          phone: p.phone || null,
          capacity: Number(p.capacity),
          serviceRadius: Number(p.serviceRadius),
          serviceAreas: Array.isArray(p.serviceAreas) ? p.serviceAreas : [],
          licenseId: p.licenseId,
          address: p.address,
          lat: p.latitude ?? null,
          lng: p.longitude ?? null,
          about: p.about,
          filesMeta: p.filesMeta,
          userId: null,
          status: "pending",
          createdAt: new Date().toISOString(),
        });
        savePartnerApplications(apps);
      }
    }
  } catch {}
}
