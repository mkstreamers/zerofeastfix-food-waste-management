import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Settings({
  settings,
  onChange,
}: {
  settings: {
    maintenance: boolean;
    requireAdmin2FA: boolean;
    alertsEmail: string;
  };
  onChange: (s: {
    maintenance: boolean;
    requireAdmin2FA: boolean;
    alertsEmail: string;
  }) => void;
}) {
  const set = (patch: Partial<typeof settings>) =>
    onChange({ ...settings, ...patch });

  return (
    <Card>
      <CardHeader>
        <CardTitle>Platform Settings</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="flex items-center justify-between rounded-md border p-3">
          <div>
            <p className="font-medium">Maintenance mode</p>
            <p className="text-sm text-muted-foreground">
              Temporarily disable user access for maintenance
            </p>
          </div>
          <Switch
            checked={settings.maintenance}
            onCheckedChange={(c) => set({ maintenance: Boolean(c) })}
          />
        </div>
        <div className="flex items-center justify-between rounded-md border p-3">
          <div>
            <p className="font-medium">Require 2FA for admins</p>
            <p className="text-sm text-muted-foreground">
              All admins must enable two-factor authentication
            </p>
          </div>
          <Switch
            checked={settings.requireAdmin2FA}
            onCheckedChange={(c) => set({ requireAdmin2FA: Boolean(c) })}
          />
        </div>
        <div className="grid gap-2">
          <label className="text-sm font-medium">System alerts email</label>
          <div className="flex gap-2">
            <Input
              type="email"
              placeholder="alerts@yourorg.org"
              value={settings.alertsEmail}
              onChange={(e) => set({ alertsEmail: e.target.value })}
            />
            <Button
              className="bg-sustainability-green hover:bg-sustainability-green-dark"
              onClick={() => {
                /* noop: settings saved by parent */
              }}
            >
              Save
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
