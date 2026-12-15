import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertContactSubmissionSchema } from "@shared/schema";
import { z } from "zod";
import { Resend } from "resend";

// Initialize Resend
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export async function registerRoutes(app: Express): Promise<Server> {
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
