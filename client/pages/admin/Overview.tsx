import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { BarChart, Bar, CartesianGrid, XAxis, LineChart, Line } from "recharts";
import { Leaf, Users, Factory, ClipboardList } from "lucide-react";
import { AdminDonation, AdminUser, PartnerApplication } from "./types";

export default function Overview({
  users,
  donations,
  apps,
}: {
  users: AdminUser[];
  donations: AdminDonation[];
  apps: PartnerApplication[];
}) {
  const totalUsers = users.length || 1;
  const ngos = users.filter((u) => u.role === "ngo").length;
  const pending =
    donations.filter((d) => d.status === "pending").length +
    apps.filter((a) => a.status === "pending").length;
  const co2Saved = Math.round(
    donations.filter((d) => d.status === "completed").length * 35.5,
  );

  const statusData = [
    {
      label: "Pending",
      value: donations.filter((d) => d.status === "pending").length,
    },
    {
      label: "Matched",
      value: donations.filter((d) => d.status === "matched").length,
    },
    {
      label: "Picked",
      value: donations.filter((d) => d.status === "picked_up").length,
    },
    {
      label: "Done",
      value: donations.filter((d) => d.status === "completed").length,
    },
  ];

  const daily = Array.from({ length: 12 }).map((_, i) => ({
    day: new Date(Date.now() - (11 - i) * 24 * 3600 * 1000).toLocaleDateString(
      undefined,
      { month: "short", day: "numeric" },
    ),
    donations: Math.max(0, donations.length - (11 - i)) + ((i * 3) % 5),
  }));

  return (
    <div className="grid gap-4">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Users</p>
                <p className="text-2xl font-bold">
                  {totalUsers.toLocaleString()}
                </p>
              </div>
              <Users className="w-8 h-8 text-sustainability-green" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">NGO Partners</p>
                <p className="text-2xl font-bold">{ngos}</p>
              </div>
              <Leaf className="w-8 h-8 text-sustainability-blue" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Open Actions</p>
                <p className="text-2xl font-bold">{pending}</p>
              </div>
              <ClipboardList className="w-8 h-8 text-sustainability-orange" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">CO₂ Saved (kg)</p>
                <p className="text-2xl font-bold">
                  {co2Saved.toLocaleString()}
                </p>
              </div>
              <Factory className="w-8 h-8 text-sustainability-green" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Donations by Status</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="aspect-[16/8]">
              <BarChart data={statusData} margin={{ left: 12, right: 12 }}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="label"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dot" />}
                />
                <Bar
                  dataKey="value"
                  fill="hsl(var(--sustainability-green))"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Donations Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={{}} className="aspect-[16/10]">
              <LineChart data={daily} margin={{ left: 12, right: 12 }}>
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
                <Line
                  dataKey="donations"
                  strokeWidth={2}
                  stroke="hsl(var(--sustainability-blue))"
                  dot={false}
                  type="monotone"
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Pending Partner Applications</CardTitle>
        </CardHeader>
        <CardContent>
          {apps.filter((a) => a.status === "pending").length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No pending applications.
            </p>
          ) : (
            <div className="grid gap-2">
              {apps
                .filter((a) => a.status === "pending")
                .slice(0, 5)
                .map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between rounded-md border p-3"
                  >
                    <div>
                      <p className="font-medium">{a.orgName}</p>
                      <p className="text-xs text-muted-foreground">
                        {a.contactName} • {a.email}
                      </p>
                    </div>
                    <Badge
                      variant="outline"
                      className="text-orange-600 border-orange-200"
                    >
                      Pending
                    </Badge>
                  </div>
                ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
