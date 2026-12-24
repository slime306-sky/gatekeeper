import { useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Database,
  FileCode2,
  FileText,
  FolderSync,
  Gamepad2,
  ScrollText,
  Search,
  Share2,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Kbd } from "@/components/ui/kbd";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState, ErrorState } from "@/components/States";
import { TopNavLayout } from "@/layouts/TopNavLayout";
import { useMe } from "@/app/query/useGatekeeper";

const SERVICE_GROUPS = ["Admin & Ops", "Tools & Sharing", "API Docs"];

const SERVICES = [
  {
    group: "Admin & Ops",
    title: "Server Logs",
    desc: "Live logs per service and deploy output.",
    href: "/admin/logs/",
    perm: "logs",
    icon: ScrollText,
  },
  {
    group: "Admin & Ops",
    title: "Database UI",
    desc: "Browse Postgres and SQLite, run SQL, export CSV.",
    href: "/admin/db/",
    perm: "db",
    icon: Database,
  },
  {
    group: "Admin & Ops",
    title: "Server Monitor",
    desc: "CPU, memory, disk, network and containers.",
    href: "/admin/monitor/",
    perm: "monitor",
    icon: Activity,
  },
  {
    group: "Admin & Ops",
    title: "Minecraft Servers",
    desc: "Create, start/stop, console, players, plugins and backups.",
    href: "/admin/minecraft/",
    perm: "minecraft",
    icon: Gamepad2,
  },
  {
    group: "Admin & Ops",
    title: "Admin Panel",
    desc: "Approve accounts and set permissions.",
    href: "/admin",
    adminOnly: true,
    icon: Users,
  },
  {
    group: "Tools & Sharing",
    title: "BitchIamCow",
    desc: "Chat, files, push-to-talk and screen share.",
    href: "/share/bitchiamcow/",
    perm: "share",
    icon: Share2,
  },
  {
    group: "Tools & Sharing",
    title: "Tuni Share",
    desc: "Send files and text between devices.",
    href: "/share/tuni/",
    perm: "share",
    icon: FolderSync,
  },
  {
    group: "Tools & Sharing",
    title: "Bhasma Tools",
    desc: "Convert files and extract text from documents.",
    href: "/tools/bhasma/",
    perm: null,
    icon: Sparkles,
  },
  {
    group: "Tools & Sharing",
    title: "Mahabharat",
    desc: "Mahabharat research app.",
    href: "/mahabharat/",
    perm: "mahabharat",
    icon: BookOpen,
  },
  {
    group: "API Docs",
    title: "ACM Docs",
    desc: "Access control and roles.",
    href: "/backend/lets/acm/docs",
    perm: "docs:acm",
    icon: ShieldCheck,
  },
  {
    group: "API Docs",
    title: "Auth Docs",
    desc: "Login, tokens and OTP.",
    href: "/backend/lets/auth/docs",
    perm: "docs:auth",
    icon: FileCode2,
  },
  {
    group: "API Docs",
    title: "OMS Docs",
    desc: "Employees, DAR, expenses and work records.",
    href: "/backend/lets/oms/docs",
    perm: "docs:oms",
    icon: FileText,
  },
  {
    group: "API Docs",
    title: "TMS Docs",
    desc: "Tasks, subtasks and approvals.",
    href: "/backend/lets/tms/docs",
    perm: "docs:tms",
    icon: FileText,
  },
  {
    group: "API Docs",
    title: "CRM Docs",
    desc: "Inquiries, customers, quotations and pipeline.",
    href: "/backend/lets/crm/docs",
    perm: "docs:crm",
    icon: FileText,
  },
  {
    group: "API Docs",
    title: "Face Verification Docs",
    desc: "Face enrollment and attendance checks.",
    href: "/backend/lets/face/docs",
    perm: "docs:face",
    icon: ShieldCheck,
  },
];

const RECENT_KEY = "gatekeeper.recentApps";
const RECENT_MAX = 3;

function readRecent() {
  try {
    const raw = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    return Array.isArray(raw) ? raw.filter((h) => typeof h === "string") : [];
  } catch {
    return [];
  }
}

