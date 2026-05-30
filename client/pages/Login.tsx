import { useEffect } from "react";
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
import { Leaf, Mail, Lock, ArrowLeft, LogIn } from "lucide-react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import { useState } from "react";

const schema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "At least 6 characters"),
  remember: z.boolean().optional(),
  role: z.enum(["donor", "ngo", "admin"]) 
});

type FormValues = z.infer<typeof schema>;

export default function Login() {
  const navigate = useNavigate();
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "", remember: false, role: "donor" },
    mode: "onTouched"
  });

  useEffect(() => {
    const fontClass = "font-loaded";
    document.documentElement.classList.add(fontClass);
    return () => document.documentElement.classList.remove(fontClass);
  }, []);

  const [mfaChallengeId, setMfaChallengeId] = useState<string | null>(null);
  const [mfaFactorId, setMfaFactorId] = useState<string | null>(null);
  const [otp, setOtp] = useState("");
  const [pendingRole, setPendingRole] = useState<FormValues["role"]>("donor");

  const onSubmit = async (values: FormValues) => {
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase!.auth.signInWithPassword({ email: values.email, password: values.password });
        if (error) {
          // Try MFA flow
          const { data: factors } = await supabase!.auth.mfa.listFactors();
          const totp = (factors?.totp || [])[0];
          if (totp) {
            const { data: challenge, error: chErr } = await supabase!.auth.mfa.challenge({ factorId: totp.id });
            if (chErr) throw chErr;
            setMfaFactorId(totp.id);
            setMfaChallengeId(challenge.id);
            setPendingRole(values.role);
            return; // Show OTP input
          }
          throw error;
        }
        await supabase!.auth.updateUser({ data: { role: values.role } });
      } else {
        localStorage.setItem("fs.auth", JSON.stringify({ email: values.email }));
      }
    } catch (e) {
      alert((e as Error).message);
      return;
    }
    localStorage.setItem("fs.role", values.role);
    if (values.remember) localStorage.setItem("fs.auth", JSON.stringify({ email: values.email }));
    const route = values.role === "donor" ? "/dashboard/donor" : values.role === "ngo" ? "/dashboard/ngo" : "/dashboard/admin";
    navigate(route);
  };

  const verifyOtp = async () => {
    if (!isSupabaseConfigured || !mfaFactorId || !mfaChallengeId) return;
    const { error } = await supabase!.auth.mfa.verify({ factorId: mfaFactorId, challengeId: mfaChallengeId, code: otp });
    if (error) {
      alert(error.message);
      return;
    }
    await supabase!.auth.updateUser({ data: { role: pendingRole } });
    localStorage.setItem("fs.role", pendingRole);
    const route = pendingRole === "donor" ? "/dashboard/donor" : pendingRole === "ngo" ? "/dashboard/ngo" : "/dashboard/admin";
    navigate(route);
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
      <main className="pt-24 pb-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div className="hidden lg:block">
              <div className="max-w-xl mx-auto">
                <h1 className="text-4xl font-bold text-gray-900 mb-4">Welcome back</h1>
                <p className="text-lg text-gray-600 mb-8">Log in to manage donations, track impact, and help reduce food waste.</p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-5 rounded-xl bg-white/80 shadow border border-gray-100">
                    <div className="text-2xl font-bold text-sustainability-green">Secure</div>
                    <div className="text-sm text-gray-600">Role-based access</div>
                  </div>
                  <div className="p-5 rounded-xl bg-white/80 shadow border border-gray-100">
                    <div className="text-2xl font-bold text-sustainability-orange">Fast</div>
                    <div className="text-sm text-gray-600">Instant access</div>
                  </div>
                  <div className="p-5 rounded-xl bg-white/80 shadow border border-gray-100">
                    <div className="text-2xl font-bold text-sustainability-blue">Unified</div>
                    <div className="text-sm text-gray-600">One platform</div>
                  </div>
                  <div className="p-5 rounded-xl bg-white/80 shadow border border-gray-100">
                    <div className="text-2xl font-bold text-gray-900">Impact</div>
                    <div className="text-sm text-gray-600">Real-time tracking</div>
                  </div>
                </div>
              </div>
            </div>

            <Card className="bg-white/90 backdrop-blur-sm shadow-2xl border-0">
              <CardHeader>
                <CardTitle className="text-2xl">Login</CardTitle>
                <CardDescription>Choose your role and enter your credentials</CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
                              className="grid grid-cols-3 gap-3"
                            >
                              <div className="flex items-center space-x-2 rounded-md border border-gray-200 p-3 hover:border-sustainability-green transition-colors">
                                <RadioGroupItem value="donor" id="role-donor" />
                                <label htmlFor="role-donor" className="text-sm font-medium leading-none">Donor</label>
                              </div>
                              <div className="flex items-center space-x-2 rounded-md border border-gray-200 p-3 hover:border-sustainability-green transition-colors">
                                <RadioGroupItem value="ngo" id="role-ngo" />
                                <label htmlFor="role-ngo" className="text-sm font-medium leading-none">NGO</label>
                              </div>
                              <div className="flex items-center space-x-2 rounded-md border border-gray-200 p-3 hover:border-sustainability-green transition-colors">
                                <RadioGroupItem value="admin" id="role-admin" />
                                <label htmlFor="role-admin" className="text-sm font-medium leading-none">Admin</label>
                              </div>
                            </RadioGroup>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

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
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="flex items-center justify-between">
                      <FormField
                        control={form.control}
                        name="remember"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                            <FormControl>
                              <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                            </FormControl>
                            <div className="space-y-1 leading-none">
                              <FormLabel className="font-normal">Remember me</FormLabel>
                            </div>
                          </FormItem>
                        )}
                      />
                      <Link to="#" className="text-sm text-sustainability-green hover:underline">
                        Forgot password?
                      </Link>
                    </div>

                    <Button type="submit" className="w-full bg-sustainability-green hover:bg-sustainability-green-dark">
                      <LogIn className="w-4 h-4 mr-2" /> Sign In
                    </Button>

                    <p className="text-center text-sm text-gray-600">
                      New to FoodShare? <Link to="/register" className="text-sustainability-orange hover:underline">Create an account</Link>
                    </p>
                    {isSupabaseConfigured && mfaChallengeId && (
                      <div className="space-y-3 border-t pt-4">
                        <FormLabel>Enter your 6‑digit OTP</FormLabel>
                        <Input inputMode="numeric" pattern="[0-9]*" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} placeholder="123456" />
                        <Button type="button" onClick={verifyOtp} className="w-full">Verify OTP</Button>
                        <p className="text-xs text-muted-foreground">Open your authenticator app to find the current code.</p>
                      </div>
                    )}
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
