import { Phone, Rocket } from "lucide-react";
import { scrollToSection } from "@/lib/smooth-scroll";
import { GlowButton } from "@/components/ui/glow-button";
import SculptureHero from "@/components/ui/liquid-sculpture-hero";

const ALGONIMATION_SCULPTURE_LOGO = "/algonimation-logo.png";

export default function Hero() {
  return (
    <SculptureHero
      id="home"
      src={ALGONIMATION_SCULPTURE_LOGO}
      darkSrc={ALGONIMATION_SCULPTURE_LOGO}
      mobileSrc={ALGONIMATION_SCULPTURE_LOGO}
      mobileDarkSrc={ALGONIMATION_SCULPTURE_LOGO}
      imageAlt="Algonimation logo"
      theme="dark"
      background="#08090B"
      darkBackground="#08090B"
      transparentSection={true}
      themeToggle={false}
      loadFonts={false}
      showNav={false}
      showCredit={false}
      topOffset="64px"
      backdropText="Algonimation"
      eyebrow="Technology & AI Engineering"
      headline={"Innovation in\nTechnology"}
      headlineAccent="Technology"
      body="We build AI-powered products and deliver world-class engineering services — from intelligent automation and machine learning to web, mobile, and SaaS solutions that give your business a real competitive edge."
      hint="Move across the logo"
      hintTouch="Touch the logo"
      sculptureScale={1}
      mobileSculptureScale={1}
      sculptureX={0}
      sculptureY={0}
      interactive={true}
      strength={1.2}
      radius={200}
      particleDensity={1}
      dotSize={0.9}
      particleSpread={1.2}
      turbulence={1}
      liquid={1.2}
      streaks={true}
      restStyle="image"
      returnSpeed={1.1}
      ambient={false}
      speed={1}
      intro={true}
      metaSlot={
        <div className="flex flex-wrap items-center gap-6 sm:gap-10">
          <div>
            <div className="text-xl sm:text-2xl font-bold text-[#F5F5F7]">50+</div>
            <div className="text-xs text-[#B4B7BE]">Projects Delivered</div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-bold text-[#D9DCE1]">5+</div>
            <div className="text-xs text-[#B4B7BE]">Years Experience</div>
          </div>
          <div>
            <div className="text-xl sm:text-2xl font-bold text-[#B4B7BE]">24/7</div>
            <div className="text-xs text-[#B4B7BE]">Support</div>
          </div>
        </div>
      }
      ctaSlot={
        <div className="sh-ctas">
          <GlowButton
            trigger="always"
            onClick={() => scrollToSection("services")}
            className="w-full sm:w-auto font-semibold"
          >
            <Rocket size={20} />
            Explore Services
          </GlowButton>
          <GlowButton
            trigger="always"
            onClick={() => scrollToSection("contact")}
            className="w-full sm:w-auto font-semibold"
          >
            <Phone size={20} />
            Get in Touch
          </GlowButton>
        </div>
      }
    />
  );
}
