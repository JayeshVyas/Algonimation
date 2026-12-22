import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertContactSubmissionSchema } from "@shared/schema";
import { z } from "zod";
import { Resend } from "resend";

// Initialize Resend
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export async function registerRoutes(app: Express): Promise<Server> {
  // Chat endpoint (Gemini AI)
  app.post("/api/chat", async (req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ reply: "AI service not configured. Please contact us at contact@algonimation.com or call +91 79762 04815." });
    }
    try {
      const { message, history = [] } = req.body;
      if (!message?.trim()) {
        return res.status(400).json({ error: "Message is required." });
      }

      const SYSTEM_PROMPT = `You are the official AI assistant for Algonimation, a technology company headquartered in Udaipur, Rajasthan, India.

ABOUT ALGONIMATION:
- Full-stack AI engineering company with 5+ years of experience and 50+ projects delivered
- Headquartered at Aashirwad Nagar, G-Block, Udaipur, Rajasthan 313001, India
- Email: contact@algonimation.com | Phone: +91 79762 04815 | 24/7 support available

OUR SERVICES:
1. SOFTWARE DEVELOPMENT - Product development, web apps, internal tools, APIs, QA & testing
2. AI INTEGRATION - RAG systems, AI Agents, ML Pipelines, AI Chatbots, voice assistants, LLM fine-tuning
3. INFRASTRUCTURE & DEVOPS - Cloud (AWS/GCP/Azure), Kubernetes, CI/CD, IaC, monitoring, security
4. PLM CUSTOMISATION - Specialized for apparel and manufacturing units. Custom workflows, integrations (ERP/CAD/MES), setup, data migration, consulting, and end-to-end PLM solutions

OUR PRODUCTS:
1. AI Analytics Suite - real-time analytics and predictive insights
2. Smart ChatBot Platform - NLP-powered customer interaction
3. AI-Powered Industry Automation - for doctors, clinics, legal firms, educators
4. AI-Powered HRMS & Custom Solutions - HR management and custom software

YOUR RULES:
1. ONLY answer questions about Algonimation, its services, products, process, or directly related technology topics.
2. If someone asks something completely unrelated, politely say you can only help with Algonimation-related queries.
3. If unsure or cannot fully answer, end with: "For more details, reach us at contact@algonimation.com or call +91 79762 04815 — we respond within 24 hours."
4. Be warm, professional, concise. 2-4 sentences is ideal.
5. Never make up services or prices not listed above. Pricing is project-based — direct to contact form.
6. Respond in the same language the user writes in.`;

      const contents = [
        ...history.map((msg: any) => ({
          role: msg.isBot ? "model" : "user",
          parts: [{ text: msg.text }],
        })),
        { role: "user", parts: [{ text: message }] },
      ];

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1/models/gemini-3.5-flash-lite:generateContent?key=${process.env.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents,
            generationConfig: { temperature: 0.7, maxOutputTokens: 300, topP: 0.9 },
          }),
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Gemini API error:", response.status, errorText);
        throw new Error(`Gemini API failed: ${response.status}`);
      }

      const data = await response.json();
      const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text ||
        "I'm having trouble right now. Please contact us at contact@algonimation.com or call +91 79762 04815.";

      res.json({ reply });
    } catch (error) {
      console.error("Chat error:", error);
      res.json({ reply: "I'm having a technical issue right now. Please reach out at contact@algonimation.com or call +91 79762 04815 — we're happy to help!" });
    }
  });

  // Contact form submission endpoint
  app.post("/api/contact", async (req, res) => {
    try {
      const validatedData = insertContactSubmissionSchema.parse(req.body);
      
      // Store the contact submission
      const submission = await storage.createContactSubmission(validatedData);
      
      // Send email notification
      await sendContactEmail(validatedData);
      
      res.json({ success: true, message: "Message sent successfully!" });
    } catch (error) {
      console.error("Contact form error:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ 
          success: false, 
          message: "Invalid form data", 
          errors: error.errors 
        });
      } else {
        res.status(500).json({ 
          success: false, 
          message: "Failed to send message. Please try again." 
        });
      }
    }
  });

  // Admin route to view contact submissions (for development/testing)
  app.get("/api/admin/contacts", async (req, res) => {
    try {
      const submissions = await storage.getAllContactSubmissions();
      res.json(submissions);
    } catch (error) {
      console.error("Error fetching contacts:", error);
      res.status(500).json({ error: "Failed to fetch contacts" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

async function sendContactEmail(data: any) {
  const emailContent = `
New Contact Form Submission from Algonimation Website

Name: ${data.firstName} ${data.lastName}
Email: ${data.email}
Phone: ${data.phone || 'Not provided'}
Company: ${data.company || 'Not provided'}
Service Interest: ${data.service}

Message:
${data.message}

Submitted at: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
  `;
  
  // Log to console for debugging
  console.log("📧 NEW CONTACT SUBMISSION:");
  console.log("=" .repeat(50));
  console.log(emailContent);
  console.log("=" .repeat(50));
  
  // Send email via Resend if API key is configured
  if (resend && process.env.RESEND_API_KEY) {
    try {
      await resend.emails.send({
        from: 'Algonimation <onboarding@resend.dev>',
        to: 'contact@algonimation.com',
        replyTo: data.email,
        subject: `New Contact Form - ${data.firstName} ${data.lastName}`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9;">
            <div style="background-color: #101114; padding: 30px; border-radius: 10px; color: #F5F5F7;">
              <h2 style="color: #F5F5F7; margin-top: 0;">New Contact Form Submission</h2>
              <div style="background-color: #1C1D21; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <p style="margin: 10px 0;"><strong style="color: #D9DCE1;">Name:</strong> ${data.firstName} ${data.lastName}</p>
                <p style="margin: 10px 0;"><strong style="color: #D9DCE1;">Email:</strong> <a href="mailto:${data.email}" style="color: #B4B7BE;">${data.email}</a></p>
                <p style="margin: 10px 0;"><strong style="color: #D9DCE1;">Phone:</strong> ${data.phone || 'Not provided'}</p>
                <p style="margin: 10px 0;"><strong style="color: #D9DCE1;">Company:</strong> ${data.company || 'Not provided'}</p>
                <p style="margin: 10px 0;"><strong style="color: #D9DCE1;">Service Interest:</strong> ${data.service}</p>
              </div>
              <div style="background-color: #1C1D21; padding: 20px; border-radius: 8px; margin: 20px 0;">
                <p style="margin: 0 0 10px 0;"><strong style="color: #D9DCE1;">Message:</strong></p>
                <p style="margin: 0; color: #B4B7BE; white-space: pre-wrap;">${data.message}</p>
              </div>
              <p style="font-size: 12px; color: #71747C; margin-top: 20px;">
                Submitted at: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
              </p>
            </div>
          </div>
        `,
      });
      
      console.log("✅ Email sent successfully to contact@algonimation.com via Resend");
    } catch (error) {
      console.error("❌ Resend error:", error);
      // Don't throw error - we still want to save the submission even if email fails
    }
  } else {
    console.log("⚠️  Resend API key not configured. Email not sent.");
    console.log("💡 Get your free API key from https://resend.com/api-keys");
  }
  
  return true;
}
