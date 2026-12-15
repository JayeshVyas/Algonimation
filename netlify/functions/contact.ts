import { Handler } from '@netlify/functions';
import { Resend } from 'resend';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export const handler: Handler = async (event) => {
  // Handle CORS
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Content-Type': 'application/json',
  };

  // Handle OPTIONS request for CORS
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: '',
    };
  }

  // Only allow POST
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  try {
    const data = JSON.parse(event.body || '{}');
    
    // Basic validation
    if (!data.firstName || !data.lastName || !data.email || !data.message) {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ 
          success: false, 
          message: 'Missing required fields' 
        }),
      };
    }

    // Email content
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
    
    console.log("📧 NEW CONTACT SUBMISSION:");
    console.log("=" .repeat(50));
    console.log(emailContent);
    console.log("=" .repeat(50));

    // Send email via Resend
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
        // Don't fail the request if email fails
      }
    } else {
      console.log("⚠️  Resend API key not configured. Email not sent.");
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({ 
        success: true, 
        message: 'Message sent successfully!' 
      }),
    };
  } catch (error) {
    console.error('Contact form error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ 
        success: false, 
        message: 'Failed to send message. Please try again.' 
      }),
    };
  }
};
