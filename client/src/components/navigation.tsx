import { useState, useEffect } from "react";
import { Menu, X } from "lucide-react";
import Logo from "@/components/ui/logo";
import { GlowButton, GlowButtonLink } from "@/components/ui/glow-button";
import { scrollToSection } from "@/lib/smooth-scroll";
import { useLocation, useRoute } from "wouter";

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [location, setLocation] = useLocation();
  const [isHome] = useRoute("/");

  const navItems = [
    { name: "Home", href: "/", section: "home" },
    { name: "Services", href: "/services", section: "services" },
    { name: "Products", href: "/products", section: "products" },
    { name: "About", href: "/about", section: "about" },
  ];

  const handleNavClick = (href: string, section: string) => {
    if (isHome) {
      // If on homepage, use smooth scroll
      scrollToSection(section);
    } else {
      // On other pages, navigate to the appropriate page
      if (href === "/") {
        setLocation("/");
        // Add a small delay to ensure the page loads before scrolling
        setTimeout(() => {
          scrollToSection(section);
        }, 100);
      } else {
        setLocation(href);
      }
    }
    setIsMenuOpen(false);
  };

  return (
    <nav className="fixed top-0 w-full bg-[#08090B]/92 backdrop-blur-md z-50 border-b border-[rgba(217,220,225,0.14)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-0.5 sm:py-1">
          <a
            href="/"
            aria-label="Algonimation homepage"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick("/", "home");
            }}
            className="inline-flex items-center shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9DCE1]"
          >
            <Logo variant="animated" />
          </a>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navItems.map((item) => (
              <button
                key={item.name}
                onClick={() => handleNavClick(item.href, item.section)}
                className="text-[#B4B7BE] hover:text-[#F5F5F7] transition-colors font-medium"
              >
                {item.name}
              </button>
            ))}
            <GlowButton
              trigger="always"
              onClick={() => handleNavClick("/contact", "contact")}
              className="font-medium"
              style={{ fontSize: "0.875rem" }}
            >
              Contact
            </GlowButton>
            <GlowButtonLink
              href="tel:+917976204815"
              trigger="always"
              className="font-medium"
              style={{ fontSize: "0.875rem" }}
            >
              Call Now
            </GlowButtonLink>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              className="text-[#D9DCE1] hover:text-[#F5F5F7] p-1"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-[#08090B]/95 backdrop-blur-md border-t border-[rgba(217,220,225,0.14)]">
          <div className="px-4 py-4 space-y-3">
            {navItems.map((item) => (
              <button
                key={item.name}
                onClick={() => handleNavClick(item.href, item.section)}
                className="block w-full text-left text-[#D9DCE1] hover:text-[#F5F5F7] transition-colors font-medium"
              >
                {item.name}
              </button>
            ))}
            <GlowButton
              trigger="always"
              onClick={() => handleNavClick("/contact", "contact")}
              className="w-full font-medium"
              style={{ fontSize: "0.9375rem" }}
            >
              Contact
            </GlowButton>
            <GlowButtonLink
              href="tel:+917976204815"
              trigger="always"
              className="w-full font-medium"
              style={{ fontSize: "0.9375rem" }}
            >
              Call Now
            </GlowButtonLink>
          </div>
        </div>
      )}
    </nav>
  );
}
