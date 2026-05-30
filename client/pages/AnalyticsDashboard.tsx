import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent
} from "@/components/ui/chart";
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from "recharts";
import { Download, FileText, PieChart as PieIcon, BarChart3, LineChart as LineIcon, Leaf, ArrowLeft } from "lucide-react";

export default function AnalyticsDashboard() {
  const [range, setRange] = useState<"week" | "month" | "30d">("week");

  const kpis = useMemo(() => {
    const base = { saved: 45230, donations: 1380, meals: 90450 };
    if (range === "week") return base;
    if (range === "30d") return { saved: base.saved * 3, donations: base.donations * 3, meals: base.meals * 3 };
    return { saved: base.saved * 4.2, donations: Math.round(base.donations * 4.2), meals: Math.round(base.meals * 4.2) };
  }, [range]);

  const perNgo = useMemo(() => (
    [
      { ngo: "Helping Hands", donations: 240 },
      { ngo: "Food Forward", donations: 210 },
      { ngo: "Green Plate", donations: 180 },
      { ngo: "ShareBite", donations: 160 },
      { ngo: "KindMeals", donations: 130 },
    ]
  ), []);

  const categories = useMemo(() => (
    [
      { name: "Cooked", value: 38 },
      { name: "Produce", value: 26 },
      { name: "Bakery", value: 18 },
      { name: "Packaged", value: 12 },
      { name: "Beverages", value: 6 },
    ]
  ), []);

  const co2Series = useMemo(() => {
    const points = range === "week" ? 7 : range === "30d" ? 30 : 30;
    return Array.from({ length: points }).map((_, i) => ({
      day: new Date(Date.now() - (points - 1 - i) * 24 * 3600 * 1000).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
      co2: 120 + (i * 13) % 40 + (range !== "week" ? 30 : 0),
    }));
  }, [range]);

  const chartColors = {
    donations: { color: "hsl(var(--sustainability-green))" },
    co2: { color: "hsl(var(--sustainability-orange))" },
    cooked: { color: "hsl(var(--sustainability-green))" },
    produce: { color: "hsl(var(--sustainability-blue))" },
    bakery: { color: "#f59e0b" },
    packaged: { color: "#8b5cf6" },
    beverages: { color: "#ef4444" },
  } as const;

  const recentActivity = useMemo(() => (
    [
      { time: "2m", text: "New donation from City Bakery: 50 bagels" },
      { time: "25m", text: "Helping Hands picked up donation from Green Cafe" },
      { time: "1h", text: "CO₂ saved surpassed 45k kg" },
      { time: "3h", text: "KindMeals onboarded as partner NGO" },
    ]
  ), []);

  const exportCSV = () => {
    const rows = [
      ["Metric", "Value"],
      ["Total Food Saved (kg)", String(kpis.saved)],
      ["Total Donations", String(kpis.donations)],
      ["Meals Served", String(kpis.meals)],
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `analytics-${range}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPDF = () => {
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<!doctype html><html><head><title>Analytics Report</title></head><body>
      <h1>Analytics Report</h1>
      <p>Range: ${range}</p>
      <ul>
        <li>Total Food Saved (kg): ${kpis.saved.toLocaleString()}</li>
        <li>Total Donations: ${kpis.donations.toLocaleString()}</li>
        <li>Meals Served: ${kpis.meals.toLocaleString()}</li>
      </ul>
      <script>window.onload = () => window.print();<\/script>
    </body></html>`);
    w.document.close();
  };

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
            <div className="flex gap-2">
              <Button variant="outline" onClick={exportCSV}><Download className="w-4 h-4 mr-2" /> CSV</Button>
              <Button className="bg-sustainability-green hover:bg-sustainability-green-dark" onClick={exportPDF}><FileText className="w-4 h-4 mr-2" /> PDF</Button>
            </div>
          </div>
        </div>
      </header>

      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <Badge className="mb-2 bg-sustainability-green/10 text-sustainability-green border-sustainability-green/20">Analytics</Badge>
              <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
              <p className="text-gray-600">Monitor donations and impact across the platform</p>
            </div>
            <div className="flex gap-2">
              <Button variant={range === "week" ? "default" : "outline"} onClick={() => setRange("week")}>Last Week</Button>
              <Button variant={range === "month" ? "default" : "outline"} onClick={() => setRange("month")}>Last Month</Button>
              <Button variant={range === "30d" ? "default" : "outline"} onClick={() => setRange("30d")}>Last 30 Days</Button>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Food Saved (kg)</p>
                    <p className="text-3xl font-bold">{kpis.saved.toLocaleString()}</p>
                  </div>
                  <PieIcon className="w-8 h-8 text-sustainability-green" />
                </div>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Donations</p>
                    <p className="text-3xl font-bold">{kpis.donations.toLocaleString()}</p>
                  </div>
                  <BarChart3 className="w-8 h-8 text-sustainability-orange" />
                </div>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Meals Served</p>
                    <p className="text-3xl font-bold">{kpis.meals.toLocaleString()}</p>
                  </div>
                  <LineIcon className="w-8 h-8 text-sustainability-blue" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts grid */}
          <div className="grid lg:grid-cols-3 gap-6 mb-6">
            {/* Bar: per NGO */}
            <Card className="lg:col-span-2 border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Donations per NGO</CardTitle>
                <CardDescription>Top performing partners</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={{ donations: { color: chartColors.donations.color } }} className="aspect-[16/10]">
                  <BarChart data={perNgo} margin={{ left: 12, right: 12 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="ngo" tickLine={false} axisLine={false} tickMargin={8} />
                    <YAxis tickLine={false} axisLine={false} tickMargin={8} />
                    <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
                    <Bar dataKey="donations" fill="var(--color-donations)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>

            {/* Pie: categories */}
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Food Categories</CardTitle>
                <CardDescription>Distribution by type</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={{}} className="aspect-[16/12]">
                  <PieChart>
                    <Pie data={categories} dataKey="value" nameKey="name" innerRadius={45} outerRadius={70} paddingAngle={6}>
                      {categories.map((entry, index) => (
                        <Cell key={`c-${index}`} fill={[
                          "hsl(var(--sustainability-green))",
                          "hsl(var(--sustainability-blue))",
                          "#f59e0b",
                          "#8b5cf6",
                          "#ef4444",
                        ][index % 5]} />
                      ))}
                    </Pie>
                    <ChartTooltip cursor={false} content={<ChartTooltipContent nameKey="name" />} />
                    <ChartLegend content={<ChartLegendContent />} />
                  </PieChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>

          {/* Line: CO2 over time */}
          <div className="grid gap-6 mb-6">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>CO₂ Saved Over Time</CardTitle>
                <CardDescription>Cumulative reduction across the selected range</CardDescription>
              </CardHeader>
              <CardContent>
                <ChartContainer config={{ co2: { color: chartColors.co2.color } }} className="aspect-[16/6]">
                  <LineChart data={co2Series} margin={{ left: 12, right: 12 }}>
                    <CartesianGrid vertical={false} />
                    <XAxis dataKey="day" tickLine={false} axisLine={false} tickMargin={8} />
                    <YAxis tickLine={false} axisLine={false} tickMargin={8} />
                    <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
                    <Line dataKey="co2" strokeWidth={2} stroke="var(--color-co2)" dot={false} type="monotone" />
                  </LineChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>

          {/* Recent activity */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {recentActivity.map((a, i) => (
                  <div key={i} className="flex items-center justify-between rounded-md border p-3">
                    <span className="text-sm text-gray-700">{a.text}</span>
                    <span className="text-xs text-muted-foreground">{a.time}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card className="border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Quick Links</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-3">
                <Link to="/donate"><Button><ArrowLeft className="w-4 h-4 mr-2 rotate-180" /> Donate Food</Button></Link>
                <Link to="/dashboard/donor"><Button variant="outline">Go to Donor Dashboard</Button></Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
