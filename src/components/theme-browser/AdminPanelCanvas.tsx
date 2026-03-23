import {
  LayoutDashboard, Palette, BarChart2, Settings, Users,
  Search, Bell, Plus, MoreHorizontal, ChevronLeft, ChevronRight,
  Zap, Clock, ArrowUp, ArrowDown, TrendingUp,
} from "lucide-react";

// ─── Data ───────────────────────────────────────────────────────────────────

const NAV_MAIN = [
  { icon: LayoutDashboard, label: "Dashboard", active: true },
  { icon: Palette,         label: "Themes" },
  { icon: BarChart2,       label: "Analytics", badge: "New" },
];
const NAV_MANAGE = [
  { icon: Users,    label: "Team" },
  { icon: Settings, label: "Settings" },
];

const KPI_CARDS = [
  {
    id: "gen", label: "Themes Generated", value: "1,284", change: "+12%", up: true,
    token: "--primary",
    data: [40, 55, 35, 60, 75, 65, 85, 70, 90, 80, 88, 95],
  },
  {
    id: "pre", label: "Active Presets", value: "6", change: "+2", up: true,
    token: "--chart-2",
    data: [2, 3, 3, 4, 4, 4, 5, 5, 5, 6, 6, 6],
  },
  {
    id: "wcag", label: "WCAG Pass Rate", value: "98%", change: "-1%", up: false,
    token: "--accent",
    data: [100, 100, 99, 100, 100, 98, 99, 100, 99, 98, 99, 98],
  },
  {
    id: "exp", label: "Exports", value: "342", change: "+28%", up: true,
    token: "--chart-4",
    data: [20, 25, 30, 22, 35, 40, 38, 42, 50, 55, 60, 65],
  },
];

const MONTHLY_DATA = [
  { month: "Jan", value: 42 },  { month: "Feb", value: 58 },
  { month: "Mar", value: 52 },  { month: "Apr", value: 74 },
  { month: "May", value: 90 },  { month: "Jun", value: 79 },
  { month: "Jul", value: 98 },  { month: "Aug", value: 116 },
  { month: "Sep", value: 132 }, { month: "Oct", value: 150 },
  { month: "Nov", value: 165 }, { month: "Dec", value: 189 },
];

const EXPORT_FORMATS = [
  { label: "CSS Vars", value: 42, token: "--primary" },
  { label: "Tailwind", value: 28, token: "--accent" },
  { label: "JSON",     value: 18, token: "--chart-2" },
  { label: "Other",    value: 12, token: "--chart-4" },
];

const THEMES = [
  { name: "Ocean Calm",   token: "--primary",          base: "Nova",  mode: "Light", created: "Mar 17", status: "Active" },
  { name: "Ember Glow",   token: "--accent",           base: "—",     mode: "Dark",  created: "Mar 17", status: "Saved"  },
  { name: "Forest Dawn",  token: "--chart-2",          base: "—",     mode: "Light", created: "Mar 16", status: "Saved"  },
  { name: "Midnight Oil", token: "--muted-foreground", base: "—",     mode: "Dark",  created: "Mar 15", status: "Draft"  },
  { name: "Stone Garden", token: "--chart-4",          base: "Slate", mode: "Light", created: "Mar 14", status: "Saved"  },
];

const EXPORTS_LOG = [
  { user: "SK", name: "Sarah K.",  theme: "Ocean Calm",  format: "CSS Vars", date: "Mar 17", downloads: 48, token: "--primary",   status: "Active" },
  { user: "JD", name: "James D.",  theme: "Ember Glow",  format: "Tailwind", date: "Mar 17", downloads: 31, token: "--accent",    status: "Active" },
  { user: "AR", name: "Alex R.",   theme: "Neon Dusk",   format: "JSON",     date: "Mar 16", downloads: 22, token: "--chart-2",   status: "Saved"  },
  { user: "ML", name: "Maya L.",   theme: "Frost Light", format: "CSS Vars", date: "Mar 16", downloads: 19, token: "--chart-4",   status: "Saved"  },
  { user: "TC", name: "Tom C.",    theme: "Deep Forest", format: "Tailwind", date: "Mar 15", downloads: 15, token: "--primary",   status: "Draft"  },
  { user: "SK", name: "Sarah K.",  theme: "Rose Quartz", format: "JSON",     date: "Mar 14", downloads: 12, token: "--accent",    status: "Saved"  },
];

