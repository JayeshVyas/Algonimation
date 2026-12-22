import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  Bot,
  Brain,
  Briefcase,
  Check,
  FileText,
  LayoutDashboard,
  MessageCircle,
  Stethoscope,
  TrendingUp,
  Users,
} from "lucide-react";
import { GlowButton } from "@/components/ui/glow-button";
import { scrollToSection } from "@/lib/smooth-scroll";

const products = [
  {
    icon: TrendingUp,
    badge: "Analytics Engine",
    title: "AI Analytics Suite",
    description:
      "Comprehensive analytics platform powered by AI to provide actionable insights from your business data in real time.",
    features: ["Real-time data processing", "Predictive analytics", "Custom dashboards"],
    gradient: "from-[#F5F5F7] via-[#D9DCE1] to-[#71747C]",
    accentBorder: "group-hover:border-[#D9DCE1]/45",
  },
  {
    icon: MessageCircle,
    badge: "Conversational AI",
    title: "Smart ChatBot Platform",
    description:
      "AI-powered chatbot solution with natural language processing for enhanced 24/7 customer interactions across any channel.",
    features: ["24/7 customer support", "Multi-language support", "Easy integration"],
    gradient: "from-[#D9DCE1] via-[#B4B7BE] to-[#71747C]",
    accentBorder: "group-hover:border-[#F5F5F7]/45",
  },
  {
    icon: Stethoscope,
    badge: "AI Automation Tool",
    title: "AI-Powered Industry Automation",
    description:
      "Intelligent automation tools built for doctors, clinics, legal firms, educators, and other professionals — streamlining workflows, appointments, records, and reporting with AI precision.",
    features: ["Smart appointment scheduling", "Automated report generation", "AI-assisted documentation"],
    gradient: "from-[#F5F5F7] via-[#D9DCE1] to-[#71747C]",
    accentBorder: "group-hover:border-[#D9DCE1]/45",
  },
  {
    icon: Users,
    badge: "HRMS & Custom Software",
    title: "AI-Powered HRMS & Custom Solutions",
    description:
      "End-to-end AI-driven Human Resource Management System for companies of all sizes, plus fully custom software designed around your unique business processes.",
    features: ["Automated payroll & compliance", "Smart recruitment pipeline", "Custom software design"],
    gradient: "from-[#D9DCE1] via-[#B4B7BE] to-[#71747C]",
    accentBorder: "group-hover:border-[#F5F5F7]/45",
  },
] as const;

const showcaseModules = [
  {
    title: "Analytics",
    subtitle: "Real-time insights",
    icon: BarChart3,
    badgeColor: "text-[#F5F5F7] border-[rgba(217,220,225,0.22)] bg-[#1C1D21]",
  },
  {
    title: "ChatBot",
    subtitle: "AI Assistant",
    icon: Bot,
    badgeColor: "text-[#D9DCE1] border-[rgba(217,220,225,0.20)] bg-[#1C1D21]",
  },
  {
    title: "AI Automation",
    subtitle: "Industry-specific AI",
    icon: Brain,
    badgeColor: "text-[#D9DCE1] border-[rgba(217,220,225,0.20)] bg-[#1C1D21]",
  },
  {
    title: "HRMS",
    subtitle: "Smart HR management",
    icon: Briefcase,
    badgeColor: "text-[#B4B7BE] border-[rgba(217,220,225,0.18)] bg-[#1C1D21]",
  },
  {
    title: "Dashboard",
    subtitle: "Data visualization",
    icon: LayoutDashboard,
    badgeColor: "text-[#D9DCE1] border-[rgba(217,220,225,0.20)] bg-[#1C1D21]",
  },
  {
    title: "Reports",
    subtitle: "Smart reporting",
    icon: FileText,
    badgeColor: "text-[#B4B7BE] border-[rgba(217,220,225,0.18)] bg-[#1C1D21]",
  },
] as const;

