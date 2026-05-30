import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import {
  appendAudit,
  loadPartnerApplications,
  savePartnerApplications,
} from "./admin/storage";
import {
  Leaf,
  ArrowLeft,
  Building2,
  User,
  Mail,
  Phone,
  Globe,
  MapPin,
  FileUp,
  ShieldCheck,
  Layers,
  Landmark,
  CheckCircle2,
} from "lucide-react";

const schema = z.object({
  orgName: z.string().min(2, "Enter organization name"),
  orgType: z.enum([
    "Food Bank",
    "Shelter",
    "Community Kitchen",
    "Charity",
    "Other",
  ]),
  website: z.string().url("Enter a valid URL").optional().or(z.literal("")),
  contactName: z.string().min(2, "Enter contact name"),
  email: z.string().email("Enter a valid email"),
  phone: z.string().min(7, "Enter a valid phone").optional().or(z.literal("")),
  capacity: z.coerce.number().min(10, "Enter daily meal capacity (min 10)"),
  serviceRadius: z.enum(["5", "10", "25", "50"]),
  serviceAreas: z.array(z.string()).min(1, "Select at least one service area"),
  licenseId: z.string().min(3, "Enter license or registration ID"),
  address: z.string().min(4, "Enter address"),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  about: z.string().min(10, "Tell us about your mission"),
  docs: z.any().optional(),
  agree: z.literal(true, {
    errorMap: () => ({ message: "You must agree to continue" }),
  }),
});

type FormValues = z.infer<typeof schema>;

