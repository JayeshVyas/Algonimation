import { motion, useReducedMotion } from "framer-motion";
import { MapPin, Mail, Clock, Phone } from "lucide-react";
import { GlowButtonLink } from "@/components/ui/glow-button";
import { TiltedCard } from "@/components/ui/tilted-card";
import Contact01 from "@/components/ui/contact-01";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertContactSubmissionSchema } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import AlgonimationGlassReveal from "@/components/ui/liquid-glass-logo-reveal";
import WorldClock from "@/components/ui/world-clock";

const contactFormSchema = insertContactSubmissionSchema.extend({
  email: z.string().email("Please enter a valid email address"),
});

type ContactFormData = z.infer<typeof contactFormSchema>;

const contactInfo = [
  {
    icon: MapPin,
    title: "Address",
    content: "Aashirwad Nagar, G-Block, Udaipur, Rajasthan 313001",
    accentClass: "border-[rgba(217,220,225,0.22)] bg-[#1C1D21] text-[#F5F5F7]",
    href: undefined,
  },
  {
    icon: Mail,
    title: "Email",
    content: "contact@algonimation.com",
    accentClass: "border-[rgba(217,220,225,0.20)] bg-[#1C1D21] text-[#D9DCE1]",
    href: "mailto:contact@algonimation.com",
  },
  {
    icon: Clock,
    title: "Availability",
    content: ["24/7 Support Available", "Always Here to Help"],
    accentClass: "border-[rgba(217,220,225,0.18)] bg-[#1C1D21] text-[#B4B7BE]",
    href: undefined,
  },
] as const;

const serviceOptions = [
  { value: "web-development", label: "Web Development" },
  { value: "app-development", label: "App Development" },
  { value: "plm-customizations", label: "PLM Customizations" },
  { value: "kpo-services", label: "KPO Services" },
  { value: "bpo-services", label: "BPO Services" },
  { value: "ai-services", label: "AI Services" },
  { value: "others", label: "Others" },

];

