import { Zap, ShieldCheck, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";

export function LandingPageCanvas() {
  return (
    <div className="w-full">
      {/* nav */}
      <nav className="w-full bg-card border-b border-border px-12 py-4 flex items-center justify-between">
        <span className="text-xl font-semibold text-foreground">Hue</span>
        <div className="flex items-center gap-6">
          <span className="text-sm text-muted-foreground">Features</span>
          <span className="text-sm text-muted-foreground">Pricing</span>
          <span className="text-sm text-muted-foreground">Docs</span>
          <Button variant="ghost" size="sm">Sign In</Button>
        </div>
      </nav>

      {/* hero */}
      <section className="bg-background w-full pt-16 pb-12 flex flex-col items-center text-center">
        <div className="max-w-3xl mx-auto px-12 flex flex-col items-center">
          <h1 className="text-[1.75rem] font-semibold leading-[1.1] text-foreground">
            Design your mood in seconds
          </h1>
          <p className="text-sm text-muted-foreground mt-4 leading-relaxed">
            Generate beautiful, accessible color themes from a single word. See them applied to real UI components instantly.
          </p>
          <div className="flex gap-4 mt-6">
            <Button variant="default" size="default">Get Started</Button>
            <Button variant="outline" size="default">See the Demo</Button>
          </div>
          <div className="w-[480px] h-[280px] bg-muted rounded-lg mt-8" />
        </div>
      </section>

      {/* features */}
      <section className="w-full bg-muted/30 px-12 py-12">
        <h2 className="text-xl font-semibold text-foreground text-center mb-8">
          Everything you need to ship faster
        </h2>
        <div className="grid grid-cols-3 gap-6 max-w-5xl mx-auto">
          <Card>
            <CardHeader className="pb-2">
              <Zap size={20} className="text-primary mb-2" />
              <CardTitle className="text-sm font-semibold">Instant Themes</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Pick a mood word and generate a complete design token set in under 3 seconds.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <ShieldCheck size={20} className="text-primary mb-2" />
              <CardTitle className="text-sm font-semibold">Accessible by Default</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Every generated theme is validated against WCAG AA contrast ratios before it reaches your screen.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <Download size={20} className="text-primary mb-2" />
              <CardTitle className="text-sm font-semibold">Export Anywhere</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Copy CSS variables, Tailwind config, or Style Dictionary JSON — ready to paste into any project.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* cta strip */}
      <section className="w-full bg-card px-12 py-12 flex flex-col items-center text-center">
        <h2 className="text-xl font-semibold text-foreground">
          Start building with better color
        </h2>
        <p className="text-sm text-muted-foreground mt-3">
          No account required. Works in your browser.
        </p>
        <Button variant="default" size="default" className="mt-6">
          Get Started Free
        </Button>
        <p className="text-xs text-muted-foreground mt-8">
          © 2026 Hue. Open source.
        </p>
      </section>
    </div>
  );
}
