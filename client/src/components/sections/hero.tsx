import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Phone, Rocket } from "lucide-react";
import { scrollToSection } from "@/lib/smooth-scroll";
import { GlowButton } from "@/components/ui/glow-button";
import { ParallaxComponent } from "@/components/ui/parallax-scrolling";

export default function Hero() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <ParallaxComponent id="home" wordmark="Algonimation">
      <div className="relative w-full pt-[clamp(12rem,30svh,15.5rem)] md:pt-[clamp(18rem,43svh,27rem)] pb-20 sm:pb-9 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center space-y-5 sm:space-y-6">
          <motion.div
            className="space-y-3 sm:space-y-4"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F5F5F7] leading-[1.08]">
              Innovation in{" "}
              <span className="bg-gradient-to-r from-[#00DCFF] via-[#7951E8] to-[#F050FF] bg-clip-text text-transparent">
                Technology
              </span>
            </h1>
            <p className="text-sm sm:text-lg lg:text-xl text-[#9995A6] max-w-3xl mx-auto leading-relaxed">
              We create cutting-edge products and provide world-class services in web development,
              app development, AI &amp; machine learning, SaaS solutions, and digital marketing.
            </p>
          </motion.div>

          <motion.div
            className="flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.12, ease: "easeOut" }}
          >
            <GlowButton
              trigger="always"
              onClick={() => scrollToSection("services")}
              className="w-full sm:w-auto font-semibold"
            >
              <Rocket size={20} />
              Explore Services
            </GlowButton>
            <GlowButton
              trigger="hover"
              onClick={() => scrollToSection("contact")}
              className="w-full sm:w-auto font-semibold"
            >
              <Phone size={20} />
              Get in Touch
            </GlowButton>
          </motion.div>

          <motion.div
            className="flex flex-wrap items-center justify-center gap-6 sm:gap-12 pt-1"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.24, ease: "easeOut" }}
          >
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-[#3B2CFF]">50+</div>
              <div className="text-xs sm:text-sm text-[#9995A6]">Projects Delivered</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-[#7951E8]">5+</div>
              <div className="text-xs sm:text-sm text-[#9995A6]">Years Experience</div>
            </div>
            <div className="text-center">
              <div className="text-2xl sm:text-3xl font-bold text-[#00DCFF]">24/7</div>
              <div className="text-xs sm:text-sm text-[#9995A6]">Support</div>
            </div>
          </motion.div>

          <div className="pt-1 hidden sm:flex justify-center">
            <button
              type="button"
              onClick={() => scrollToSection("services")}
              aria-label="Scroll to Our Services"
              className="inline-flex items-center gap-1.5 text-xs font-medium tracking-wider uppercase text-[#9995A6] hover:text-[#F5F5F7] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7951E8] rounded-full px-3 py-1"
            >
              <span>Scroll to explore</span>
              <ChevronDown
                size={14}
                className={prefersReducedMotion ? "" : "animate-bounce text-[#00DCFF]"}
              />
            </button>
          </div>
        </div>
      </div>
    </ParallaxComponent>
  );
}
