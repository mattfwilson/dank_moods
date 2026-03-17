import {
  LayoutDashboard, Palette, BarChart2, Settings, Users,
  Search, Bell, TrendingUp, TrendingDown, Plus,
  MoreHorizontal, ChevronLeft, ChevronRight, Zap, Clock,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";

const NAV_MAIN = [
  { icon: LayoutDashboard, label: "Dashboard", active: true },
  { icon: Palette, label: "Themes" },
  { icon: BarChart2, label: "Analytics" },
];

const NAV_MANAGE = [
  { icon: Users, label: "Team" },
  { icon: Settings, label: "Settings" },
];

const KPI_CARDS = [
  { period: "Last 30 days", label: "Themes Generated", value: "1,284", change: "+12%", up: true },
  { period: "Last 30 days", label: "Active Presets", value: "6", change: "+2", up: true },
  { period: "Last 30 days", label: "WCAG AA Pass Rate", value: "98%", change: "-1%", up: false },
  { period: "Last 30 days", label: "Exports", value: "342", change: "+28%", up: true },
];

const THEMES = [
  { name: "Ocean Calm", base: "Nova", mode: "Light", created: "Mar 17", status: "Active" },
  { name: "Ember Glow", base: "—", mode: "Dark", created: "Mar 17", status: "Saved" },
  { name: "Forest Dawn", base: "—", mode: "Light", created: "Mar 16", status: "Saved" },
  { name: "Midnight Oil", base: "—", mode: "Dark", created: "Mar 15", status: "Draft" },
  { name: "Stone Garden", base: "Slate", mode: "Light", created: "Mar 14", status: "Saved" },
];

const ACTIVITY = [
  { initials: "SK", name: "Sarah K.", action: "generated", target: "Ocean Calm", time: "2m ago", icon: Zap },
  { initials: "JD", name: "James D.", action: "exported", target: "Ember Glow", time: "14m ago", icon: Palette },
  { initials: "SK", name: "Sarah K.", action: "saved", target: "Forest Dawn", time: "1h ago", icon: Clock },
  { initials: "AR", name: "Alex R.", action: "generated", target: "Neon Dusk", time: "2h ago", icon: Zap },
  { initials: "JD", name: "James D.", action: "exported", target: "Stone Garden", time: "3h ago", icon: Palette },
];

function StatusBadge({ status }: { status: string }) {
  if (status === "Active") return <Badge variant="default">{status}</Badge>;
  if (status === "Draft") return <Badge variant="outline">{status}</Badge>;
  return <Badge variant="secondary">{status}</Badge>;
}

export function AdminPanelCanvas() {
  return (
    <div className="flex w-full min-h-[680px] text-sm">

      {/* Sidebar */}
      <aside className="w-56 flex-shrink-0 bg-sidebar border-r border-sidebar-border flex flex-col">

        {/* Logo */}
        <div className="px-4 pt-5 pb-4 border-b border-sidebar-border">
          <p className="text-base font-bold text-sidebar-foreground tracking-tight">Hue Admin</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-4 overflow-auto">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-sidebar-foreground/40 px-2 mb-1">
              Main
            </p>
            <ul className="space-y-0.5">
              {NAV_MAIN.map(({ icon: Icon, label, active }) => (
                <li
                  key={label}
                  className={`flex items-center gap-2.5 px-2 py-2 rounded-md text-sm cursor-default ${
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                      : "text-sidebar-foreground hover:bg-sidebar-accent/50"
                  }`}
                >
                  <Icon size={15} />
                  {label}
                  {label === "Analytics" && (
                    <span className="ml-auto text-xs bg-primary/15 text-primary px-1.5 py-0.5 rounded font-medium">New</span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-sidebar-foreground/40 px-2 mb-1">
              Manage
            </p>
            <ul className="space-y-0.5">
              {NAV_MANAGE.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="flex items-center gap-2.5 px-2 py-2 rounded-md text-sm cursor-default text-sidebar-foreground hover:bg-sidebar-accent/50"
                >
                  <Icon size={15} />
                  {label}
                </li>
              ))}
            </ul>
          </div>
        </nav>

        {/* User profile at bottom */}
        <div className="px-3 pb-4 pt-3 border-t border-sidebar-border">
          <div className="flex items-center gap-2.5 px-2 py-2 rounded-md hover:bg-sidebar-accent/50 cursor-default">
            <div className="w-7 h-7 rounded-full bg-primary/20 text-xs font-bold text-primary flex items-center justify-center flex-shrink-0">
              SK
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-sidebar-foreground truncate">Sarah Kim</p>
              <p className="text-xs text-sidebar-foreground/50 truncate">sarah@acme.com</p>
            </div>
            <MoreHorizontal size={14} className="text-sidebar-foreground/40 ml-auto flex-shrink-0" />
          </div>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Top header */}
        <header className="flex items-center justify-between px-6 py-3 border-b border-border bg-background flex-shrink-0">
          {/* Breadcrumb */}
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span>Hue Admin</span>
            <span>/</span>
            <span className="text-foreground font-medium">Dashboard</span>
          </div>

          {/* Header actions */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-muted rounded-md px-3 py-1.5 text-xs text-muted-foreground cursor-default">
              <Search size={12} />
              <span>Search...</span>
              <kbd className="ml-2 text-[10px] bg-background border border-border rounded px-1 py-0.5 font-mono">⌘K</kbd>
            </div>
            <div className="relative cursor-default">
              <Bell size={16} className="text-muted-foreground" />
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-primary rounded-full border-2 border-background" />
            </div>
            <div className="w-7 h-7 rounded-full bg-primary/20 text-xs font-bold text-primary flex items-center justify-center cursor-default">
              SK
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 bg-background overflow-auto">

          {/* Page heading */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-lg font-bold text-foreground">Dashboard</h1>
              <p className="text-xs text-muted-foreground mt-0.5">Good morning, Sarah. Here's what's happening.</p>
            </div>
            <button className="flex items-center gap-1.5 bg-primary text-primary-foreground text-xs font-medium px-3 py-2 rounded-md cursor-default">
              <Plus size={13} />
              New Theme
            </button>
          </div>

          {/* KPI cards */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            {KPI_CARDS.map(({ period, label, value, change, up }) => (
              <div key={label} className="bg-card border border-border rounded-xl p-4">
                <p className="text-xs text-muted-foreground mb-2">{period}</p>
                <p className="text-xs font-medium text-muted-foreground mb-1">{label}</p>
                <p className="text-2xl font-bold text-foreground leading-none mb-2">{value}</p>
                <div className="flex items-center gap-1">
                  {up
                    ? <TrendingUp size={12} className="text-green-500" />
                    : <TrendingDown size={12} className="text-destructive" />
                  }
                  <span className={`text-xs font-medium ${up ? "text-green-500" : "text-destructive"}`}>{change}</span>
                  <span className="text-xs text-muted-foreground">vs last month</span>
                </div>
              </div>
            ))}
          </div>

          {/* Table + Activity feed */}
          <div className="grid grid-cols-3 gap-4">

            {/* Table — col-span-2 */}
            <div className="col-span-2 bg-card border border-border rounded-xl overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3.5 border-b border-border">
                <p className="text-sm font-semibold text-foreground">Recent Themes</p>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 bg-muted rounded px-2.5 py-1.5 text-xs text-muted-foreground cursor-default">
                    <Search size={11} />
                    Filter...
                  </div>
                </div>
              </div>

              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/40 hover:bg-muted/40">
                    <TableHead className="text-xs font-semibold text-muted-foreground py-2.5 px-4">Name</TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground py-2.5 px-4">Base</TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground py-2.5 px-4">Mode</TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground py-2.5 px-4">Created</TableHead>
                    <TableHead className="text-xs font-semibold text-muted-foreground py-2.5 px-4">Status</TableHead>
                    <TableHead className="py-2.5 px-4 w-8" />
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {THEMES.map(({ name, base, mode, created, status }) => (
                    <TableRow key={name} className="border-b border-border hover:bg-muted/30">
                      <TableCell className="text-xs font-medium py-3 px-4 text-foreground">{name}</TableCell>
                      <TableCell className="text-xs py-3 px-4 text-muted-foreground">{base}</TableCell>
                      <TableCell className="text-xs py-3 px-4 text-muted-foreground">{mode}</TableCell>
                      <TableCell className="text-xs py-3 px-4 text-muted-foreground">{created}</TableCell>
                      <TableCell className="text-xs py-3 px-4"><StatusBadge status={status} /></TableCell>
                      <TableCell className="py-3 px-4">
                        <MoreHorizontal size={14} className="text-muted-foreground cursor-default" />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              <div className="flex items-center justify-between px-4 py-3 border-t border-border">
                <p className="text-xs text-muted-foreground">Showing 1–5 of 24 themes</p>
                <div className="flex items-center gap-1">
                  <button className="p-1.5 rounded hover:bg-muted cursor-default">
                    <ChevronLeft size={13} className="text-muted-foreground" />
                  </button>
                  {[1, 2, 3].map(n => (
                    <button
                      key={n}
                      className={`w-6 h-6 text-xs rounded cursor-default ${
                        n === 1 ? "bg-primary text-primary-foreground font-medium" : "text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                  <button className="p-1.5 rounded hover:bg-muted cursor-default">
                    <ChevronRight size={13} className="text-muted-foreground" />
                  </button>
                </div>
              </div>
            </div>

            {/* Activity feed — col-span-1 */}
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <div className="px-4 py-3.5 border-b border-border">
                <p className="text-sm font-semibold text-foreground">Activity</p>
              </div>
              <ul className="divide-y divide-border">
                {ACTIVITY.map(({ initials, name, action, target, time, icon: Icon }, i) => (
                  <li key={i} className="flex items-start gap-3 px-4 py-3.5">
                    <div className="w-7 h-7 rounded-full bg-primary/15 text-[11px] font-bold text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                      {initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-foreground leading-snug">
                        <span className="font-semibold">{name}</span>
                        {" "}{action}{" "}
                        <span className="font-medium text-primary">{target}</span>
                      </p>
                      <div className="flex items-center gap-1 mt-1">
                        <Icon size={10} className="text-muted-foreground" />
                        <span className="text-[11px] text-muted-foreground">{time}</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

          </div>
        </main>
      </div>
    </div>
  );
}