function rememberApp(href) {
  try {
    const next = [href, ...readRecent().filter((h) => h !== href)].slice(0, RECENT_MAX);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    /* storage unavailable: ignore */
  }
}

function ServiceCard({ service, compact = false }) {
  const Icon = service.icon;
  return (
    <a
      href={service.href}
      onClick={() => rememberApp(service.href)}
      className="group block rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Card className="h-full transition-colors group-hover:border-foreground/25 group-hover:bg-accent/30">
        <CardHeader className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <Icon className="size-4 shrink-0 text-muted-foreground group-hover:text-foreground" />
            <CardTitle className="truncate text-base">{service.title}</CardTitle>
            <ArrowUpRight className="ml-auto size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
          </div>
          {!compact && <CardDescription className="line-clamp-2">{service.desc}</CardDescription>}
        </CardHeader>
      </Card>
    </a>
  );
}

function hasServiceAccess(service, me) {
  if (!me) return false;
  if (me.role === "admin") return true;
  if (service.adminOnly) return false;
  if (!service.perm) return true;
  const perms = new Set(me.permissions || []);
  if (service.perm === "logs" || service.perm === "db" || service.perm === "minecraft" || service.perm === "monitor") {
    return perms.has(service.perm) || [...perms].some((p) => p.startsWith(`${service.perm}:`));
  }
  return perms.has(service.perm);
}

export function PortalPage() {
  const { data: me, isLoading, isError, error, refetch } = useMe();
  const [query, setQuery] = useState("");
  const searchRef = useRef(null);
  const [recent] = useState(readRecent);

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = document.activeElement?.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA";
      const cmdK = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k";
      if (cmdK || (e.key === "/" && !typing)) {
        e.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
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

  const recentServices = needle
    ? []
    : recent.map((href) => visibleServices.find((s) => s.href === href)).filter(Boolean);

  const openFirstMatch = (e) => {
    if (e.key !== "Enter" || !needle || filteredServices.length === 0) return;
    e.preventDefault();
    const first = filteredServices[0];
    rememberApp(first.href);
    window.location.assign(first.href);
  };

  const navLinks =
    me?.role === "admin"
      ? [
          { href: "/portal", label: "Portal" },
          { href: "/admin", label: "Admin Panel" },
        ]
      : [];

  return (
    <TopNavLayout
      title="Gatekeeper"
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
              onKeyDown={openFirstMatch}
              placeholder="Search apps"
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
        title="Portal"
        description={
          me && needle && filteredServices.length > 0
            ? `${filteredServices.length} match${filteredServices.length === 1 ? "" : "es"}. Enter opens the first.`
            : null
        }
      />

      {isError ? (
        <ErrorState title="Couldn't load your session" message={error?.message} onRetry={refetch} />
      ) : isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Card key={i}>
              <CardHeader className="space-y-2">
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-4 w-full" />
              </CardHeader>
            </Card>
          ))}
        </div>
      ) : filteredServices.length === 0 ? (
        <EmptyState
          title={needle ? `Nothing matches "${query}"` : "No apps yet"}
          description={needle ? null : "Ask an admin to give you access."}
          action={
            needle ? (
              <Button variant="outline" size="sm" onClick={() => setQuery("")}>
                Clear
              </Button>
            ) : null
          }
        />
      ) : (
        <div className="space-y-8">
          {recentServices.length > 0 && (
            <section className="space-y-3">
              <h3 className="text-sm font-medium text-muted-foreground">Recent</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {recentServices.map((service) => (
                  <ServiceCard key={service.href} service={service} compact />
                ))}
              </div>
            </section>
          )}
          {SERVICE_GROUPS.map((group) => {
            const items = filteredServices.filter((s) => s.group === group);
            if (!items.length) return null;
            return (
              <section key={group} className="space-y-3">
                <h3 className="text-sm font-medium text-muted-foreground">{group}</h3>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((service) => (
                    <ServiceCard key={service.href} service={service} />
                  ))}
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
