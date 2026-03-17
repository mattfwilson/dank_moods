import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { LayoutDashboard, Palette, BarChart2, Settings, Users } from "lucide-react";

export function AdminPanelCanvas() {
  return (
    <div className="flex w-full min-h-[600px]">
      {/* Sidebar */}
      <aside className="w-60 flex-shrink-0 bg-sidebar border-r border-border px-4 pt-6">
        <p className="text-sm font-semibold text-sidebar-foreground mb-6">Hue Admin</p>
        <ul className="flex flex-col gap-1">
          <li className="bg-sidebar-accent text-sidebar-accent-foreground rounded-md px-3 py-2 flex items-center gap-2 text-sm cursor-default">
            <LayoutDashboard size={16} />
            Dashboard
          </li>
          <li className="text-sidebar-foreground hover:bg-sidebar-accent/50 rounded-md px-3 py-2 flex items-center gap-2 text-sm cursor-default">
            <Palette size={16} />
            Themes
          </li>
          <li className="text-sidebar-foreground hover:bg-sidebar-accent/50 rounded-md px-3 py-2 flex items-center gap-2 text-sm cursor-default">
            <BarChart2 size={16} />
            Analytics
          </li>
          <li className="text-sidebar-foreground hover:bg-sidebar-accent/50 rounded-md px-3 py-2 flex items-center gap-2 text-sm cursor-default">
            <Settings size={16} />
            Settings
          </li>
          <li className="text-sidebar-foreground hover:bg-sidebar-accent/50 rounded-md px-3 py-2 flex items-center gap-2 text-sm cursor-default">
            <Users size={16} />
            Team
          </li>
        </ul>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-8">
        <h1 className="text-[1.75rem] font-semibold leading-[1.1] text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Welcome back. Here&apos;s what&apos;s happening.</p>

        {/* Stats cards row */}
        <div className="grid grid-cols-3 gap-6 mt-8">
          <Card>
            <CardHeader className="pb-1">
              <p className="text-sm font-semibold">Themes Generated</p>
            </CardHeader>
            <CardContent>
              <p className="text-[1.75rem] font-semibold leading-[1.1]">1,284</p>
              <p className="text-sm text-muted-foreground mt-1">+12% this week</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-1">
              <p className="text-sm font-semibold">Active Presets</p>
            </CardHeader>
            <CardContent>
              <p className="text-[1.75rem] font-semibold leading-[1.1]">6</p>
              <p className="text-sm text-muted-foreground mt-1">&nbsp;</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-1">
              <p className="text-sm font-semibold">WCAG AA Pass Rate</p>
            </CardHeader>
            <CardContent>
              <p className="text-[1.75rem] font-semibold leading-[1.1]">98%</p>
              <p className="text-sm text-muted-foreground mt-1">+2% this week</p>
            </CardContent>
          </Card>
        </div>

        {/* Data table */}
        <h2 className="text-xl font-semibold text-foreground mt-10 mb-4">Recent Themes</h2>
        <div className="border border-border rounded-md">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted">
                <TableHead className="text-sm font-semibold text-foreground py-3 px-4">Name</TableHead>
                <TableHead className="text-sm font-semibold text-foreground py-3 px-4">Preset Base</TableHead>
                <TableHead className="text-sm font-semibold text-foreground py-3 px-4">Mode</TableHead>
                <TableHead className="text-sm font-semibold text-foreground py-3 px-4">Created</TableHead>
                <TableHead className="text-sm font-semibold text-foreground py-3 px-4">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow className="border-b border-border hover:bg-muted/50">
                <TableCell className="text-sm py-3 px-4">Ocean Calm</TableCell>
                <TableCell className="text-sm py-3 px-4">Nova</TableCell>
                <TableCell className="text-sm py-3 px-4">Light</TableCell>
                <TableCell className="text-sm py-3 px-4">Mar 17</TableCell>
                <TableCell className="text-sm py-3 px-4"><Badge variant="default">Active</Badge></TableCell>
              </TableRow>
              <TableRow className="border-b border-border hover:bg-muted/50">
                <TableCell className="text-sm py-3 px-4">Ember Glow</TableCell>
                <TableCell className="text-sm py-3 px-4">—</TableCell>
                <TableCell className="text-sm py-3 px-4">Dark</TableCell>
                <TableCell className="text-sm py-3 px-4">Mar 17</TableCell>
                <TableCell className="text-sm py-3 px-4"><Badge variant="secondary">Saved</Badge></TableCell>
              </TableRow>
              <TableRow className="border-b border-border hover:bg-muted/50">
                <TableCell className="text-sm py-3 px-4">Forest Dawn</TableCell>
                <TableCell className="text-sm py-3 px-4">—</TableCell>
                <TableCell className="text-sm py-3 px-4">Light</TableCell>
                <TableCell className="text-sm py-3 px-4">Mar 16</TableCell>
                <TableCell className="text-sm py-3 px-4"><Badge variant="secondary">Saved</Badge></TableCell>
              </TableRow>
              <TableRow className="border-b border-border hover:bg-muted/50">
                <TableCell className="text-sm py-3 px-4">Midnight Oil</TableCell>
                <TableCell className="text-sm py-3 px-4">—</TableCell>
                <TableCell className="text-sm py-3 px-4">Dark</TableCell>
                <TableCell className="text-sm py-3 px-4">Mar 15</TableCell>
                <TableCell className="text-sm py-3 px-4"><Badge variant="outline">Draft</Badge></TableCell>
              </TableRow>
              <TableRow className="hover:bg-muted/50">
                <TableCell className="text-sm py-3 px-4">Stone Garden</TableCell>
                <TableCell className="text-sm py-3 px-4">—</TableCell>
                <TableCell className="text-sm py-3 px-4">Light</TableCell>
                <TableCell className="text-sm py-3 px-4">Mar 14</TableCell>
                <TableCell className="text-sm py-3 px-4"><Badge variant="secondary">Saved</Badge></TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </main>
    </div>
  );
}
