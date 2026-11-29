import * as React from "react";
import {
  Globe,
  Smartphone,
  Settings,
  Brain,
  Code2,
  Megaphone,
  Package,
  MessageSquare,
  GitBranch,
  Check,
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  ChevronsDown,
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
import {
  WarpCarousel,
  type WarpCard,
  type WarpCardDetail,
  type WarpCardIcon,
  type WarpCarouselHandle,
} from "@/components/ui/warp-carousel";
import { GlowButton } from "@/components/ui/glow-button";
import { scrollToSection } from "@/lib/smooth-scroll";

interface ServiceItem {
  id: string;
  badge: string;
  icon: LucideIcon;
  cardIcon: WarpCardIcon;
  detail: WarpCardDetail;
  title: string;
  shortTitle: string;
  description: string;
  features: string[];
  accent: string;
  glow: string;
  numeral: [string, string];
  palette: [string, string, string, string];
}

/** Generates a 6x7 (42-stop) colour grid interpolated across 4 tonal stops for B-spline mesh painting. */
function buildServiceMesh(stops: [string, string, string, string]): string[] {
  const hexToRgb = (h: string): [number, number, number] => {
    const clean = h.replace("#", "");
    const n = parseInt(clean, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  };
  const lerp = (a: number, b: number, t: number) => Math.round(a + (b - a) * t);
  const toHex = (r: number, g: number, b: number) =>
    `#${[r, g, b].map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, "0")).join("")}`;

  const cTL = hexToRgb(stops[0]);
  const cTR = hexToRgb(stops[1]);
  const cBL = hexToRgb(stops[2]);
  const cBR = hexToRgb(stops[3]);

  const out: string[] = [];
  for (let row = 0; row < 7; row++) {
    const ty = row / 6;
    for (let col = 0; col < 6; col++) {
      const tx = col / 5;
      const wave = 0.08 * Math.sin((row * 0.9 + col * 1.1) * Math.PI * 0.35);
      const u = Math.max(0, Math.min(1, tx + wave));
      const v = Math.max(0, Math.min(1, ty - wave * 0.5));
      const r = lerp(lerp(cTL[0], cTR[0], u), lerp(cBL[0], cBR[0], u), v);
      const g = lerp(lerp(cTL[1], cTR[1], u), lerp(cBL[1], cBR[1], u), v);
      const b = lerp(lerp(cTL[2], cTR[2], u), lerp(cBL[2], cBR[2], u), v);
      out.push(toHex(r, g, b));
    }
  }
  return out;
}

const SERVICES: ServiceItem[] = [
  {
    id: "web-development",
    badge: "01",
    icon: Globe,
    cardIcon: "globe",
    detail: "slider",
    title: "Web Development & WordPress Development",
    shortTitle: "Web & WordPress",
    description:
      "Modern, responsive websites and web applications built with cutting-edge technologies like React, Next.js, Node.js and WordPress.",
    features: ["Responsive Design", "React & Next.js", "E-commerce Solutions"],
    accent: "#7dd3fc",
    glow: "#3b82f6",
    numeral: ["#93c5fd", "#60a5fa"],
    palette: ["#04122c", "#1d4ed8", "#070b1e", "#312e81"],
  },
  {
    id: "app-development",
    badge: "02",
    icon: Smartphone,
    cardIcon: "smartphone",
    detail: "wave",
    title: "App Development",
    shortTitle: "App Development",
    description:
      "Native and cross-platform mobile applications for iOS and Android with seamless user experiences.",
    features: ["iOS & Android", "React Native", "Flutter Development"],
    accent: "#d8b4fe",
    glow: "#a855f7",
    numeral: ["#e9d5ff", "#c084fc"],
    palette: ["#190830", "#7e22ce", "#0c071c", "#be185d"],
  },
  {
    id: "product-saas",
    badge: "03",
    icon: Package,
    cardIcon: "package",
    detail: "ring",
    title: "Product & SaaS Development",
    shortTitle: "Product & SaaS",
    description:
      "End-to-end product and SaaS development from ideation to launch, building innovative cloud-based solutions tailored to your business needs.",
    features: ["Product Strategy", "MVP Development", "Multi-tenant Architecture"],
    accent: "#f9a8d4",
    glow: "#ec4899",
    numeral: ["#fbcfe8", "#f472b6"],
    palette: ["#27061e", "#be185d", "#140826", "#7c3aed"],
  },
  {
    id: "ai-ml-solutions",
    badge: "04",
    icon: Brain,
    cardIcon: "brain",
    detail: "cross",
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
    accent: "#fda4af",
    glow: "#f43f5e",
    numeral: ["#fecdd3", "#fb7185"],
    palette: ["#2a0712", "#be123c", "#16071b", "#ea580c"],
  },
  {
    id: "voice-chatbots",
    badge: "05",
    icon: MessageSquare,
    cardIcon: "message",
    detail: "wave",
    title: "Voice Assistant & Chatbot Development",
    shortTitle: "Voice & Chatbots",
    description:
      "Custom voice assistants and chatbots for web, mobile, and smart devices, powered by AI.",
    features: ["Natural Language Processing", "Multi-platform Integration", "Conversational UI"],
    accent: "#c4b5fd",
    glow: "#8b5cf6",
    numeral: ["#ddd6fe", "#38bdf8"],
    palette: ["#100933", "#6d28d9", "#081229", "#0284c7"],
  },
  {
    id: "digital-marketing",
    badge: "06",
    icon: Megaphone,
    cardIcon: "megaphone",
    detail: "slider",
    title: "Digital Marketing, SEO & Social Media",
    shortTitle: "Digital Marketing",
    description:
      "Comprehensive digital marketing strategies, SEO optimization, and social media management to boost your online presence and engage your audience.",
    features: ["SEO Audits", "Content Marketing", "Social Media Management"],
    accent: "#fdba74",
    glow: "#f97316",
    numeral: ["#fed7aa", "#fb7185"],
    palette: ["#2b0b0c", "#c2410c", "#17091e", "#db2777"],
  },
  {
    id: "it-consulting",
    badge: "07",
    icon: Code2,
    cardIcon: "code",
    detail: "ring",
    title: "IT Consulting & Process Optimization",
    shortTitle: "IT Consulting",
    description:
      "Expert IT consulting and business process optimization to help you strategize, plan, and implement technology solutions for business growth and efficiency.",
    features: ["Technology Strategy", "Process Optimization", "Digital Transformation"],
    accent: "#86efac",
    glow: "#10b981",
    numeral: ["#bbf7d0", "#34d399"],
    palette: ["#041f18", "#047857", "#061421", "#65a30d"],
  },
  {
    id: "devops-cicd",
    badge: "08",
    icon: GitBranch,
    cardIcon: "gitbranch",
    detail: "cross",
    title: "DevOps & CI/CD Automation",
    shortTitle: "DevOps & CI/CD",
    description:
      "Automate your software delivery pipeline with DevOps best practices and CI/CD tools.",
    features: ["Continuous Integration", "Automated Testing", "Deployment Automation"],
    accent: "#67e8f9",
    glow: "#06b6d4",
    numeral: ["#a5f3fc", "#38bdf8"],
    palette: ["#051624", "#0e7490", "#090f1f", "#2563eb"],
  },
  {
    id: "plm-customizations",
    badge: "09",
    icon: Settings,
    cardIcon: "settings",
    detail: "slider",
    title: "PLM Customizations",
    shortTitle: "PLM Customizations",
    description:
      "Product Lifecycle Management solutions customized to streamline your product development processes.",
    features: ["Custom Workflows", "Integration Services", "Training & Support"],
    accent: "#5eead4",
    glow: "#14b8a6",
    numeral: ["#99f6e4", "#2dd4bf"],
    palette: ["#04211d", "#0f766e", "#071426", "#059669"],
  },
];

const WARP_SERVICE_CARDS: WarpCard[] = SERVICES.map((svc) => ({
  id: svc.id,
  badge: svc.badge,
  title: svc.title,
  subtitle: svc.description,
  footer: svc.features.slice(0, 3).join(" • "),
  icon: svc.cardIcon,
  detail: svc.detail,
  accent: svc.accent,
  glow: svc.glow,
  numeral: svc.numeral,
  mesh: buildServiceMesh(svc.palette),
}));

const SCROLL_TRANSITION_PX = 440; // 8 transitions * 440px = 3520px sticky travel on desktop

export default function Services() {
  const [selectedService, setSelectedService] = React.useState<ServiceItem | null>(null);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [scrollPercent, setScrollPercent] = React.useState(0);
  const [isDesktop, setIsDesktop] = React.useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(min-width: 768px)").matches : true
  );
  const [reducedMotion, setReducedMotion] = React.useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : false
  );

  const sectionRef = React.useRef<HTMLElement>(null);
  const stickyRef = React.useRef<HTMLDivElement>(null);
  const carouselRef = React.useRef<WarpCarouselHandle>(null);
  const progressRef = React.useRef(0);
  const activeIdxRef = React.useRef(0);
  const [, setLocation] = useLocation();

  const scrollDriven = isDesktop && !reducedMotion;

  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mqDesktop = window.matchMedia("(min-width: 768px)");
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateMedia = () => {
      setIsDesktop(mqDesktop.matches);
      setReducedMotion(mqReduced.matches);
    };
    updateMedia();

    mqDesktop.addEventListener?.("change", updateMedia);
    mqReduced.addEventListener?.("change", updateMedia);
    return () => {
      mqDesktop.removeEventListener?.("change", updateMedia);
      mqReduced.removeEventListener?.("change", updateMedia);
    };
  }, []);

  // Desktop vertical scroll -> continuous carousel ring progress (zero per-frame React state churn)
  React.useEffect(() => {
    if (!scrollDriven) {
      carouselRef.current?.setProgress(activeIdxRef.current);
      return;
    }

    const syncFromScroll = () => {
      const sectionEl = sectionRef.current;
      const stickyEl = stickyRef.current;
      if (!sectionEl || !stickyEl) return;

      const navbarOffset = 64; // fixed navbar h-16
      const sectionRect = sectionEl.getBoundingClientRect();
      const stickyHeight = stickyEl.offsetHeight || window.innerHeight - navbarOffset;
      const travel = Math.max(1, sectionEl.offsetHeight - stickyHeight);
      const t = Math.max(0, Math.min(1, (navbarOffset - sectionRect.top) / travel));
      const nextP = t * (SERVICES.length - 1);

      progressRef.current = nextP;
      carouselRef.current?.setProgress(nextP);

      const nextPct = Math.round(t * 100);
      setScrollPercent((prev) => (prev === nextPct ? prev : nextPct));

      const rounded = Math.max(0, Math.min(SERVICES.length - 1, Math.round(nextP)));
      if (rounded !== activeIdxRef.current) {
        activeIdxRef.current = rounded;
        setActiveIndex(rounded);
      }
    };

    syncFromScroll();

    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        syncFromScroll();
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [scrollDriven]);

  const scrollToServiceIndex = React.useCallback(
    (targetIdx: number) => {
      const clamped = Math.max(0, Math.min(SERVICES.length - 1, targetIdx));
      if (!scrollDriven) {
        activeIdxRef.current = clamped;
        progressRef.current = clamped;
        setActiveIndex(clamped);
        setScrollPercent(Math.round((clamped / (SERVICES.length - 1)) * 100));
        return;
      }

      const sectionEl = sectionRef.current;
      const stickyEl = stickyRef.current;
      if (!sectionEl || !stickyEl) return;

      const navbarOffset = 64;
      const sectionTopDoc = sectionEl.getBoundingClientRect().top + window.scrollY;
      const travel = Math.max(1, sectionEl.offsetHeight - (stickyEl.offsetHeight || window.innerHeight - navbarOffset));
      const targetScrollY = sectionTopDoc - navbarOffset + (clamped / (SERVICES.length - 1)) * travel;
      window.scrollTo({ top: targetScrollY, behavior: "smooth" });
    },
    [scrollDriven]
  );

  const handleStepRequest = React.useCallback(
    (delta: number) => {
      const base = scrollDriven ? Math.round(progressRef.current) : activeIdxRef.current;
      const next = Math.max(0, Math.min(SERVICES.length - 1, base + delta));
      scrollToServiceIndex(next);
    },
    [scrollDriven, scrollToServiceIndex]
  );

  const handleConsultClick = () => {
    if (document.getElementById("contact")) {
      scrollToSection("contact");
    } else {
      setLocation("/contact");
    }
  };

  const handleDialogOpenChange = (open: boolean) => {
    if (!open) {
      setSelectedService(null);
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    }
  };

  const activeService = SERVICES[activeIndex];
  const ActiveIcon = activeService.icon;

  return (
    <section
      id="services"
      ref={sectionRef}
      aria-labelledby="services-heading"
      className={scrollDriven ? "relative scroll-mt-16" : "relative pt-24 pb-16 scroll-mt-16"}
      style={
        scrollDriven
          ? { minHeight: `calc(100vh - 4rem + ${(SERVICES.length - 1) * SCROLL_TRANSITION_PX}px)` }
          : undefined
      }
    >
      <div
        ref={stickyRef}
        className={
          scrollDriven
            ? "sticky top-16 h-[calc(100vh-4rem)] min-h-[580px] w-full flex flex-col justify-between py-2.5 lg:py-3.5"
            : "w-full"
        }
      >
        {/* Top Heading + Progress Controls */}
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 shrink-0">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-2.5">
            <div>
              <h2 id="services-heading" className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight">
                Our <span className="gradient-text">Services</span>
              </h2>
              <p className="text-xs sm:text-sm lg:text-base text-slate-300 max-w-2xl mt-1">
                We offer comprehensive technology solutions tailored to your business needs
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
              <span className="text-xs font-semibold tracking-widest uppercase text-slate-400 tabular-nums">
                {activeService.badge} / 0{SERVICES.length}
              </span>

              {scrollDriven && (
                <div className="hidden lg:flex items-center gap-2 text-xs text-slate-400 bg-white/5 border border-white/10 rounded-full px-3 py-1">
                  <ChevronsDown size={14} className="text-indigo-400" aria-hidden="true" />
                  <span>Scroll to explore</span>
                  <div className="w-16 h-1 bg-white/10 rounded-full overflow-hidden ml-1" aria-hidden="true">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-400 to-purple-400 transition-[width] duration-100"
                      style={{ width: `${scrollPercent}%` }}
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => scrollToServiceIndex(activeIndex - 1)}
                  disabled={activeIndex === 0}
                  aria-label="Previous service"
                  className="p-1.5 sm:p-2 rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/15 disabled:opacity-35 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToServiceIndex(activeIndex + 1)}
                  disabled={activeIndex === SERVICES.length - 1}
                  aria-label="Next service"
                  className="p-1.5 sm:p-2 rounded-full border border-white/15 bg-white/5 text-white hover:bg-white/15 disabled:opacity-35 disabled:cursor-not-allowed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </div>

          {/* Service Selector Pills */}
          <nav
            aria-label="Service quick navigation"
            className="mt-2.5 flex items-center gap-1 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {SERVICES.map((svc, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <button
                  key={svc.id}
                  type="button"
                  onClick={() => scrollToServiceIndex(idx)}
                  aria-current={isCurrent ? "step" : undefined}
                  className={`shrink-0 px-2 py-1 rounded-full text-[11px] font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                    isCurrent
                      ? "bg-white text-slate-950 shadow-sm"
                      : "bg-white/5 text-slate-300 border border-white/10 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <span className="opacity-65 mr-1 tabular-nums">{svc.badge}</span>
                  {svc.shortTitle}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Centerpiece: Near Full-Width Enlarged WarpCarousel or Reduced-Motion Static Preview */}
        {reducedMotion ? (
          <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-6">
            <div className="rounded-2xl border border-white/10 bg-[#0b0d14]/90 p-6 md:p-8 shadow-2xl">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {SERVICES.map((svc, idx) => {
                  const Icon = svc.icon;
                  const isSelected = idx === activeIndex;
                  return (
                    <button
                      key={svc.id}
                      type="button"
                      onClick={() => {
                        setActiveIndex(idx);
                        setSelectedService(svc);
                      }}
                      className={`text-left p-5 rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
                        isSelected
                          ? "border-indigo-400 bg-white/10"
                          : "border-white/10 bg-white/5 hover:bg-white/10"
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-semibold tracking-wider text-indigo-300">{svc.badge}</span>
                        <Icon size={20} className="text-indigo-300" />
                      </div>
                      <h3 className="text-base font-semibold text-white mb-1.5">{svc.title}</h3>
                      <p className="text-sm text-slate-300 line-clamp-2">{svc.description}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div
            className={
              scrollDriven
                ? "relative w-[94vw] max-w-[1800px] mx-auto flex-1 min-h-0 max-h-[605px] my-1.5 flex items-center justify-center"
                : "relative w-[95vw] mx-auto h-[390px] sm:h-[440px] my-3 flex items-center justify-center"
            }
          >
            <div
              className="relative w-full h-full mx-auto"
              style={{
                maskImage: "radial-gradient(ellipse 49% 49.5% at 50% 50%, #000 60%, transparent 99%)",
                WebkitMaskImage: "radial-gradient(ellipse 49% 49.5% at 50% 50%, #000 60%, transparent 99%)",
              }}
            >
              <WarpCarousel
                ref={carouselRef}
                cards={WARP_SERVICE_CARDS}
                index={scrollDriven ? undefined : activeIndex}
                progress={scrollDriven ? 0 : undefined}
                autoplay={false}
                background="#06070a"
                warp={1}
                minHeight={scrollDriven ? 340 : 370}
                onIndexChange={(nextIdx) => {
                  if (!scrollDriven) {
                    activeIdxRef.current = nextIdx;
                    setActiveIndex(nextIdx);
                  }
                }}
                onStepRequest={scrollDriven ? handleStepRequest : undefined}
                onFrontCardClick={(idx) => setSelectedService(SERVICES[idx] ?? activeService)}
                ariaLabel="Interactive 3D showcase of Algonimation services"
                style={{ aspectRatio: "auto" }}
              />
            </div>
          </div>
        )}

        {/* Accessible HTML Active Service Readout & Actions */}
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 shrink-0">
          <div className="rounded-2xl border border-white/10 bg-[#0b0e17]/85 backdrop-blur-md px-4 py-3 sm:px-5 sm:py-3.5 shadow-2xl">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-500/15 border border-indigo-400/30 text-indigo-300 shrink-0">
                    <ActiveIcon size={15} />
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-indigo-300">
                    Service {activeService.badge}
                  </span>
                  <h3 className="text-base sm:text-lg font-bold text-white leading-snug">
                    — {activeService.title}
                  </h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-3xl">{activeService.description}</p>
                <ul className="flex flex-wrap gap-x-4 gap-y-1 pt-0.5">
                  {activeService.features.map((feature) => (
                    <li key={feature} className="inline-flex items-center text-xs text-slate-200">
                      <Check size={13} className="text-emerald-400 mr-1.5 shrink-0" aria-hidden="true" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0 lg:pr-36 2xl:pr-0">
                <GlowButton
                  trigger="hover"
                  onClick={() => setSelectedService(activeService)}
                  className="font-semibold"
                  style={{ fontSize: "0.875rem" }}
                >
                  Service Details
                  <ArrowUpRight size={16} />
                </GlowButton>
                <GlowButton
                  trigger="always"
                  onClick={handleConsultClick}
                  className="font-semibold"
                  style={{ fontSize: "0.875rem" }}
                >
                  Start a Project
                </GlowButton>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Screen-reader / non-visual complete service catalog */}
      <div className="sr-only">
        <h3>Complete Algonimation Services Catalog</h3>
        <ul>
          {SERVICES.map((svc) => (
            <li key={svc.id}>
              <h4>
                {svc.badge}. {svc.title}
              </h4>
              <p>{svc.description}</p>
              <ul>
                {svc.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>

      {/* Existing Service Detail Dialog */}
      <Dialog open={!!selectedService} onOpenChange={handleDialogOpenChange}>
        {selectedService && (
          <DialogContent className="max-w-3xl p-0 sm:p-0 bg-gradient-to-br from-white via-gray-50 to-indigo-50 rounded-3xl shadow-2xl border border-gray-200 overflow-hidden">
            <div className="flex flex-col md:flex-row">
              <div className="flex flex-col items-center justify-center bg-gradient-to-br from-indigo-600 to-purple-600 p-8 md:p-12 w-full md:w-1/3">
                <selectedService.icon size={64} className="text-white p-4 rounded-xl shadow-lg bg-indigo-500" />
                <span className="text-xs font-semibold uppercase tracking-widest text-indigo-100 mt-4">
                  Service {selectedService.badge}
                </span>
                <DialogTitle className="text-2xl font-bold text-white text-center mt-2 mb-2">
                  {selectedService.title}
                </DialogTitle>
              </div>
              <div className="flex-1 p-8 md:p-12">
                <DialogHeader>
                  <DialogDescription className="mb-6 text-lg text-gray-700 text-left leading-relaxed">
                    {selectedService.description}
                  </DialogDescription>
                  <div className="mb-6">
                    <h4 className="text-xl font-semibold text-indigo-700 mb-2">Key Features</h4>
                    <ul className="space-y-2 text-base text-gray-800">
                      {selectedService.features.map((feature) => (
                        <li key={feature} className="flex items-center">
                          <Check size={18} className="text-green-500 mr-2" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="mb-4">
                    <h4 className="text-lg font-semibold text-indigo-700 mb-2">Why Choose This Service?</h4>
                    <p className="text-gray-700 text-base leading-relaxed">
                      We deliver tailored solutions with a focus on innovation, reliability, and business impact. Our team
                      combines deep technical expertise with a consultative approach to ensure your project’s success
                      from start to finish.
                    </p>
                  </div>
                  <div className="mb-4">
                    <h4 className="text-lg font-semibold text-indigo-700 mb-2">Get Started</h4>
                    <p className="text-gray-700 text-base leading-relaxed">
                      Contact us for a free consultation and discover how this service can transform your business. We’re
                      here to answer your questions and guide you every step of the way.
                    </p>
                  </div>
                </DialogHeader>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </section>
  );
}
