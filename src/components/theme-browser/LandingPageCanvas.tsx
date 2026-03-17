import { Zap, ShieldCheck, Layers, Sparkles, Check, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

export function LandingPageCanvas() {
  return (
    <div className="w-full">

      {/* Nav */}
      <nav className="w-full bg-card border-b border-border px-10 py-3.5 flex items-center justify-between">
        <span className="text-base font-bold text-foreground tracking-tight">Hue</span>
        <div className="flex items-center gap-6">
          <span className="text-sm text-muted-foreground">Features</span>
          <span className="text-sm text-muted-foreground">Pricing</span>
          <span className="text-sm text-muted-foreground">Docs</span>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm">Sign in</Button>
          <Button variant="default" size="sm">Get started free</Button>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-background w-full pt-14 pb-10 flex flex-col items-center text-center">
        <div className="max-w-2xl mx-auto px-10 flex flex-col items-center">

          {/* Announcement badge */}
          <div className="inline-flex items-center gap-1.5 bg-primary/10 text-primary text-xs font-medium px-3 py-1 rounded-full mb-5">
            <Sparkles size={11} />
            AI-powered generation · Now in beta
          </div>

          <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-foreground">
            Beautiful themes,<br />shipped in seconds
          </h1>
          <p className="text-base text-muted-foreground mt-4 leading-relaxed max-w-lg">
            Type a mood. Get a complete, accessible color system — applied to real UI instantly. No design tool required.
          </p>

          <div className="flex items-center gap-3 mt-6">
            <Button variant="default" size="default">Start for free</Button>
            <Button variant="outline" size="default">Watch demo →</Button>
          </div>

          {/* Inline social proof */}
          <div className="flex items-center gap-1.5 mt-5">
            <div className="flex -space-x-1.5">
              {["bg-primary", "bg-secondary", "bg-accent", "bg-muted"].map((c, i) => (
                <div key={i} className={`w-6 h-6 rounded-full border-2 border-background ${c}`} />
              ))}
            </div>
            <div className="flex items-center gap-0.5">
              {[1,2,3,4,5].map(i => (
                <Star key={i} size={11} className="text-primary fill-primary" />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">Loved by 2,400+ designers</span>
          </div>

          {/* Mock app UI */}
          <div className="w-full mt-8 bg-card border border-border rounded-xl overflow-hidden">
            {/* Toolbar */}
            <div className="flex items-center gap-2 border-b border-border px-4 py-2.5 bg-muted/40">
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-muted-foreground/30" />
                <div className="w-2.5 h-2.5 rounded-full bg-muted-foreground/30" />
                <div className="w-2.5 h-2.5 rounded-full bg-muted-foreground/30" />
              </div>
              <div className="flex-1 bg-background rounded px-3 py-0.5 mx-4 text-xs text-muted-foreground text-center">
                hue.design/generate
              </div>
            </div>
            {/* App body */}
            <div className="px-6 py-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="flex-1 bg-muted rounded-lg px-3 py-2 text-sm text-foreground">
                  "ocean calm"
                </div>
                <div className="bg-primary text-primary-foreground text-xs font-medium px-4 py-2 rounded-lg">
                  Generate
                </div>
              </div>
              {/* Color swatches row */}
              <div className="flex gap-2 mb-3">
                {["bg-background", "bg-card", "bg-muted", "bg-primary", "bg-secondary", "bg-accent", "bg-border"].map((c, i) => (
                  <div key={i} className={`flex-1 h-8 rounded-md ${c} border border-border`} />
                ))}
              </div>
              {/* Component preview strip */}
              <div className="flex items-center gap-3 mt-3 pt-3 border-t border-border">
                <div className="bg-primary text-primary-foreground text-xs px-3 py-1.5 rounded-md font-medium">Button</div>
                <div className="border border-border text-foreground text-xs px-3 py-1.5 rounded-md">Outline</div>
                <div className="bg-secondary text-secondary-foreground text-xs px-3 py-1.5 rounded-md">Secondary</div>
                <div className="bg-muted text-muted-foreground text-xs px-3 py-1.5 rounded-md">Muted</div>
                <div className="ml-auto text-xs text-primary font-medium">WCAG AA ✓</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Logo trust bar */}
      <div className="w-full border-y border-border bg-muted/20 py-5 px-10">
        <p className="text-center text-xs uppercase tracking-widest text-muted-foreground mb-3">
          Trusted by teams at
        </p>
        <div className="flex justify-center items-center gap-10">
          {["Acme", "Vercel", "Linear", "Stripe", "Notion"].map(name => (
            <span key={name} className="text-sm font-semibold text-muted-foreground/60 tracking-tight">{name}</span>
          ))}
        </div>
      </div>

      {/* Features — card grid */}
      <section className="w-full bg-background px-10 pt-14 pb-10">
        <p className="text-center text-xs font-semibold uppercase tracking-widest text-primary mb-2">Features</p>
        <h2 className="text-2xl font-bold text-foreground text-center leading-tight mb-2">
          From mood to production in minutes
        </h2>
        <p className="text-sm text-muted-foreground text-center max-w-md mx-auto mb-10">
          Everything a team needs to build and maintain a cohesive visual language.
        </p>

        <div className="grid grid-cols-3 gap-5 max-w-4xl mx-auto">
          {[
            { icon: Sparkles, title: "AI-Powered Generation", desc: "Type any word or phrase and get a full, harmonious token set instantly — no manual tweaking." },
            { icon: ShieldCheck, title: "Accessible by Default", desc: "Every palette is validated against WCAG AA contrast before it reaches your screen." },
            { icon: Zap, title: "Instant Preview", desc: "See your theme applied to real components — buttons, cards, inputs — as you generate." },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="bg-card border border-border rounded-xl p-5">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                <Icon size={18} className="text-primary" />
              </div>
              <p className="text-sm font-semibold text-foreground mb-1.5">{title}</p>
              <p className="text-xs text-muted-foreground leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Feature spotlight — 2-col */}
      <section className="w-full bg-muted/20 border-y border-border px-10 py-12">
        <div className="max-w-4xl mx-auto grid grid-cols-2 gap-12 items-center">
          {/* Visual side */}
          <div className="bg-card border border-border rounded-xl p-5 space-y-3">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Export</p>
            {[
              { label: "CSS Variables", tag: ".css" },
              { label: "Tailwind Config", tag: ".js" },
              { label: "Style Dictionary", tag: ".json" },
            ].map(({ label, tag }) => (
              <div key={label} className="flex items-center justify-between bg-muted/50 rounded-lg px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <Layers size={14} className="text-primary" />
                  <span className="text-sm text-foreground">{label}</span>
                </div>
                <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded font-mono">{tag}</span>
              </div>
            ))}
          </div>

          {/* Copy side */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-2">Any stack. Any workflow.</p>
            <h3 className="text-xl font-bold text-foreground leading-tight mb-3">
              Ship your tokens wherever code lives
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed mb-5">
              One click exports your entire design system in the format your codebase already uses. Paste and go.
            </p>
            <ul className="space-y-2">
              {["CSS custom properties, ready to paste", "Tailwind v4 & v3 config formats", "Style Dictionary for design tool sync", "Auto-generates dark mode variants"].map(item => (
                <li key={item} className="flex items-center gap-2 text-sm text-foreground">
                  <Check size={14} className="text-primary flex-shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Testimonial + Stats */}
      <section className="w-full bg-background px-10 py-12">
        <div className="max-w-4xl mx-auto grid grid-cols-2 gap-12 items-center">
          {/* Testimonial */}
          <div className="bg-card border border-border rounded-xl p-6">
            <div className="flex gap-0.5 mb-4">
              {[1,2,3,4,5].map(i => <Star key={i} size={13} className="text-primary fill-primary" />)}
            </div>
            <blockquote className="text-sm text-foreground leading-relaxed mb-5">
              "Hue cut our design-to-dev handoff in half. We generate a theme, export the tokens, and our components just pick it up — zero back-and-forth."
            </blockquote>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-bold text-primary">SK</div>
              <div>
                <p className="text-xs font-semibold text-foreground">Sarah K.</p>
                <p className="text-xs text-muted-foreground">Senior Designer, Acme Corp</p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 gap-5">
            {[
              { value: "< 3s", label: "Average theme generation time" },
              { value: "100%", label: "WCAG AA contrast pass rate" },
              { value: "2,400+", label: "Teams shipping with Hue" },
            ].map(({ value, label }) => (
              <div key={label} className="border-l-2 border-primary pl-4">
                <p className="text-2xl font-bold text-foreground">{value}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="w-full bg-card border-t border-border px-10 py-14 flex flex-col items-center text-center">
        <div className="inline-flex items-center gap-1.5 bg-primary/10 text-primary text-xs font-medium px-3 py-1 rounded-full mb-5">
          <Sparkles size={11} />
          Free during beta
        </div>
        <h2 className="text-2xl font-bold text-foreground leading-tight">
          Start building with better color
        </h2>
        <p className="text-sm text-muted-foreground mt-3 max-w-sm">
          Join 2,400+ designers and engineers who ship with confidence.
        </p>
        <Button variant="default" size="lg" className="mt-6">
          Get started free →
        </Button>
        <p className="text-xs text-muted-foreground mt-3">
          No credit card required · Open source · Works in any browser
        </p>
        <p className="text-xs text-muted-foreground mt-10 pt-6 border-t border-border w-full max-w-xs">
          © 2026 Hue. All rights reserved.
        </p>
      </section>

    </div>
  );
}
