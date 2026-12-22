import { useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Database,
  FileCode2,
  FileText,
  FolderSync,
  ScrollText,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Kbd } from "@/components/ui/kbd";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState, ErrorState } from "@/components/States";
import { TopNavLayout } from "@/layouts/TopNavLayout";
import { useMe } from "@/app/query/useGatekeeper";

const SERVICE_GROUPS = ["Admin & Ops", "Tools & Sharing", "Backend APIs & Docs"];

const SERVICES = [
  {
    group: "Admin & Ops",
    title: "Server Logs",
    desc: "Single and multi-service live logs, throughput, and deploy stream.",
    href: "/admin/logs/",
    perm: "logs",
    icon: ScrollText,
  },
  {
    group: "Admin & Ops",
    title: "Database UI",
    desc: "PostgreSQL & SQLite browser, SQL runner, row actions, and CSV export.",
    href: "/admin/db/",
    perm: "db",
    icon: Database,
  },
  {
    group: "Admin & Ops",
    title: "Server Monitor",
    desc: "Host CPU, RAM, disk, network, Docker stats, and Task Manager.",
    href: "/admin/monitor/",
    perm: "monitor",
    icon: Activity,
  },
  {
    group: "Admin & Ops",
    title: "Admin Panel",
    desc: "Approve pending accounts, assign roles, and manage permissions.",
    href: "/admin",
    adminOnly: true,
    icon: Users,
  },
  {
    group: "Tools & Sharing",
    title: "BitchIamCow",
    desc: "Private and group text, image, file sharing, live chat, PTT, and screen share.",
    href: "/share/bitchiamcow/",
    perm: "share",
    icon: Share2,
  },
  {
    group: "Tools & Sharing",
    title: "Tuni Share",
    desc: "Tuni cross-device file and text sharing workspace.",
    href: "/share/tuni/",
    perm: "share",
    icon: FolderSync,
  },
  {
    group: "Tools & Sharing",
    title: "Bhasma Tools",
    desc: "MarkItDown document extraction and universal file converter.",
    href: "/tools/bhasma/",
    perm: null,
    icon: Sparkles,
  },
  {
    group: "Tools & Sharing",
    title: "Mahabharat",
    desc: "Research web application.",
    href: "/mahabharat/",
    perm: "mahabharat",
    icon: BookOpen,
  },
  {
    group: "Backend APIs & Docs",
    title: "ACM Docs",
    desc: "Access control and role hierarchy OpenAPI Swagger reference.",
    href: "/backend/lets/acm/docs",
    perm: "docs:acm",
    icon: ShieldCheck,
  },
  {
    group: "Backend APIs & Docs",
    title: "Auth Docs",
    desc: "Authentication, JWT, and OTP OpenAPI Swagger reference.",
    href: "/backend/lets/auth/docs",
    perm: "docs:auth",
    icon: FileCode2,
  },
  {
    group: "Backend APIs & Docs",
    title: "OMS Docs",
    desc: "Employees, DAR, expenses, and work records Swagger reference.",
    href: "/backend/lets/oms/docs",
    perm: "docs:oms",
    icon: FileText,
  },
  {
    group: "Backend APIs & Docs",
    title: "TMS Docs",
    desc: "Task management system, subtasks, and approvals Swagger reference.",
    href: "/backend/lets/tms/docs",
    perm: "docs:tms",
    icon: FileText,
  },
  {
    group: "Backend APIs & Docs",
    title: "CRM Docs",
    desc: "Inquiries, customers, quotations, and pipeline Swagger reference.",
    href: "/backend/lets/crm/docs",
    perm: "docs:crm",
    icon: FileText,
  },
  {
    group: "Backend APIs & Docs",
    title: "Face Verification Docs",
    desc: "Face enrollment and 1:1 attendance verification Swagger reference.",
    href: "/backend/lets/face/docs",
    perm: "docs:face",
    icon: ShieldCheck,
  },
];

function hasServiceAccess(service, me) {
  if (!me) return false;
  if (me.role === "admin") return true;
  if (service.adminOnly) return false;
  if (!service.perm) return true;
  const perms = new Set(me.permissions || []);
  if (service.perm === "logs" || service.perm === "db") {
    return perms.has(service.perm) || [...perms].some((p) => p.startsWith(`${service.perm}:`));
  }
  return perms.has(service.perm);
}