const ACTIVITY = [
  { initials: "SK", name: "Sarah K.",  action: "generated", target: "Ocean Calm",   time: "2m ago",  icon: Zap,       token: "--primary" },
  { initials: "JD", name: "James D.",  action: "exported",  target: "Ember Glow",   time: "14m ago", icon: Palette,   token: "--accent" },
  { initials: "SK", name: "Sarah K.",  action: "saved",     target: "Forest Dawn",  time: "1h ago",  icon: Clock,     token: "--chart-2" },
  { initials: "AR", name: "Alex R.",   action: "generated", target: "Neon Dusk",    time: "2h ago",  icon: Zap,       token: "--primary" },
  { initials: "JD", name: "James D.",  action: "exported",  target: "Stone Garden", time: "3h ago",  icon: TrendingUp, token: "--chart-4" },
];

// ─── SVG Components ─────────────────────────────────────────────────────────

/** Smooth cubic-bezier sparkline with gradient fill — stretches to container width */
function Sparkline({ data, up, uid }: { data: number[]; up: boolean; uid: string }) {
  const VW = 120, VH = 44, PAD = 2;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const gid = `sg-${uid}`;

  const pts = data.map((v, i) => ({
    x: PAD + (i / (data.length - 1)) * (VW - PAD * 2),
    y: PAD + (VH - PAD * 2) - ((v - min) / range) * (VH - PAD * 2),
  }));

  const line = pts.map((p, i) => {
    if (i === 0) return `M ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    const prev = pts[i - 1];
    const cx = ((prev.x + p.x) / 2).toFixed(1);
    return `C ${cx} ${prev.y.toFixed(1)} ${cx} ${p.y.toFixed(1)} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }).join(" ");

  const area = `${line} L ${(VW - PAD).toFixed(1)} ${VH} L ${PAD} ${VH} Z`;
  const col = up ? "var(--primary)" : "var(--destructive)";
  const last = pts[pts.length - 1];

  return (
    <svg viewBox={`0 0 ${VW} ${VH}`} width="100%" height={VH} preserveAspectRatio="none" style={{ display: "block" }}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor={col} stopOpacity="0.28" />
          <stop offset="100%" stopColor={col} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gid})`} />
      <path d={line} fill="none" stroke={col} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={last.x.toFixed(1)} cy={last.y.toFixed(1)} r="3.5" fill={col} fillOpacity="0.2" />
      <circle cx={last.x.toFixed(1)} cy={last.y.toFixed(1)} r="2"   fill={col} />
    </svg>
  );
}

/** Area chart — 12-month generation trend */
function AreaChart({ data }: { data: typeof MONTHLY_DATA }) {
  const W = 520, H = 188;
  const ML = 6, MR = 12, MT = 16, MB = 32;
  const pW = W - ML - MR;
  const pH = H - MT - MB;
  const maxV = Math.max(...data.map(d => d.value));
  const minV = Math.min(...data.map(d => d.value)) * 0.78;
  const rV   = maxV - minV;

  const pts = data.map((d, i) => ({
    x: ML + (i / (data.length - 1)) * pW,
    y: MT + pH - ((d.value - minV) / rV) * pH,
    month: d.month,
    value: d.value,
  }));

  const line = pts.map((p, i) => {
    if (i === 0) return `M ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    const prev = pts[i - 1];
    const cx = ((prev.x + p.x) / 2).toFixed(1);
    return `C ${cx} ${prev.y.toFixed(1)} ${cx} ${p.y.toFixed(1)} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  }).join(" ");

  const area = `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${(MT + pH).toFixed(1)} L ${ML} ${(MT + pH).toFixed(1)} Z`;
  const gridFractions = [0.25, 0.5, 0.75, 1.0];
  const gridYs = gridFractions.map(f => ({ y: (MT + pH * (1 - f)).toFixed(1), v: Math.round(minV + rV * f) }));
  const last   = pts[pts.length - 1];
  const YL = 28; // left margin for Y-axis labels

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ display: "block", height: "auto" }}>
      <defs>
        <linearGradient id="ac-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor="var(--primary)" stopOpacity="0.28" />
          <stop offset="65%"  stopColor="var(--primary)" stopOpacity="0.05" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ac-line-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%"   stopColor="var(--primary)" stopOpacity="0.4" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="1" />
        </linearGradient>
      </defs>

      {/* Y-axis labels + grid lines */}
      {gridYs.map(({ y, v }, i) => (
        <g key={i}>
          <line x1={YL} y1={y} x2={W - MR} y2={y}
            stroke="var(--border)" strokeWidth="0.75" strokeDasharray="3 6" />
          <text x={YL - 4} y={y} textAnchor="end" dominantBaseline="middle"
            fontSize="8" fill="var(--muted-foreground)" fontFamily="monospace" opacity="0.7">
            {v}
          </text>
        </g>
      ))}

      {/* Area fill */}
      <path d={area} fill="url(#ac-grad)" />

      {/* Line */}
      <path d={line} fill="none" stroke="url(#ac-line-grad)"
        strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

      {/* Month labels — every other */}
      {pts.map((p, i) => i % 2 === 0 && (
        <text key={p.month} x={p.x.toFixed(1)} y={H - 8} textAnchor="middle"
          fontSize="9" fill="var(--muted-foreground)" fontFamily="monospace">
          {p.month}
        </text>
      ))}

      {/* Terminal dot + value callout */}
      <circle cx={last.x.toFixed(1)} cy={last.y.toFixed(1)} r="7"
        fill="var(--primary)" fillOpacity="0.12" />
      <circle cx={last.x.toFixed(1)} cy={last.y.toFixed(1)} r="3.5"
        fill="var(--primary)" />
      <rect
        x={(last.x - 14).toFixed(1)} y={(last.y - 22).toFixed(1)}
        width="28" height="14" rx="3"
        fill="var(--primary)" fillOpacity="0.9"
      />
      <text x={last.x.toFixed(1)} y={(last.y - 12).toFixed(1)} textAnchor="middle"
        fontSize="8.5" fontWeight="700" fill="var(--primary-foreground)" fontFamily="monospace">
        {last.value}
      </text>
    </svg>
  );
}

/** Donut chart — export format breakdown */
function DonutChart({ data }: { data: typeof EXPORT_FORMATS }) {
  const R = 76, CX = 96, CY = 96, SW = 24;
  const C     = 2 * Math.PI * R;
  const total = data.reduce((s, d) => s + d.value, 0);
  const GAP   = 5;

  let cumLen = 0;
  const segments = data.map(d => {
    const pct    = d.value / total;
    const segLen = Math.max(pct * C - GAP, 2);
    const item   = {
      ...d,
      dashArray:  `${segLen.toFixed(2)} ${(C - segLen).toFixed(2)}`,
      dashOffset: (-cumLen).toFixed(2),
    };
    cumLen += pct * C;
    return item;
  });

  const SIZE = CX * 2;
  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} width="100%" style={{ display: "block", maxWidth: 200, margin: "0 auto" }}>
      {/* Track */}
      <circle cx={CX} cy={CY} r={R} fill="none"
        stroke="var(--muted)" strokeWidth={SW} />
      {/* Segments */}
      {segments.map(({ token, dashArray, dashOffset, label }) => (
        <circle
          key={label}
          cx={CX} cy={CY} r={R}
          fill="none"
          stroke={`var(${token})`}
          strokeWidth={SW - 1}
          strokeDasharray={dashArray}
          strokeDashoffset={dashOffset}
          strokeLinecap="butt"
          style={{ transform: `rotate(-90deg)`, transformOrigin: `${CX}px ${CY}px` }}
        />
      ))}
      {/* Center */}
      <text x={CX} y={CY - 6} textAnchor="middle"
        fontSize="28" fontWeight="700" fill="var(--foreground)"
        fontFamily="system-ui, sans-serif">
        342
      </text>
      <text x={CX} y={CY + 16} textAnchor="middle"
        fontSize="10.5" fill="var(--muted-foreground)"
        fontFamily="monospace" letterSpacing="0.09em">
        EXPORTS
      </text>
    </svg>
  );
}

/** Status badge */
function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { dot: string; bg: string; text: string }> = {
    Active: { dot: "--chart-2", bg: "color-mix(in srgb, var(--chart-2) 12%, transparent)", text: "var(--chart-2)" },
    Saved:  { dot: "--primary", bg: "color-mix(in srgb, var(--primary) 10%, transparent)", text: "var(--primary)" },
    Draft:  { dot: "--muted-foreground", bg: "color-mix(in srgb, var(--muted-foreground) 10%, transparent)", text: "var(--muted-foreground)" },
  };
  const s = map[status] ?? map.Draft;
  return (
    <span
      className="ap-mono inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full"
      style={{ background: s.bg, color: s.text, border: `1px solid ${s.bg}` }}
    >
      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: `var(${s.dot})` }} />
      {status}
    </span>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────

export function AdminPanelCanvas() {
  return (
    <div className="flex w-full min-h-[960px] text-sm">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&display=swap');
        .ap-mono { font-family: 'DM Mono', 'Courier New', monospace; }

        @keyframes ap-fade-up {
          from { opacity: 0; transform: translateY(10px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .ap-kpi-1 { animation: ap-fade-up 0.4s ease both 0.05s; }
        .ap-kpi-2 { animation: ap-fade-up 0.4s ease both 0.12s; }
        .ap-kpi-3 { animation: ap-fade-up 0.4s ease both 0.19s; }
        .ap-kpi-4 { animation: ap-fade-up 0.4s ease both 0.26s; }

        .ap-row {
          transition: background 0.15s ease;
          cursor: default;
        }
        .ap-row:hover {
          background: color-mix(in srgb, var(--primary) 4%, transparent) !important;
        }

        .ap-nav-item {
          transition: background 0.15s ease, color 0.15s ease;
          cursor: pointer;
        }
        .ap-nav-item:hover {
          background: color-mix(in srgb, var(--sidebar-accent) 40%, transparent);
        }
      `}</style>

      {/* ── Sidebar ── */}
      <aside className="w-56 flex-shrink-0 flex flex-col border-r"
        style={{ background: "var(--sidebar)", borderColor: "var(--sidebar-border)" }}>

        {/* Logo */}
        <div className="px-4 pt-5 pb-4 flex items-center gap-2.5 border-b"
          style={{ borderColor: "var(--sidebar-border)" }}>
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center ap-mono text-xs font-bold flex-shrink-0"
            style={{
              background: `linear-gradient(135deg, var(--primary), color-mix(in srgb, var(--primary) 70%, var(--accent)))`,
              color: "var(--primary-foreground)",
              boxShadow: "0 2px 8px color-mix(in srgb, var(--primary) 30%, transparent)",
            }}
          >H</div>
          <div>
            <p className="ap-mono text-xs font-medium leading-none"
              style={{ color: "var(--sidebar-foreground)" }}>hue</p>
            <p className="ap-mono text-[10px] leading-none mt-0.5"
              style={{ color: "color-mix(in srgb, var(--sidebar-foreground) 35%, transparent)" }}>admin</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-5 overflow-auto">
          {/* Main */}
          <div>
            <p className="ap-mono text-[9px] uppercase tracking-[0.18em] px-2 mb-2"
              style={{ color: "color-mix(in srgb, var(--sidebar-foreground) 28%, transparent)" }}>
              Main
            </p>
            <ul className="space-y-0.5">
              {NAV_MAIN.map(({ icon: Icon, label, active, badge }: any) => (
                <li
                  key={label}
                  className="ap-nav-item relative flex items-center gap-2.5 px-2 py-2 rounded-md text-xs"
                  style={active
                    ? { background: "color-mix(in srgb, var(--primary) 10%, transparent)", color: "var(--primary)" }
                    : { color: "color-mix(in srgb, var(--sidebar-foreground) 65%, transparent)" }
                  }
                >
                  {active && (
                    <div className="absolute left-0 top-1.5 bottom-1.5 w-0.5 rounded-r-full"
                      style={{ background: "var(--primary)" }} />
                  )}
                  <Icon size={14} />
                  <span className={`ap-mono ${active ? "font-medium" : ""}`}
                    style={{ color: active ? "var(--primary)" : "var(--sidebar-foreground)" }}>
                    {label}
                  </span>
                  {badge && (
                    <span className="ml-auto ap-mono text-[9px] px-1.5 py-0.5 rounded font-medium"
                      style={{
                        background: "color-mix(in srgb, var(--primary) 14%, transparent)",
                        color: "var(--primary)",
                      }}>{badge}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Manage */}
          <div>
            <p className="ap-mono text-[9px] uppercase tracking-[0.18em] px-2 mb-2"
              style={{ color: "color-mix(in srgb, var(--sidebar-foreground) 28%, transparent)" }}>
              Manage
            </p>
            <ul className="space-y-0.5">
              {NAV_MANAGE.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="ap-nav-item flex items-center gap-2.5 px-2 py-2 rounded-md text-xs ap-mono"
                  style={{ color: "color-mix(in srgb, var(--sidebar-foreground) 55%, transparent)" }}
                >
                  <Icon size={14} />
                  {label}
                </li>
              ))}
            </ul>
          </div>
        </nav>

        {/* User footer */}
        <div className="px-3 pb-4 pt-3 border-t" style={{ borderColor: "var(--sidebar-border)" }}>
          <div className="ap-nav-item flex items-center gap-2.5 px-2 py-2 rounded-md cursor-pointer">
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center ap-mono text-[10px] font-bold flex-shrink-0"
              style={{
                background: "color-mix(in srgb, var(--primary) 18%, transparent)",
                color: "var(--primary)",
              }}
            >SK</div>
            <div className="min-w-0">
              <p className="ap-mono text-[11px] font-medium truncate"
                style={{ color: "var(--sidebar-foreground)" }}>Sarah Kim</p>
              <p className="ap-mono text-[10px] truncate"
                style={{ color: "color-mix(in srgb, var(--sidebar-foreground) 38%, transparent)" }}>
                sarah@acme.com
              </p>
            </div>
            <MoreHorizontal size={12} className="ml-auto flex-shrink-0"
              style={{ color: "color-mix(in srgb, var(--sidebar-foreground) 28%, transparent)" }} />
          </div>
        </div>
      </aside>

      {/* ── Main column ── */}
      <div className="flex-1 flex flex-col min-w-0" style={{ background: "var(--background)" }}>

        {/* Header */}
        <header
          className="flex items-center justify-between px-6 py-3 border-b flex-shrink-0"
          style={{ background: "var(--background)", borderColor: "var(--border)" }}
        >
          <div className="flex items-center gap-1.5">
            <span className="ap-mono text-[11px]" style={{ color: "var(--muted-foreground)" }}>Hue Admin</span>
            <span className="text-[11px]" style={{ color: "color-mix(in srgb, var(--muted-foreground) 40%, transparent)" }}>/</span>
            <span className="ap-mono text-[11px] font-medium" style={{ color: "var(--foreground)" }}>Dashboard</span>
          </div>
          <div className="flex items-center gap-3">
            <div
              className="flex items-center gap-2 rounded-lg px-3 py-1.5 ap-mono text-[11px] cursor-pointer"
              style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}
            >
              <Search size={11} />
              <span>Search...</span>
              <kbd className="ml-1 text-[9px] rounded px-1 py-0.5"
                style={{ background: "var(--background)", border: "1px solid var(--border)", color: "var(--muted-foreground)" }}>
                ⌘K
              </kbd>
            </div>
            <div className="relative cursor-pointer p-1.5 rounded-lg transition-colors"
              style={{ color: "var(--muted-foreground)" }}>
              <Bell size={15} />
              <span className="absolute top-1 right-1 w-2 h-2 rounded-full border-2"
                style={{ background: "var(--primary)", borderColor: "var(--background)" }} />
            </div>
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center ap-mono text-[10px] font-bold cursor-pointer"
              style={{ background: "color-mix(in srgb, var(--primary) 18%, transparent)", color: "var(--primary)" }}
            >SK</div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 p-6 overflow-auto space-y-5">

          {/* Page heading */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-[15px] font-semibold" style={{ color: "var(--foreground)" }}>
                Dashboard
              </h1>
              <p className="ap-mono text-[10px] mt-0.5" style={{ color: "var(--muted-foreground)" }}>
                Good morning, Sarah. Here&apos;s what&apos;s happening.
              </p>
            </div>
            <button
              className="ap-mono flex items-center gap-1.5 text-[11px] font-medium px-3.5 py-2 rounded-lg cursor-pointer transition-opacity hover:opacity-85"
              style={{
                background: `linear-gradient(135deg, var(--primary), color-mix(in srgb, var(--primary) 75%, var(--accent)))`,
                color: "var(--primary-foreground)",
                boxShadow: "0 2px 10px color-mix(in srgb, var(--primary) 28%, transparent)",
              }}
            >
              <Plus size={12} /> New Theme
            </button>
          </div>

          {/* ── KPI Cards ── */}
          <div className="grid grid-cols-4 gap-3">
            {KPI_CARDS.map(({ id, label, value, change, up, token, data }, idx) => (
              <div
                key={id}
                className={`rounded-xl p-5 ap-kpi-${idx + 1}`}
                style={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  boxShadow: "0 1px 4px color-mix(in srgb, var(--foreground) 4%, transparent)",
                }}
              >
                {/* Label + accent chip */}
                <div className="flex items-center justify-between mb-3">
                  <p className="ap-mono text-[10px]" style={{ color: "var(--muted-foreground)" }}>{label}</p>
                  <span
                    className="ap-mono text-[8px] uppercase tracking-wider px-1.5 py-0.5 rounded"
                    style={{
                      background: `color-mix(in srgb, var(${token}) 12%, transparent)`,
                      color: `var(${token})`,
                    }}
                  >live</span>
                </div>

                {/* Value */}
                <p className="text-[26px] font-bold leading-none mb-4"
                  style={{ color: "var(--foreground)" }}>{value}</p>

                {/* Sparkline */}
                <div className="mb-1">
                  <Sparkline data={data} up={up} uid={id} />
                </div>

                {/* Change */}
                <div className="flex items-center gap-1 mt-2.5">
                  {up
                    ? <ArrowUp   size={10} style={{ color: "var(--chart-2)" }} />
                    : <ArrowDown size={10} style={{ color: "var(--destructive)" }} />
                  }
                  <span
                    className="ap-mono text-[10px] font-medium"
                    style={{ color: up ? "var(--chart-2)" : "var(--destructive)" }}
                  >{change}</span>
                  <span className="ap-mono text-[10px]"
                    style={{ color: "color-mix(in srgb, var(--muted-foreground) 55%, transparent)" }}>
                    vs last mo
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* ── Charts Row ── */}
          <div className="grid grid-cols-3 gap-5">

            {/* Area chart */}
            <div
              className="col-span-2 rounded-xl overflow-hidden"
              style={{ background: "var(--card)", border: "1px solid var(--border)" }}
            >
              <div className="flex items-center justify-between px-5 py-4 border-b"
                style={{ borderColor: "var(--border)" }}>
                <div>
                  <p className="text-[13px] font-semibold" style={{ color: "var(--foreground)" }}>
                    Generation Activity
                  </p>
                  <p className="ap-mono text-[10px] mt-0.5" style={{ color: "var(--muted-foreground)" }}>
                    Jan – Dec 2025
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-sm" style={{ background: "var(--primary)" }} />
                    <span className="ap-mono text-[10px]" style={{ color: "var(--muted-foreground)" }}>
                      Generations
                    </span>
                  </div>
                  <div
                    className="ap-mono text-[10px] flex items-center gap-1 px-2 py-1 rounded cursor-pointer"
                    style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}
                  >
                    <TrendingUp size={9} /> +12%
                  </div>
                </div>
              </div>
              <div className="px-5 pt-5 pb-4">
                <AreaChart data={MONTHLY_DATA} />
              </div>
            </div>

            {/* Donut chart */}
            <div
              className="rounded-xl overflow-hidden"
              style={{ background: "var(--card)", border: "1px solid var(--border)" }}
            >
              <div className="px-5 py-3.5 border-b" style={{ borderColor: "var(--border)" }}>
                <p className="text-[13px] font-semibold" style={{ color: "var(--foreground)" }}>
                  Export Formats
                </p>
                <p className="ap-mono text-[10px] mt-0.5" style={{ color: "var(--muted-foreground)" }}>
                  All time · 342 total
                </p>
              </div>
              <div className="px-5 pt-5 pb-4">
                {/* Donut SVG */}
                <div className="mb-5">
                  <DonutChart data={EXPORT_FORMATS} />
                </div>
                {/* Legend */}
                <div className="space-y-2.5">
                  {EXPORT_FORMATS.map(({ label, value, token }) => (
                    <div key={label} className="flex items-center gap-2.5">
                      <span
                        className="w-2.5 h-2.5 rounded flex-shrink-0"
                        style={{ background: `var(${token})` }}
                      />
                      <span className="ap-mono text-[11px] flex-1" style={{ color: "var(--muted-foreground)" }}>
                        {label}
                      </span>
                      <span className="ap-mono text-[11px] font-semibold tabular-nums" style={{ color: "var(--foreground)" }}>
                        {value}%
                      </span>
                      {/* Mini bar */}
                      <div className="w-16 rounded-full overflow-hidden"
                        style={{ background: "var(--muted)", height: "5px" }}>
                        <div className="h-full rounded-full"
                          style={{ width: `${value}%`, background: `var(${token})` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── Bottom Row: Table + Activity ── */}
          <div className="grid grid-cols-3 gap-5">

            {/* Themes table */}
            <div
              className="col-span-2 rounded-xl overflow-hidden"
              style={{ background: "var(--card)", border: "1px solid var(--border)" }}
            >
              <div className="flex items-center justify-between px-5 py-3.5 border-b"
                style={{ borderColor: "var(--border)" }}>
                <p className="text-[13px] font-semibold" style={{ color: "var(--foreground)" }}>
                  Recent Themes
                </p>
                <div
                  className="ap-mono text-[10px] flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg cursor-pointer"
                  style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}
                >
                  <Search size={10} /> Filter
                </div>
              </div>

              {/* Table header */}
              <div
                className="grid px-5 py-2.5 border-b"
                style={{
                  gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 32px",
                  borderColor: "var(--border)",
                  background: "color-mix(in srgb, var(--muted) 50%, transparent)",
                }}
              >
                {["Name", "Base", "Mode", "Created", "Status", ""].map((h, i) => (
                  <span key={i} className="ap-mono text-[10px] font-medium"
                    style={{ color: "var(--muted-foreground)" }}>{h}</span>
                ))}
              </div>

              {/* Rows */}
              {THEMES.map(({ name, token, base, mode, created, status }) => (
                <div
                  key={name}
                  className="ap-row grid px-5 py-3 border-b last:border-0"
                  style={{
                    gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 32px",
                    borderColor: "var(--border)",
                  }}
                >
                  {/* Name + swatch */}
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-6 h-6 rounded-lg flex-shrink-0"
                      style={{
                        background: `var(${token})`,
                        boxShadow: `0 0 0 2px color-mix(in srgb, var(${token}) 20%, transparent)`,
                      }}
                    />
                    <span className="text-[12px] font-medium" style={{ color: "var(--foreground)" }}>
                      {name}
                    </span>
                  </div>
                  <span className="ap-mono text-[11px] self-center" style={{ color: "var(--muted-foreground)" }}>
                    {base}
                  </span>
                  <span className="ap-mono text-[11px] self-center" style={{ color: "var(--muted-foreground)" }}>
                    {mode}
                  </span>
                  <span className="ap-mono text-[11px] self-center" style={{ color: "var(--muted-foreground)" }}>
                    {created}
                  </span>
                  <div className="self-center"><StatusBadge status={status} /></div>
                  <div className="self-center">
                    <MoreHorizontal size={13} className="cursor-pointer"
                      style={{ color: "color-mix(in srgb, var(--muted-foreground) 50%, transparent)" }} />
                  </div>
                </div>
              ))}

              {/* Pagination */}
              <div className="flex items-center justify-between px-5 py-3 border-t"
                style={{ borderColor: "var(--border)" }}>
                <p className="ap-mono text-[10px]" style={{ color: "var(--muted-foreground)" }}>
                  1–5 of 24 themes
                </p>
                <div className="flex items-center gap-1">
                  <button className="p-1.5 rounded-lg cursor-pointer transition-colors"
                    style={{ color: "var(--muted-foreground)" }}>
                    <ChevronLeft size={12} />
                  </button>
                  {[1, 2, 3].map(n => (
                    <button
                      key={n}
                      className="w-6 h-6 ap-mono text-[10px] rounded-lg cursor-pointer transition-colors"
                      style={n === 1
                        ? { background: "var(--primary)", color: "var(--primary-foreground)" }
                        : { color: "var(--muted-foreground)" }
                      }
                    >{n}</button>
                  ))}
                  <button className="p-1.5 rounded-lg cursor-pointer"
                    style={{ color: "var(--muted-foreground)" }}>
                    <ChevronRight size={12} />
                  </button>
                </div>
              </div>
            </div>

            {/* Activity feed */}
            <div
              className="rounded-xl overflow-hidden"
              style={{ background: "var(--card)", border: "1px solid var(--border)" }}
            >
              <div className="px-5 py-3.5 border-b flex items-center justify-between"
                style={{ borderColor: "var(--border)" }}>
                <p className="text-[13px] font-semibold" style={{ color: "var(--foreground)" }}>
                  Activity
                </p>
                <span
                  className="ap-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full"
                  style={{
                    background: "color-mix(in srgb, var(--chart-2) 12%, transparent)",
                    color: "var(--chart-2)",
                  }}
                >Live</span>
              </div>
              <ul className="px-4 py-2">
                {ACTIVITY.map(({ initials, name, action, target, time, icon: Icon, token }, i) => (
                  <li key={i} className="flex gap-3 py-3 relative">
                    {i < ACTIVITY.length - 1 && (
                      <div className="absolute left-3.5 top-9 bottom-0 w-px"
                        style={{ background: "var(--border)" }} />
                    )}
                    {/* Avatar */}
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center ap-mono text-[10px] font-bold flex-shrink-0 relative z-10"
                      style={{
                        background: `color-mix(in srgb, var(${token}) 14%, transparent)`,
                        color: `var(${token})`,
                        border: `1px solid color-mix(in srgb, var(${token}) 20%, transparent)`,
                      }}
                    >{initials}</div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] leading-snug" style={{ color: "var(--foreground)" }}>
                        <span className="font-semibold">{name}</span>
                        {" "}<span style={{ color: "var(--muted-foreground)" }}>{action}</span>{" "}
                        <span className="font-medium" style={{ color: `var(${token})` }}>{target}</span>
                      </p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <Icon size={9} style={{ color: "color-mix(in srgb, var(--muted-foreground) 45%, transparent)" }} />
                        <span className="ap-mono text-[9px]"
                          style={{ color: "color-mix(in srgb, var(--muted-foreground) 45%, transparent)" }}>
                          {time}
                        </span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

          </div>{/* end grid-cols-3 bottom row */}

          {/* ── Exports Log Table (full width) ── */}
          <div
            className="rounded-xl overflow-hidden"
            style={{ background: "var(--card)", border: "1px solid var(--border)" }}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b"
              style={{ borderColor: "var(--border)" }}>
              <div>
                <p className="text-[13px] font-semibold" style={{ color: "var(--foreground)" }}>
                  Export Log
                </p>
                <p className="ap-mono text-[10px] mt-0.5" style={{ color: "var(--muted-foreground)" }}>
                  All users · last 30 days
                </p>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="ap-mono text-[10px] flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg cursor-pointer"
                  style={{ background: "var(--muted)", color: "var(--muted-foreground)" }}
                >
                  <Search size={10} /> Filter
                </div>
                <div
                  className="ap-mono text-[10px] flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg cursor-pointer"
                  style={{
                    background: "color-mix(in srgb, var(--primary) 10%, transparent)",
                    color: "var(--primary)",
                    border: "1px solid color-mix(in srgb, var(--primary) 18%, transparent)",
                  }}
                >
                  Export CSV
                </div>
              </div>
            </div>

            {/* Table header */}
            <div
              className="grid px-5 py-2.5 border-b"
              style={{
                gridTemplateColumns: "2fr 2fr 1fr 1.5fr 1fr 1fr 1fr",
                borderColor: "var(--border)",
                background: "color-mix(in srgb, var(--muted) 50%, transparent)",
              }}
            >
              {["User", "Theme", "Format", "Downloads", "Date", "Status", ""].map((h, i) => (
                <span key={i} className="ap-mono text-[10px] font-medium"
                  style={{ color: "var(--muted-foreground)" }}>{h}</span>
              ))}
            </div>

            {/* Rows */}
            {EXPORTS_LOG.map(({ user, name, theme, format, date, downloads, token, status }, i) => (
              <div
                key={i}
                className="ap-row grid px-5 py-3 border-b last:border-0"
                style={{
                  gridTemplateColumns: "2fr 2fr 1fr 1.5fr 1fr 1fr 1fr",
                  borderColor: "var(--border)",
                }}
              >
                {/* User */}
                <div className="flex items-center gap-2">
                  <div
                    className="w-6 h-6 rounded-full flex items-center justify-center ap-mono text-[9px] font-bold flex-shrink-0"
                    style={{
                      background: `color-mix(in srgb, var(${token}) 14%, transparent)`,
                      color: `var(${token})`,
                      border: `1px solid color-mix(in srgb, var(${token}) 20%, transparent)`,
                    }}
                  >{user}</div>
                  <span className="text-[12px] font-medium" style={{ color: "var(--foreground)" }}>{name}</span>
                </div>
                {/* Theme */}
                <div className="flex items-center gap-2 self-center">
                  <div className="w-3 h-3 rounded flex-shrink-0"
                    style={{ background: `var(${token})` }} />
                  <span className="ap-mono text-[11px]" style={{ color: "var(--foreground)" }}>{theme}</span>
                </div>
                {/* Format */}
                <span
                  className="ap-mono text-[10px] self-center px-2 py-0.5 rounded w-fit"
                  style={{
                    background: "color-mix(in srgb, var(--muted-foreground) 8%, transparent)",
                    color: "var(--muted-foreground)",
                  }}
                >{format}</span>
                {/* Downloads + bar */}
                <div className="flex items-center gap-2 self-center">
                  <span className="ap-mono text-[11px] font-medium w-6 text-right flex-shrink-0"
                    style={{ color: "var(--foreground)" }}>{downloads}</span>
                  <div className="flex-1 rounded-full overflow-hidden" style={{ background: "var(--muted)", height: "4px" }}>
                    <div className="h-full rounded-full"
                      style={{ width: `${(downloads / 48) * 100}%`, background: `var(${token})` }} />
                  </div>
                </div>
                {/* Date */}
                <span className="ap-mono text-[11px] self-center" style={{ color: "var(--muted-foreground)" }}>{date}</span>
                {/* Status */}
                <div className="self-center"><StatusBadge status={status} /></div>
                {/* Actions */}
                <div className="self-center">
                  <MoreHorizontal size={13} className="cursor-pointer"
                    style={{ color: "color-mix(in srgb, var(--muted-foreground) 45%, transparent)" }} />
                </div>
              </div>
            ))}

            {/* Pagination */}
            <div className="flex items-center justify-between px-5 py-3 border-t"
              style={{ borderColor: "var(--border)" }}>
              <p className="ap-mono text-[10px]" style={{ color: "var(--muted-foreground)" }}>
                1–6 of 147 exports
              </p>
              <div className="flex items-center gap-1">
                <button className="p-1.5 rounded-lg cursor-pointer"
                  style={{ color: "var(--muted-foreground)" }}>
                  <ChevronLeft size={12} />
                </button>
                {[1, 2, 3, 4].map(n => (
                  <button
                    key={n}
                    className="w-6 h-6 ap-mono text-[10px] rounded-lg cursor-pointer"
                    style={n === 1
                      ? { background: "var(--primary)", color: "var(--primary-foreground)" }
                      : { color: "var(--muted-foreground)" }
                    }
                  >{n}</button>
                ))}
                <span className="ap-mono text-[10px]" style={{ color: "var(--muted-foreground)" }}>…</span>
                <button className="w-6 h-6 ap-mono text-[10px] rounded-lg cursor-pointer"
                  style={{ color: "var(--muted-foreground)" }}>25</button>
                <button className="p-1.5 rounded-lg cursor-pointer"
                  style={{ color: "var(--muted-foreground)" }}>
                  <ChevronRight size={12} />
                </button>
              </div>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
}
