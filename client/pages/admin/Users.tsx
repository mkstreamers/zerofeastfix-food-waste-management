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
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AdminUser, UserRole } from "./types";
import { appendAudit, saveUsers } from "./storage";

export default function Users({
  users,
  onChange,
}: {
  users: AdminUser[];
  onChange: (next: AdminUser[]) => void;
}) {
  const [q, setQ] = useState("");
  const [role, setRole] = useState<UserRole | "all">("all");
  const [open, setOpen] = useState(false);
  const [invite, setInvite] = useState<{ email: string; role: UserRole }>(
    () => ({ email: "", role: "donor" }),
  );

  const filtered = useMemo(() => {
    return users.filter(
      (u) =>
        (role === "all" || u.role === role) &&
        (u.name.toLowerCase().includes(q.toLowerCase()) ||
          u.email.toLowerCase().includes(q.toLowerCase())),
    );
  }, [users, q, role]);

  const suspend = (id: string) => {
    const next = users.map((u) =>
      u.id === id
        ? { ...u, status: u.status === "active" ? "suspended" : "active" }
        : u,
    );
    onChange(next);
    saveUsers(next);
    const act = next.find((u) => u.id === id)!;
    appendAudit({
      id: crypto.randomUUID(),
      actor: "admin",
      action: act.status === "active" ? "user_reactivated" : "user_suspended",
      target: id,
      meta: { email: act.email },
      at: new Date().toISOString(),
    });
  };

  const remove = (id: string) => {
    const next = users.filter((u) => u.id !== id);
    onChange(next);
    saveUsers(next);
    appendAudit({
      id: crypto.randomUUID(),
      actor: "admin",
      action: "user_deleted",
      target: id,
      at: new Date().toISOString(),
    });
  };

  const add = () => {
    if (!invite.email) return;
    const newUser: AdminUser = {
      id: crypto.randomUUID(),
      role: invite.role,
      name: invite.email.split("@")[0],
      email: invite.email,
      status: "active",
      createdAt: new Date().toISOString(),
      lastActive: new Date().toISOString(),
    };
    const next = [newUser, ...users];
    onChange(next);
    saveUsers(next);
    appendAudit({
      id: crypto.randomUUID(),
      actor: "admin",
      action: "user_invited",
      target: invite.email,
      meta: { role: invite.role },
      at: new Date().toISOString(),
    });
    setInvite({ email: "", role: "donor" });
    setOpen(false);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Users</CardTitle>
        <div className="flex gap-2">
          <Input
            placeholder="Search name or email"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="w-56"
          />
          <Select value={role} onValueChange={(v) => setRole(v as any)}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter role" />
            </SelectTrigger>
            <SelectContent>
              {(["all", "admin", "donor", "ngo", "driver"] as const).map(
                (r) => (
                  <SelectItem key={r} value={r}>
                    {r}
                  </SelectItem>
                ),
              )}
            </SelectContent>
          </Select>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="bg-sustainability-green hover:bg-sustainability-green-dark">
                Invite User
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Invite a new user</DialogTitle>
              </DialogHeader>
              <div className="grid gap-3 py-2">
                <Input
                  type="email"
                  placeholder="email@example.com"
                  value={invite.email}
                  onChange={(e) =>
                    setInvite({ ...invite, email: e.target.value })
                  }
                />
                <Select
                  value={invite.role}
                  onValueChange={(v) =>
                    setInvite({ ...invite, role: v as UserRole })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Role" />
                  </SelectTrigger>
                  <SelectContent>
                    {(["donor", "ngo", "driver", "admin"] as const).map((r) => (
                      <SelectItem key={r} value={r}>
                        {r}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={add}
                  className="bg-sustainability-green hover:bg-sustainability-green-dark"
                >
                  Send Invite
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last Active</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((u) => (
              <TableRow key={u.id}>
                <TableCell className="font-medium">{u.name}</TableCell>
                <TableCell>{u.email}</TableCell>
                <TableCell>
                  <Badge variant="outline">{u.role}</Badge>
                </TableCell>
                <TableCell>
                  <Badge
                    className={
                      u.status === "active"
                        ? "bg-sustainability-green/10 text-sustainability-green border-sustainability-green/20"
                        : "bg-red-50 text-red-600 border-red-200"
                    }
                    variant="outline"
                  >
                    {u.status}
                  </Badge>
                </TableCell>
                <TableCell>{new Date(u.lastActive).toLocaleString()}</TableCell>
                <TableCell className="text-right space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => suspend(u.id)}
                  >
                    {u.status === "active" ? "Suspend" : "Activate"}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => remove(u.id)}
                  >
                    Remove
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={6}
                  className="text-center text-sm text-muted-foreground"
                >
                  No users found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
