import { motion, useReducedMotion } from "framer-motion";
import { Brain, Clock, Code2, Compass, Palette, Rocket, ShieldCheck, Sparkles, TrendingUp, Wrench } from "lucide-react";

const values = [
  {
    title: "Innovation",
    subtitle: "Cutting-edge solutions",
    icon: Sparkles,
    accent: "text-[#F5F5F7]",
    iconBg: "border-[rgba(217,220,225,0.22)] bg-[#1C1D21] text-[#F5F5F7]",
  },
  {
    title: "Quality",
    subtitle: "Excellence in delivery",
    icon: ShieldCheck,
    accent: "text-[#D9DCE1]",
    iconBg: "border-[rgba(217,220,225,0.20)] bg-[#1C1D21] text-[#D9DCE1]",
  },
  {
    title: "Support",
    subtitle: "24/7 assistance",
    icon: Clock,
    accent: "text-[#D9DCE1]",
    iconBg: "border-[rgba(217,220,225,0.18)] bg-[#1C1D21] text-[#B4B7BE]",
  },
  {
    title: "Growth",
    subtitle: "Scalable solutions",
    icon: TrendingUp,
    accent: "text-[#B4B7BE]",
    iconBg: "border-[rgba(217,220,225,0.18)] bg-[#1C1D21] text-[#D9DCE1]",
  },
] as const;

const capabilities = [
  {
    title: "Development",
    tag: "Full-Stack",
    icon: Code2,
    tone: "from-[#1C1D21] to-[#101114] border-[rgba(217,220,225,0.20)] text-[#F5F5F7]",
  },
  {
    title: "Design",
    tag: "UI / UX",
    icon: Palette,
    tone: "from-[#1C1D21] to-[#121317] border-[rgba(217,220,225,0.18)] text-[#D9DCE1]",
  },
  {
    title: "AI/ML",
    tag: "Intelligence",
    icon: Brain,
    tone: "from-[#1E2025] to-[#101114] border-[rgba(217,220,225,0.20)] text-[#D9DCE1]",
  },
  {
    title: "Support",
    tag: "24/7 Ops",
    icon: Wrench,
    tone: "from-[#18191D] to-[#101114] border-[rgba(217,220,225,0.16)] text-[#B4B7BE]",
  },
  {
    title: "Strategy",
    tag: "Consulting",
    icon: Compass,
    tone: "from-[#1C1D21] to-[#101114] border-[rgba(217,220,225,0.18)] text-[#D9DCE1]",
  },
  {
    title: "Innovation",
    tag: "Future-Ready",
    icon: Rocket,
    tone: "from-[#202227] to-[#101114] border-[rgba(217,220,225,0.20)] text-[#F5F5F7]",
  },
] as const;

export default function About() {
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <section id="about" className="py-20 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Editorial Company Narrative & Core Value Pillars */}
          <motion.div
            className="lg:col-span-7 space-y-6"
            initial={reducedMotion ? false : { opacity: 0, x: -32 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            viewport={{ once: true, amount: 0.2 }}
          >
            <div>
              <span className="inline-flex items-center rounded-full border border-[rgba(217,220,225,0.20)] bg-[#101114]/90 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#D9DCE1] mb-4">
                Company Overview
              </span>
              <h2 className="text-4xl lg:text-5xl font-bold tracking-tight text-[#F5F5F7]">
                About{" "}
                <span className="bg-[linear-gradient(135deg,#F5F5F7_0%,#D9DCE1_35%,#B4B7BE_65%,#71747C_100%)] bg-clip-text text-transparent">
                  Algonimation
                </span>
              </h2>
            </div>

            <p className="text-lg sm:text-xl text-[#F5F5F7]/90 leading-relaxed">
              We are a forward-thinking technology company dedicated to creating innovative solutions
              that transform businesses and drive digital transformation across industries.
            </p>
            <p className="text-sm sm:text-base text-[#B4B7BE] leading-relaxed">
              Founded with a vision to bridge the gap between cutting-edge technology and practical
              business applications, Algonimation has grown to become a trusted partner for companies
              seeking excellence in digital solutions. Our team of experienced professionals combines
              technical expertise with creative thinking to deliver exceptional results.
            </p>

            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              {values.map((value, index) => {
                const Icon = value.icon;
                return (
                  <motion.div
                    key={value.title}
                    className="group rounded-2xl border border-[rgba(217,220,225,0.20)] bg-[#101114]/92 p-5 backdrop-blur-md transition-colors duration-300 hover:border-[#D9DCE1]/45 hover:bg-[#1C1D21]/92"
                    initial={reducedMotion ? false : { opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: reducedMotion ? 0 : index * 0.08 }}
                    viewport={{ once: true, amount: 0.2 }}
                    whileHover={reducedMotion ? undefined : { y: -3 }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className={`text-2xl font-bold tracking-tight ${value.accent} mb-1`}>
                          {value.title}
                        </div>
                        <div className="text-sm text-[#B4B7BE]">{value.subtitle}</div>
                      </div>
                      <span
                        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${value.iconBg}`}
                        aria-hidden="true"
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>

          {/* Right Column: Dark Architectural Capabilities Matrix */}
          <motion.div
            className="lg:col-span-5 relative"
            initial={reducedMotion ? false : { opacity: 0, x: 32 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            viewport={{ once: true, amount: 0.2 }}
          >
            <div className="relative overflow-hidden rounded-3xl border border-[rgba(217,220,225,0.20)] bg-[#101114]/92 p-6 sm:p-8 backdrop-blur-md shadow-[0_24px_70px_rgba(0,0,0,0.6)]">
              {/* Subtle restrained corner ambient glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 -right-24 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(217,220,225,0.14)_0%,transparent_70%)] blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-24 h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(180,183,190,0.1)_0%,transparent_70%)] blur-3xl"
              />

              <div className="relative z-10 flex items-center justify-between gap-3 border-b border-[rgba(217,220,225,0.16)] pb-5 mb-6">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src="/algonimation-logo.png"
                    alt="Algonimation"
                    width={1024}
                    height={864}
                    className="h-10 w-auto object-contain shrink-0"
                    loading="lazy"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-[#F5F5F7] truncate">
                      Core Capabilities
                    </div>
                    <div className="text-xs text-[#B4B7BE] truncate">
                      Technical expertise &amp; delivery
                    </div>
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-[rgba(217,220,225,0.20)] bg-[#1C1D21] px-2.5 py-1 text-[11px] font-medium text-[#D9DCE1]">
                  End-to-End
                </span>
              </div>

              <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-3.5">
                {capabilities.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.title}
                      className={`group rounded-2xl border bg-gradient-to-br ${item.tone} p-4 transition-colors duration-200 hover:border-[#D9DCE1]/45`}
                      initial={reducedMotion ? false : { opacity: 0, scale: 0.94 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.45, delay: reducedMotion ? 0 : index * 0.06 }}
                      viewport={{ once: true, amount: 0.2 }}
                      whileHover={reducedMotion ? undefined : { y: -2 }}
                    >
                      <div className="flex items-center justify-between gap-2 mb-3">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[rgba(217,220,225,0.18)] bg-[#08090B]/70">
                          <Icon className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <span className="text-[10px] font-medium uppercase tracking-wider text-[#B4B7BE]">
                          {item.tag}
                        </span>
                      </div>
                      <div className="text-sm font-semibold text-[#F5F5F7]">{item.title}</div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
