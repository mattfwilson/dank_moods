import { Zap, ShieldCheck, Sparkles, Check, Star, Download, Eye } from "lucide-react";

const THEME_WORDS = [
  "Ocean Calm", "Ember Glow", "Forest Dawn", "Midnight Oil",
  "Neon Dusk", "Stone Garden", "Velvet Rose", "Arctic Blue",
  "Golden Hour", "Deep Jungle", "Coral Reef", "Desert Wind",
];

const PALETTE_TOKENS = [
  { token: "--primary",   label: "Primary" },
  { token: "--accent",    label: "Accent" },
  { token: "--chart-1",   label: "C1" },
  { token: "--chart-2",   label: "C2" },
  { token: "--chart-3",   label: "C3" },
  { token: "--secondary", label: "SEC" },
];

export function LandingPageCanvas() {
  return (
    <div className="w-full">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Urbanist:wght@300;400;500;600;700;800;900&family=JetBrains+Mono:ital,wght@0,300;0,400;0,500;0,600;1,300&display=swap');

        .lp-head { font-family: 'Urbanist', system-ui, sans-serif; }
        .lp-code { font-family: 'JetBrains Mono', 'Courier New', monospace; }

        /* Gradient text */
        .lp-gradient-text {
          background: linear-gradient(
            125deg,
            var(--foreground) 0%,
            color-mix(in srgb, var(--primary) 85%, var(--foreground)) 50%,
            var(--primary) 100%
          );
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        /* Outline stroke headline */
        .lp-stroke {
          -webkit-text-stroke: 2px var(--primary);
          color: transparent;
          paint-order: stroke fill;
        }

        /* Orb pulse */
        @keyframes lp-orb {
          0%, 100% { opacity: 0.18; transform: scale(1); }
          50%       { opacity: 0.30; transform: scale(1.1); }
        }
        @keyframes lp-orb2 {
          0%, 100% { opacity: 0.12; transform: scale(1) translate(0,0); }
          50%       { opacity: 0.22; transform: scale(1.08) translate(-8px, 12px); }
        }
        .lp-orb  { animation: lp-orb  9s ease-in-out infinite; }
        .lp-orb2 { animation: lp-orb2 13s ease-in-out infinite; }

        /* Floating card */
        @keyframes lp-float {
          0%, 100% { transform: translateY(0px)   rotate(0.4deg); }
          50%       { transform: translateY(-16px) rotate(-0.4deg); }
        }
        .lp-float { animation: lp-float 7s ease-in-out infinite; }

        /* Staggered entrance */
        @keyframes lp-up {
          from { opacity: 0; transform: translateY(28px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .lp-u1 { animation: lp-up 0.65s ease both; animation-delay: 0.05s; }
        .lp-u2 { animation: lp-up 0.65s ease both; animation-delay: 0.15s; }
        .lp-u3 { animation: lp-up 0.65s ease both; animation-delay: 0.28s; }
        .lp-u4 { animation: lp-up 0.65s ease both; animation-delay: 0.40s; }
        .lp-u5 { animation: lp-up 0.65s ease both; animation-delay: 0.52s; }
        .lp-u6 { animation: lp-up 0.65s ease both; animation-delay: 0.38s; }

        /* Swatch pop */
        @keyframes lp-swatch {
          from { opacity: 0; transform: scale(0.65) translateY(10px); }
          to   { opacity: 1; transform: scale(1)    translateY(0); }
        }
        .lp-swatch { animation: lp-swatch 0.45s cubic-bezier(0.34, 1.5, 0.64, 1) both; }
        .lp-swatch:nth-child(1) { animation-delay: 0.50s; }
        .lp-swatch:nth-child(2) { animation-delay: 0.58s; }
        .lp-swatch:nth-child(3) { animation-delay: 0.66s; }
        .lp-swatch:nth-child(4) { animation-delay: 0.74s; }
        .lp-swatch:nth-child(5) { animation-delay: 0.82s; }
        .lp-swatch:nth-child(6) { animation-delay: 0.90s; }

        /* Ticker */
        @keyframes lp-roll {
          from { transform: translateX(0); }
          to   { transform: translateX(-50%); }
        }
        .lp-ticker { animation: lp-roll 34s linear infinite; display: flex; width: max-content; }

        /* Bento hover */
        .lp-bento {
          transition: transform 0.28s ease, box-shadow 0.28s ease;
          cursor: default;
        }
        .lp-bento:hover {
          transform: translateY(-4px);
          box-shadow: 0 20px 60px color-mix(in srgb, var(--primary) 14%, transparent);
        }

        /* Cursor blink */
        @keyframes lp-blink {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0; }
        }
        .lp-blink { animation: lp-blink 1.1s ease-in-out infinite; }

        /* Scan line on code block */
        @keyframes lp-scan {
          0%   { top: 0%;   opacity: 0; }
          4%   { opacity: 1; }
          96%  { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .lp-scan-line {
          position: absolute; left: 0; right: 0;
          height: 1px;
          background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--primary) 50%, transparent), transparent);
          animation: lp-scan 5s ease-in-out infinite;
          animation-delay: 1.5s;
          pointer-events: none;
          z-index: 1;
        }

        /* Horizontal rule */
        .lp-rule {
          height: 1px; border: none;
          background: linear-gradient(90deg, transparent, var(--border), transparent);
        }

        /* Stat glow */
        .lp-glow {
          text-shadow: 0 0 80px color-mix(in srgb, var(--primary) 28%, transparent);
        }

        /* Shine sweep on card */
        @keyframes lp-shine {
          0%   { transform: translateX(-120%) skewX(-15deg); opacity: 0; }
          10%  { opacity: 1; }
          90%  { opacity: 1; }
          100% { transform: translateX(280%) skewX(-15deg); opacity: 0; }
        }
        .lp-card-shine {
          position: relative;
          overflow: hidden;
        }
        .lp-card-shine::after {
          content: '';
          position: absolute; top: 0; bottom: 0; width: 35%;
          background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--primary-foreground) 6%, transparent), transparent);
          animation: lp-shine 6s ease-in-out infinite;
          animation-delay: 3s;
          border-radius: inherit;
          pointer-events: none;
        }

        /* Prompt row active indicator */
        @keyframes lp-dot-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.4; transform: scale(0.7); }
        }
        .lp-dot-pulse { animation: lp-dot-pulse 1.4s ease-in-out infinite; }

        /* Bar rise (still used for color strip) */
        @keyframes lp-rise {
          from { transform: scaleY(0); opacity: 0; }
          to   { transform: scaleY(1); opacity: 1; }
        }
      `}</style>

      {/* ─── Accent top bar ─── */}
      <div
        className="w-full"
        style={{
          height: "2px",
          background: `linear-gradient(90deg,
            transparent 0%,
            var(--primary) 20%,
            color-mix(in srgb, var(--primary) 60%, var(--accent)) 50%,
            var(--accent) 80%,
            transparent 100%
          )`,
        }}
      />

      {/* ─── Nav ─── */}
      <nav
        className="w-full px-10 py-4 flex items-center justify-between border-b border-border"
        style={{
          background: "color-mix(in srgb, var(--background) 92%, transparent)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
        }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center lp-head font-black text-sm"
            style={{
              background: `linear-gradient(135deg, var(--primary), color-mix(in srgb, var(--primary) 70%, var(--accent)))`,
              color: "var(--primary-foreground)",
              boxShadow: "0 2px 10px color-mix(in srgb, var(--primary) 35%, transparent)",
            }}
          >H</div>
          <span className="lp-head font-bold text-sm tracking-tight" style={{ color: "var(--foreground)" }}>hue</span>
          <span
            className="lp-code text-[9px] uppercase tracking-[0.15em] px-2 py-0.5 rounded-full"
            style={{
              background: "color-mix(in srgb, var(--primary) 10%, transparent)",
              color: "var(--primary)",
              border: "1px solid color-mix(in srgb, var(--primary) 22%, transparent)",
            }}
          >beta</span>
        </div>

        <div className="flex items-center gap-8">
          {["Features", "Pricing", "Docs"].map(item => (
            <span
              key={item}
              className="lp-code text-[11px] cursor-pointer transition-opacity hover:opacity-70"
              style={{ color: "var(--muted-foreground)" }}
            >{item}</span>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            className="lp-code text-[11px] px-3 py-1.5 rounded transition-opacity hover:opacity-70 cursor-pointer"
            style={{ color: "var(--muted-foreground)" }}
          >Sign in</button>
          <button
            className="lp-head text-[12px] font-semibold px-5 py-2 rounded-lg cursor-pointer transition-opacity hover:opacity-85"
            style={{
              background: `linear-gradient(135deg, var(--primary), color-mix(in srgb, var(--primary) 75%, var(--accent)))`,
              color: "var(--primary-foreground)",
              boxShadow: "0 2px 14px color-mix(in srgb, var(--primary) 32%, transparent)",
            }}
          >Get started</button>
        </div>
      </nav>

      {/* ─── Hero ─── */}
      <section className="w-full overflow-hidden relative" style={{ background: "var(--background)" }}>
        {/* Background orb 1 */}
        <div
          className="absolute lp-orb pointer-events-none"
          style={{
            width: "640px", height: "640px", borderRadius: "50%",
            background: `radial-gradient(circle, color-mix(in srgb, var(--primary) 22%, transparent), transparent 68%)`,
            top: "-240px", right: "-80px",
            filter: "blur(70px)",
          }}
        />
        {/* Background orb 2 */}
        <div
          className="absolute lp-orb2 pointer-events-none"
          style={{
            width: "420px", height: "420px", borderRadius: "50%",
            background: `radial-gradient(circle, color-mix(in srgb, var(--accent) 18%, transparent), transparent 70%)`,
            bottom: "20px", left: "5%",
            filter: "blur(80px)",
          }}
        />

        <div
          className="max-w-6xl mx-auto px-10 pt-20 pb-20 grid items-center relative"
          style={{ gridTemplateColumns: "1.15fr 0.85fr", gap: "3.5rem" }}
        >
          {/* Left: copy */}
          <div>
            {/* Badge */}
            <div className="lp-u1 mb-7">
              <span
                className="lp-code inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.18em] px-3 py-1.5 rounded-full border"
                style={{
                  color: "var(--primary)",
                  borderColor: "color-mix(in srgb, var(--primary) 25%, transparent)",
                  background: "color-mix(in srgb, var(--primary) 6%, transparent)",
                }}
              >
                <Sparkles size={9} />
                AI-powered · Now in beta
              </span>
            </div>

            {/* Headline */}
            <h1 className="lp-head lp-u2 mb-7" style={{ lineHeight: 1.0 }}>
              <span
                className="block font-black lp-gradient-text"
                style={{ fontSize: "clamp(3rem, 5.5vw, 5.5rem)" }}
              >Type a mood.</span>
              <span
                className="lp-stroke block font-black"
                style={{ fontSize: "clamp(3rem, 5.5vw, 5.5rem)" }}
              >Get a palette.</span>
              <span
                className="block font-black"
                style={{ fontSize: "clamp(3rem, 5.5vw, 5.5rem)", color: "var(--foreground)" }}
              >Ship it.</span>
            </h1>

            {/* Subtext */}
            <p
              className="lp-u3 leading-relaxed max-w-md mb-8"
              style={{ fontSize: "15px", color: "var(--muted-foreground)" }}
            >
              Describe a feeling. Receive a complete, WCAG-validated design system — applied to real UI instantly. No Figma. No color theory PhD required.
            </p>

            {/* Mock prompt input */}
            <div
              className="lp-u4 flex items-center rounded-xl border overflow-hidden mb-8"
              style={{
                borderColor: "color-mix(in srgb, var(--primary) 22%, var(--border))",
                background: "var(--card)",
                boxShadow: "0 4px 24px color-mix(in srgb, var(--primary) 10%, transparent)",
              }}
            >
              <div className="flex items-center gap-2 px-4 flex-1 py-3.5">
                <span className="lp-code text-[10px]" style={{ color: "var(--muted-foreground)" }}>mood →</span>
                <span className="lp-head font-medium" style={{ fontSize: "14px", color: "var(--foreground)" }}>
                  cozy autumn morning
                </span>
                <span
                  className="lp-blink inline-block w-[2px] h-4 rounded-full ml-0.5"
                  style={{ background: "var(--primary)" }}
                />
              </div>
              <button
                className="lp-code text-[11px] font-semibold px-5 py-3.5 flex items-center gap-1.5 flex-shrink-0 cursor-pointer transition-opacity hover:opacity-85"
                style={{
                  background: `linear-gradient(135deg, var(--primary), color-mix(in srgb, var(--primary) 78%, var(--accent)))`,
                  color: "var(--primary-foreground)",
                }}
              >
                <Sparkles size={11} /> Generate
              </button>
            </div>

            {/* Social proof */}
            <div className="lp-u5 flex items-center gap-4">
              <div className="flex -space-x-2.5">
                {["--primary","--chart-1","--chart-2","--accent","--chart-3"].map((c, i) => (
                  <div
                    key={i}
                    className="w-7 h-7 rounded-full border-2"
                    style={{
                      background: `var(${c})`,
                      borderColor: "var(--background)",
                      boxShadow: "0 2px 8px color-mix(in srgb, var(--primary) 20%, transparent)",
                    }}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-0.5">
                  {[1,2,3,4,5].map(i => (
                    <Star key={i} size={11} style={{ fill: "var(--primary)", color: "var(--primary)" }} />
                  ))}
                </div>
                <span className="lp-code" style={{ fontSize: "11px", color: "var(--muted-foreground)" }}>
                  <strong style={{ color: "var(--foreground)" }}>2,400+</strong> designers love it
                </span>
              </div>
            </div>
          </div>

          {/* Right: Floating palette result card */}
          <div className="lp-u6 flex items-center justify-center relative" style={{ minHeight: "380px" }}>
            {/* Glow behind card */}
            <div
              className="absolute pointer-events-none"
              style={{
                width: "90%", height: "70%", borderRadius: "50%",
                background: `radial-gradient(circle, color-mix(in srgb, var(--primary) 18%, transparent), transparent 70%)`,
                filter: "blur(40px)",
              }}
            />

            {/* Main floating card */}
            <div
              className="lp-float lp-card-shine relative w-full max-w-sm rounded-2xl"
              style={{
                background: "var(--card)",
                border: "1px solid color-mix(in srgb, var(--primary) 16%, var(--border))",
                boxShadow: `
                  0 2px 0 color-mix(in srgb, var(--primary) 8%, transparent),
                  0 24px 80px color-mix(in srgb, var(--primary) 18%, transparent),
                  0 4px 16px color-mix(in srgb, var(--foreground) 7%, transparent)
                `,
              }}
            >
              {/* Card header */}
              <div
                className="px-5 pt-5 pb-4"
                style={{ borderBottom: "1px solid var(--border)" }}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="lp-head font-semibold" style={{ fontSize: "13px", color: "var(--foreground)" }}>
                    Generated Palette
                  </span>
                  <span
                    className="lp-code text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full flex items-center gap-1"
                    style={{
                      background: "color-mix(in srgb, var(--chart-2) 14%, transparent)",
                      color: "var(--chart-2)",
                      border: "1px solid color-mix(in srgb, var(--chart-2) 24%, transparent)",
                    }}
                  >
                    <ShieldCheck size={7} />
                    WCAG AA
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="lp-code text-[10px]" style={{ color: "var(--muted-foreground)" }}>mood:</span>
                  <span className="lp-code text-[11px] italic" style={{ color: "var(--primary)" }}>
                    "cozy autumn morning"
                  </span>
                </div>
              </div>

              {/* Swatches */}
              <div className="p-4 grid grid-cols-3 gap-2.5">
                {PALETTE_TOKENS.map(({ token, label }) => (
                  <div
                    key={token}
                    className="lp-swatch rounded-xl overflow-hidden"
                    style={{ aspectRatio: "1" }}
                  >
                    <div
                      className="w-full h-full flex items-end p-2 transition-opacity hover:opacity-85"
                      style={{ background: `var(${token})` }}
                    >
                      <span
                        className="lp-code font-medium"
                        style={{
                          fontSize: "8px",
                          textTransform: "uppercase",
                          letterSpacing: "0.06em",
                          color: "color-mix(in srgb, var(--background) 85%, var(--foreground))",
                          opacity: 0.9,
                        }}
                      >{label}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Card footer */}
              <div className="px-4 pb-5 flex items-center justify-between">
                <span className="lp-code text-[10px]" style={{ color: "var(--muted-foreground)" }}>
                  30+ tokens · dark mode ready
                </span>
                <button
                  className="lp-code text-[10px] px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition-opacity hover:opacity-80"
                  style={{
                    background: "color-mix(in srgb, var(--primary) 10%, transparent)",
                    color: "var(--primary)",
                    border: "1px solid color-mix(in srgb, var(--primary) 20%, transparent)",
                  }}
                >
                  <Download size={9} /> Export
                </button>
              </div>
            </div>

            {/* Floating chip — WCAG */}
            <div
              className="absolute rounded-xl px-3 py-2.5"
              style={{
                bottom: "16px", left: "-12px",
                background: "var(--card)",
                border: "1px solid var(--border)",
                boxShadow: "0 8px 28px color-mix(in srgb, var(--foreground) 8%, transparent)",
              }}
            >
              <div className="flex items-center gap-2">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{
                    background: "var(--chart-2)",
                    boxShadow: `0 0 8px var(--chart-2)`,
                  }}
                />
                <span className="lp-code text-[10px]" style={{ color: "var(--muted-foreground)" }}>
                  All tokens pass AA
                </span>
              </div>
            </div>

            {/* Floating chip — speed */}
            <div
              className="absolute rounded-xl px-3 py-2"
              style={{
                top: "8px", right: "-10px",
                background: "var(--card)",
                border: "1px solid var(--border)",
                boxShadow: "0 8px 28px color-mix(in srgb, var(--foreground) 8%, transparent)",
              }}
            >
              <div className="flex items-center gap-1.5">
                <Zap size={10} style={{ color: "var(--primary)" }} />
                <span className="lp-code font-medium" style={{ fontSize: "11px", color: "var(--foreground)" }}>
                  2.4s
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Token color strip */}
        <div className="w-full flex" style={{ height: "3px" }}>
          {["--primary","--chart-1","--chart-2","--accent","--chart-3","--chart-4","--secondary","--muted"].map(t => (
            <div key={t} className="flex-1" style={{ background: `var(${t})` }} />
          ))}
        </div>
      </section>

      {/* ─── Ticker ─── */}
      <div
        className="w-full border-y border-border overflow-hidden py-2.5"
        style={{ background: "color-mix(in srgb, var(--primary) 3%, var(--background))" }}
      >
        <div className="lp-ticker">
          {[...THEME_WORDS, ...THEME_WORDS].map((word, i) => (
            <span
              key={i}
              className="lp-code whitespace-nowrap mx-6 flex items-center gap-2 uppercase tracking-[0.16em]"
              style={{ fontSize: "10px", color: "var(--muted-foreground)" }}
            >
              <span
                className="w-1 h-1 rounded-full flex-shrink-0 inline-block"
                style={{ background: "var(--primary)" }}
              />
              {word}
            </span>
          ))}
        </div>
      </div>

      {/* ─── Trust bar ─── */}
      <div
        className="w-full py-6 px-10 border-b border-border"
        style={{ background: "var(--background)" }}
      >
        <div className="max-w-5xl mx-auto flex items-center gap-8">
          <span
            className="lp-code whitespace-nowrap flex-shrink-0 uppercase tracking-[0.18em]"
            style={{ fontSize: "9px", color: "color-mix(in srgb, var(--muted-foreground) 55%, transparent)" }}
          >Trusted by teams at</span>
          <div className="w-px h-4 flex-shrink-0" style={{ background: "var(--border)" }} />
          <div className="flex items-center gap-10 flex-1">
            {["Acme", "Vercel", "Linear", "Stripe", "Notion"].map(name => (
              <span
                key={name}
                className="lp-head font-bold whitespace-nowrap cursor-default"
                style={{ fontSize: "15px", color: "color-mix(in srgb, var(--muted-foreground) 28%, transparent)" }}
              >{name}</span>
            ))}
          </div>
        </div>
      </div>

      {/* ─── Bento Features ─── */}
      <section
        className="w-full px-10 py-20 border-b border-border"
        style={{ background: "var(--background)" }}
      >
        <div className="max-w-5xl mx-auto">
          {/* Section header */}
          <div className="mb-12 text-center">
            <p
              className="lp-code uppercase tracking-[0.22em] mb-3"
              style={{ fontSize: "10px", color: "var(--primary)" }}
            >How it works</p>
            <h2 className="lp-head font-black" style={{ fontSize: "2.75rem", color: "var(--foreground)", lineHeight: 1.1 }}>
              Three steps.{" "}
              <span style={{ color: "var(--muted-foreground)", fontWeight: 400 }}>One beautiful system.</span>
            </h2>
          </div>

          {/* Bento grid */}
          <div
            className="grid gap-3.5"
            style={{ gridTemplateColumns: "repeat(3, 1fr)" }}
          >
            {/* ── 1: AI Generation (wide) ── */}
            <div
              className="lp-bento col-span-2 rounded-2xl p-7 relative overflow-hidden"
              style={{ background: "var(--card)", border: "1px solid var(--border)", minHeight: "230px" }}
            >
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: `radial-gradient(ellipse at 85% 40%, color-mix(in srgb, var(--primary) 7%, transparent), transparent 60%)`,
                }}
              />
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                style={{
                  background: "color-mix(in srgb, var(--primary) 11%, transparent)",
                  border: "1px solid color-mix(in srgb, var(--primary) 20%, transparent)",
                }}
              >
                <Sparkles size={18} style={{ color: "var(--primary)" }} />
              </div>
              <h3 className="lp-head font-bold mb-1.5" style={{ fontSize: "1.2rem", color: "var(--foreground)" }}>
                Describe any mood
              </h3>
              <p className="text-sm leading-relaxed max-w-xs mb-5" style={{ color: "var(--muted-foreground)" }}>
                Type anything — "cozy autumn morning", "electric neon rave", "calm Nordic office". The AI translates feelings into precise OKLCH values.
              </p>
              {/* Prompt pill rows */}
              <div className="space-y-2">
                {[
                  { text: "cozy autumn morning", active: true },
                  { text: "electric neon rave", active: false },
                  { text: "calm nordic office", active: false },
                ].map(({ text, active }) => (
                  <div
                    key={text}
                    className="lp-code text-[11px] px-3 py-2 rounded-lg flex items-center gap-2"
                    style={{
                      background: active
                        ? "color-mix(in srgb, var(--primary) 10%, transparent)"
                        : "color-mix(in srgb, var(--muted) 55%, transparent)",
                      color: active ? "var(--primary)" : "var(--muted-foreground)",
                      border: `1px solid ${active ? "color-mix(in srgb, var(--primary) 18%, transparent)" : "transparent"}`,
                    }}
                  >
                    {active && (
                      <span
                        className="lp-dot-pulse w-1.5 h-1.5 rounded-full flex-shrink-0 inline-block"
                        style={{ background: "var(--primary)" }}
                      />
                    )}
                    {text}
                  </div>
                ))}
              </div>
            </div>

            {/* ── 2: WCAG ── */}
            <div
              className="lp-bento rounded-2xl p-7 relative overflow-hidden"
              style={{
                background: "color-mix(in srgb, var(--chart-2) 7%, var(--card))",
                border: "1px solid color-mix(in srgb, var(--chart-2) 14%, var(--border))",
                minHeight: "230px",
              }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                style={{
                  background: "color-mix(in srgb, var(--chart-2) 14%, transparent)",
                  border: "1px solid color-mix(in srgb, var(--chart-2) 24%, transparent)",
                }}
              >
                <ShieldCheck size={18} style={{ color: "var(--chart-2)" }} />
              </div>
              <h3 className="lp-head font-bold mb-1.5" style={{ fontSize: "1.1rem", color: "var(--foreground)" }}>
                Accessibility, automatically
              </h3>
              <p className="text-sm leading-relaxed mb-5" style={{ color: "var(--muted-foreground)" }}>
                Every palette validated against WCAG AA before rendering.
              </p>
              {/* Contrast rows */}
              <div className="space-y-2.5">
                {[
                  { label: "Primary", ratio: "8.4:1" },
                  { label: "Accent",  ratio: "5.1:1" },
                  { label: "Muted",   ratio: "4.6:1" },
                ].map(({ label, ratio }) => (
                  <div key={label} className="flex items-center justify-between">
                    <span className="lp-code text-[10px]" style={{ color: "var(--muted-foreground)" }}>{label}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="lp-code text-[10px] font-medium" style={{ color: "var(--foreground)" }}>{ratio}</span>
                      <span
                        className="lp-code text-[8px] px-1.5 py-0.5 rounded"
                        style={{
                          background: "color-mix(in srgb, var(--chart-2) 14%, transparent)",
                          color: "var(--chart-2)",
                        }}
                      >AA ✓</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── 3: Speed stat ── */}
            <div
              className="lp-bento rounded-2xl p-7 relative overflow-hidden"
              style={{
                background: "color-mix(in srgb, var(--primary) 5%, var(--card))",
                border: "1px solid color-mix(in srgb, var(--primary) 11%, var(--border))",
              }}
            >
              <div
                className="absolute pointer-events-none"
                style={{
                  width: "120px", height: "120px", borderRadius: "50%",
                  background: `radial-gradient(circle, color-mix(in srgb, var(--primary) 15%, transparent), transparent)`,
                  bottom: "-30px", right: "-20px",
                  filter: "blur(20px)",
                }}
              />
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                style={{
                  background: "color-mix(in srgb, var(--primary) 11%, transparent)",
                  border: "1px solid color-mix(in srgb, var(--primary) 20%, transparent)",
                }}
              >
                <Zap size={18} style={{ color: "var(--primary)" }} />
              </div>
              <div
                className="lp-head lp-glow font-black leading-none mb-1"
                style={{ fontSize: "3.25rem", color: "var(--foreground)" }}
              >&lt; 3s</div>
              <div
                className="lp-code uppercase tracking-[0.14em] mb-3"
                style={{ fontSize: "10px", color: "var(--primary)" }}
              >avg generation</div>
              <p className="text-sm" style={{ color: "var(--muted-foreground)" }}>
                Full validated palette in under 3 seconds.
              </p>
            </div>

            {/* ── 4: Live Preview (wide) ── */}
            <div
              className="lp-bento col-span-2 rounded-2xl p-7 relative overflow-hidden"
              style={{ background: "var(--card)", border: "1px solid var(--border)" }}
            >
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: `radial-gradient(ellipse at 15% 70%, color-mix(in srgb, var(--accent) 6%, transparent), transparent 55%)`,
                }}
              />
              <div className="relative flex items-start gap-8">
                <div className="flex-1">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                    style={{
                      background: "color-mix(in srgb, var(--accent) 11%, transparent)",
                      border: "1px solid color-mix(in srgb, var(--accent) 20%, transparent)",
                    }}
                  >
                    <Eye size={18} style={{ color: "var(--accent)" }} />
                  </div>
                  <h3 className="lp-head font-bold mb-1.5" style={{ fontSize: "1.2rem", color: "var(--foreground)" }}>
                    Live preview, instantly
                  </h3>
                  <p className="text-sm leading-relaxed max-w-xs" style={{ color: "var(--muted-foreground)" }}>
                    See your theme across real UI components — buttons, cards, inputs, badges — before writing a single line of code.
                  </p>
                </div>

                {/* Mini UI mockup */}
                <div
                  className="flex-shrink-0 rounded-xl overflow-hidden p-3 w-44"
                  style={{ background: "var(--background)", border: "1px solid var(--border)" }}
                >
                  <div
                    className="w-full py-1.5 rounded-lg mb-2 text-center lp-code"
                    style={{
                      background: `linear-gradient(135deg, var(--primary), color-mix(in srgb, var(--primary) 75%, var(--accent)))`,
                      color: "var(--primary-foreground)",
                      fontSize: "10px",
                    }}
                  >Get started</div>
                  <div
                    className="rounded-lg p-2.5 mb-2"
                    style={{ background: "var(--card)", border: "1px solid var(--border)" }}
                  >
                    <div className="w-10 h-1.5 rounded mb-2" style={{ background: "var(--foreground)", opacity: 0.75 }} />
                    <div className="w-full h-1 rounded mb-1.5" style={{ background: "var(--muted-foreground)", opacity: 0.35 }} />
                    <div className="w-3/4 h-1 rounded" style={{ background: "var(--muted-foreground)", opacity: 0.25 }} />
                  </div>
                  <div className="flex gap-1.5 flex-wrap">
                    {["--primary","--accent","--chart-2"].map(t => (
                      <div
                        key={t}
                        className="rounded-full px-2 py-0.5 lp-code"
                        style={{
                          background: `color-mix(in srgb, var(${t}) 13%, transparent)`,
                          color: `var(${t})`,
                          fontSize: "8px",
                          border: `1px solid color-mix(in srgb, var(${t}) 22%, transparent)`,
                        }}
                      >Tag</div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Export ─── */}
      <section
        className="w-full px-10 py-20 border-b border-border"
        style={{ background: "color-mix(in srgb, var(--primary) 3%, var(--background))" }}
      >
        <div className="max-w-5xl mx-auto grid grid-cols-2 items-center" style={{ gap: "4.5rem" }}>

          {/* Copy */}
          <div>
            <p
              className="lp-code uppercase tracking-[0.22em] mb-4"
              style={{ fontSize: "10px", color: "var(--primary)" }}
            >Developer-first export</p>
            <h3 className="lp-head font-black leading-none mb-5" style={{ fontSize: "2.5rem", color: "var(--foreground)" }}>
              Your tokens,<br />
              <span style={{ color: "var(--muted-foreground)", fontWeight: 400, fontStyle: "italic" }}>your stack.</span>
            </h3>
            <p className="leading-relaxed mb-8" style={{ fontSize: "15px", color: "var(--muted-foreground)" }}>
              One-click export to the format your codebase already understands. Paste and go — no conversion, no friction.
            </p>
            <ul className="space-y-3.5 mb-8">
              {[
                "CSS custom properties (shadcn-ready)",
                "Tailwind v4 & v3 config formats",
                "Style Dictionary / design token JSON",
                "Dark mode variant auto-generation",
              ].map(item => (
                <li key={item} className="flex items-center gap-3 text-sm" style={{ color: "var(--foreground)" }}>
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{
                      background: "color-mix(in srgb, var(--primary) 11%, transparent)",
                      border: "1px solid color-mix(in srgb, var(--primary) 20%, transparent)",
                    }}
                  >
                    <Check size={10} style={{ color: "var(--primary)" }} />
                  </div>
                  {item}
                </li>
              ))}
            </ul>
            <button
              className="lp-code flex items-center gap-2 px-5 py-2.5 rounded-xl border cursor-pointer transition-opacity hover:opacity-75"
              style={{
                fontSize: "11px",
                color: "var(--foreground)",
                borderColor: "var(--border)",
                background: "var(--card)",
              }}
            >
              <Download size={12} /> View export docs
            </button>
          </div>

          {/* Code mock */}
          <div
            className="rounded-2xl overflow-hidden border relative"
            style={{
              borderColor: "var(--border)",
              boxShadow: "0 8px 48px color-mix(in srgb, var(--primary) 10%, transparent)",
            }}
          >
            <div className="lp-scan-line" />

            {/* Titlebar */}
            <div
              className="flex items-center justify-between px-4 py-3 border-b"
              style={{ background: "var(--muted)", borderColor: "var(--border)" }}
            >
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: "color-mix(in srgb, var(--destructive) 55%, transparent)" }} />
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: "color-mix(in srgb, var(--chart-4) 65%, transparent)" }} />
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: "color-mix(in srgb, var(--chart-2) 65%, transparent)" }} />
              </div>
              <span className="lp-code" style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>tokens.css</span>
              <div className="flex gap-1">
                {[".css", ".js", ".json"].map(ext => (
                  <span
                    key={ext}
                    className="lp-code cursor-pointer rounded"
                    style={{
                      fontSize: "9px",
                      padding: "2px 6px",
                      background: "color-mix(in srgb, var(--primary) 11%, transparent)",
                      color: "var(--primary)",
                    }}
                  >{ext}</span>
                ))}
              </div>
            </div>

            {/* Code body */}
            <div className="p-5 space-y-0.5" style={{ background: "var(--card)" }}>
              <div className="lp-code mb-2.5" style={{ fontSize: "11px", color: "var(--muted-foreground)" }}>
                :root &#123;
              </div>
              {[
                ["--background",         "oklch(1 0 0)"],
                ["--foreground",         "oklch(0.145 0 0)"],
                ["--primary",            "oklch(0.488 0.243 264)"],
                ["--primary-foreground", "oklch(0.985 0 0)"],
                ["--secondary",          "oklch(0.97 0 0)"],
                ["--accent",             "oklch(0.623 0.214 259)"],
              ].map(([prop, val]) => (
                <div key={prop} className="flex pl-4">
                  <span className="lp-code" style={{ fontSize: "11px", color: "var(--primary)" }}>{prop}</span>
                  <span className="lp-code" style={{ fontSize: "11px", color: "var(--muted-foreground)" }}>: {val};</span>
                </div>
              ))}
              <div className="lp-code pl-4 pt-0.5" style={{ fontSize: "11px", color: "color-mix(in srgb, var(--muted-foreground) 38%, transparent)" }}>
                /* +24 more tokens */
              </div>
              <div className="lp-code mt-1" style={{ fontSize: "11px", color: "var(--muted-foreground)" }}>&#125;</div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Stats + Testimonial ─── */}
      <section
        className="w-full px-10 py-20 border-b border-border"
        style={{ background: "var(--background)" }}
      >
        <div className="max-w-5xl mx-auto">

          {/* Stats */}
          <div className="grid grid-cols-3 divide-x" style={{ borderColor: "var(--border)" }}>
            {[
              { value: "< 3s",   sub: "avg generation",       desc: "From text input to full WCAG-validated palette" },
              { value: "100%",   sub: "AA contrast pass rate", desc: "No accessible-color compromises, ever" },
              { value: "2,400+", sub: "teams shipping",        desc: "Across SaaS, agencies, and open source projects" },
            ].map(({ value, sub, desc }) => (
              <div key={sub} className="px-10 first:pl-0 last:pr-0">
                <div
                  className="lp-head lp-glow font-black leading-none mb-1"
                  style={{ fontSize: "3.5rem", color: "var(--foreground)" }}
                >{value}</div>
                <div
                  className="lp-code uppercase tracking-[0.14em] mb-2"
                  style={{ fontSize: "10px", color: "var(--primary)" }}
                >{sub}</div>
                <p className="text-xs leading-relaxed" style={{ color: "var(--muted-foreground)" }}>{desc}</p>
              </div>
            ))}
          </div>

          <hr className="lp-rule my-14" />

          {/* Testimonial */}
          <div className="grid items-start" style={{ gridTemplateColumns: "auto 1fr", gap: "2.5rem" }}>
            <div
              className="lp-head font-black flex-shrink-0 select-none"
              style={{ fontSize: "7rem", color: "var(--primary)", opacity: 0.12, lineHeight: 0.75 }}
            >"</div>
            <div>
              <blockquote
                className="lp-head font-normal italic leading-relaxed mb-8"
                style={{ fontSize: "1.35rem", color: "var(--foreground)" }}
              >
                Hue cut our design-to-dev handoff in half. We generate a theme, export the tokens, and our components just pick it up — zero back-and-forth.
              </blockquote>
              <div className="flex items-center gap-4">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center lp-code text-xs font-bold flex-shrink-0"
                  style={{
                    background: "color-mix(in srgb, var(--primary) 13%, transparent)",
                    color: "var(--primary)",
                    border: "1px solid color-mix(in srgb, var(--primary) 20%, transparent)",
                  }}
                >SK</div>
                <div>
                  <p className="lp-head font-bold text-sm" style={{ color: "var(--foreground)" }}>Sarah K.</p>
                  <p className="lp-code" style={{ fontSize: "10px", color: "var(--muted-foreground)" }}>
                    Senior Designer · Acme Corp
                  </p>
                </div>
                <div className="flex items-center gap-0.5 ml-auto">
                  {[1,2,3,4,5].map(i => (
                    <Star key={i} size={12} style={{ fill: "var(--primary)", color: "var(--primary)" }} />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section
        className="w-full px-10 py-28 relative overflow-hidden"
        style={{ background: "var(--primary)" }}
      >
        {/* Radial center glow */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: `radial-gradient(ellipse 80% 80% at 50% 50%, color-mix(in srgb, var(--primary-foreground) 9%, transparent), transparent 70%)`,
          }}
        />

        {/* Grid texture */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            backgroundImage: `
              linear-gradient(var(--primary-foreground) 1px, transparent 1px),
              linear-gradient(90deg, var(--primary-foreground) 1px, transparent 1px)
            `,
            backgroundSize: "48px 48px",
            opacity: 0.04,
          }}
        />

        {/* Giant watermark */}
        <div className="absolute right-0 top-1/2 -translate-y-1/2 overflow-hidden pointer-events-none select-none">
          <span
            className="lp-head font-black"
            style={{
              fontSize: "28rem",
              color: "var(--primary-foreground)",
              opacity: 0.035,
              display: "block",
              lineHeight: 1,
            }}
          >H</span>
        </div>

        <div className="max-w-3xl mx-auto relative text-center">
          <span
            className="lp-code inline-block uppercase tracking-[0.22em] px-3 py-1.5 rounded-full border mb-8"
            style={{
              fontSize: "10px",
              color: "color-mix(in srgb, var(--primary-foreground) 65%, transparent)",
              borderColor: "color-mix(in srgb, var(--primary-foreground) 15%, transparent)",
              background: "color-mix(in srgb, var(--primary-foreground) 5%, transparent)",
            }}
          >Free during beta</span>

          <h2
            className="lp-head font-black leading-none mb-6"
            style={{
              fontSize: "clamp(2.4rem, 5vw, 4.5rem)",
              color: "var(--primary-foreground)",
            }}
          >
            Start building<br />with better color.
          </h2>

          <p
            className="leading-relaxed max-w-sm mx-auto mb-10"
            style={{ fontSize: "15px", color: "color-mix(in srgb, var(--primary-foreground) 65%, transparent)" }}
          >
            Join 2,400+ designers and engineers who ship accessible, beautiful design systems — in seconds, not sprints.
          </p>

          <div className="flex items-center justify-center gap-4">
            <button
              className="lp-head font-bold text-sm px-8 py-4 rounded-xl cursor-pointer transition-opacity hover:opacity-88"
              style={{
                background: "var(--primary-foreground)",
                color: "var(--primary)",
                boxShadow: "0 4px 28px color-mix(in srgb, var(--primary-foreground) 28%, transparent)",
              }}
            >
              Get started free →
            </button>
            <button
              className="lp-code text-[11px] px-5 py-4 rounded-xl border cursor-pointer transition-opacity hover:opacity-65"
              style={{
                color: "color-mix(in srgb, var(--primary-foreground) 75%, transparent)",
                borderColor: "color-mix(in srgb, var(--primary-foreground) 20%, transparent)",
              }}
            >
              View on GitHub
            </button>
          </div>

          <p
            className="lp-code mt-9"
            style={{
              fontSize: "10px",
              color: "color-mix(in srgb, var(--primary-foreground) 30%, transparent)",
            }}
          >
            No credit card · Open source · Works in any browser
          </p>

          <div
            className="lp-code mt-12 pt-5"
            style={{
              fontSize: "10px",
              borderTop: "1px solid color-mix(in srgb, var(--primary-foreground) 10%, transparent)",
              color: "color-mix(in srgb, var(--primary-foreground) 22%, transparent)",
            }}
          >
            © 2026 Hue. All rights reserved.
          </div>
        </div>
      </section>
    </div>
  );
}
