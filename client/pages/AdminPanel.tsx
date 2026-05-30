import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  SidebarProvider,
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarMenuBadge,
  SidebarInset,
  SidebarHeader,
  SidebarSeparator,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Leaf,
  Home,
  Users as UsersIcon,
  HeartHandshake,
  FileCheck2,
  History,
  Settings,
} from "lucide-react";
import Overview from "./admin/Overview";
import Users from "./admin/Users";
import Donations from "./admin/Donations";
import Approvals from "./admin/Approvals";
import AuditLog from "./admin/AuditLog";
import SettingsPanel from "./admin/Settings";
import {
  AdminDonation,
  AdminUser,
  AuditEvent,
  PartnerApplication,
} from "./admin/types";
import {
  bootstrapFromExisting,
  loadAudit,
  loadDonations,
  loadPartnerApplications,
  loadUsers,
} from "./admin/storage";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export default function AdminPanel() {
  const [section, setSection] = useState<
    "overview" | "users" | "donations" | "approvals" | "logs" | "settings"
  >("overview");

  const [users, setUsers] = useState<AdminUser[]>(() => loadUsers());
  const [donations, setDonations] = useState<AdminDonation[]>(() =>
    loadDonations(),
  );
  const [apps, setApps] = useState<PartnerApplication[]>(() =>
    loadPartnerApplications(),
  );
  const [audit, setAudit] = useState<AuditEvent[]>(() => loadAudit());
  const [settings, setSettings] = useState<{
    maintenance: boolean;
    requireAdmin2FA: boolean;
    alertsEmail: string;
  }>(() => {
    try {
      return JSON.parse(localStorage.getItem("fs.admin.settings") || "");
    } catch {
      return { maintenance: false, requireAdmin2FA: false, alertsEmail: "" };
    }
  });

  useEffect(() => {
    bootstrapFromExisting();
    setDonations(loadDonations());
    setApps(loadPartnerApplications());
  }, []);

  useEffect(() => {
    localStorage.setItem("fs.admin.settings", JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    const id = setInterval(() => setAudit(loadAudit()), 1500);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    let canceled = false;
    const tick = async () => {
      if (isSupabaseConfigured) {
        try {
          const { data } = await supabase!
            .from("partner_applications")
            .select("*")
            .order("created_at", { ascending: false });
          if (!canceled && data) {
            setApps(
              data.map((r: any) => ({
                id: String(r.id),
                orgName: r.org_name,
                orgType: r.org_type,
                website: r.website,
                contactName: r.contact_name,
                email: r.email,
                phone: r.phone,
                capacity: r.capacity,
                serviceRadius: r.service_radius,
                serviceAreas: r.service_areas || [],
                licenseId: r.license_id,
                address: r.address,
                lat: r.lat,
                lng: r.lng,
                about: r.about,
                filesMeta: r.files_meta || [],
                userId: r.user_id,
                status: r.status,
                createdAt: r.created_at || new Date().toISOString(),
              })),
            );
          }
        } catch {}
      } else {
        setApps(loadPartnerApplications());
      }
    };
    tick();
    const id = setInterval(tick, 2000);
    return () => {
      canceled = true;
      clearInterval(id);
    };
  }, []);

  const currentUserEmailPromise = useMemo(() => {
    return (async () => {
      if (!isSupabaseConfigured) return null;
      try {
        return (await supabase!.auth.getUser()).data.user?.email ?? null;
      } catch {
        return null;
      }
    })();
  }, []);

  const pendingApprovals = useMemo(
    () => apps.filter((a) => a.status === "pending").length,
    [apps],
  );

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <div className="flex items-center gap-2 px-2 pt-2">
            <div className="w-8 h-8 bg-gradient-to-br from-sustainability-green to-sustainability-orange rounded-lg flex items-center justify-center">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold">FoodShare</span>
          </div>
        </SidebarHeader>
        <SidebarSeparator />
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Admin</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={section === "overview"}
                    onClick={() => setSection("overview")}
                  >
                    <button type="button">
                      <Home />
                      <span>Overview</span>
                    </button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={section === "users"}
                    onClick={() => setSection("users")}
                  >
                    <button type="button">
                      <UsersIcon />
                      <span>Users</span>
                    </button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={section === "donations"}
                    onClick={() => setSection("donations")}
                  >
                    <button type="button">
                      <HeartHandshake />
                      <span>Donations</span>
                    </button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={section === "approvals"}
                    onClick={() => setSection("approvals")}
                  >
                    <button type="button">
                      <FileCheck2 />
                      <span>Approvals</span>
                    </button>
                  </SidebarMenuButton>
                  {pendingApprovals > 0 && (
                    <SidebarMenuBadge>{pendingApprovals}</SidebarMenuBadge>
                  )}
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={section === "logs"}
                    onClick={() => setSection("logs")}
                  >
                    <button type="button">
                      <History />
                      <span>Audit Log</span>
                    </button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={section === "settings"}
                    onClick={() => setSection("settings")}
                  >
                    <button type="button">
                      <Settings />
                      <span>Settings</span>
                    </button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>

      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger />
          <div className="flex items-center justify-between w-full">
            <div className="flex items-center gap-3">
              <h1 className="text-xl font-semibold">Admin Panel</h1>
              <Badge className="bg-sustainability-green/10 text-sustainability-green border-sustainability-green/20">
                Admin
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Link to="/">
                <Button variant="outline">Site</Button>
              </Link>
            </div>
          </div>
        </header>

        <div className="p-4 grid gap-4">
          {section === "overview" && (
            <Overview users={users} donations={donations} apps={apps} />
          )}
          {section === "users" && (
            <Users users={users} onChange={(next) => setUsers(next)} />
          )}
          {section === "donations" && (
            <Donations
              items={donations}
              onChange={(next) => setDonations(next)}
            />
          )}
          {section === "approvals" && (
            <Approvals apps={apps} onChange={(next) => setApps(next)} />
          )}
          {section === "logs" && <AuditLog events={audit} />}
          {section === "settings" && (
            <SettingsPanel settings={settings} onChange={setSettings} />
          )}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
