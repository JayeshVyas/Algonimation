import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Clock, Code2, Globe2, ShieldCheck } from "lucide-react";
import { GlowButton } from "@/components/ui/glow-button";
import { scrollToSection } from "@/lib/smooth-scroll";

const PILLARS = [
  {
    icon: Code2,
    title: "Full-stack AI Engineering",
    body: "From frontend to ML pipelines, we own the entire stack. No handoffs, no finger-pointing — one team, end to end.",
  },
  {
    icon: Clock,
    title: "Fast, Iterative Delivery",
    body: "We ship working software in weeks, not months. Regular demos, tight feedback loops, and no surprise invoices.",
  },
  {
    icon: Globe2,
    title: "Global Reach, Local Accountability",
    body: "Headquartered in Udaipur with clients across India, UAE, and the US. You always have a direct line to the people building your product.",
  },
  {
    icon: ShieldCheck,
    title: "Built to Last",
    body: "Clean architecture, documented code, and proper testing from day one — so your product scales without accruing technical debt.",
  },
] as const;

export default function WhyUs() {
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <section id="why-us" className="py-20 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center mb-14"
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true, amount: 0.2 }}
        >
          <span className="inline-flex items-center rounded-full border border-[rgba(217,220,225,0.20)] bg-[#101114]/90 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#D9DCE1] mb-4">
            Why Algonimation
          </span>
          <h2 className="text-4xl lg:text-5xl font-bold tracking-tight text-[#F5F5F7] mb-4">
            What sets us{" "}
            <span className="bg-[linear-gradient(135deg,#F5F5F7_0%,#D9DCE1_35%,#B4B7BE_65%,#71747C_100%)] bg-clip-text text-transparent">
              apart
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-[#B4B7BE] max-w-2xl mx-auto">
            We're not a body-shop. We're a focused engineering team that takes ownership of outcomes.
          </p>
        </motion.div>

        {/* 4 pillars */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-12">
          {PILLARS.map((pillar, i) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                className="rounded-2xl border border-[rgba(217,220,225,0.16)] bg-[#101114]/90 p-6 backdrop-blur-md flex flex-col gap-4 hover:border-[#D9DCE1]/35 transition-colors duration-200"
                initial={reducedMotion ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: reducedMotion ? 0 : i * 0.08 }}
                viewport={{ once: true, amount: 0.15 }}
              >
                <div className="w-10 h-10 rounded-xl border border-[rgba(217,220,225,0.20)] bg-[#1C1D21] flex items-center justify-center text-[#D9DCE1]">
                  <Icon size={18} />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-[#F5F5F7] mb-1.5">{pillar.title}</h3>
                  <p className="text-sm text-[#B4B7BE] leading-relaxed">{pillar.body}</p>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom CTA bar */}
        <motion.div
          className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-[rgba(217,220,225,0.20)] bg-[#101114]/92 px-6 py-5 backdrop-blur-md"
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          viewport={{ once: true, amount: 0.3 }}
        >
          <div className="text-center sm:text-left">
            <p className="text-base font-semibold text-[#F5F5F7]">Ready to build something great?</p>
            <p className="text-sm text-[#B4B7BE]">Free consultation — no commitment, no sales pitch.</p>
          </div>
          <GlowButton
            trigger="always"
            onClick={() => scrollToSection("contact")}
            className="font-semibold shrink-0"
          >
            <span>Start a Conversation</span>
            <ArrowRight size={16} />
          </GlowButton>
        </motion.div>
      </div>
    </section>
  );
}
