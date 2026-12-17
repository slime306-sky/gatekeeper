import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

/**
 * "⋯" menu for a table row. actions: [{ label, onSelect, destructive?, hidden? }].
 * Destructive actions go last, after a separator. Clicks don't reach the row's own click handler.
 */
export function RowActions({ label, actions }) {
  const visible = actions.filter((a) => !a.hidden);
  const normal = visible.filter((a) => !a.destructive);
  const destructive = visible.filter((a) => a.destructive);
  if (visible.length === 0) return null;

  return (
    <div onClick={(e) => e.stopPropagation()} className="flex justify-end">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="size-8" aria-label={`Actions for ${label}`}>
            <MoreHorizontal className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {normal.map((a) => (
            <DropdownMenuItem key={a.label} onSelect={a.onSelect}>
              {a.label}
            </DropdownMenuItem>
          ))}
          {normal.length > 0 && destructive.length > 0 && <DropdownMenuSeparator />}
          {destructive.map((a) => (
            <DropdownMenuItem key={a.label} variant="destructive" onSelect={a.onSelect}>
              {a.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export default RowActions;
