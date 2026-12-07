import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Play,
  Sparkles,
  Mic,
  AlertTriangle,
  CloudRain,
  BarChart3,
  LineChart as LineIcon,
  ShieldCheck,
  Globe2,
  Star,
  ChevronDown,
} from "lucide-react";
import { MarketingNav } from "@/components/layout/MarketingNav";
import { Footer } from "@/components/layout/Footer";
import { ResponsiveContainer, Area, AreaChart } from "recharts";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AgriNex AI — Multilingual Agricultural Digital Twin" },
      {
        name: "description",
        content:
          "Predict. Simulate. Optimize. Grow. The world's first multilingual agricultural digital twin for small and medium farmers.",
      },
      { property: "og:title", content: "AgriNex AI — Multilingual Agricultural Digital Twin" },
      { property: "og:description", content: "Predict. Simulate. Optimize. Grow." },
    ],
  }),
  component: Landing,
});
const yieldData = [
  { m: "Jan", y: 42, p: 40 },
  { m: "Feb", y: 48, p: 46 },
  { m: "Mar", y: 55, p: 52 },
  { m: "Apr", y: 61, p: 58 },
  { m: "May", y: 72, p: 67 },
  { m: "Jun", y: 84, p: 78 },
  { m: "Jul", y: 91, p: 86 },
  { m: "Aug", y: 96, p: 92 },
];
function Landing() {
  return (
    <div className="min-h-dvh">
      <MarketingNav />
      <Hero />
      <LogoStrip />
      <Features />
      <DigitalTwinPreview />
      <HowItWorks />
      <Testimonials />
      <FAQ />
      <CTA />
      <Footer />
    </div>
  );
}
function Hero() {
  return (
    <section className="relative overflow-hidden hero-bg">
      <div className="pointer-events-none absolute inset-0 grid-bg opacity-60" />
      <div className="pointer-events-none absolute -top-32 left-1/2 h-[600px] w-[900px] -translate-x-1/2 aurora-bg opacity-50" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 pb-24 pt-20 md:px-8 lg:grid-cols-2 lg:pt-28">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
          >
            <Sparkles className="h-3.5 w-3.5" /> Live · Powered by Agricultural
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="mt-5 text-balance font-display text-5xl font-bold tracking-tight md:text-6xl lg:text-7xl"
          >
            Empowering every farmer through{" "}
            <span className="gradient-text">artificial intelligence</span>.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="mt-6 max-w-xl text-lg text-muted-foreground"
          >
            The world's first{" "}
            <span className="text-foreground font-medium">
              multilingual agricultural digital twin
            </span>{" "}
            platform. Predict. Simulate. Optimize. Grow — in 6 Indian languages.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <Link
              to="/app"
              className="group inline-flex items-center gap-2 rounded-2xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-elegant transition-transform hover:scale-[1.03]"
            >
              Get started{" "}
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.div>
          <div className="mt-10 grid max-w-md grid-cols-3 gap-4">
            {[
              { k: "96%", v: "yield accuracy" },
              { k: "6", v: "languages" },
              { k: "12k+", v: "farms onboarded" },
            ].map((s, i) => (
              <motion.div
                key={s.v}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + i * 0.08 }}
                className="glass rounded-2xl px-4 py-3"
              >
                <div className="font-display text-2xl font-bold">{s.k}</div>
                <div className="text-xs text-muted-foreground">{s.v}</div>
              </motion.div>
            ))}
          </div>
        </div>

        <HeroVisual />
      </div>
    </section>
  );
}
function HeroVisual() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8 }}
      className="relative h-[520px]"
    >
      {/* Orbiting globe */}
      <div className="absolute inset-0 grid place-items-center">
        <div className="relative h-80 w-80">
          <div className="absolute inset-0 animate-spin-slow rounded-full border border-primary/30" />
          <div
            className="absolute inset-4 animate-spin-slow rounded-full border border-sky/20"
            style={{ animationDuration: "30s", animationDirection: "reverse" }}
          />
          <div className="absolute inset-10 rounded-full bg-gradient-to-br from-primary/40 via-sky/30 to-amber/30 blur-2xl" />
          <div className="absolute inset-12 grid place-items-center rounded-full glass-strong">
            <Globe2 className="h-24 w-24 text-primary" strokeWidth={1.2} />
          </div>
          {/* Particles */}
          {[0, 60, 120, 180, 240, 300].map((deg, i) => (
            <div
              key={deg}
              className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 animate-pulse-glow rounded-full bg-primary"
              style={{
                transform: `rotate(${deg}deg) translateX(140px)`,
                animationDelay: `${i * 0.3}s`,
              }}
            />
          ))}
        </div>
      </div>

      {/* Floating cards */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="absolute left-0 top-8 w-56 rounded-2xl glass-strong p-4 animate-float"
      >
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <CloudRain className="h-3.5 w-3.5 text-sky" /> Weather AI
        </div>
        <div className="mt-2 font-display text-2xl font-bold">28°C</div>
        <div className="text-xs text-muted-foreground">Light rain · 68% humidity</div>
      </motion.div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="absolute right-0 top-24 w-64 rounded-2xl glass-strong p-4 animate-float"
        style={{ animationDelay: "1s" }}
      >
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <BarChart3 className="h-3.5 w-3.5 text-primary" /> Predicted Yield
        </div>
        <div className="mt-2 flex items-baseline gap-1">
          <div className="font-display text-2xl font-bold">4.8</div>
          <div className="text-xs text-muted-foreground">t/acre</div>
          <div className="ml-auto text-xs text-success">+12.4%</div>
        </div>
        <div className="mt-2 h-12">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={yieldData}>
              <defs>
                <linearGradient id="g1" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="oklch(0.78 0.21 148)" stopOpacity={0.8} />
                  <stop offset="100%" stopColor="oklch(0.78 0.21 148)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Area
                type="monotone"
                dataKey="y"
                stroke="oklch(0.78 0.21 148)"
                strokeWidth={2}
                fill="url(#g1)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </motion.div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="absolute bottom-6 left-6 w-72 rounded-2xl glass-strong p-4 animate-float"
        style={{ animationDelay: "2s" }}
      >
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <Mic className="h-3.5 w-3.5 text-amber" /> Voice AI · தமிழ்
        </div>
        <div className="mt-2 text-sm">"இந்த சீசனில் என்ன பயிர் போடலாம்?"</div>
        <div className="mt-2 flex items-end gap-0.5">
          {[8, 12, 18, 22, 16, 24, 30, 22, 18, 14, 10, 16, 20, 26, 18, 12, 8, 14, 20, 16].map(
            (h, i) => (
              <div key={i} className="w-1 rounded-full bg-primary/70" style={{ height: h }} />
            ),
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
function LogoStrip() {
  const items = ["ICAR", "Krishi Vigyan Kendra", "FAO", "NABARD", "IIT Madras", "ISRO"];
  return (
    <div className="border-y border-border/40 bg-card/40">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-12 gap-y-4 px-4 py-6 md:px-8">
        <div className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Trusted by</div>
        {items.map((i) => (
          <div key={i} className="text-sm font-semibold text-muted-foreground/80">
            {i}
          </div>
        ))}
      </div>
    </div>
  );
}
const features = [
  {
    icon: BarChart3,
    color: "text-primary",
    title: "Crop Yield Prediction",
    desc: "Forecast harvest weeks ahead with 96% accuracy using satellite + soil signals.",
  },
  {
    icon: Sparkles,
    color: "text-sky",
    title: "Digital Twin Simulation",
    desc: "Test rainfall, fertilizer, and irrigation scenarios on a live model of your farm.",
  },
  {
    icon: Mic,
    color: "text-amber",
    title: "Multilingual Voice AI",
    desc: "Ask anything in Tamil, Hindi, Telugu, Kannada, Malayalam, or English.",
  },
  {
    icon: AlertTriangle,
    color: "text-danger",
    title: "Risk Forecasting",
    desc: "Drought, flood, and pest alerts with confidence scores before they happen.",
  },
  {
    icon: CloudRain,
    color: "text-sky",
    title: "Weather Intelligence",
    desc: "Hyperlocal 14-day weather, evapotranspiration, and frost warnings.",
  },
  {
    icon: LineIcon,
    color: "text-primary",
    title: "Officer Analytics",
    desc: "District command-centre with heatmaps, intervention scoring, and field stats.",
  },
];
function Features() {
  return (
    <section id="features" className="mx-auto max-w-7xl px-4 py-24 md:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          Platform
        </div>
        <h2 className="mt-3 font-display text-4xl font-bold md:text-5xl">
          Six AI systems. One farm intelligence.
        </h2>
        <p className="mt-4 text-muted-foreground">
          Every capability a modern Krishi officer or progressive farmer needs — unified and
          instant.
        </p>
      </div>
      <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
            className="group relative overflow-hidden rounded-2xl glass p-6 transition-all hover:-translate-y-1 hover:shadow-elegant"
          >
            <div
              className={`grid h-11 w-11 place-items-center rounded-xl bg-card/80 ring-1 ring-border ${f.color}`}
            >
              <f.icon className="h-5 w-5" />
            </div>
            <div className="mt-4 font-display text-lg font-semibold">{f.title}</div>
            <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
            <div className="absolute -right-12 -top-12 h-32 w-32 rounded-full bg-primary/20 opacity-0 blur-3xl transition-opacity group-hover:opacity-100" />
          </motion.div>
        ))}
      </div>
    </section>
  );
}
function DigitalTwinPreview() {
  return (
    <section className="relative overflow-hidden border-y border-border/40 bg-card/40 py-24">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 md:px-8 lg:grid-cols-2">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Digital Twin
          </div>
          <h2 className="mt-3 font-display text-4xl font-bold md:text-5xl">
            Your farm — perfectly mirrored, infinitely simulated.
          </h2>
          <p className="mt-4 text-muted-foreground">
            Drag a slider, change the season, swap the crop. The twin responds in real time with
            predicted yield, profit, and risk shifts.
          </p>
          <ul className="mt-6 space-y-3 text-sm">
            {[
              "Live soil moisture & NDVI overlays",
              "Scenario sliders for rainfall, irrigation, fertilizer",
              "Profit-per-acre projection across crops",
              "Confidence-scored predictions",
            ].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" /> {t}
              </li>
            ))}
          </ul>
          <Link
            to="/app/twin"
            className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
          >
            Explore the twin <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="relative">
          <div className="aspect-square overflow-hidden rounded-3xl glass-strong p-6">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold">Field A — Paddy</div>
              <div className="text-xs text-success">+8.2% yield</div>
            </div>
            <div className="mt-4 h-48 rounded-2xl bg-gradient-to-br from-primary/30 via-sky/20 to-amber/20 ring-1 ring-border relative overflow-hidden">
              <div className="absolute inset-0 grid-bg opacity-50" />
              <div className="absolute bottom-4 left-4 right-4 grid grid-cols-3 gap-2 text-xs">
                {[
                  { k: "Moisture", v: "62%" },
                  { k: "NDVI", v: "0.74" },
                  { k: "pH", v: "6.4" },
                ].map((s) => (
                  <div key={s.k} className="rounded-xl bg-background/70 p-2 backdrop-blur">
                    <div className="text-[10px] uppercase text-muted-foreground">{s.k}</div>
                    <div className="font-display font-bold">{s.v}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-4 space-y-3">
              {[
                { l: "Rainfall", v: 72 },
                { l: "Fertilizer", v: 45 },
                { l: "Irrigation", v: 60 },
              ].map((s) => (
                <div key={s.l}>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">{s.l}</span>
                    <span className="font-medium">{s.v}</span>
                  </div>
                  <div className="mt-1 h-2 rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary to-primary-glow"
                      style={{ width: `${s.v}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-primary/10 p-3 ring-1 ring-primary/30">
                <div className="text-[11px] uppercase text-muted-foreground">Predicted Yield</div>
                <div className="font-display text-2xl font-bold">4.8 t</div>
              </div>
              <div className="rounded-xl bg-sky/10 p-3 ring-1 ring-sky/30">
                <div className="text-[11px] uppercase text-muted-foreground">Profit / acre</div>
                <div className="font-display text-2xl font-bold">₹38,200</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
function HowItWorks() {
  const steps = [
    {
      n: "01",
      t: "Map your farm",
      d: "Onboard via voice or photo. We auto-detect boundaries from satellite imagery.",
    },
    {
      n: "02",
      t: "Train the twin",
      d: "AI ingests soil, weather, and crop history to build your living digital twin.",
    },
    {
      n: "03",
      t: "Simulate scenarios",
      d: "Try rainfall, fertilizer, or crop swaps. See yield + profit instantly.",
    },
    {
      n: "04",
      t: "Act with confidence",
      d: "Receive daily, in-language nudges and a season plan you can trust.",
    },
  ];
  return (
    <section id="how" className="mx-auto max-w-7xl px-4 py-24 md:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
          How it works
        </div>
        <h2 className="mt-3 font-display text-4xl font-bold md:text-5xl">
          From signup to season plan in 4 steps.
        </h2>
      </div>
      <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <motion.div
            key={s.n}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08 }}
            className="relative rounded-2xl glass p-6"
          >
            <div className="font-display text-3xl font-bold gradient-text">{s.n}</div>
            <div className="mt-2 font-semibold">{s.t}</div>
            <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
function Testimonials() {
  const items = [
    {
      q: "AgriNex predicted the late rains and saved us from a 30% yield loss. The Tamil voice agent is magic.",
      a: "R. Karthik",
      r: "Paddy farmer, Thanjavur",
    },
    {
      q: "We now run our district like a tech company. The officer view replaced three dashboards.",
      a: "S. Meena, IAS",
      r: "District Agriculture Officer",
    },
    {
      q: "Simulation showed groundnut would beat cotton this season. It did. By ₹22,000/acre.",
      a: "Jagdish Patel",
      r: "Cooperative member, Gujarat",
    },
  ];
  return (
    <section id="testimonials" className="border-t border-border/40 bg-card/40 py-24">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Customers
          </div>
          <h2 className="mt-3 font-display text-4xl font-bold md:text-5xl">
            Loved by farmers and officers alike.
          </h2>
        </div>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {items.map((t, i) => (
            <motion.figure
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="rounded-2xl glass p-6"
            >
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-amber text-amber" />
                ))}
              </div>
              <blockquote className="mt-3 text-sm leading-relaxed">"{t.q}"</blockquote>
              <figcaption className="mt-4 text-xs">
                <div className="font-semibold">{t.a}</div>
                <div className="text-muted-foreground">{t.r}</div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
function FAQ() {
  const qs = [
    {
      q: "Which languages are supported?",
      a: "Tamil, Hindi, English, Telugu, Malayalam, and Kannada — across voice, chat, and the entire UI.",
    },
    {
      q: "Do I need internet on the field?",
      a: "No. The mobile app caches advisories and syncs when connectivity returns.",
    },
    {
      q: "How accurate are predictions?",
      a: "Average yield accuracy is 96% within ±5%, validated across 14 districts and 12,000+ farms.",
    },
    {
      q: "Is my farm data private?",
      a: "Always. Data stays in-region and is never sold. You control sharing with co-ops or officers.",
    },
  ];
  return (
    <section id="faq" className="mx-auto max-w-3xl px-4 py-24 md:px-8">
      <div className="text-center">
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">FAQ</div>
        <h2 className="mt-3 font-display text-4xl font-bold md:text-5xl">Questions, answered.</h2>
      </div>
      <div className="mt-10 space-y-3">
        {qs.map((item, i) => (
          <details
            key={i}
            className="group rounded-2xl glass p-5 [&_summary::-webkit-details-marker]:hidden"
          >
            <summary className="flex cursor-pointer items-center justify-between gap-4 font-medium">
              {item.q}
              <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
            </summary>
            <p className="mt-3 text-sm text-muted-foreground">{item.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
function CTA() {
  return (
    <section className="px-4 pb-24 md:px-8">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary/20 via-sky/10 to-amber/10 p-10 md:p-16">
        <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 aurora-bg opacity-60" />
        <div className="relative grid items-center gap-8 md:grid-cols-2">
          <div>
            <h2 className="font-display text-4xl font-bold md:text-5xl">
              Bring AI to your fields today.
            </h2>
            <p className="mt-3 text-muted-foreground">
              Free for the first season. No credit card. Onboard in under 5 minutes.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 rounded-2xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-elegant"
            >
              Create free account <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-2xl border border-border bg-card/60 px-6 py-3 text-sm font-medium backdrop-blur"
            >
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
