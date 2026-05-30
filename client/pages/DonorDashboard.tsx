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
  SidebarInset,
  SidebarHeader,
  SidebarSeparator,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { useMemo, useEffect, useState } from "react";
import { useToast } from "@/hooks/use-toast";
import {
  Leaf,
  Home,
  Upload as UploadIcon,
  BarChart3,
  Award,
  Settings,
  AlertTriangle,
  Clock,
  MapPin,
  Utensils,
  Factory,
  Gauge,
  ChevronRight,
  Download,
} from "lucide-react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";

interface Donation {
  title: string;
  description: string;
  category: string;
  quantity: string;
  expiryAt: string; // ISO
  scheduleDate: string; // ISO date
  scheduleSlot: string;
  address: string;
  latitude?: number;
  longitude?: number;
  imageMeta?: { sizeKB: number } | null;
}

function getStoredDonation(): Donation | null {
  try {
    const raw = localStorage.getItem("fs.donation");
    return raw ? (JSON.parse(raw) as Donation) : null;
  } catch {
    return null;
  }
}

export default function DonorDashboard() {
  const { toast } = useToast();
  const donation = getStoredDonation();

  const stats = useMemo(() => {
    const baseMeals = 1280;
    const mealsDelta = donation ? Math.floor(Math.random() * 20) + 10 : 0;
    const meals = baseMeals + mealsDelta;
    const co2 = Math.round(meals * 0.35);
    const active = donation ? 1 : 0;
    const ngos = 12;
    return { meals, co2, active, ngos };
  }, [donation]);

  const expiringSoon = useMemo(() => {
    if (!donation) return [] as Donation[];
    const exp = new Date(donation.expiryAt).getTime();
    const now = Date.now();
    const h = (exp - now) / (1000 * 60 * 60);
    return h <= 24 ? [donation] : [];
  }, [donation]);

  const chartData = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 10 }).map((_, i) => {
      const d = new Date(today);
      d.setDate(today.getDate() - (9 - i));
      return {
        day: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
        meals: 60 + (i * 7) % 20 + (donation ? 10 : 0),
      };
    });
  }, [donation]);

  const chartConfig = {
    meals: {
      label: "Meals Donated",
      color: "hsl(var(--sustainability-green))",
    },
  } as const;

  const downloadCertificate = () => {
    toast({ title: "Certificate queued", description: "Your donation certificate PDF is being prepared." });
  };

  const profileSchema = z.object({
    name: z.string().min(2, "Enter your name"),
    phone: z.string().optional().or(z.literal("")),
    address: z.string().optional().or(z.literal("")),
  });
  const notifySchema = z.object({
    expiryAlerts: z.boolean(),
    pickupUpdates: z.boolean(),
    newsletter: z.boolean(),
  });
  const passwordSchema = z.object({ newPassword: z.string().min(8, "At least 8 characters") });

  const profileForm = useForm<{ name: string; phone?: string; address?: string }>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: "", phone: "", address: "" },
    mode: "onTouched",
  });
  const notifyForm = useForm<{ expiryAlerts: boolean; pickupUpdates: boolean; newsletter: boolean }>({
    resolver: zodResolver(notifySchema),
    defaultValues: { expiryAlerts: true, pickupUpdates: true, newsletter: false },
    mode: "onTouched",
  });
  const passwordForm = useForm<{ newPassword: string }>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { newPassword: "" },
    mode: "onTouched",
  });

  const [twoFAEnabled, setTwoFAEnabled] = useState(false);
  const emailForm = useForm<{ newEmail: string }>({
    resolver: zodResolver(z.object({ newEmail: z.string().email("Enter a valid email") })),
    defaultValues: { newEmail: "" },
    mode: "onTouched",
  });

  useEffect(() => {
    const stored = localStorage.getItem("fs.profile");
    if (stored) {
      try { profileForm.reset(JSON.parse(stored)); } catch {}
    }
    const notify = localStorage.getItem("fs.notify");
    if (notify) {
      try { notifyForm.reset(JSON.parse(notify)); } catch {}
    }
    (async () => {
      if (!isSupabaseConfigured) return;
      const { data } = await supabase!.auth.getUser();
      const md = (data.user?.user_metadata as any) || {};
      if (md.name || md.phone || md.address) {
        profileForm.reset({ name: md.name || "", phone: md.phone || "", address: md.address || "" });
      }
      if (md.notify) {
        notifyForm.reset({
          expiryAlerts: Boolean(md.notify.expiryAlerts),
          pickupUpdates: Boolean(md.notify.pickupUpdates),
          newsletter: Boolean(md.notify.newsletter),
        });
      }
      if (typeof md.twoFAEnabled === "boolean") setTwoFAEnabled(Boolean(md.twoFAEnabled));
    })();
  }, []);

  const saveProfile = async (values: { name: string; phone?: string; address?: string }) => {
    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase!.auth.updateUser({ data: { name: values.name, phone: values.phone, address: values.address } });
        if (error) throw error;
      }
      localStorage.setItem("fs.profile", JSON.stringify(values));
      toast({ title: "Profile saved", description: "Your profile was updated." });
    } catch (e) {
      toast({ title: "Save failed", description: (e as Error).message, variant: "destructive" as any });
    }
  };

  const saveNotify = async (values: { expiryAlerts: boolean; pickupUpdates: boolean; newsletter: boolean }) => {
    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase!.auth.updateUser({ data: { notify: values } });
        if (error) throw error;
      }
      localStorage.setItem("fs.notify", JSON.stringify(values));
      toast({ title: "Preferences saved", description: "Notification settings updated." });
    } catch (e) {
      toast({ title: "Save failed", description: (e as Error).message, variant: "destructive" as any });
    }
  };

  const changePassword = async (values: { newPassword: string }) => {
    if (!isSupabaseConfigured) {
      toast({ title: "Not connected", description: "Connect Supabase to enable password updates.", variant: "destructive" as any });
      return;
    }
    const { error } = await supabase!.auth.updateUser({ password: values.newPassword });
    if (error) {
      toast({ title: "Update failed", description: error.message, variant: "destructive" as any });
      return;
    }
    toast({ title: "Password updated", description: "Your password has been changed." });
    passwordForm.reset({ newPassword: "" });
  };

  const changeEmail = async (values: { newEmail: string }) => {
    if (!isSupabaseConfigured) {
      toast({ title: "Not connected", description: "Connect Supabase to enable email change.", variant: "destructive" as any });
      return;
    }
    const { error } = await supabase!.auth.updateUser({ email: values.newEmail });
    if (error) {
      toast({ title: "Update failed", description: error.message, variant: "destructive" as any });
      return;
    }
    toast({ title: "Verification sent", description: "Check your new email to confirm the change." });
    emailForm.reset({ newEmail: "" });
  };

  const toggle2FA = async (next: boolean) => {
    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase!.auth.updateUser({ data: { twoFAEnabled: next } });
        if (error) throw error;
      }
      setTwoFAEnabled(next);
      toast({ title: next ? "2FA enabled" : "2FA disabled", description: next ? "Two-factor preference saved." : "Two-factor preference removed." });
    } catch (e) {
      toast({ title: "Update failed", description: (e as Error).message, variant: "destructive" as any });
    }
  };

  const getTheme = () => (document.documentElement.classList.contains("dark") ? "dark" : "light");
  const setTheme = (v: "light" | "dark") => {
    if (v === "dark") document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
    localStorage.setItem("theme", v);
  };
  useEffect(() => {
    const saved = (localStorage.getItem("theme") as "light" | "dark" | null);
    if (saved) setTheme(saved);
  }, []);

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
            <SidebarGroupLabel>Navigation</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive>
                    <Link to="/dashboard/donor">
                      <Home />
                      <span>Dashboard</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link to="/donate">
                      <UploadIcon />
                      <span>Upload Food</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link to="/dashboard/analytics">
                      <BarChart3 />
                      <span>Impact</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <a href="#certificates">
                      <Award />
                      <span>Certificates</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <a href="#settings">
                      <Settings />
                      <span>Settings</span>
                    </a>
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
              <h1 className="text-xl font-semibold">Donor Dashboard</h1>
              <Badge className="bg-sustainability-green/10 text-sustainability-green border-sustainability-green/20">Active</Badge>
            </div>
            <div className="flex items-center gap-2">
              <Link to="/donate">
                <Button className="bg-sustainability-green hover:bg-sustainability-green-dark">
                  <UploadIcon className="w-4 h-4 mr-2" /> Donate Food
                </Button>
              </Link>
            </div>
          </div>
        </header>

        <div className="p-4 grid gap-4">
          {/* Top stats */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Meals Donated</p>
                    <p className="text-2xl font-bold">{stats.meals.toLocaleString()}</p>
                  </div>
                  <Utensils className="w-8 h-8 text-sustainability-green" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">CO₂ Saved (kg)</p>
                    <p className="text-2xl font-bold">{stats.co2.toLocaleString()}</p>
                  </div>
                  <Factory className="w-8 h-8 text-sustainability-orange" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Active Donations</p>
                    <p className="text-2xl font-bold">{stats.active}</p>
                  </div>
                  <Clock className="w-8 h-8 text-sustainability-blue" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">NGOs Matched</p>
                    <p className="text-2xl font-bold">{stats.ngos}</p>
                  </div>
                  <Gauge className="w-8 h-8 text-sustainability-green" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Grid: Left recent + Right chart */}
          <div className="grid lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">Recent Donation
                  <Link to="/donate" className="text-sm text-sustainability-green flex items-center gap-1">
                    New donation <ChevronRight className="w-4 h-4" />
                  </Link>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {donation ? (
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <p className="font-medium">{donation.title}</p>
                      <p className="text-sm text-muted-foreground line-clamp-2">{donation.description}</p>
                      <div className="flex flex-wrap gap-2 mt-2">
                        <Badge className="bg-sustainability-green/10 text-sustainability-green border-sustainability-green/20">{donation.category}</Badge>
                        <Badge variant="outline">{donation.quantity}</Badge>
                      </div>
                    </div>
                    <div className="grid gap-2 text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Clock className="w-4 h-4" /> Expires: {new Date(donation.expiryAt).toLocaleString()}
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="w-4 h-4" /> {donation.address}
                      </div>
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <AlertTriangle className="w-4 h-4" /> Auto-expiry warnings enabled
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-sm text-muted-foreground">
                    No donations yet. Create your first donation to see it here.
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Impact (last 10 days)</CardTitle>
              </CardHeader>
              <CardContent>
                <ChartContainer config={chartConfig} className="aspect-[16/10]">
                  <AreaChart data={chartData} margin={{ left: 12, right: 12 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
                    <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
                    <Area dataKey="meals" type="natural" fill="var(--color-meals)" stroke="var(--color-meals)" fillOpacity={0.2} />
                  </AreaChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>

          {/* Expiring soon & Certificates */}
          <div className="grid lg:grid-cols-3 gap-4" id="certificates">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-orange-500" /> Expiring Soon
                </CardTitle>
              </CardHeader>
              <CardContent>
                {expiringSoon.length ? (
                  <div className="space-y-3">
                    {expiringSoon.map((d, i) => (
                      <div key={i} className="flex items-center justify-between rounded-md border p-3">
                        <div className="flex flex-col">
                          <span className="font-medium">{d.title}</span>
                          <span className="text-sm text-muted-foreground">Expires {new Date(d.expiryAt).toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-orange-600 border-orange-200">Urgent</Badge>
                          <Link to="/donate">
                            <Button variant="outline" size="sm">Reschedule</Button>
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No items expiring within 24 hours.</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Certificates</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {["January", "February", "March", "April"].map((m) => (
                  <div key={m} className="flex items-center justify-between rounded-md border p-3">
                    <div className="flex flex-col">
                      <span className="font-medium">{m} 2025</span>
                      <span className="text-xs text-muted-foreground">PDF • Meals donated + CO₂ saved</span>
                    </div>
                    <Button variant="outline" size="sm" onClick={downloadCertificate}>
                      <Download className="w-4 h-4 mr-2" /> PDF
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Settings */}
          <div id="settings" className="grid lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Profile</CardTitle>
              </CardHeader>
              <CardContent>
                <Form {...profileForm}>
                  <form onSubmit={profileForm.handleSubmit(saveProfile)} className="grid gap-4">
                    <FormField name="name" control={profileForm.control} render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Your Name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField name="phone" control={profileForm.control} render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone</FormLabel>
                        <FormControl>
                          <Input type="tel" placeholder="+1 555 000 1111" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <FormField name="address" control={profileForm.control} render={({ field }) => (
                      <FormItem>
                        <FormLabel>Default Address</FormLabel>
                        <FormControl>
                          <Input placeholder="Street, city, zip" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <div className="flex justify-end">
                      <Button type="submit" className="bg-sustainability-green hover:bg-sustainability-green-dark">Save Profile</Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Notifications</CardTitle>
              </CardHeader>
              <CardContent>
                <Form {...notifyForm}>
                  <form onSubmit={notifyForm.handleSubmit(saveNotify)} className="grid gap-4">
                    <FormField name="expiryAlerts" control={notifyForm.control} render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-md border p-3">
                        <FormLabel className="font-normal">Expiry alerts</FormLabel>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )} />
                    <FormField name="pickupUpdates" control={notifyForm.control} render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-md border p-3">
                        <FormLabel className="font-normal">Pickup updates</FormLabel>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )} />
                    <FormField name="newsletter" control={notifyForm.control} render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-md border p-3">
                        <FormLabel className="font-normal">Product newsletter</FormLabel>
                        <FormControl>
                          <Switch checked={field.value} onCheckedChange={field.onChange} />
                        </FormControl>
                      </FormItem>
                    )} />
                    <div className="flex justify-end">
                      <Button type="submit" className="bg-sustainability-green hover:bg-sustainability-green-dark">Save Preferences</Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Appearance</CardTitle>
              </CardHeader>
              <CardContent className="flex items-center justify-between rounded-md border p-3">
                <div>
                  <p className="font-medium">Dark mode</p>
                  <p className="text-sm text-muted-foreground">Switch between light and dark themes</p>
                </div>
                <Switch defaultChecked={getTheme() === 'dark'} onCheckedChange={(c) => setTheme(c ? 'dark' : 'light')} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Security</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-6">
                <Form {...emailForm}>
                  <form onSubmit={emailForm.handleSubmit(changeEmail)} className="grid gap-3">
                    <FormField name="newEmail" control={emailForm.control} render={({ field }) => (
                      <FormItem>
                        <FormLabel>Change Email</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="new@example.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <div className="flex justify-end">
                      <Button type="submit" variant="outline">Update Email</Button>
                    </div>
                  </form>
                </Form>

                <Form {...passwordForm}>
                  <form onSubmit={passwordForm.handleSubmit(changePassword)} className="grid gap-3">
                    <FormField name="newPassword" control={passwordForm.control} render={({ field }) => (
                      <FormItem>
                        <FormLabel>New Password</FormLabel>
                        <FormControl>
                          <Input type="password" placeholder="••••••••" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )} />
                    <div className="flex justify-end">
                      <Button type="submit" variant="outline">Update Password</Button>
                    </div>
                  </form>
                </Form>

                <div className="flex items-center justify-between rounded-md border p-3">
                  <div>
                    <p className="font-medium">Two-factor authentication</p>
                    <p className="text-sm text-muted-foreground">Adds an extra layer of security at sign-in</p>
                  </div>
                  <Switch checked={twoFAEnabled} onCheckedChange={(c) => toggle2FA(Boolean(c))} />
                </div>
                {!isSupabaseConfigured && (
                  <p className="text-xs text-muted-foreground">Connect Supabase and enable MFA in project settings to enforce 2FA.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