export default function Contact() {
  const { toast } = useToast();
  const reducedMotion = Boolean(useReducedMotion());
  
  const form = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      company: "",
      service: "",
      message: "",
    },
  });

  const contactMutation = useMutation({
    mutationFn: async (data: ContactFormData) => {
      return apiRequest("POST", "/api/contact", data);
    },
    onSuccess: () => {
      toast({
        title: "Message sent successfully!",
        description: "We'll get back to you soon.",
      });
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Failed to send message",
        description: error.message || "Please try again later.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ContactFormData) => {
    contactMutation.mutate(data);
  };

  return (
    <section id="contact" className="py-20 sm:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center mb-14 sm:mb-16"
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true, amount: 0.2 }}
        >
          <span className="inline-flex items-center rounded-full border border-[rgba(217,220,225,0.20)] bg-[#101114]/90 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-[#D9DCE1] mb-4">
            Contact Us
          </span>
          <h2 className="text-4xl lg:text-5xl font-bold tracking-tight text-[#F5F5F7] mb-4">
            Get in{" "}
            <span className="bg-[linear-gradient(135deg,#F5F5F7_0%,#D9DCE1_35%,#B4B7BE_65%,#71747C_100%)] bg-clip-text text-transparent">
              Touch
            </span>
          </h2>
          <p className="text-lg sm:text-xl text-[#B4B7BE] max-w-3xl mx-auto">
            Ready to transform your business? Let&apos;s discuss your project and create something amazing together.
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Contact Form */}
          <motion.div
            className="min-w-0"
            initial={reducedMotion ? false : { opacity: 0, x: -32 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            viewport={{ once: true, amount: 0.2 }}
          >
            <Contact01
              form={form}
              onSubmit={onSubmit}
              serviceOptions={serviceOptions}
              isPending={contactMutation.isPending}
            />
          </motion.div>

          {/* Interactive Liquid Glass Logo Reveal */}
          <motion.div
            className="w-full min-w-0 flex flex-col items-center justify-center py-4"
            initial={reducedMotion ? false : { opacity: 0, x: 32 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7 }}
            viewport={{ once: true, amount: 0.2 }}
          >
            <AlgonimationGlassReveal />
          </motion.div>
        </div>

        {/* Contact Information & Quick Call CTA */}
        <div className="mt-12 grid lg:grid-cols-3 gap-8 items-stretch">
          <motion.div
            className="lg:col-span-2 min-w-0"
            initial={reducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true, amount: 0.2 }}
          >
            <TiltedCard
              rotateAmplitude={9}
              scaleOnHover={1.02}
              glare={0.25}
              shadow={0.4}
              perspective={1100}
              floating={false}
              flipOnClick={false}
              showTooltip={false}
              gyroscope={false}
              className="border border-[rgba(217,220,225,0.20)] bg-[#101114]/92 backdrop-blur-md"
            >
              <div className="p-6 sm:p-8 select-text">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[rgba(217,220,225,0.16)] pb-4 mb-6">
                  <h3 className="text-2xl font-bold tracking-tight text-[#F5F5F7]">
                    Contact Information
                  </h3>
                  <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#D9DCE1]">
                    Direct Channels
                  </span>
                </div>

                <div className="grid sm:grid-cols-[1fr_1.35fr_1fr] gap-6">
                  {contactInfo.map((info) => {
                    const Icon = info.icon;
                    return (
                      <div key={info.title} className="flex items-start gap-3.5 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl border ${info.accentClass} flex items-center justify-center shrink-0`}
                          aria-hidden="true"
                        >
                          <Icon size={18} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="font-semibold text-[#F5F5F7] text-sm mb-1">
                            {info.title}
                          </h4>
                          {Array.isArray(info.content) ? (
                            info.content.map((line, i) => (
                              <p key={i} className="text-xs sm:text-sm text-[#B4B7BE] leading-relaxed">
                                {line}
                              </p>
                            ))
                          ) : info.href ? (
                            <a
                              href={info.href}
                              className="text-xs sm:text-sm text-[#D9DCE1] hover:text-[#F5F5F7] underline-offset-4 hover:underline transition-colors break-words focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9DCE1] rounded"
                            >
                              {info.content}
                            </a>
                          ) : (
                            <p className="text-xs sm:text-sm text-[#B4B7BE] leading-relaxed break-words">
                              {info.content}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </TiltedCard>
          </motion.div>

          <motion.div
            className="min-w-0"
            initial={reducedMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: reducedMotion ? 0 : 0.12 }}
            viewport={{ once: true, amount: 0.2 }}
          >
            <TiltedCard
              rotateAmplitude={6}
              scaleOnHover={1.015}
              glare={0.2}
              shadow={0.35}
              perspective={1100}
              floating={false}
              flipOnClick={false}
              showTooltip={false}
              gyroscope={false}
              className="relative overflow-hidden border border-[rgba(217,220,225,0.22)] bg-[#101114]/95 backdrop-blur-md"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-2xl bg-[linear-gradient(135deg,rgba(217,220,225,0.08)_0%,rgba(28,29,33,0.45)_50%,rgba(16,17,20,0.8)_100%)]"
              />
              <div className="relative z-10 p-6 sm:p-8 flex flex-col justify-between h-full">
                <div>
                  <span className="inline-flex items-center rounded-full border border-[rgba(217,220,225,0.22)] bg-[#1C1D21] px-3 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#D9DCE1] mb-3">
                    Quick Consultation
                  </span>
                  <h3 className="text-2xl font-bold text-[#F5F5F7] mb-3">Ready to Start?</h3>
                  <p className="mb-6 text-[#B4B7BE] text-sm leading-relaxed">
                    Let&apos;s discuss your project and explore how we can help you achieve your goals.
                  </p>
                </div>
                <div>
                  <GlowButtonLink
                    href="tel:7976204815"
                    trigger="always"
                    className="font-semibold"
                  >
                    <Phone size={20} />
                    Call Now
                  </GlowButtonLink>
                </div>
              </div>
            </TiltedCard>
          </motion.div>
        </div>
        {/* World Clock */}
        <motion.div
          className="mt-8"
          initial={reducedMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: reducedMotion ? 0 : 0.1 }}
          viewport={{ once: true, amount: 0.1 }}
        >
          <div className="flex items-center gap-3 mb-5">
            <h3 className="text-base font-semibold text-[#F5F5F7]">Global Offices</h3>
            <span className="text-xs font-medium uppercase tracking-[0.12em] text-[#71747C]">Live Time</span>
          </div>
          <WorldClock />
        </motion.div>
      </div>
    </section>
  );
}