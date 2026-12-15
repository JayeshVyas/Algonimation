import { ArrowRight, Clock, Mail, Send, ShieldCheck } from "lucide-react";
import type { UseFormReturn } from "react-hook-form";
import { GlowButton } from "@/components/ui/glow-button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { cn } from "@/lib/utils";
import type { InsertContactSubmission } from "@shared/schema";

export type ContactFormValues = InsertContactSubmission;

export interface ServiceOption {
  value: string;
  label: string;
}

export interface Contact01Props {
  form: UseFormReturn<ContactFormValues>;
  onSubmit: (data: ContactFormValues) => void;
  serviceOptions: readonly ServiceOption[];
  isPending?: boolean;
  className?: string;
}

const fieldControlClass =
  "h-11 rounded-lg border-[rgba(217,220,225,0.18)] bg-[#1C1D21]/90 text-sm text-[#F5F5F7] placeholder:text-[#71747C] focus-visible:border-[#D9DCE1] focus-visible:ring-2 focus-visible:ring-[#D9DCE1]/25 focus-visible:ring-offset-0";

export default function Contact01({
  form,
  onSubmit,
  serviceOptions,
  isPending = false,
  className,
}: Contact01Props) {
  return (
    <div
      className={cn(
        "min-w-0 rounded-2xl border border-[rgba(217,220,225,0.20)] bg-[#101114]/95 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.65)] backdrop-blur-md sm:p-8",
        className
      )}
    >
      <div className="mb-6 flex items-center gap-3.5 border-b border-[rgba(217,220,225,0.16)] pb-5">
        <span className="grid size-10 shrink-0 place-items-center rounded-full border border-[rgba(217,220,225,0.20)] bg-[#1C1D21] text-[#F5F5F7]">
          <Mail className="size-4 text-[#D9DCE1]" />
        </span>
        <div className="min-w-0">
          <h3 className="text-lg font-semibold tracking-tight text-[#F5F5F7]">
            Send us a message
          </h3>
          <p className="text-xs sm:text-sm text-[#B4B7BE]">
            Drop us a note and we&apos;ll get back within one business day.
          </p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="firstName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-[#f5f5f7]">First Name</FormLabel>
                  <FormControl>
                    <Input placeholder="John" className={fieldControlClass} {...field} />
                  </FormControl>
                  <FormMessage className="text-rose-400" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="lastName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-[#f5f5f7]">Last Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Doe" className={fieldControlClass} {...field} />
                  </FormControl>
                  <FormMessage className="text-rose-400" />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-[#f5f5f7]">Email Address</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="john@example.com"
                    className={fieldControlClass}
                    {...field}
                  />
                </FormControl>
                <FormMessage className="text-rose-400" />
              </FormItem>
            )}
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-[#f5f5f7]">Phone Number</FormLabel>
                  <FormControl>
                    <Input
                      type="tel"
                      placeholder="+1 (555) 123-4567"
                      className={fieldControlClass}
                      {...field}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage className="text-rose-400" />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="company"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-[#f5f5f7]">Company</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Your Company"
                      className={fieldControlClass}
                      {...field}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage className="text-rose-400" />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="service"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-[#f5f5f7]">Service Interest</FormLabel>
                <Select onValueChange={field.onChange} value={field.value || ""}>
                  <FormControl>
                    <SelectTrigger className="h-11 rounded-lg border-[rgba(217,220,225,0.18)] bg-[#1C1D21]/90 text-sm text-[#F5F5F7] data-[placeholder]:text-[#71747C] focus:border-[#D9DCE1] focus:ring-2 focus:ring-[#D9DCE1]/25 focus:ring-offset-0">
                      <SelectValue placeholder="Select a service" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent className="border-[rgba(217,220,225,0.20)] bg-[#101114] text-[#F5F5F7]">
                    {serviceOptions.map((option) => (
                      <SelectItem
                        key={option.value}
                        value={option.value}
                        className="focus:bg-[#1C1D21] focus:text-[#F5F5F7]"
                      >
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage className="text-rose-400" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="message"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-[#F5F5F7]">Message</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Tell us about your project..."
                    rows={4}
                    className="rounded-lg border-[rgba(217,220,225,0.18)] bg-[#1C1D21]/90 px-3 py-2 text-sm text-[#F5F5F7] placeholder:text-[#71747C] focus-visible:border-[#D9DCE1] focus-visible:ring-2 focus-visible:ring-[#D9DCE1]/25 focus-visible:ring-offset-0"
                    {...field}
                  />
                </FormControl>
                <FormMessage className="text-rose-400" />
              </FormItem>
            )}
          />

          <GlowButton
            type="submit"
            trigger="always"
            className="mt-1 w-full font-semibold"
            disabled={isPending}
          >
            <Send className="size-4" />
            <span>{isPending ? "Sending..." : "Send Message"}</span>
            {!isPending && <ArrowRight className="size-4" />}
          </GlowButton>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(217,220,225,0.16)] pt-4 text-xs text-[#B4B7BE]">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5 text-[#B4B7BE]" />
              Replies in &lt; 24h, business days
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="size-3.5 text-emerald-500" />
              We never share your message
            </span>
          </div>
        </form>
      </Form>
    </div>
  );
}
