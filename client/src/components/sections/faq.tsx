import { useCallback } from "react";
import "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { FAQ as FAQTabsSection, type FAQCategories, type FAQDataMap } from "@/components/ui/faq-tabs";
import { GlowButton } from "@/components/ui/glow-button";
import { scrollToSection } from "@/lib/smooth-scroll";

const FAQ_CATEGORIES: FAQCategories = {
  general: "General & Services",
  development: "Web, App & AI",
  projects: "Projects & Pricing",
};

// All Q&As are grounded verbatim in existing Algonimation FAQ and official assistant copy.
const FAQ_DATA: FAQDataMap = {
  general: [
    {
      id: "what-services-do-you-offer",
      question: "What services do you offer?",
      answer:
        "We provide web and app development, PLM customizations, KPO/BPO, AI solutions, and IT consulting for businesses of all sizes.",
    },
    {
      id: "what-technologies-do-you-use",
      question: "What technologies do you use?",
      answer:
        "We use modern technologies including React, Node.js, Python, AI/ML frameworks, cloud platforms, and the latest development tools. Our tech stack is chosen based on your project requirements for optimal performance and scalability.",
    },
    {
      id: "what-is-plm-customization",
      question: "What is PLM customization?",
      answer:
        "We offer PLM (Product Lifecycle Management) customizations to help businesses optimize their product development processes. Our solutions include custom workflows, integrations, and data management systems.",
    },
    {
      id: "difference-between-kpo-and-bpo",
      question: "What is the difference between KPO and BPO?",
      answer:
        "KPO (Knowledge Process Outsourcing) involves specialized knowledge work like research, analytics, and technical writing. BPO (Business Process Outsourcing) covers routine business tasks like customer support, data entry, and administrative work. We offer both depending on your needs.",
    },
  ],
  development: [
    {
      id: "can-you-build-custom-products",
      question: "Can you build custom products?",
      answer:
        "Yes! We specialize in building custom products tailored to your business needs, from concept to deployment.",
    },
    {
      id: "how-do-you-ensure-quality",
      question: "How do you ensure project quality?",
      answer:
        "Our team follows best practices in software engineering, rigorous testing, and continuous client feedback to deliver top-quality results.",
    },
    {
      id: "web-development-services",
      question: "What is included in your web development services?",
      answer:
        "We provide comprehensive web development services including modern React applications, responsive designs, e-commerce platforms, and custom web solutions. Our team specializes in creating fast, secure, and user-friendly websites.",
    },
    {
      id: "ai-solutions-scope",
      question: "What AI and mobile app solutions do you build?",
      answer:
        "Our AI solutions include chatbots, machine learning models, data analysis, automation systems, and AI-powered business intelligence tools. For mobile, we build native and cross-platform iOS and Android applications integrated cleanly with backend systems.",
    },
  ],
  projects: [
    {
      id: "how-do-i-get-started",
      question: "How do I get started?",
      answer:
        "Contact us for a free consultation. We'll discuss your requirements and propose the best solutions for your goals.",
    },
    {
      id: "how-long-does-project-take",
      question: "How long does a project take?",
      answer:
        "Project timelines vary based on complexity and requirements. Simple websites typically take 2-4 weeks, while complex applications can take 2-6 months. We'll provide a detailed timeline after understanding your specific needs.",
    },
    {
      id: "how-much-do-services-cost",
      question: "How much do your services cost?",
      answer:
        "Our pricing is project-based and depends on your specific requirements. We offer competitive rates and can provide a detailed quote after understanding your needs. For pricing inquiries, reach out at contact@algonimation.com or use our contact form for a free consultation.",
    },
    {
      id: "how-can-i-contact-you",
      question: "How can I contact you?",
      answer:
        "You can reach us through our contact form on this website, email us at contact@algonimation.com, or call us directly. We typically respond to inquiries within 24 hours and offer free initial consultations.",
    },
  ],
};

export default function FAQ() {
  const handleHeightChange = useCallback(() => {
    ScrollTrigger.refresh();
  }, []);

  return (
    <FAQTabsSection
      id="faq"
      subtitle="FAQs"
      title={
        <>
          Frequently Asked{" "}
          <span className="bg-[linear-gradient(135deg,#F5F5F7_0%,#D9DCE1_35%,#B4B7BE_65%,#71747C_100%)] bg-clip-text text-transparent">
            Questions
          </span>
        </>
      }
      description="Find clear answers about Algonimation services, product engineering, and starting your project."
      categories={FAQ_CATEGORIES}
      faqData={FAQ_DATA}
      onContentHeightChange={handleHeightChange}
      footer={
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-2xl border border-[rgba(217,220,225,0.20)] bg-[#101114]/92 px-6 py-5 backdrop-blur-md">
          <div className="text-center sm:text-left">
            <p className="text-base font-semibold text-[#F5F5F7]">Have a specific project in mind?</p>
            <p className="text-sm text-[#B4B7BE]">
              Reach out for a free consultation tailored to your goals.
            </p>
          </div>
          <GlowButton
            trigger="always"
            onClick={() => scrollToSection("contact")}
            className="font-semibold shrink-0"
          >
            <span>Get in Touch</span>
            <ArrowRight size={16} />
          </GlowButton>
        </div>
      }
    />
  );
}