export function PortalPage() {
  const { data: me, isLoading, isError, error, refetch } = useMe();
  const [query, setQuery] = useState("");
  const searchRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape" && document.activeElement === searchRef.current) {
        setQuery("");
        searchRef.current?.blur();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const visibleServices = SERVICES.filter((s) => hasServiceAccess(s, me));
  const needle = query.trim().toLowerCase();
  const filteredServices = needle
    ? visibleServices.filter(
        (s) =>
          s.title.toLowerCase().includes(needle) ||
          s.desc.toLowerCase().includes(needle) ||
          s.href.toLowerCase().includes(needle) ||
          s.group.toLowerCase().includes(needle),
      )
    : visibleServices;

  const navLinks = me?.role === "admin" ? [{ href: "/admin", label: "Admin Panel" }] : [];

  return (
    <TopNavLayout
      title="Gatekeeper"
      subtitle="Portal"
      navLinks={navLinks}
      username={me?.username}
      role={me?.role}
      rightExtra={
        <div className="w-48 sm:w-64">
          <InputGroup>
            <InputGroupAddon align="inline-start">
              <Search className="size-3.5 text-muted-foreground" />
            </InputGroupAddon>
            <InputGroupInput
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter apps..."
              aria-label="Filter apps"
            />
            <InputGroupAddon align="inline-end">
              {query ? (
                <InputGroupButton size="icon-xs" onClick={() => setQuery("")} aria-label="Clear filter">
                  <X className="size-3.5" />
                </InputGroupButton>
              ) : (
                <Kbd>/</Kbd>
              )}
            </InputGroupAddon>
          </InputGroup>
        </div>
      }
    >
      <PageHeader
        title="Workspace Portal"
        description={
          me
            ? `${visibleServices.length} authorized service${visibleServices.length === 1 ? "" : "s"} available for ${me.username}.`
            : "Launch your authorized tools, operations consoles, and API documentation."
        }
        actions={
          me?.role === "admin" && (
            <Button asChild>
              <a href="/admin">
                <Users className="size-4" />
                Manage Users
              </a>
            </Button>
          )
        }
      />

      {isError ? (
        <ErrorState title="Could not load portal session" message={error?.message} onRetry={refetch} />
      ) : isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Card key={i}>
              <CardHeader className="space-y-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-4 w-full" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-4 w-28" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filteredServices.length === 0 ? (
        <EmptyState
          title={needle ? "No apps match your search" : "No services assigned"}
          description={
            needle
              ? `No authorized service matched "${query}".`
              : "Ask an administrator to assign permissions to your account."
          }
          action={
            needle ? (
              <Button variant="outline" size="sm" onClick={() => setQuery("")}>
                Clear filter
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="space-y-8">
          {SERVICE_GROUPS.map((group) => {
            const items = filteredServices.filter((s) => s.group === group);
            if (!items.length) return null;
            return (
              <section key={group} className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                    {group}
                  </h3>
                  <Badge variant="outline" className="font-mono text-[11px] tabular-nums">
                    {items.length}
                  </Badge>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((service) => {
                    const Icon = service.icon;
                    return (
                      <a key={service.href} href={service.href} className="group block focus:outline-none">
                        <Card className="h-full transition-colors group-hover:border-foreground/30 group-hover:bg-accent/30 group-focus-visible:ring-2 group-focus-visible:ring-ring">
                          <CardHeader className="space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2.5">
                                <span className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-muted text-foreground">
                                  <Icon className="size-4" />
                                </span>
                                <CardTitle className="text-base">{service.title}</CardTitle>
                              </div>
                              <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                            </div>
                            <CardDescription className="line-clamp-2">{service.desc}</CardDescription>
                          </CardHeader>
                          <CardContent>
                            <code className="inline-block rounded bg-muted px-2 py-0.5 font-mono text-xs text-success">
                              {service.href}
                            </code>
                          </CardContent>
                        </Card>
                      </a>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </TopNavLayout>
  );
}

export default PortalPage;
