import { useEffect, useMemo, useState } from "react";
import { CheckCheck, Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Kbd } from "@/components/ui/kbd";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Spinner } from "@/components/ui/spinner";
import { DetailSheet } from "@/components/DetailSheet";
import { ConfirmDialog } from "@/components/ConfirmDialog";

const GROUP_DEFS = [
  { id: "apps", label: "Apps & Sharing", match: (p) => !p.includes(":") },
  { id: "docs", label: "API Documentation", match: (p) => p.startsWith("docs:") },
  { id: "logs", label: "Service Logs", match: (p) => p.startsWith("logs:") },
  { id: "db", label: "Databases", match: (p) => p.startsWith("db:") },
];

export function PermissionsSheet({ user, allPermissions, pending, onSave, onClose }) {
  const initialSet = useMemo(() => new Set(user?.permissions || []), [user]);
  const [selected, setSelected] = useState(() => new Set(user?.permissions || []));
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const isAdmin = user?.role === "admin";
  const isDirty = useMemo(() => {
    if (selected.size !== initialSet.size) return true;
    for (const p of selected) if (!initialSet.has(p)) return true;
    return false;
  }, [selected, initialSet]);

  const grouped = useMemo(
    () =>
      GROUP_DEFS.map((g) => ({
        ...g,
        items: allPermissions.filter(g.match),
      })).filter((g) => g.items.length > 0),
    [allPermissions],
  );

  const toggle = (perm) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(perm)) next.delete(perm);
      else next.add(perm);
      return next;
    });
  };

  const toggleGroup = (items) => {
    const allOn = items.every((p) => selected.has(p));
    setSelected((prev) => {
      const next = new Set(prev);
      items.forEach((p) => (allOn ? next.delete(p) : next.add(p)));
      return next;
    });
  };

  const requestClose = () => {
    if (!isAdmin && isDirty) setConfirmDiscard(true);
    else onClose();
  };

  const handleSave = async () => {
    await onSave(user?.id, [...selected]);
    onClose();
  };

  const allOnGlobal = allPermissions.length > 0 && allPermissions.every((p) => selected.has(p));
  const toggleAll = () => setSelected(allOnGlobal ? new Set() : new Set(allPermissions));

  // Ctrl/Cmd+S saves while the sheet is open.
  const canSave = !isAdmin && isDirty && !pending;
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (!canSave) return;
        onSave(user?.id, [...selected])
          .then(onClose)
          .catch(() => {});
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [canSave, onSave, onClose, user?.id, selected]);

  return (
    <>
      <DetailSheet
        title={`Permissions — ${user?.username ?? ""}`}
        description={
          isAdmin
            ? "Administrators automatically hold all permissions across every service."
            : `${selected.size} of ${allPermissions.length} permissions enabled.`
        }
        onClose={requestClose}
        footer={
          !isAdmin && (
            <div className="flex w-full items-center justify-between gap-2">
              <Button variant="outline" onClick={requestClose} disabled={pending}>
                Cancel
              </Button>
              <div className="flex items-center gap-2">
                {isDirty && (
                  <span className="hidden text-xs text-muted-foreground sm:inline">
                    <Kbd>Ctrl</Kbd> <Kbd>S</Kbd>
                  </span>
                )}
                <Button onClick={handleSave} disabled={pending || !isDirty}>
                  {pending && <Spinner />}
                  Save permissions
                </Button>
              </div>
            </div>
          )
        }
      >
        {isAdmin ? (
          <div className="flex items-start gap-3 rounded-lg border border-success/30 bg-success/10 p-4 text-sm text-success">
            <Shield className="mt-0.5 size-4 shrink-0" />
            <div>
              <p className="font-medium">Full administrator access</p>
              <p className="mt-1 text-xs text-success/90">
                Demote this account to a standard user role to assign granular per-service permissions.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-center justify-between rounded-md border bg-muted/40 px-3 py-2">
              <span className="text-xs text-muted-foreground">
                {isDirty ? "Unsaved changes" : "No changes"}
              </span>
              <Button type="button" variant="ghost" size="sm" className="h-7 text-xs" onClick={toggleAll}>
                <CheckCheck className="size-3.5" />
                {allOnGlobal ? "Clear all" : "Grant all"}
              </Button>
            </div>
            {grouped.map((group, idx) => {
              const enabledCount = group.items.filter((p) => selected.has(p)).length;
              const allOn = enabledCount === group.items.length;
              return (
                <div key={group.id} className="space-y-3">
                  {idx > 0 && <Separator />}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold">{group.label}</h4>
                      <Badge variant="secondary" className="font-mono text-xs tabular-nums">
                        {enabledCount}/{group.items.length}
                      </Badge>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => toggleGroup(group.items)}
                    >
                      <CheckCheck className="size-3.5" />
                      {allOn ? "Clear group" : "Select all"}
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {group.items.map((perm) => {
                      const checked = selected.has(perm);
                      return (
                        <Label
                          key={perm}
                          htmlFor={`perm-${perm}`}
                          className="flex cursor-pointer items-center gap-2.5 rounded-md border bg-card px-3 py-2 text-xs font-mono hover:bg-accent/50"
                        >
                          <Checkbox
                            id={`perm-${perm}`}
                            checked={checked}
                            onCheckedChange={() => toggle(perm)}
                          />
                          <span className="truncate">{perm}</span>
                        </Label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </DetailSheet>

      <ConfirmDialog
        open={confirmDiscard}
        onOpenChange={setConfirmDiscard}
        title="Discard permission changes?"
        description="Your permission edits have not been saved."
        confirmLabel="Discard"
        onConfirm={onClose}
      />
    </>
  );
}

export default PermissionsSheet;
