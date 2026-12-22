import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Code2,
  BrainCircuit,
  Server,
  Workflow,
  Check,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { useLocation } from "wouter";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Card3DList, type CardData, type ThemeType } from "@/components/ui/animated-3d-card";
import { GlowButton } from "@/components/ui/glow-button";
import { scrollToSection } from "@/lib/smooth-scroll";

interface ServiceItem {
  id: string;
  badge: string;
  icon: LucideIcon;
  title: string;
  shortTitle: string;
  tagline: string;
  description: string;
  features: readonly string[];
  theme: ThemeType;
}

const SERVICES: readonly ServiceItem[] = [
  {
    id: "software-development",
    badge: "01",
    icon: Code2,
    title: "Software Development",
    shortTitle: "Software Development",
    tagline: "From idea to production-ready product.",
    description:
      "We build robust, scalable software tailored to your business — whether it's a customer-facing product, an internal tool, or a full SaaS platform. Our engineering teams deliver clean architecture, fast iterations, and long-term maintainability.",
    features: [
      "Product Development",
      "Web Apps & Portals",
      "Internal Tools",
      "Customisable Apps & Software",
      "APIs & Integrations",
      "QA & Testing",
    ],
    theme: "cyan",
  },
  {
    id: "ai-integration",
    badge: "02",
    icon: BrainCircuit,
    title: "AI Integration",
    shortTitle: "AI Integration",
    tagline: "Embed intelligence directly into your workflows.",
    description:
      "We integrate cutting-edge AI capabilities into your existing systems or build AI-first products from scratch. From retrieval-augmented generation to autonomous agents, we make AI work for your real business problems.",
    features: [
      "RAG Systems",
      "AI Agents & Automation",
      "ML Pipelines",
      "AI Chatbots",
      "Voice Assistants",
      "LLM Fine-tuning & Evaluation",
    ],
    theme: "magenta",
  },
  {
    id: "infrastructure-devops",
    badge: "03",
    icon: Server,
    title: "Infrastructure & DevOps",
    shortTitle: "Infrastructure & DevOps",
    tagline: "Ship faster, scale effortlessly, sleep soundly.",
    description:
      "We design and manage cloud infrastructure and DevOps pipelines that keep your systems reliable, secure, and cost-efficient. From container orchestration to full CI/CD automation, we handle the ops so your team can focus on building.",
    features: [
      "Cloud Architecture (AWS / GCP / Azure)",
      "Kubernetes & Docker",
      "CI/CD Pipelines",
      "Infrastructure as Code",
      "Monitoring & Alerting",
      "Security & Compliance",
    ],
    theme: "blue",
  },
  {
    id: "plm-customisation",
    badge: "04",
    icon: Workflow,
    title: "PLM Customisation",
    shortTitle: "PLM Customisation",
    tagline: "Optimise every stage of your product lifecycle.",
    description:
      "We customise and implement Product Lifecycle Management solutions specifically for apparel and manufacturing units. Our PLM expertise streamlines engineering workflows, reduces time-to-market, and integrates seamlessly with your existing enterprise systems.",
    features: [
      "Specialized for Apparel & Manufacturing",
      "Custom PLM Workflows",
      "PLM Integrations (ERP, CAD, MES)",
      "PLM Setup & Configuration",
      "Data Migration",
      "Training & Support",
    ],
    theme: "violet",
  },
] as const;

