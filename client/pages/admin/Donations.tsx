import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AdminDonation, DonationStatus } from "./types";
import { appendAudit, saveDonations } from "./storage";

export default function Donations({
  items,
  onChange,
}: {
  items: AdminDonation[];
  onChange: (next: AdminDonation[]) => void;
}) {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState<DonationStatus | "all">("all");

  const filtered = useMemo(() => {
    return items.filter(
      (d) =>
        (status === "all" || d.status === status) &&
        (d.title.toLowerCase().includes(q.toLowerCase()) ||
          d.donorName.toLowerCase().includes(q.toLowerCase())),
    );
  }, [items, q, status]);

  const setStatusOf = (id: string, nextStatus: DonationStatus) => {
    const next = items.map((d) =>
      d.id === id ? { ...d, status: nextStatus } : d,
    );
    onChange(next);
    saveDonations(next);
    appendAudit({
      id: crypto.randomUUID(),
      actor: "admin",
      action: "donation_status_changed",
      target: id,
      meta: { status: nextStatus },
      at: new Date().toISOString(),
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Donations</CardTitle>
        <div className="flex gap-2">
          <Input
            placeholder="Search donations"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-56"
          />
          <Select value={status} onValueChange={(v) => setStatus(v as any)}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Filter status" />
            </SelectTrigger>
            <SelectContent>
              {(
                [
                  "all",
                  "pending",
                  "matched",
                  "picked_up",
                  "completed",
                  "expired",
                ] as const
              ).map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Donor</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Expiry</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((d) => (
              <TableRow key={d.id}>
                <TableCell className="font-medium">{d.title}</TableCell>
                <TableCell>{d.donorName}</TableCell>
                <TableCell>{d.category}</TableCell>
                <TableCell>{d.quantity}</TableCell>
                <TableCell>{new Date(d.expiryAt).toLocaleString()}</TableCell>
                <TableCell>
                  <Badge variant="outline" className="capitalize">
                    {d.status.replaceAll("_", " ")}
                  </Badge>
                </TableCell>
                <TableCell className="text-right space-x-2">
                  {(
                    [
                      "pending",
                      "matched",
                      "picked_up",
                      "completed",
                      "expired",
                    ] as const
                  ).map((s) => (
                    <Button
                      key={s}
                      size="sm"
                      variant="outline"
                      onClick={() => setStatusOf(d.id, s)}
                    >
                      {s.replaceAll("_", " ")}
                    </Button>
                  ))}
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center text-sm text-muted-foreground"
                >
                  No donations found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
