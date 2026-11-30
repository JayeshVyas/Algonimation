import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Globe,
  Smartphone,
  Layers,
  BrainCircuit,
  AudioLines,
  TrendingUp,
  Network,
  GitBranch,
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
  description: string;
  features: readonly string[];
  theme: ThemeType;
}

const SERVICES: readonly ServiceItem[] = [
  {
    id: "web-development",
    badge: "01",
    icon: Globe,
    title: "Web Development & WordPress Development",
    shortTitle: "Web & WordPress",
    description:
      "Modern, responsive websites and web applications built with cutting-edge technologies like React, Next.js, Node.js and WordPress.",
    features: ["Responsive Design", "React & Next.js", "E-commerce Solutions"],
    theme: "cyan",
  },
  {
    id: "app-development",
    badge: "02",
    icon: Smartphone,
    title: "App Development",
    shortTitle: "App Development",
    description:
      "Native and cross-platform mobile applications for iOS and Android with seamless user experiences.",
    features: ["iOS & Android", "React Native", "Flutter Development"],
    theme: "blue",
  },
  {
    id: "product-saas",
    badge: "03",
    icon: Layers,
    title: "Product & SaaS Development",
    shortTitle: "Product & SaaS",
    description:
      "End-to-end product and SaaS development from ideation to launch, building innovative cloud-based solutions tailored to your business needs.",
    features: ["Product Strategy", "MVP Development", "Multi-tenant Architecture"],
    theme: "violet",
  },
  {
    id: "ai-ml-solutions",
    badge: "04",
    icon: BrainCircuit,
    title: "AI & Machine Learning Solutions",
    shortTitle: "AI & Machine Learning",
    description:
      "Comprehensive AI and Machine Learning solutions including quality engineering, automation, intelligent chatbots, and data-driven insights to transform your business operations.",
    features: [
      "Machine Learning & AI Models",
      "Quality Assurance & Testing",
      "Natural Language Processing",
      "AI-driven Automation",
    ],
    theme: "magenta",
  },
  {
    id: "voice-chatbots",
    badge: "05",
    icon: AudioLines,
    title: "Voice Assistant & Chatbot Development",
    shortTitle: "Voice & Chatbots",
    description:
      "Custom voice assistants and chatbots for web, mobile, and smart devices, powered by AI.",
    features: ["Natural Language Processing", "Multi-platform Integration", "Conversational UI"],
    theme: "cyan",
  },
  {
    id: "digital-marketing",
    badge: "06",
    icon: TrendingUp,
    title: "Digital Marketing, SEO & Social Media",
    shortTitle: "Digital Marketing",
    description:
      "Comprehensive digital marketing strategies, SEO optimization, and social media management to boost your online presence and engage your audience.",
    features: ["SEO Audits", "Content Marketing", "Social Media Management"],
    theme: "violet",
  },
  {
    id: "it-consulting",
    badge: "07",
    icon: Network,
    title: "IT Consulting & Process Optimization",
    shortTitle: "IT Consulting",
    description:
      "Expert IT consulting and business process optimization to help you strategize, plan, and implement technology solutions for business growth and efficiency.",
    features: ["Technology Strategy", "Process Optimization", "Digital Transformation"],
    theme: "blue",
  },
  {
    id: "devops-cicd",
    badge: "08",
    icon: GitBranch,
    title: "DevOps & CI/CD Automation",
    shortTitle: "DevOps & CI/CD",
    description:
      "Automate your software delivery pipeline with DevOps best practices and CI/CD tools.",
    features: ["Continuous Integration", "Automated Testing", "Deployment Automation"],
    theme: "cyan",
  },
  {
    id: "plm-customizations",
    badge: "09",
    icon: Workflow,
    title: "PLM Customizations",
    shortTitle: "PLM Customizations",
    description:
      "Product Lifecycle Management solutions customized to streamline your product development processes.",
    features: ["Custom Workflows", "Integration Services", "Training & Support"],
    theme: "magenta",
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
    if (!open) {
      setSelectedService(null);
    }
  }, []);

  const serviceCards = React.useMemo<CardData[]>(
    () =>
      SERVICES.map((svc) => {
        const Icon = svc.icon;
        return {
          id: svc.id,
          badge: `Service ${svc.badge}`,
          title: svc.title,
          description: svc.description,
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
        {/* Section Header matched to Products, About, FAQ, and Contact */}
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
            We offer comprehensive technology solutions tailored to your business needs
          </p>
        </motion.div>

        {/* Interactive 3D Card Matrix (3-col Desktop / 2-col Tablet / 1-col Mobile) */}
        <Card3DList
          cards={serviceCards}
          columns={3}
          gap="lg"
          size="md"
          variant="premium"
          animated={true}
          staggerDelay={0.08}
        />
      </div>

      {/* Preserved Service Detail Modal */}
      <Dialog open={!!selectedService} onOpenChange={handleDialogOpenChange}>
        {selectedService && (
          <DialogContent className="max-w-3xl p-0 sm:p-0 bg-[#101114] border border-[rgba(217,220,225,0.20)] text-[#F5F5F7] rounded-3xl shadow-[0_32px_90px_rgba(0,0,0,0.85)] overflow-hidden">
            <div className="flex flex-col md:flex-row">
              <div className="relative flex flex-col items-center justify-center bg-[linear-gradient(135deg,#1C1D21_0%,#101114_100%)] border-b md:border-b-0 md:border-r border-[rgba(217,220,225,0.16)] p-8 md:p-10 w-full md:w-1/3">
                <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-[rgba(217,220,225,0.25)] bg-[#1C1D21] text-[#F5F5F7] shadow-[0_12px_32px_rgba(217,220,225,0.12)]">
                  <selectedService.icon size={30} />
                </div>
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[#D9DCE1] mt-5">
                  Service {selectedService.badge}
                </span>
                <DialogTitle className="text-xl font-bold text-[#F5F5F7] text-center mt-2 leading-snug">
                  {selectedService.title}
                </DialogTitle>
              </div>

              <div className="flex-1 p-7 sm:p-8 md:p-10 bg-[#101114]">
                <DialogHeader>
                  <DialogDescription className="mb-6 text-base sm:text-lg text-[#B4B7BE] text-left leading-relaxed">
                    {selectedService.description}
                  </DialogDescription>

                  <div className="mb-6">
                    <h4 className="text-sm font-semibold uppercase tracking-[0.12em] text-[#D9DCE1] mb-3">
                      Key Features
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

                  <div className="mb-5">
                    <h4 className="text-base font-semibold text-[#F5F5F7] mb-1.5">
                      Why Choose This Service?
                    </h4>
                    <p className="text-[#B4B7BE] text-sm leading-relaxed">
                      We deliver tailored solutions with a focus on innovation, reliability, and business impact. Our
                      team combines deep technical expertise with a consultative approach to ensure your project&apos;s
                      success from start to finish.
                    </p>
                  </div>

                  <div className="mb-6">
                    <h4 className="text-base font-semibold text-[#F5F5F7] mb-1.5">Get Started</h4>
                    <p className="text-[#B4B7BE] text-sm leading-relaxed">
                      Contact us for a free consultation and discover how this service can transform your business.
                      We&apos;re here to answer your questions and guide you every step of the way.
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
