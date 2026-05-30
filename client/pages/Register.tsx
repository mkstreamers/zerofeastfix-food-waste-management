import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Leaf, Mail, Lock, Building2, Globe, Phone, User, ArrowLeft, UserPlus } from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

const passwordSchema = z
  .string()
  .min(8, "At least 8 characters")
  .regex(/[a-z]/, "Include a lowercase letter")
  .regex(/[A-Z]/, "Include an uppercase letter")
  .regex(/[0-9]/, "Include a number");

const schema = z
  .object({
    role: z.enum(["donor", "ngo"], { required_error: "Select a role" }),
    fullName: z.string().min(2, "Enter your name"),
    email: z.string().email("Enter a valid email"),
    phone: z.string().optional(),
    password: passwordSchema,
    confirmPassword: z.string(),
    orgName: z.string().optional(),
    orgWebsite: z.string().url("Enter a valid URL").optional(),
    agree: z.literal(true, { errorMap: () => ({ message: "You must agree to continue" }) }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .refine((data) => (data.role === "ngo" ? !!data.orgName : true), {
    message: "Organization name is required for NGOs",
    path: ["orgName"],
  });

type FormValues = z.infer<typeof schema>;

export default function Register() {
  const navigate = useNavigate();
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      role: "donor",
      fullName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      orgName: "",
      orgWebsite: "",
      agree: false,
    },
    mode: "onTouched",
  });

  const role = form.watch("role");
  const password = form.watch("password");

  const passwordScore = useMemo(() => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    return score; // 0-4
  }, [password]);

  useEffect(() => {
    const fontClass = "font-loaded";
    document.documentElement.classList.add(fontClass);
    return () => document.documentElement.classList.remove(fontClass);
  }, []);

  const onSubmit = async (values: FormValues) => {
    try {
      if (isSupabaseConfigured) {
        const { error } = await supabase!.auth.signUp({
          email: values.email,
          password: values.password,
          options: { data: { role: values.role, name: values.fullName, phone: values.phone, orgName: values.orgName, orgWebsite: values.orgWebsite } },
        });
        if (error) throw error;
      }
    } catch (e) {
      alert((e as Error).message);
      return;
    }
    const dest = values.role === "donor" ? "/dashboard/donor" : "/dashboard/ngo";
    localStorage.setItem("fs.account", JSON.stringify({ role: values.role, name: values.fullName, email: values.email }));
    navigate(dest);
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
            <Link to="/login">
              <Button variant="ghost" className="text-gray-600 hover:text-sustainability-green">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Login
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="pt-24 pb-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-10 items-start">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-4">Create your account</h1>
              <p className="text-lg text-gray-600 mb-8">Join our movement to reduce food waste and feed communities in need.</p>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-5 rounded-xl bg-white/80 shadow border border-gray-100">
                  <div className="text-2xl font-bold text-sustainability-green">Donors</div>
                  <div className="text-sm text-gray-600">Share surplus food</div>
                </div>
                <div className="p-5 rounded-xl bg-white/80 shadow border border-gray-100">
                  <div className="text-2xl font-bold text-sustainability-orange">NGOs</div>
                  <div className="text-sm text-gray-600">Distribute efficiently</div>
                </div>
              </div>
            </div>

            <Card className="bg-white/90 backdrop-blur-sm shadow-2xl border-0">
              <CardHeader>
                <CardTitle className="text-2xl">Create Account</CardTitle>
                <CardDescription>Choose your role and enter your details</CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    {/* Role */}
                    <FormField
                      control={form.control}
                      name="role"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Role</FormLabel>
                          <FormControl>
                            <RadioGroup
                              onValueChange={field.onChange}
                              value={field.value}
                              className="grid grid-cols-2 gap-3"
                            >
                              <div className="flex items-center space-x-2 rounded-md border border-gray-200 p-3 hover:border-sustainability-green transition-colors">
                                <RadioGroupItem value="donor" id="role-donor" />
                                <label htmlFor="role-donor" className="text-sm font-medium leading-none">Donor</label>
                              </div>
                              <div className="flex items-center space-x-2 rounded-md border border-gray-200 p-3 hover:border-sustainability-green transition-colors">
                                <RadioGroupItem value="ngo" id="role-ngo" />
                                <label htmlFor="role-ngo" className="text-sm font-medium leading-none">NGO</label>
                              </div>
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Full name */}
                    <FormField
                      control={form.control}
                      name="fullName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full name</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                              <Input placeholder="Jane Doe" className="pl-9" {...field} />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Email */}
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                              <Input type="email" placeholder="you@example.com" className="pl-9" {...field} />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Phone */}
                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone (optional)</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                              <Input type="tel" placeholder="+1 555 000 1111" className="pl-9" {...field} />
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* NGO-only fields */}
                    {role === "ngo" && (
                      <div className="grid sm:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="orgName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Organization name</FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                  <Input placeholder="GoodFood Foundation" className="pl-9" {...field} />
                                </div>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="orgWebsite"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Organization website</FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                  <Input placeholder="https://example.org" className="pl-9" {...field} />
                                </div>
                              </FormControl>
                              <FormDescription>Public website or profile for verification</FormDescription>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    )}

                    {/* Passwords */}
                    <div className="grid sm:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Password</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <Input type="password" placeholder="••••••••" className="pl-9" {...field} />
                              </div>
                            </FormControl>
                            <FormDescription>
                              Use 8+ chars with upper & lower case and a number
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="confirmPassword"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Confirm password</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                                <Input type="password" placeholder="••••••••" className="pl-9" {...field} />
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Password strength */}
                    <div aria-hidden className="grid grid-cols-4 gap-2">
                      {Array.from({ length: 4 }).map((_, i) => (
                        <div
                          key={i}
                          className={[
                            "h-1.5 rounded-full transition-colors",
                            passwordScore > i ? (i < 2 ? "bg-red-400" : i === 2 ? "bg-yellow-400" : "bg-sustainability-green") : "bg-gray-200",
                          ].join(" ")}
                        />
                      ))}
                    </div>

                    {/* Terms */}
                    <FormField
                      control={form.control}
                      name="agree"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel className="font-normal">
                              I agree to the <Link to="/terms" className="text-sustainability-green underline">Terms</Link> and <Link to="/privacy" className="text-sustainability-green underline">Privacy Policy</Link>
                            </FormLabel>
                          </div>
                        </FormItem>
                      )}
                    />

                    <Button type="submit" className="w-full bg-sustainability-green hover:bg-sustainability-green-dark">
                      <UserPlus className="w-4 h-4 mr-2" /> Create Account
                    </Button>
                    <p className="text-center text-sm text-gray-600">
                      Already have an account? <Link to="/login" className="text-sustainability-orange hover:underline">Sign in</Link>
                    </p>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
