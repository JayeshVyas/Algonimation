import { motion } from "framer-motion";
import { MapPin, Mail, Clock, Phone } from "lucide-react";
import { GlowButtonLink } from "@/components/ui/glow-button";
import Contact01 from "@/components/ui/contact-01";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertContactSubmissionSchema } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import AlgonimationBusinessCard from "@/components/AlgonimationBusinessCard";

const contactFormSchema = insertContactSubmissionSchema.extend({
  email: z.string().email("Please enter a valid email address"),
});

type ContactFormData = z.infer<typeof contactFormSchema>;

const contactInfo = [
  {
    icon: MapPin,
    title: "Address",
    content: "44-47 A, Aashirwad Nagar, Udaipur, India",
    gradient: "from-indigo-500 to-purple-600",
  },
  {
    icon: Mail,
    title: "Email",
    content: "contact@algonimation.com",
    gradient: "from-emerald-500 to-teal-600",
  },
  {
    icon: Clock,
    title: "Availability",
    content: ["24/7 Support Available", "Always Here to Help"],
    gradient: "from-amber-500 to-orange-600",
  },
];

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
    <section id="contact" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl lg:text-5xl font-bold text-white mb-4">
            Get in <span className="gradient-text">Touch</span>
          </h2>
          <p className="text-xl text-slate-300 max-w-3xl mx-auto">
            Ready to transform your business? Let's discuss your project and create something amazing together.
          </p>
        </motion.div>
        
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Contact Form */}
          <motion.div
            className="min-w-0"
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <Contact01
              form={form}
              onSubmit={onSubmit}
              serviceOptions={serviceOptions}
              isPending={contactMutation.isPending}
            />
          </motion.div>
          
          {/* Interactive Reflective Business Card */}
          <motion.div
            className="w-full min-w-0 flex flex-col items-center justify-center py-4"
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <AlgonimationBusinessCard />
          </motion.div>
        </div>

        {/* Preserved Contact Information & Quick Call CTA */}
        <div className="mt-12 grid lg:grid-cols-3 gap-8 items-stretch">
          <motion.div
            className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-lg"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            viewport={{ once: true }}
          >
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Contact Information</h3>
            <div className="grid sm:grid-cols-3 gap-6">
              {contactInfo.map((info, index) => (
                <motion.div
                  key={info.title}
                  className="flex items-start space-x-3"
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  viewport={{ once: true }}
                >
                  <div className={`w-11 h-11 bg-gradient-to-br ${info.gradient} rounded-xl flex items-center justify-center flex-shrink-0`}>
                    <info.icon size={18} className="text-white" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-semibold text-gray-900">{info.title}</h4>
                    {Array.isArray(info.content) ? (
                      info.content.map((line, i) => (
                        <p key={i} className="text-sm text-gray-600">{line}</p>
                      ))
                    ) : (
                      <p className="text-sm text-gray-600 break-words">{info.content}</p>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            className="bg-gradient-to-br from-indigo-500 to-purple-600 p-8 rounded-2xl text-white shadow-lg flex flex-col justify-between"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            viewport={{ once: true }}
          >
            <div>
              <h3 className="text-2xl font-bold mb-3">Ready to Start?</h3>
              <p className="mb-6 opacity-90 text-sm leading-relaxed">
                Let&apos;s discuss your project and explore how we can help you achieve your goals.
              </p>
            </div>
            <div>
              <GlowButtonLink
                href="tel:7976204815"
                trigger="hover"
                className="font-semibold"
              >
                <Phone size={20} />
                Call Now
              </GlowButtonLink>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}