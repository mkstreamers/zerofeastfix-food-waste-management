import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import {
  Leaf,
  ArrowLeft,
  Upload as UploadIcon,
  Image as ImageIcon,
  MapPin,
  Navigation,
  Clock,
  Calendar,
  AlertTriangle,
  Trash2,
  CheckCircle2
} from "lucide-react";

const schema = z.object({
  title: z.string().min(3, "Enter a short title"),
  description: z.string().min(10, "Provide some details about the food"),
  category: z.enum(["cooked", "bakery", "produce", "packaged", "beverages", "other"]),
  quantity: z.string().min(1, "Enter quantity"),
  expiryAt: z.string().refine((v) => !Number.isNaN(new Date(v).getTime()), { message: "Enter a valid date & time" }),
  scheduleDate: z.string().refine((v) => !Number.isNaN(new Date(v).getTime()), { message: "Select a pickup date" }),
  scheduleSlot: z.enum(["09:00-12:00", "12:00-15:00", "15:00-18:00", "18:00-21:00"]),
  address: z.string().min(4, "Enter pickup address or use current location"),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  image: z.any().optional(),
});

type FormValues = z.infer<typeof schema>;

type Preview = { url: string; file: File | null; sizeKB: number } | null;

export default function Donate() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [preview, setPreview] = useState<Preview>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      description: "",
      category: "cooked",
      quantity: "",
      expiryAt: "",
      scheduleDate: "",
      scheduleSlot: "12:00-15:00",
      address: "",
      latitude: undefined,
      longitude: undefined,
      image: undefined,
    },
    mode: "onTouched",
  });

  const expiryStatus = useMemo(() => {
    const v = form.watch("expiryAt");
    if (!v) return { severity: "none" as const, text: "" };
    const now = new Date();
    const exp = new Date(v);
    const diffMs = exp.getTime() - now.getTime();
    const diffH = diffMs / (1000 * 60 * 60);
    if (diffH <= 0) return { severity: "error" as const, text: "Expired. Please update expiry time." };
    if (diffH <= 6) return { severity: "danger" as const, text: `Expires in ${Math.ceil(diffH)}h — urgent pickup recommended.` };
    if (diffH <= 24) return { severity: "warn" as const, text: `Expires in ${Math.ceil(diffH)}h — schedule pickup soon.` };
    return { severity: "ok" as const, text: "Fresh for more than 24h." };
  }, [form.watch("expiryAt")]);

  const onSubmit = async (values: FormValues) => {
    const payload = { ...values, imageMeta: preview ? { sizeKB: preview.sizeKB } : null };
    try {
      if (isSupabaseConfigured) {
        const user = (await supabase!.auth.getUser()).data.user;
        const { error } = await supabase!.from("donations").insert({
          title: values.title,
          description: values.description,
          category: values.category,
          quantity: values.quantity,
          expiry_at: values.expiryAt,
          schedule_date: values.scheduleDate,
          schedule_slot: values.scheduleSlot,
          address: values.address,
          lat: values.latitude,
          lng: values.longitude,
          image_meta: payload.imageMeta,
          user_id: user?.id || null,
        });
        if (error) throw error;
      } else {
        localStorage.setItem("fs.donation", JSON.stringify(payload));
      }
    } catch (e) {
      toast({ title: "Save failed", description: (e as Error).message, variant: "destructive" as any });
      return;
    }
    toast({ title: "Donation scheduled", description: "Your food donation has been created. We'll notify nearby NGOs." });
    navigate("/dashboard/donor");
  };

  const compressImage = (file: File, maxW = 1400, quality = 0.7): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Canvas not supported"));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (!blob) return reject(new Error("Compression failed"));
          resolve(blob);
          URL.revokeObjectURL(url);
        }, "image/jpeg", quality);
      };
      img.onerror = reject;
      img.src = url;
    });
  };

  const handlePickFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const blob = await compressImage(file);
      const compressedFile = new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), { type: "image/jpeg" });
      const url = URL.createObjectURL(compressedFile);
      setPreview({ url, file: compressedFile, sizeKB: Math.round(compressedFile.size / 1024) });
      form.setValue("image", compressedFile, { shouldValidate: true });
    } catch (err) {
      toast({ title: "Image error", description: "Could not process image. Try a different file.", variant: "destructive" as any });
    }
  };

  const clearImage = () => {
    if (preview?.url) URL.revokeObjectURL(preview.url);
    setPreview(null);
    form.setValue("image", undefined);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast({ title: "Location unavailable", description: "Geolocation not supported in this browser.", variant: "destructive" as any });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        form.setValue("latitude", latitude, { shouldValidate: true });
        form.setValue("longitude", longitude, { shouldValidate: true });
        const addr = `Lat ${latitude.toFixed(5)}, Lng ${longitude.toFixed(5)}`;
        if (!form.getValues("address")) form.setValue("address", addr);
        toast({ title: "Location set", description: addr });
      },
      () => toast({ title: "Location error", description: "Could not obtain current location.", variant: "destructive" as any }),
      { enableHighAccuracy: true, timeout: 8000 },
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-green-50 to-orange-50">
      {/* Header */}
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
              <Button variant="ghost" className="text-gray-600 hover:text-sustainability-green">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <Badge className="mb-3 bg-sustainability-green/10 text-sustainability-green border-sustainability-green/20">Donate Food</Badge>
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900">Share surplus, feed communities</h1>
            <p className="text-gray-600 mt-2 max-w-2xl mx-auto">Upload details of your surplus food, set an expiry, and schedule a pickup. We'll notify nearby NGOs instantly.</p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 items-start">
            {/* Form */}
            <Card className="lg:col-span-2 bg-white/90 backdrop-blur-sm shadow-2xl border-0">
              <CardHeader>
                <CardTitle>Food Details</CardTitle>
                <CardDescription>Provide accurate info for safe and efficient distribution</CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    {/* Image uploader */}
                    <div>
                      <FormLabel>Food images</FormLabel>
                      <div className="mt-2 grid sm:grid-cols-2 gap-4">
                        <label className="flex flex-col items-center justify-center border border-dashed border-gray-300 rounded-xl bg-white/60 hover:bg-white transition-colors cursor-pointer p-6 text-center">
                          <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handlePickFile} />
                          <UploadIcon className="w-8 h-8 text-sustainability-green mb-2" />
                          <span className="text-sm text-gray-600">Click to upload or drag & drop</span>
                          <span className="text-xs text-gray-500">JPEG/PNG up to 10MB</span>
                        </label>
                        <div className="rounded-xl border border-gray-200 bg-white/60 p-4 min-h-[140px] flex items-center justify-center">
                          {preview ? (
                            <div className="relative w-full">
                              <img src={preview.url} alt="Preview" className="w-full h-40 object-cover rounded-lg" />
                              <div className="mt-2 flex items-center justify-between">
                                <span className="text-xs text-gray-600">Compressed ~{preview.sizeKB} KB</span>
                                <Button type="button" variant="outline" onClick={clearImage} className="h-8 px-2 text-red-600 border-red-200 hover:bg-red-50">
                                  <Trash2 className="w-4 h-4 mr-1" /> Remove
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center gap-2 text-gray-500">
                              <ImageIcon className="w-5 h-5" />
                              <span className="text-sm">No image selected</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Title & Category */}
                    <div className="grid sm:grid-cols-3 gap-4">
                      <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem className="sm:col-span-2">
                            <FormLabel>Title</FormLabel>
                            <FormControl>
                              <Input placeholder="Fresh sandwiches, 20 pcs" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="category"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Category</FormLabel>
                            <FormControl>
                              <Select value={field.value} onValueChange={field.onChange}>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectGroup>
                                    <SelectItem value="cooked">Cooked</SelectItem>
                                    <SelectItem value="bakery">Bakery</SelectItem>
                                    <SelectItem value="produce">Produce</SelectItem>
                                    <SelectItem value="packaged">Packaged</SelectItem>
                                    <SelectItem value="beverages">Beverages</SelectItem>
                                    <SelectItem value="other">Other</SelectItem>
                                  </SelectGroup>
                                </SelectContent>
                              </Select>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Description & Quantity */}
                    <div className="grid sm:grid-cols-3 gap-4">
                      <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem className="sm:col-span-2">
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Textarea placeholder="Ingredients, allergens, packaging, storage notes..." rows={4} {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="quantity"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Quantity</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g. 20 servings / 5kg" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Expiry & Scheduling */}
                    <div className="grid sm:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="expiryAt"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Expiry date & time</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Clock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <Input type="datetime-local" className="pl-9" {...field} />
                              </div>
                            </FormControl>
                            {expiryStatus.severity !== "none" && (
                              <p
                                className={
                                  "mt-2 text-sm " +
                                  (expiryStatus.severity === "danger"
                                    ? "text-red-600"
                                    : expiryStatus.severity === "warn"
                                    ? "text-orange-600"
                                    : expiryStatus.severity === "error"
                                    ? "text-red-700 font-medium"
                                    : "text-gray-500")
                                }
                              >
                                <AlertTriangle className="inline w-4 h-4 mr-1" /> {expiryStatus.text}
                              </p>
                            )}
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="scheduleDate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Pickup date</FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                  <Input type="date" className="pl-9" {...field} />
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="scheduleSlot"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Time slot</FormLabel>
                              <FormControl>
                                <Select value={field.value} onValueChange={field.onChange}>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select slot" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectGroup>
                                      <SelectItem value="09:00-12:00">09:00 - 12:00</SelectItem>
                                      <SelectItem value="12:00-15:00">12:00 - 15:00</SelectItem>
                                      <SelectItem value="15:00-18:00">15:00 - 18:00</SelectItem>
                                      <SelectItem value="18:00-21:00">18:00 - 21:00</SelectItem>
                                    </SelectGroup>
                                  </SelectContent>
                                </Select>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>

                    {/* Location */}
                    <div className="grid sm:grid-cols-3 gap-4">
                      <FormField
                        control={form.control}
                        name="address"
                        render={({ field }) => (
                          <FormItem className="sm:col-span-2">
                            <FormLabel>Pickup address</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <Input placeholder="Street, city, zip" className="pl-9" {...field} />
                              </div>
                            </FormControl>
                            <FormDescription>Provide entrance/parking instructions if needed in description</FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="pt-6">
                        <Button type="button" variant="outline" onClick={useCurrentLocation} className="w-full">
                          <Navigation className="w-4 h-4 mr-2" /> Use current location
                        </Button>
                        {(form.getValues("latitude") && form.getValues("longitude")) && (
                          <p className="mt-2 text-xs text-gray-600">
                            {form.getValues("latitude")?.toFixed(5)}, {form.getValues("longitude")?.toFixed(5)}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <div className="flex items-center gap-2 text-gray-600 text-sm">
                        <CheckCircle2 className="w-4 h-4 text-sustainability-green" />
                        Donations are verified and matched with nearby NGOs automatically.
                      </div>
                      <Button type="submit" className="bg-sustainability-green hover:bg-sustainability-green-dark">
                        Submit Donation
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>

            {/* Sidebar tips */}
            <Card className="bg-white/90 backdrop-blur-sm shadow-xl border-0">
              <CardHeader>
                <CardTitle>Guidelines</CardTitle>
                <CardDescription>Keep food safe and traceable</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm text-gray-700">
                <div className="flex gap-2">
                  <span className="w-2 h-2 rounded-full bg-sustainability-green mt-2" />
                  Label allergens and ingredients clearly in the description
                </div>
                <div className="flex gap-2">
                  <span className="w-2 h-2 rounded-full bg-sustainability-orange mt-2" />
                  Use sealed containers and note storage requirements
                </div>
                <div className="flex gap-2">
                  <span className="w-2 h-2 rounded-full bg-sustainability-blue mt-2" />
                  Schedule pickup before the expiry window ends
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
