import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Brain,
  Check,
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
      "Intelligent automation tools for doctors, clinics, legal firms, and educators — streamlining workflows, appointments, records, and reporting with AI precision.",
    features: ["Smart appointment scheduling", "Automated report generation", "AI-assisted documentation"],
    gradient: "from-[#F5F5F7] via-[#D9DCE1] to-[#71747C]",
    accentBorder: "group-hover:border-[#D9DCE1]/45",
  },
  {
    icon: Users,
    badge: "HRMS & Custom Software",
    title: "AI-Powered HRMS & Custom Solutions",
    description:
      "End-to-end AI-driven HR Management System for companies of all sizes, plus fully custom software designed around your unique business processes.",
    features: ["Automated payroll & compliance", "Smart recruitment pipeline", "Custom software design"],
    gradient: "from-[#D9DCE1] via-[#B4B7BE] to-[#71747C]",
    accentBorder: "group-hover:border-[#F5F5F7]/45",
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

        {/* 2x2 grid on desktop, 1 col on mobile */}
        <div className="grid sm:grid-cols-2 gap-6">
          {products.map((product, index) => {
            const Icon = product.icon;
            return (
              <motion.article
                key={product.title}
                className={`group relative overflow-hidden rounded-2xl border border-[rgba(217,220,225,0.20)] bg-[#101114]/92 p-7 backdrop-blur-md shadow-[0_20px_60px_rgba(0,0,0,0.55)] transition-all duration-300 flex flex-col ${product.accentBorder}`}
                initial={reducedMotion ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: reducedMotion ? 0 : index * 0.08 }}
                viewport={{ once: true, amount: 0.1 }}
                whileHover={reducedMotion ? undefined : { y: -3 }}
              >
                {/* Top hairline on hover */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#D9DCE1]/45 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                />

                {/* Icon + title */}
                <div className="flex items-center gap-4 mb-4">
                  <div
                    className={`w-11 h-11 bg-gradient-to-br ${product.gradient} rounded-xl flex items-center justify-center shrink-0 shadow-[0_8px_24px_rgba(217,220,225,0.12)]`}
                    aria-hidden="true"
                  >
                    <Icon size={20} className="text-[#08090B]" />
                  </div>
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#71747C] block mb-0.5">
                      {product.badge}
                    </span>
                    <h3 className="text-lg font-bold text-[#F5F5F7] leading-tight">
                      {product.title}
                    </h3>
                  </div>
                </div>

                {/* Description */}
                <p className="text-sm text-[#B4B7BE] leading-relaxed mb-5 flex-1">
                  {product.description}
                </p>

                {/* Features */}
                <ul className="grid grid-cols-1 gap-2 mb-6">
                  {product.features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-2 rounded-lg border border-[rgba(217,220,225,0.16)] bg-[#1C1D21]/85 px-3 py-2"
                    >
                      <Check size={13} className="text-[#D9DCE1] shrink-0" aria-hidden="true" />
                      <span className="text-xs text-[#F5F5F7]/90 leading-snug">{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <GlowButton
                  trigger="always"
                  onClick={() => scrollToSection("contact")}
                  className="font-semibold w-fit"
                >
                  <span>Learn More</span>
                  <ArrowRight size={15} />
                </GlowButton>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