export default function Partner() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [filesMeta, setFilesMeta] = useState<
    { name: string; sizeKB: number }[]
  >([]);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      orgName: "",
      orgType: "Food Bank",
      website: "",
      contactName: "",
      email: "",
      phone: "",
      capacity: 100,
      serviceRadius: "10",
      serviceAreas: [],
      licenseId: "",
      address: "",
      latitude: undefined,
      longitude: undefined,
      about: "",
      docs: undefined,
      agree: false,
    },
    mode: "onTouched",
  });

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast({
        title: "Location unavailable",
        description: "Geolocation not supported.",
        variant: "destructive" as any,
      });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        form.setValue("latitude", latitude, { shouldValidate: true });
        form.setValue("longitude", longitude, { shouldValidate: true });
        if (!form.getValues("address"))
          form.setValue(
            "address",
            `Lat ${latitude.toFixed(5)}, Lng ${longitude.toFixed(5)}`,
          );
        toast({
          title: "Location set",
          description: `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
        });
      },
      () =>
        toast({
          title: "Location error",
          description: "Could not obtain current location.",
          variant: "destructive" as any,
        }),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  const onFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setFilesMeta(
      files.map((f) => ({ name: f.name, sizeKB: Math.round(f.size / 1024) })),
    );
    form.setValue("docs", files);
  };

  const toggleServiceArea = (value: string, checked: boolean) => {
    const current = form.getValues("serviceAreas");
    form.setValue(
      "serviceAreas",
      checked
        ? Array.from(new Set([...current, value]))
        : current.filter((v) => v !== value),
      { shouldValidate: true },
    );
  };

  const onSubmit = async (values: FormValues) => {
    const payload = { ...values, filesMeta };
    try {
      if (isSupabaseConfigured) {
        const user = (await supabase!.auth.getUser()).data.user;
        const { error } = await supabase!.from("partner_applications").insert({
          org_name: values.orgName,
          org_type: values.orgType,
          website: values.website || null,
          contact_name: values.contactName,
          email: values.email,
          phone: values.phone || null,
          capacity: values.capacity,
          service_radius: Number(values.serviceRadius),
          service_areas: values.serviceAreas,
          license_id: values.licenseId,
          address: values.address,
          lat: values.latitude,
          lng: values.longitude,
          about: values.about,
          files_meta: filesMeta,
          user_id: user?.id || null,
          status: "pending",
        });
        if (error) throw error;
      } else {
        localStorage.setItem("fs.partnerApplication", JSON.stringify(payload));
        const apps = loadPartnerApplications();
        const newApp = {
          id: crypto.randomUUID(),
          orgName: values.orgName,
          orgType: values.orgType,
          website: values.website || null,
          contactName: values.contactName,
          email: values.email,
          phone: values.phone || null,
          capacity: values.capacity,
          serviceRadius: Number(values.serviceRadius),
          serviceAreas: values.serviceAreas,
          licenseId: values.licenseId,
          address: values.address,
          lat: values.latitude ?? null,
          lng: values.longitude ?? null,
          about: values.about,
          filesMeta,
          userId: null,
          status: "pending" as const,
          createdAt: new Date().toISOString(),
        };
        savePartnerApplications([newApp, ...apps]);
      }
      appendAudit({
        id: crypto.randomUUID(),
        actor: values.email,
        action: "app_submitted",
        target: values.orgName,
        at: new Date().toISOString(),
      });
    } catch (e) {
      toast({
        title: "Submission failed",
        description: (e as Error).message,
        variant: "destructive" as any,
      });
      return;
    }
    toast({
      title: "Application submitted",
      description: "We will verify your organization within 2-3 business days.",
    });
    navigate("/dashboard/ngo");
  };

  const AREAS = ["Downtown", "North", "East", "West", "South"];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-green-50 to-orange-50">
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-200">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-sustainability-green to-sustainability-orange rounded-lg flex items-center justify-center">
                <Leaf className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-gray-900">FoodShare</span>
            </Link>
            <Link to="/">
              <Button
                variant="ghost"
                className="text-gray-600 hover:text-sustainability-green"
              >
                <ArrowLeft className="w-4 h-4 mr-2" /> Back
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <Badge className="mb-3 bg-sustainability-orange/10 text-sustainability-orange border-sustainability-orange/20">
              Partner with Us
            </Badge>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">
              NGO Partnership Application
            </h1>
            <p className="text-gray-600 mt-2 max-w-2xl mx-auto">
              Join our network to receive real-time food donations and serve
              your community efficiently.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 items-start">
            {/* Form */}
            <Card className="lg:col-span-2 bg-white/90 backdrop-blur-sm shadow-2xl border-0">
              <CardHeader>
                <CardTitle>Organization Details</CardTitle>
                <CardDescription>
                  Provide accurate information for verification
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form
                    onSubmit={form.handleSubmit(onSubmit)}
                    className="space-y-6"
                  >
                    <div className="grid sm:grid-cols-2 gap-4">
                      <FormField
                        name="orgName"
                        control={form.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Organization Name</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <Input
                                  placeholder="KindMeals Foundation"
                                  className="pl-9"
                                  {...field}
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        name="orgType"
                        control={form.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Organization Type</FormLabel>
                            <FormControl>
                              <Select
                                value={field.value}
                                onValueChange={field.onChange}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectGroup>
                                    {[
                                      "Food Bank",
                                      "Shelter",
                                      "Community Kitchen",
                                      "Charity",
                                      "Other",
                                    ].map((t) => (
                                      <SelectItem key={t} value={t}>
                                        {t}
                                      </SelectItem>
                                    ))}
                                  </SelectGroup>
                                </SelectContent>
                              </Select>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <FormField
                        name="website"
                        control={form.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Website</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <Input
                                  placeholder="https://example.org"
                                  className="pl-9"
                                  {...field}
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        name="licenseId"
                        control={form.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>License / Registration ID</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Landmark className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <Input
                                  placeholder="ABC-123-XYZ"
                                  className="pl-9"
                                  {...field}
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <FormField
                        name="contactName"
                        control={form.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Primary Contact</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <Input
                                  placeholder="Jane Doe"
                                  className="pl-9"
                                  {...field}
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        name="email"
                        control={form.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <Input
                                  type="email"
                                  placeholder="you@example.org"
                                  className="pl-9"
                                  {...field}
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <FormField
                        name="phone"
                        control={form.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <Input
                                  type="tel"
                                  placeholder="+1 555 000 1111"
                                  className="pl-9"
                                  {...field}
                                />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        name="capacity"
                        control={form.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Capacity (meals/day)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min={10}
                                placeholder="100"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="grid sm:grid-cols-3 gap-4">
                      <FormField
                        name="address"
                        control={form.control}
                        render={({ field }) => (
                          <FormItem className="sm:col-span-2">
                            <FormLabel>Service Address</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <Input
                                  placeholder="Street, city, zip"
                                  className="pl-9"
                                  {...field}
                                />
                              </div>
                            </FormControl>
                            <FormDescription>
                              We match pickups near your service area
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="pt-6">
                        <Button
                          type="button"
                          variant="outline"
                          className="w-full"
                          onClick={useCurrentLocation}
                        >
                          Use current location
                        </Button>
                        {form.getValues("latitude") &&
                          form.getValues("longitude") && (
                            <p className="mt-2 text-xs text-gray-600">
                              {form.getValues("latitude")?.toFixed(5)},{" "}
                              {form.getValues("longitude")?.toFixed(5)}
                            </p>
                          )}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <FormField
                        name="serviceRadius"
                        control={form.control}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Service Radius (km)</FormLabel>
                            <FormControl>
                              <Select
                                value={field.value}
                                onValueChange={field.onChange}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select radius" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectGroup>
                                    {["5", "10", "25", "50"].map((r) => (
                                      <SelectItem key={r} value={r}>
                                        {r} km
                                      </SelectItem>
                                    ))}
                                  </SelectGroup>
                                </SelectContent>
                              </Select>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormItem>
                        <FormLabel>Service Areas</FormLabel>
                        <div className="grid grid-cols-2 gap-2 pt-2">
                          {AREAS.map((area) => (
                            <label
                              key={area}
                              className="flex items-center gap-2 rounded-md border p-2"
                            >
                              <Checkbox
                                checked={form
                                  .getValues("serviceAreas")
                                  .includes(area)}
                                onCheckedChange={(c) =>
                                  toggleServiceArea(area, Boolean(c))
                                }
                              />
                              <span className="text-sm">{area}</span>
                            </label>
                          ))}
                        </div>
                        <FormDescription>Select all that apply</FormDescription>
                        <FormMessage />
                      </FormItem>
                    </div>

                    <FormField
                      name="about"
                      control={form.control}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>About your mission</FormLabel>
                          <FormControl>
                            <Textarea
                              rows={4}
                              placeholder="Describe your programs, beneficiaries, and compliance practices"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div>
                      <FormLabel>Verification Documents</FormLabel>
                      <div className="mt-2 grid sm:grid-cols-2 gap-4">
                        <label className="flex flex-col items-center justify-center border border-dashed border-gray-300 rounded-xl bg-white/60 hover:bg-white transition-colors cursor-pointer p-6 text-center">
                          <input
                            ref={fileRef}
                            type="file"
                            multiple
                            accept="application/pdf,image/*"
                            className="hidden"
                            onChange={onFiles}
                          />
                          <FileUp className="w-8 h-8 text-sustainability-orange mb-2" />
                          <span className="text-sm text-gray-600">
                            Upload license, certificates, or IDs
                          </span>
                          <span className="text-xs text-gray-500">
                            PDF/JPG/PNG
                          </span>
                        </label>
                        <div className="rounded-xl border border-gray-200 bg-white/60 p-4 min-h-[140px]">
                          {filesMeta.length ? (
                            <ul className="space-y-2 text-sm">
                              {filesMeta.map((f, i) => (
                                <li
                                  key={i}
                                  className="flex items-center justify-between"
                                >
                                  <span className="truncate mr-3">
                                    {f.name}
                                  </span>
                                  <span className="text-gray-500">
                                    {f.sizeKB} KB
                                  </span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <div className="flex items-center gap-2 text-gray-500">
                              <Layers className="w-5 h-5" />
                              <span className="text-sm">
                                No documents uploaded
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <FormField
                      name="agree"
                      control={form.control}
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={field.onChange}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel className="font-normal">
                              I confirm the information provided is accurate and
                              agree to the platform's compliance policies.
                            </FormLabel>
                          </div>
                        </FormItem>
                      )}
                    />

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-2 text-gray-600 text-sm">
                        <ShieldCheck className="w-4 h-4 text-sustainability-green" />
                        Verified partners get priority matching and analytics.
                      </div>
                      <Button
                        type="submit"
                        className="bg-sustainability-green hover:bg-sustainability-green-dark"
                      >
                        Submit Application
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>

            {/* Sidebar info */}
            <Card className="bg-white/90 backdrop-blur-sm shadow-xl border-0">
              <CardHeader>
                <CardTitle>How It Works</CardTitle>
                <CardDescription>
                  Start receiving donations in 3 steps
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-gray-700">
                <div className="flex gap-3 items-start">
                  <span className="w-6 h-6 rounded-full bg-sustainability-green text-white flex items-center justify-center text-xs">
                    1
                  </span>
                  <div>
                    <p className="font-medium">Apply</p>
                    <p className="text-gray-600">
                      Complete the form with organization details
                    </p>
                  </div>
                </div>
                <div className="flex gap-3 items-start">
                  <span className="w-6 h-6 rounded-full bg-sustainability-orange text-white flex items-center justify-center text-xs">
                    2
                  </span>
                  <div>
                    <p className="font-medium">Verify</p>
                    <p className="text-gray-600">
                      We verify documents and service capacity
                    </p>
                  </div>
                </div>
                <div className="flex gap-3 items-start">
                  <span className="w-6 h-6 rounded-full bg-sustainability-blue text-white flex items-center justify-center text-xs">
                    3
                  </span>
                  <div>
                    <p className="font-medium">Start Receiving</p>
                    <p className="text-gray-600">
                      Get notified of nearby donations instantly
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 pt-2 text-gray-700">
                  <CheckCircle2 className="w-4 h-4 text-sustainability-green mt-0.5" />
                  No fees for registered non-profits.
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
