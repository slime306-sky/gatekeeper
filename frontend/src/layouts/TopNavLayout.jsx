import { LogOut, Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/ThemeToggle";

export function TopNavLayout({ title, subtitle, navLinks = [], rightExtra, username, role, children }) {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur lg:px-6">
        <a href="/portal" className="flex items-center gap-2.5 text-sm font-semibold tracking-tight">
          <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Shield className="size-4" />
          </span>
          <span>{title}</span>
          {subtitle && (
            <>
              <Separator orientation="vertical" className="mx-0.5 h-4" />
              <span className="text-muted-foreground font-normal">{subtitle}</span>
            </>
          )}
        </a>

        {navLinks.length > 0 && (
          <nav className="hidden items-center gap-1 md:flex" aria-label="Suite navigation">
            <Separator orientation="vertical" className="mx-1 h-4" />
            {navLinks.map((link) => (
              <Button key={link.href} variant={link.active ? "secondary" : "ghost"} size="sm" asChild>
                <a href={link.href}>{link.label}</a>
              </Button>
            ))}
          </nav>
        )}

        <div className="ml-auto flex items-center gap-2">
          {rightExtra}
          {username && (
            <div className="hidden items-center gap-2 rounded-md border bg-card px-2.5 py-1 text-xs sm:flex">
              <span className="font-medium">{username}</span>
              {role && (
                <Badge variant="secondary" className="px-1.5 py-0 text-[10px] uppercase">
                  {role}
                </Badge>
              )}
            </div>
          )}
          <ThemeToggle />
          <Button variant="outline" size="sm" asChild>
            <a href="/auth/logout">
              <LogOut className="size-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </a>
          </Button>
        </div>
      </header>
      <main className="@container/content mx-auto w-full max-w-[1400px] flex-1 space-y-6 p-6 lg:p-8">
        {children}
      </main>
    </div>
  );
}

export default TopNavLayout;
