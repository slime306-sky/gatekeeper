import { Badge } from "@/components/ui/badge";
import { cn } from "@/utils/cn";

const TONES = {
  success: "border-success/30 bg-success/10 text-success",
  warning: "border-warning/30 bg-warning/10 text-warning",
  danger: "border-destructive/30 bg-destructive/10 text-destructive",
  neutral: "border-border bg-muted text-muted-foreground",
  info: "border-border bg-secondary text-secondary-foreground",
};

/**
 * Status pill. Either `active` (boolean -> Active/Inactive) or `label` + `tone`.
 * Tones: success | warning | danger | neutral | info
 */
export function StatusBadge({ active, label, tone, className }) {
  const resolvedTone = tone ?? (active ? "success" : "neutral");
  const text = label ?? (active ? "Active" : "Inactive");
  return (
    <Badge variant="outline" className={cn("font-medium", TONES[resolvedTone], className)}>
      {text}
    </Badge>
  );
}

export default StatusBadge;
