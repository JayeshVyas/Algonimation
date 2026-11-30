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
              Innovation in technology, excellence in delivery. Transforming businesses through cutting-edge solutions.
            </p>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            viewport={{ once: true }}
          >
            <h4 className="font-semibold text-lg mb-4">Services</h4>
            <ul className="space-y-2 text-[#B4B7BE]">
              {footerLinks.services.map((link) => (
                <li key={link.name}>
                  <button
                    onClick={() => scrollToSection(link.href)}
                    className="hover:text-[#F5F5F7] transition-colors"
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
            <h4 className="font-semibold text-lg mb-4">Company</h4>
            <ul className="space-y-2 text-[#B4B7BE]">
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  {link.href.startsWith('http') ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#F5F5F7] transition-colors"
                    >
                      {link.name}
                    </a>
                  ) : (
                    <button
                      onClick={() => scrollToSection(link.href)}
                      className="hover:text-[#F5F5F7] transition-colors"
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
            <h4 className="font-semibold text-lg mb-4">Connect</h4>
            <div className="flex space-x-4">
              {footerLinks.social.map((social) => (
                <motion.a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`w-10 h-10 bg-[#1C1D21] border border-[rgba(217,220,225,0.16)] text-[#B4B7BE] rounded-lg flex items-center justify-center ${social.color} transition-colors`}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <social.icon size={20} />
                </motion.a>
              ))}
            </div>
          </motion.div>
        </div>
        
        <motion.div 
          className="border-t border-[rgba(217,220,225,0.14)] mt-12 pt-8 text-center text-[#71747C]"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          viewport={{ once: true }}
        >
          <p>&copy; 2025 Algonimation. All rights reserved. | Domain: algonimation.in</p>
        </motion.div>
      </div>
    </footer>
  );
}