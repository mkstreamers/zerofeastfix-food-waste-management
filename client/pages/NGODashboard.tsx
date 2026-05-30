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
  SidebarInset,
  SidebarHeader,
  SidebarSeparator,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useToast } from "@/hooks/use-toast";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { loadDonations, saveDonations, appendAudit } from "./admin/storage";
import { AdminDonation, DonationStatus } from "./admin/types";
import {
  Leaf,
  LayoutDashboard,
  HandHeart,
  Truck,
  BarChart3,
  Settings as SettingsIcon,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  Users,
  ClipboardList,
} from "lucide-react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";

export default function NGODashboard() {
  const { toast } = useToast();
  const [section, setSection] = useState<
    "overview" | "requests" | "assignments" | "distribution" | "settings"
  >("overview");

  const [donations, setDonations] = useState<AdminDonation[]>(() =>
    loadDonations(),
  );
  const [profile, setProfile] = useState<{
    orgName: string;
    contact?: string;
    phone?: string;
  }>(() => {
    try {
      return JSON.parse(localStorage.getItem("fs.ngo.profile") || "");
    } catch {
      return { orgName: "My NGO", contact: "", phone: "" };
    }
  });
  const [notify, setNotify] = useState<{
    newRequests: boolean;
    pickupReminders: boolean;
    newsletter: boolean;
  }>(() => {
    try {
      return JSON.parse(localStorage.getItem("fs.ngo.notify") || "");
    } catch {
      return { newRequests: true, pickupReminders: true, newsletter: false };
    }
  });

  const [mealsToday, setMealsToday] = useState<number>(() =>
    Number(localStorage.getItem("fs.ngo.mealsToday") || 0),
  );
  const [distributionLog, setDistributionLog] = useState<
    { date: string; meals: number }[]
  >(() => {
    try {
      return JSON.parse(localStorage.getItem("fs.ngo.distributionLog") || "[]");
    } catch {
      return [];
    }
  });

  const [currentNgo, setCurrentNgo] = useState<string>(
    profile.orgName || "NGO",
  );
  useEffect(() => {
    (async () => {
      if (!isSupabaseConfigured) return;
      const u = (await supabase!.auth.getUser()).data.user;
      const md = (u?.user_metadata as any) || {};
      const name =
        md.orgName ||
        md.name ||
        u?.email?.split("@")[0] ||
        profile.orgName ||
        "NGO";
      setCurrentNgo(name);
    })();
  }, []);

  useEffect(() => {
    const id = setInterval(() => setDonations(loadDonations()), 2000);
    return () => clearInterval(id);
  }, []);

  // Overview metrics
  const metrics = useMemo(() => {
    const assigned = donations.filter(
      (d) =>
        d.assignedNgo === currentNgo &&
        ["matched", "picked_up"].includes(d.status),
    ).length;
    const pending = donations.filter((d) => d.status === "pending").length;
    const volunteers = 24; // static demo value
    const meals = distributionLog
      .slice(0, 14)
      .reduce((acc, r) => acc + r.meals, 0);
    return { assigned, pending, volunteers, meals };
  }, [donations, currentNgo, distributionLog]);

  const impactSeries = useMemo(() => {
    return Array.from({ length: 12 }).map((_, i) => ({
      day: new Date(
        Date.now() - (11 - i) * 24 * 3600 * 1000,
      ).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      meals: distributionLog[11 - i]?.meals || Math.max(20, (i * 13) % 80),
    }));
  }, [distributionLog]);

  const availableRequests = useMemo(
    () =>
      donations
        .filter((d) => d.status === "pending")
        .sort(
          (a, b) =>
            new Date(a.expiryAt).getTime() - new Date(b.expiryAt).getTime(),
        ),
    [donations],
  );
  const myAssignments = useMemo(
    () =>
      donations.filter(
        (d) =>
          d.assignedNgo === currentNgo &&
          d.status !== "completed" &&
          d.status !== "expired",
      ),
    [donations, currentNgo],
  );

  const setDonationStatus = (
    id: string,
    status: DonationStatus,
    extra?: Partial<AdminDonation>,
  ) => {
    const next = donations.map((d) =>
      d.id === id ? { ...d, status, ...(extra || {}) } : d,
    );
    setDonations(next);
    saveDonations(next);
    appendAudit({
      id: crypto.randomUUID(),
      actor: currentNgo,
      action: "ngo_donation_update",
      target: id,
      meta: { status },
      at: new Date().toISOString(),
    });
  };

  const acceptRequest = (id: string) =>
    setDonationStatus(id, "matched", { assignedNgo: currentNgo });
  const declineRequest = (id: string) => setDonationStatus(id, "pending");
  const markPicked = (id: string) => setDonationStatus(id, "picked_up");
  const markCompleted = (id: string) => setDonationStatus(id, "completed");
  const releaseAssignment = (id: string) =>
    setDonationStatus(id, "pending", { assignedNgo: null });

  // Settings forms
  const profileSchema = z.object({
    orgName: z.string().min(2, "Enter organization name"),
    contact: z.string().optional().or(z.literal("")),
    phone: z.string().optional().or(z.literal("")),
  });
  const notifySchema = z.object({
    newRequests: z.boolean(),
    pickupReminders: z.boolean(),
    newsletter: z.boolean(),
  });
  const profileForm = useForm<{
    orgName: string;
    contact?: string;
    phone?: string;
  }>({
    resolver: zodResolver(profileSchema),
    defaultValues: profile,
    mode: "onTouched",
  });
  const notifyForm = useForm<{
    newRequests: boolean;
    pickupReminders: boolean;
    newsletter: boolean;
  }>({
    resolver: zodResolver(notifySchema),
    defaultValues: notify,
    mode: "onTouched",
  });

  useEffect(() => {
    profileForm.reset(profile);
  }, [profile]);
  useEffect(() => {
    notifyForm.reset(notify);
  }, [notify]);

  const saveProfile = (v: {
    orgName: string;
    contact?: string;
    phone?: string;
  }) => {
    setProfile(v);
    localStorage.setItem("fs.ngo.profile", JSON.stringify(v));
    setCurrentNgo(v.orgName);
    toast({
      title: "Profile saved",
      description: "Organization profile updated.",
    });
  };

  const saveNotify = (v: {
    newRequests: boolean;
    pickupReminders: boolean;
    newsletter: boolean;
  }) => {
    setNotify(v);
    localStorage.setItem("fs.ngo.notify", JSON.stringify(v));
    toast({
      title: "Preferences saved",
      description: "Notification settings updated.",
    });
  };

  const addDistribution = () => {
    if (mealsToday <= 0) return;
    const entry = { date: new Date().toISOString(), meals: mealsToday };
    const next = [entry, ...distributionLog].slice(0, 30);
    setDistributionLog(next);
    setMealsToday(0);
    localStorage.setItem("fs.ngo.distributionLog", JSON.stringify(next));
    localStorage.setItem("fs.ngo.mealsToday", "0");
    toast({
      title: "Distribution logged",
      description: `${entry.meals} meals recorded.`,
    });
  };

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
            <SidebarGroupLabel>NGO</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={section === "overview"}
                    onClick={() => setSection("overview")}
                  >
                    <button type="button">
                      <LayoutDashboard />
                      <span>Overview</span>
                    </button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={section === "requests"}
                    onClick={() => setSection("requests")}
                  >
                    <button type="button">
                      <ClipboardList />
                      <span>Requests</span>
                    </button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={section === "assignments"}
                    onClick={() => setSection("assignments")}
                  >
                    <button type="button">
                      <Truck />
                      <span>Assignments</span>
                    </button>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={section === "distribution"}
                    onClick={() => setSection("distribution")}
                  >
                    <button type="button">
                      <BarChart3 />
                      <span>Distribution</span>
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
                      <SettingsIcon />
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
              <h1 className="text-xl font-semibold">NGO Dashboard</h1>
              <Badge className="bg-sustainability-green/10 text-sustainability-green border-sustainability-green/20">
                {currentNgo}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Link to="/dashboard/analytics">
                <Button variant="outline">Analytics</Button>
              </Link>
            </div>
          </div>
        </header>

        <div className="p-4 grid gap-4">
          {section === "overview" && (
            <div className="grid gap-4">
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">
                          Assigned Pickups
                        </p>
                        <p className="text-2xl font-bold">{metrics.assigned}</p>
                      </div>
                      <Truck className="w-8 h-8 text-sustainability-green" />
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">
                          Pending Requests
                        </p>
                        <p className="text-2xl font-bold">{metrics.pending}</p>
                      </div>
                      <ClipboardList className="w-8 h-8 text-sustainability-orange" />
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">
                          Meals (14d)
                        </p>
                        <p className="text-2xl font-bold">
                          {metrics.meals.toLocaleString()}
                        </p>
                      </div>
                      <HandHeart className="w-8 h-8 text-sustainability-green" />
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">
                          Volunteers
                        </p>
                        <p className="text-2xl font-bold">
                          {metrics.volunteers}
                        </p>
                      </div>
                      <Users className="w-8 h-8 text-sustainability-blue" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid lg:grid-cols-3 gap-4">
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <CardTitle>Meals Served (last 12 days)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer
                      config={{
                        meals: {
                          label: "Meals",
                          color: "hsl(var(--sustainability-green))",
                        },
                      }}
                      className="aspect-[16/8]"
                    >
                      <AreaChart
                        data={impactSeries}
                        margin={{ left: 12, right: 12 }}
                      >
                        <CartesianGrid vertical={false} />
                        <XAxis
                          dataKey="day"
                          tickLine={false}
                          axisLine={false}
                          tickMargin={8}
                        />
                        <ChartTooltip
                          cursor={false}
                          content={<ChartTooltipContent indicator="dot" />}
                        />
                        <Area
                          dataKey="meals"
                          type="natural"
                          fill="var(--color-meals)"
                          stroke="var(--color-meals)"
                          fillOpacity={0.2}
                        />
                      </AreaChart>
                    </ChartContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Today's Schedule</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {myAssignments.slice(0, 4).map((d) => (
                      <div
                        key={d.id}
                        className="flex items-center justify-between rounded-md border p-3"
                      >
                        <div className="text-sm">
                          <p className="font-medium">{d.title}</p>
                          <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Expires{" "}
                            {new Date(d.expiryAt).toLocaleTimeString()}
                          </p>
                        </div>
                        <div className="text-xs text-muted-foreground flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {d.category}
                        </div>
                      </div>
                    ))}
                    {myAssignments.length === 0 && (
                      <p className="text-sm text-muted-foreground">
                        No assignments yet.
                      </p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {section === "requests" && (
            <Card>
              <CardHeader>
                <CardTitle>Available Requests</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3">
                {availableRequests.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between rounded-md border p-3"
                  >
                    <div className="space-y-1">
                      <p className="font-medium">{d.title}</p>
                      <div className="text-xs text-muted-foreground flex items-center gap-2">
                        <Clock className="w-4 h-4" /> Expires{" "}
                        {new Date(d.expiryAt).toLocaleString()}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => acceptRequest(d.id)}
                      >
                        <CheckCircle2 className="w-4 h-4 mr-1" />
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => declineRequest(d.id)}
                      >
                        <XCircle className="w-4 h-4 mr-1" />
                        Decline
                      </Button>
                    </div>
                  </div>
                ))}
                {availableRequests.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    No pending requests available.
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {section === "assignments" && (
            <Card>
              <CardHeader>
                <CardTitle>My Assignments</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3">
                {myAssignments.map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between rounded-md border p-3"
                  >
                    <div className="space-y-1">
                      <p className="font-medium">{d.title}</p>
                      <div className="text-xs text-muted-foreground flex items-center gap-2">
                        <MapPin className="w-4 h-4" /> {d.category} •{" "}
                        <Clock className="w-4 h-4" /> Expires{" "}
                        {new Date(d.expiryAt).toLocaleString()}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => markPicked(d.id)}
                      >
                        Mark Picked
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => markCompleted(d.id)}
                      >
                        Complete
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => releaseAssignment(d.id)}
                      >
                        Release
                      </Button>
                    </div>
                  </div>
                ))}
                {myAssignments.length === 0 && (
                  <p className="text-sm text-muted-foreground">
                    No active assignments.
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {section === "distribution" && (
            <div className="grid lg:grid-cols-3 gap-4">
              <Card className="lg:col-span-1">
                <CardHeader>
                  <CardTitle>Log Meals Served</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Input
                    type="number"
                    min={0}
                    value={mealsToday}
                    onChange={(e) => {
                      setMealsToday(Number(e.target.value));
                      localStorage.setItem(
                        "fs.ngo.mealsToday",
                        String(Number(e.target.value) || 0),
                      );
                    }}
                  />
                  <Button
                    className="bg-sustainability-green hover:bg-sustainability-green-dark"
                    onClick={addDistribution}
                  >
                    Add Entry
                  </Button>
                </CardContent>
              </Card>
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Recent Distribution</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {distributionLog.length === 0 && (
                    <p className="text-sm text-muted-foreground">
                      No distribution entries yet.
                    </p>
                  )}
                  {distributionLog.map((e, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between rounded-md border p-3"
                    >
                      <div className="text-sm">
                        {new Date(e.date).toLocaleString()}
                      </div>
                      <div className="font-medium">{e.meals} meals</div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          )}

          {section === "settings" && (
            <div className="grid lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Organization Profile</CardTitle>
                </CardHeader>
                <CardContent>
                  <Form {...profileForm}>
                    <form
                      onSubmit={profileForm.handleSubmit(saveProfile)}
                      className="grid gap-4"
                    >
                      <FormField
                        name="orgName"
                        control={profileForm.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Organization Name</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="KindMeals Foundation"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        name="contact"
                        control={profileForm.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Contact Person</FormLabel>
                            <FormControl>
                              <Input placeholder="Jane Doe" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        name="phone"
                        control={profileForm.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone</FormLabel>
                            <FormControl>
                              <Input
                                type="tel"
                                placeholder="+1 555 123 4567"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="flex justify-end">
                        <Button
                          type="submit"
                          className="bg-sustainability-green hover:bg-sustainability-green-dark"
                        >
                          Save Profile
                        </Button>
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
                    <form
                      onSubmit={notifyForm.handleSubmit(saveNotify)}
                      className="grid gap-4"
                    >
                      <FormField
                        name="newRequests"
                        control={notifyForm.control}
                        render={({ field }) => (
                          <FormItem className="flex items-center justify-between rounded-md border p-3">
                            <FormLabel className="font-normal">
                              New requests
                            </FormLabel>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        name="pickupReminders"
                        control={notifyForm.control}
                        render={({ field }) => (
                          <FormItem className="flex items-center justify-between rounded-md border p-3">
                            <FormLabel className="font-normal">
                              Pickup reminders
                            </FormLabel>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        name="newsletter"
                        control={notifyForm.control}
                        render={({ field }) => (
                          <FormItem className="flex items-center justify-between rounded-md border p-3">
                            <FormLabel className="font-normal">
                              Product newsletter
                            </FormLabel>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <div className="flex justify-end">
                        <Button
                          type="submit"
                          className="bg-sustainability-green hover:bg-sustainability-green-dark"
                        >
                          Save Preferences
                        </Button>
                      </div>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
