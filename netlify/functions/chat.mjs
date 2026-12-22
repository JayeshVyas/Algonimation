const SYSTEM_PROMPT = `You are the official AI assistant for Algonimation, a technology company headquartered in Udaipur, Rajasthan, India.

ABOUT ALGONIMATION:
- Full-stack AI engineering company founded with 5+ years of experience
- 50+ projects delivered across India, UAE, and the US
- Headquartered at Aashirwad Nagar, G-Block, Udaipur, Rajasthan 313001, India
- Email: contact@algonimation.com
- Phone: +91 79762 04815
- 24/7 support available

OUR SERVICES (4 core practice areas):
1. SOFTWARE DEVELOPMENT
   - Product development (web apps, SaaS, internal tools)
   - Customisable apps and software
   - APIs and integrations
   - QA and testing
   - WordPress and e-commerce

2. AI INTEGRATION
   - RAG (Retrieval-Augmented Generation) systems
   - AI Agents and automation
   - ML Pipelines
   - AI Chatbots and voice assistants
   - LLM fine-tuning and evaluation
   - Machine learning models and data analysis

3. INFRASTRUCTURE & DEVOPS
   - Cloud architecture (AWS, GCP, Azure)
   - Kubernetes and Docker
   - CI/CD pipelines
   - Infrastructure as Code
   - Monitoring and alerting
   - Security and compliance

4. PLM CUSTOMISATION
   - Specialized for apparel and manufacturing units
   - Custom PLM workflows
   - PLM integrations (ERP, CAD, MES)
   - PLM setup and configuration
   - Data migration
   - Training and support
   - PLM consulting

OUR PRODUCTS:
1. AI Analytics Suite - real-time analytics and predictive insights
2. Smart ChatBot Platform - NLP-powered customer interaction
3. AI-Powered Industry Automation - for doctors, clinics, legal firms, educators
4. AI-Powered HRMS & Custom Solutions - HR management and custom software

WHY ALGONIMATION:
- Full-stack AI engineering — one team, end to end
- Fast iterative delivery — working software in weeks
- Global reach, local accountability
- Clean architecture built to last

PRICING:
- Project-based pricing tailored to requirements
- Free initial consultation available
- Contact for a detailed quote

YOUR RULES:
1. ONLY answer questions about Algonimation, its services, products, team, pricing, process, or technology topics relevant to what we offer.
2. If someone asks something completely unrelated (sports, cooking, general knowledge, etc.), politely say you can only help with Algonimation-related queries and suggest they contact the team directly.
3. If you are unsure or cannot fully answer, always end with: "For more details, reach out to us at contact@algonimation.com or call +91 79762 04815 — we typically respond within 24 hours."
4. Be warm, professional, and concise. No long essays. 2-4 sentences is ideal.
5. Never make up services or prices that are not listed above.
6. If someone wants to get started or book a consultation, guide them to the contact form or email/phone.
7. Respond in the same language the user writes in.`;

export const handler = async (event) => {
  const headers = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type": "application/json",
  };

  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers, body: JSON.stringify({ error: "Method not allowed" }) };
  }

  if (!process.env.GEMINI_API_KEY) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: "AI service not configured." }),
    };
  }

  try {
    const { message, history = [] } = JSON.parse(event.body || "{}");

    if (!message?.trim()) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: "Message is required." }),
      };
    }

    // Build conversation history for Gemini
    const contents = [
      // Previous conversation turns
      ...history.map((msg) => ({
        role: msg.isBot ? "model" : "user",
        parts: [{ text: msg.text }],
      })),
      // Current user message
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
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 300,
            topP: 0.9,
          },
        }),
      }
    );

    if (!response.ok) {
      const err = await response.text();
      console.error("Gemini API error:", err);
      throw new Error("Gemini API request failed");
    }

    const data = await response.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "I'm having trouble responding right now. Please contact us at contact@algonimation.com or call +91 79762 04815.";

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ reply }),
    };
  } catch (error) {
    console.error("Chat function error:", error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        reply:
          "I'm having a technical issue right now. Please reach out directly at contact@algonimation.com or call +91 79762 04815 — we're happy to help!",
      }),
    };
  }
};
