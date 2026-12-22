import { motion } from "framer-motion";
import { Linkedin, Twitter, Youtube } from "lucide-react";
import Logo from "@/components/ui/logo";
import { scrollToSection } from "@/lib/smooth-scroll";

const footerLinks = {
  services: [
    { name: "Web Development", href: "services" },
    { name: "App Development", href: "services" },
    { name: "PLM Customizations", href: "services" },
    { name: "AI Services", href: "services" },
    { name: "IT Consulting", href: "services" },
  ],
  company: [
    { name: "About Us", href: "about" },
    { name: "Products", href: "products" },
    { name: "Contact", href: "contact" },
    { name: "Careers", href: "https://www.linkedin.com/company/algonimation/jobs/" },
  ],
  social: [
    { name: "LinkedIn", icon: Linkedin, href: "https://www.linkedin.com/company/algonimation/", color: "hover:bg-[#34363B] hover:border-[#D9DCE1]/40 hover:text-[#F5F5F7]" },
    { name: "Twitter", icon: Twitter, href: "#", color: "hover:bg-[#34363B] hover:border-[#D9DCE1]/40 hover:text-[#F5F5F7]" },
    { name: "YouTube", icon: Youtube, href: "#", color: "hover:bg-[#34363B] hover:border-[#D9DCE1]/40 hover:text-[#F5F5F7]" },
  ],
};

export default function Footer() {
  return (
    <footer className="bg-[#08090B]/85 backdrop-blur-sm border-t border-[rgba(217,220,225,0.14)] text-[#F5F5F7] py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main footer grid */}
        <div className="grid md:grid-cols-4 gap-8">
          <motion.div
            className="space-y-4"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <Logo variant="static" className="w-[144px] sm:w-[160px]" />
            <p className="text-[#B4B7BE]">
              AI-powered engineering and world-class delivery. Transforming businesses through intelligent technology solutions.
            </p>
            <div className="flex space-x-3 pt-1">
              {footerLinks.social.map((social) => (
                <motion.a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  className={`w-9 h-9 bg-[#1C1D21] border border-[rgba(217,220,225,0.16)] text-[#B4B7BE] rounded-lg flex items-center justify-center ${social.color} transition-colors`}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <social.icon size={16} />
                </motion.a>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            viewport={{ once: true }}
          >
            <h4 className="font-semibold text-sm uppercase tracking-[0.12em] text-[#D9DCE1] mb-4">Services</h4>
            <ul className="space-y-2.5 text-[#B4B7BE]">
              {footerLinks.services.map((link) => (
                <li key={link.name}>
                  <button
                    onClick={() => scrollToSection(link.href)}
                    className="text-sm hover:text-[#F5F5F7] transition-colors text-left"
                  >
                    {link.name}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
          >
            <h4 className="font-semibold text-sm uppercase tracking-[0.12em] text-[#D9DCE1] mb-4">Company</h4>
            <ul className="space-y-2.5 text-[#B4B7BE]">
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  {link.href.startsWith("http") ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm hover:text-[#F5F5F7] transition-colors"
                    >
                      {link.name}
                    </a>
                  ) : (
                    <button
                      onClick={() => scrollToSection(link.href)}
                      className="text-sm hover:text-[#F5F5F7] transition-colors text-left"
                    >
                      {link.name}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            viewport={{ once: true }}
          >
            <h4 className="font-semibold text-sm uppercase tracking-[0.12em] text-[#D9DCE1] mb-4">Contact</h4>
            <ul className="space-y-2.5 text-[#B4B7BE] text-sm">
              <li>
                <a href="tel:+917976204815" className="hover:text-[#F5F5F7] transition-colors">
                  +91 79762 04815
                </a>
              </li>
              <li>
                <a href="mailto:contact@algonimation.com" className="hover:text-[#F5F5F7] transition-colors break-all">
                  contact@algonimation.com
                </a>
              </li>
              <li className="pt-1 leading-relaxed text-[#71747C]">
                Aashirwad Nagar, G-Block,<br />
                Udaipur, Rajasthan 313001
              </li>
            </ul>
          </motion.div>
        </div>

        {/* Bottom bar: Phone · Registered Office · Contact Us */}
        <motion.div
          className="mt-12 border-t border-[rgba(217,220,225,0.14)] pt-8 grid sm:grid-cols-3 gap-6"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          viewport={{ once: true }}
        >
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#71747C] mb-1.5">Phone</p>
            <a href="tel:+917976204815" className="text-sm text-[#D9DCE1] hover:text-[#F5F5F7] transition-colors">
              +91 79762 04815
            </a>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#71747C] mb-1.5">Registered Office</p>
            <p className="text-sm text-[#B4B7BE] leading-relaxed">
              44-47 A, Aashirwad Nagar, G-Block,<br />
              University Road, Udaipur,<br />
              Rajasthan 313001, India
            </p>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#71747C] mb-1.5">Contact Us</p>
            <a
              href="mailto:contact@algonimation.com"
              className="text-sm text-[#D9DCE1] hover:text-[#F5F5F7] transition-colors"
            >
              contact@algonimation.com
            </a>
          </div>
        </motion.div>

        {/* Copyright */}
        <motion.div
          className="mt-6 text-center text-[#71747C] text-xs"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          viewport={{ once: true }}
        >
          <p>&copy; 2026 Algonimation. All rights reserved.</p>
        </motion.div>
      </div>
    </footer>
  );
}
