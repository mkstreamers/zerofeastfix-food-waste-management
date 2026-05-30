import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableHeader,
  TableRow,
  TableHead,
  TableBody,
  TableCell,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PartnerApplication } from "./types";
import { appendAudit, savePartnerApplications } from "./storage";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export default function Approvals({
  apps,
  onChange,
}: {
  apps: PartnerApplication[];
  onChange: (next: PartnerApplication[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<PartnerApplication | null>(null);

  const decide = async (
    app: PartnerApplication,
    status: "approved" | "rejected",
  ) => {
    const next = apps.map((a) => (a.id === app.id ? { ...a, status } : a));
    onChange(next);
    savePartnerApplications(next);
    if (isSupabaseConfigured) {
      try {
        await supabase!
          .from("partner_applications")
          .update({ status })
          .eq("id", app.id as any);
      } catch {}
    }
    appendAudit({
      id: crypto.randomUUID(),
      actor: "admin",
      action: status === "approved" ? "app_approved" : "app_rejected",
      target: String(app.id),
      at: new Date().toISOString(),
    });
    setOpen(false);
  };

  const view = (a: PartnerApplication) => {
    setSelected(a);
    setOpen(true);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Partner Applications</CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Organization</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Capacity</TableHead>
              <TableHead>Radius</TableHead>
              <TableHead>Areas</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {apps.map((a) => (
              <TableRow key={a.id}>
                <TableCell className="font-medium">{a.orgName}</TableCell>
                <TableCell>
                  <div className="text-sm">{a.contactName}</div>
                  <div className="text-xs text-muted-foreground">
                    {a.email}
                    {a.phone ? ` • ${a.phone}` : ""}
                  </div>
                </TableCell>
                <TableCell>{a.capacity}/day</TableCell>
                <TableCell>{a.serviceRadius} km</TableCell>
                <TableCell>{a.serviceAreas.join(", ")}</TableCell>
                <TableCell>
                  <Badge
                    variant="outline"
                    className={
                      a.status === "pending"
                        ? "text-orange-600 border-orange-200"
                        : a.status === "approved"
                          ? "text-sustainability-green border-sustainability-green/30"
                          : "text-red-600 border-red-200"
                    }
                  >
                    {a.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right space-x-2">
                  <Button size="sm" variant="outline" onClick={() => view(a)}>
                    View
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => decide(a, "approved")}
                  >
                    Approve
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => decide(a, "rejected")}
                  >
                    Reject
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {apps.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center text-sm text-muted-foreground"
                >
                  No applications.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Application Details</DialogTitle>
          </DialogHeader>
          {selected && (
            <ScrollArea className="max-h-[70vh] pr-2">
              <div className="grid gap-4">
                <div className="grid sm:grid-cols-2 gap-3">
                  <Detail label="Organization" value={selected.orgName} />
                  <Detail label="Type" value={selected.orgType} />
                  <Detail label="Website" value={selected.website || "—"} />
                  <Detail
                    label="Contact"
                    value={`${selected.contactName}${selected.phone ? ` • ${selected.phone}` : ""}`}
                  />
                  <Detail label="Email" value={selected.email} />
                  <Detail label="Capacity" value={`${selected.capacity}/day`} />
                  <Detail
                    label="Service radius"
                    value={`${selected.serviceRadius} km`}
                  />
                  <Detail
                    label="Areas"
                    value={selected.serviceAreas.join(", ")}
                  />
                  <Detail label="License/ID" value={selected.licenseId} />
                  <Detail label="Address" value={selected.address} />
                  <Detail
                    label="Location"
                    value={`${selected.lat ?? "—"}, ${selected.lng ?? "—"}`}
                  />
                  <Detail
                    label="Submitted"
                    value={new Date(selected.createdAt).toLocaleString()}
                  />
                </div>
                <div>
                  <p className="text-sm font-medium mb-1">About</p>
                  <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                    {selected.about}
                  </p>
                </div>
                {selected.filesMeta && selected.filesMeta.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-1">Documents</p>
                    <ul className="text-sm text-muted-foreground list-disc pl-5">
                      {selected.filesMeta.map((f, i) => (
                        <li key={i}>
                          {f.name} • {f.sizeKB} KB
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="outline" onClick={() => setOpen(false)}>
                    Close
                  </Button>
                  <Button onClick={() => decide(selected, "approved")}>
                    Approve
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => decide(selected, "rejected")}
                  >
                    Reject
                  </Button>
                </div>
              </div>
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium break-words">{value}</p>
    </div>
  );
}