export default function Services() {
  const [selectedService, setSelectedService] = React.useState<ServiceItem | null>(null);
  const [, setLocation] = useLocation();
  const reducedMotion = Boolean(useReducedMotion());

  const handleConsultClick = React.useCallback(() => {
    setSelectedService(null);
    if (document.getElementById("contact")) {
      scrollToSection("contact");
    } else {
      setLocation("/contact");
    }
  }, [setLocation]);

  const handleDialogOpenChange = React.useCallback((open: boolean) => {
    if (!open) setSelectedService(null);
  }, []);

  const serviceCards = React.useMemo<CardData[]>(
    () =>
      SERVICES.map((svc) => {
        const Icon = svc.icon;
        return {
          id: svc.id,
          badge: svc.shortTitle,
          title: svc.title,
          description: svc.tagline,
          icon: <Icon size={20} strokeWidth={1.9} />,
          features: svc.features,
          theme: svc.theme,
          actionLabel: "Service Details",
          ariaLabel: `${svc.title} — View service details`,
          onClick: () => setSelectedService(svc),
        };
      }),
    []
  );

  return (
    <section
      id="services"
      aria-labelledby="services-heading"
      className="relative py-20 sm:py-24 scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center mb-14 sm:mb-16"
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true, amount: 0.2 }}
        >
          <span className="inline-flex items-center rounded-full border border-[rgba(217,220,225,0.20)] bg-[#101114]/90 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#D9DCE1] mb-4">
            Technology Solutions
          </span>
          <h2
            id="services-heading"
            className="text-4xl lg:text-5xl font-bold tracking-tight text-[#F5F5F7] mb-4"
          >
            Our{" "}
            <span className="bg-[linear-gradient(135deg,#F5F5F7_0%,#D9DCE1_35%,#B4B7BE_65%,#71747C_100%)] bg-clip-text text-transparent">
              Services
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-[#B4B7BE] max-w-3xl mx-auto">
            Four focused practice areas — everything your business needs to build, automate, and scale.
          </p>
        </motion.div>

        <Card3DList
          cards={serviceCards}
          columns={2}
          gap="lg"
          size="md"
          variant="premium"
          animated={true}
          staggerDelay={0.08}
        />
      </div>

      {/* Service Detail Modal */}
      <Dialog open={!!selectedService} onOpenChange={handleDialogOpenChange}>
        {selectedService && (
          <DialogContent className="max-w-3xl p-0 sm:p-0 bg-[#101114] border border-[rgba(217,220,225,0.20)] text-[#F5F5F7] rounded-3xl shadow-[0_32px_90px_rgba(0,0,0,0.85)] overflow-hidden">
            <div className="flex flex-col md:flex-row">
              <div className="relative flex flex-col items-center justify-center bg-[linear-gradient(135deg,#1C1D21_0%,#101114_100%)] border-b md:border-b-0 md:border-r border-[rgba(217,220,225,0.16)] p-8 md:p-10 w-full md:w-1/3">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-[rgba(217,220,225,0.25)] bg-[#1C1D21] text-[#F5F5F7] shadow-[0_12px_32px_rgba(217,220,225,0.12)]">
                  <selectedService.icon size={30} />
                </div>
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D9DCE1] mt-5">
                  {selectedService.shortTitle}
                </span>
                <DialogTitle className="text-xl font-bold text-[#F5F5F7] text-center mt-2 leading-snug">
                  {selectedService.title}
                </DialogTitle>
                <p className="text-xs text-[#71747C] text-center mt-2 italic">{selectedService.tagline}</p>
              </div>

              <div className="flex-1 p-7 sm:p-8 md:p-10 bg-[#101114]">
                <DialogHeader>
                  <DialogDescription className="mb-6 text-base sm:text-lg text-[#B4B7BE] text-left leading-relaxed">
                    {selectedService.description}
                  </DialogDescription>

                  <div className="mb-6">
                    <h4 className="text-sm font-semibold uppercase tracking-[0.12em] text-[#D9DCE1] mb-3">
                      What's Included
                    </h4>
                    <ul className="grid sm:grid-cols-2 gap-2.5 text-sm text-[#F5F5F7]">
                      {selectedService.features.map((feature) => (
                        <li
                          key={feature}
                          className="flex items-center gap-2 rounded-lg border border-[rgba(217,220,225,0.16)] bg-[#1C1D21]/85 px-3 py-2"
                        >
                          <Check size={15} className="text-[#D9DCE1] shrink-0" aria-hidden="true" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mb-6">
                    <h4 className="text-base font-semibold text-[#F5F5F7] mb-1.5">Why Algonimation?</h4>
                    <p className="text-[#B4B7BE] text-sm leading-relaxed">
                      We combine deep technical expertise with a consultative approach — meaning we don't just build what you ask for, we help you figure out what to build. Every engagement starts with understanding your goals, constraints, and timelines.
                    </p>
                  </div>
                </DialogHeader>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <GlowButton
                    trigger="always"
                    onClick={handleConsultClick}
                    className="font-semibold"
                  >
                    <span>Start a Project</span>
                    <ArrowRight size={16} />
                  </GlowButton>
                </div>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </section>
  );
}
