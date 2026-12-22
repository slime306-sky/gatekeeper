import { LogOut, Menu, Shield } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/ThemeToggle";

const normalize = (p) => p.replace(/\/+$/, "") || "/";

function isActiveLink(link) {
  if (typeof link.active === "boolean") return link.active;
  return normalize(window.location.pathname) === normalize(link.href);
}

export function TopNavLayout({ title, subtitle, navLinks = [], rightExtra, username, role, children }) {
  const links = navLinks.map((l) => ({ ...l, active: isActiveLink(l) }));

  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 lg:px-6">
        {links.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="size-8 md:hidden" aria-label="Open navigation">
                <Menu className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48">
              {links.map((link) => (
                <DropdownMenuItem key={link.href} asChild className={link.active ? "bg-accent font-medium" : ""}>
                  <a href={link.href} aria-current={link.active ? "page" : undefined}>
                    {link.label}
                  </a>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        <a href="/portal" className="flex items-center gap-2.5 text-sm font-semibold tracking-tight">
          <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground shadow-sm">
            <Shield className="size-4" />
          </span>
          <span>{title}</span>
          {subtitle && (
            <>
              <Separator orientation="vertical" className="mx-0.5 h-4" />
              <span className="font-normal text-muted-foreground">{subtitle}</span>
            </>
          )}
        </a>

        {links.length > 0 && (
          <nav className="hidden items-center gap-1 md:flex" aria-label="Suite navigation">
            <Separator orientation="vertical" className="mx-1 h-4" />
            {links.map((link) => (
              <Button key={link.href} variant={link.active ? "secondary" : "ghost"} size="sm" asChild>
                <a href={link.href} aria-current={link.active ? "page" : undefined}>
                  {link.label}
                </a>
              </Button>
            ))}
          </nav>
        )}

        <div className="ml-auto flex items-center gap-2">
          {rightExtra}
          <ThemeToggle />
          {username ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 gap-2 px-1.5" aria-label="Account menu">
                  <Avatar className="size-6">
                    <AvatarFallback className="bg-primary text-[10px] font-semibold uppercase text-primary-foreground">
                      {username.slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden text-xs font-medium sm:inline">{username}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel className="flex items-center justify-between gap-2">
                  <span className="truncate">{username}</span>
                  {role && (
                    <Badge variant="secondary" className="px-1.5 py-0 text-[10px] uppercase">
                      {role}
                    </Badge>
                  )}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <a href="/portal">Portal</a>
                </DropdownMenuItem>
                {role === "admin" && (
                  <DropdownMenuItem asChild>
                    <a href="/admin">Admin Panel</a>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild variant="destructive">
                  <a href="/auth/logout">
                    <LogOut className="size-3.5" />
                    Sign out
                  </a>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button variant="outline" size="sm" asChild>
              <a href="/auth/logout">
                <LogOut className="size-3.5" />
                <span className="hidden sm:inline">Sign out</span>
              </a>
            </Button>
          )}
        </div>
      </header>
      <main className="@container/content mx-auto w-full max-w-[1400px] flex-1 space-y-6 p-6 duration-300 animate-in fade-in lg:p-8">
        {children}
      </main>
    </div>
  );
}

export default TopNavLayout;