export default function Products() {
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <section id="products" className="py-20 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center mb-14 sm:mb-16"
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true, amount: 0.2 }}
        >
          <span className="inline-flex items-center rounded-full border border-[rgba(217,220,225,0.20)] bg-[#101114]/90 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#D9DCE1] mb-4">
            Product Suite
          </span>
          <h2 className="text-4xl lg:text-5xl font-bold tracking-tight text-[#F5F5F7] mb-4">
            Our{" "}
            <span className="bg-[linear-gradient(135deg,#F5F5F7_0%,#D9DCE1_35%,#B4B7BE_65%,#71747C_100%)] bg-clip-text text-transparent">
              Products
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-[#B4B7BE] max-w-3xl mx-auto">
            AI-powered products built to automate workflows, reduce overhead, and unlock new growth for every industry
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Column: Product Showcase Cards */}
          <div className="lg:col-span-7 space-y-6">
            {products.map((product, index) => {
              const Icon = product.icon;
              return (
                <motion.article
                  key={product.title}
                  className={`group relative overflow-hidden rounded-2xl border border-[rgba(217,220,225,0.20)] bg-[#101114]/92 p-7 sm:p-8 backdrop-blur-md shadow-[0_20px_60px_rgba(0,0,0,0.55)] transition-all duration-300 ${product.accentBorder}`}
                  initial={reducedMotion ? false : { opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: reducedMotion ? 0 : index * 0.1 }}
                  viewport={{ once: true, amount: 0.1 }}
                  whileHover={reducedMotion ? undefined : { y: -3 }}
                >
                  {/* Subtle top hairline glint */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D9DCE1]/45 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  />

                  <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-12 h-12 bg-gradient-to-br ${product.gradient} rounded-xl flex items-center justify-center shrink-0 shadow-[0_8px_24px_rgba(217,220,225,0.12)]`}
                        aria-hidden="true"
                      >
                        <Icon size={22} className="text-[#08090B]" />
                      </div>
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B4B7BE] block mb-0.5">
                          {product.badge}
                        </span>
                        <h3 className="text-xl sm:text-2xl font-bold text-[#F5F5F7] tracking-tight">
                          {product.title}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <p className="text-sm sm:text-base text-[#B4B7BE] leading-relaxed mb-5">
                    {product.description}
                  </p>

                  <ul className="grid sm:grid-cols-3 gap-2.5 text-sm text-[#F5F5F7]/90 mb-6">
                    {product.features.map((feature) => (
                      <li
                        key={feature}
                        className="flex items-center gap-2 rounded-lg border border-[rgba(217,220,225,0.16)] bg-[#1C1D21]/85 px-3 py-2"
                      >
                        <Check size={14} className="text-[#D9DCE1] shrink-0" aria-hidden="true" />
                        <span className="text-xs sm:text-[13px] leading-snug">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <GlowButton
                    trigger="always"
                    onClick={() => scrollToSection("contact")}
                    className="font-semibold"
                  >
                    <span>Learn More</span>
                    <ArrowRight size={16} />
                  </GlowButton>
                </motion.article>
              );
            })}
          </div>

          {/* Right Column: Architectural Product Ecosystem Showcase */}
          <motion.div
            className="lg:col-span-5 relative flex flex-col lg:sticky lg:top-24"
            initial={reducedMotion ? false : { opacity: 0, x: 28 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            viewport={{ once: true, amount: 0.2 }}
          >
            <div className="relative flex flex-col overflow-hidden rounded-3xl border border-[rgba(217,220,225,0.20)] bg-[#101114]/90 p-6 sm:p-8 backdrop-blur-md shadow-[0_24px_70px_rgba(0,0,0,0.6)]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-24 left-1/2 h-56 w-56 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(217,220,225,0.14)_0%,transparent_70%)] blur-3xl"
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
                      Algonimation Platform
                    </div>
                    <div className="text-xs text-[#B4B7BE] truncate">
                      Unified AI &amp; automation ecosystem
                    </div>
                  </div>
                </div>
                <span className="shrink-0 rounded-full border border-[rgba(217,220,225,0.20)] bg-[#1C1D21] px-2.5 py-1 text-[11px] font-medium text-[#F5F5F7]">
                  AI-Powered
                </span>
              </div>

              <div className="relative z-10 grid grid-cols-2 gap-4 my-auto">
                {showcaseModules.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <motion.div
                      key={item.title}
                      className="rounded-2xl border border-[rgba(217,220,225,0.16)] bg-[#1C1D21]/90 p-4 transition-colors duration-200 hover:border-[#D9DCE1]/45"
                      initial={reducedMotion ? false : { opacity: 0, scale: 0.94 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.45, delay: reducedMotion ? 0 : index * 0.07 }}
                      viewport={{ once: true, amount: 0.2 }}
                      whileHover={reducedMotion ? undefined : { y: -3 }}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl border ${item.badgeColor} mb-3 flex items-center justify-center`}
                        aria-hidden="true"
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="space-y-0.5">
                        <div className="font-semibold text-[#F5F5F7] text-sm">{item.title}</div>
                        <div className="text-xs text-[#B4B7BE]">{item.subtitle}</div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              <div className="relative z-10 mt-6 pt-5 border-t border-[rgba(217,220,225,0.16)] flex items-center justify-between text-xs text-[#B4B7BE]">
                <span>Built for every industry</span>
                <span className="text-[#F5F5F7] font-medium">4 Core Suites</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
