import { Hono } from 'hono'
import { cors } from 'hono/cors'

type Bindings = {
  DB: D1Database;
}

// =========================================================
// Company constants
// =========================================================
const COMPANY = {
  name: 'Mahraj Tents and Metal Works Industries LLC',
  shortName: 'Mahraj Industries',
  address: '2203 B2B Office Tower, Marasi Drive, Business Bay, Dubai',
  poBox: 'P.O. Box: 390667, Dubai, UAE',
  phone1: '+971 54 542 4920',
  phone2: '+971 52 219 2226',
  email: 'sales@mahrajindustries.com',
  website: 'www.mahrajindustries.com',
  mapUrl: 'https://maps.app.goo.gl/HeCajvU1JCDNoNNH9',
  facebookUrl: 'https://www.facebook.com/profile.php?id=61578032726877',
  whatsappUrl: 'https://wa.me/971545424920',
  brochureUrl: '/wp-content/uploads/2025/10/Mahraj-Industries_llc.pdf',
  logoUrl: '/wp-content/uploads/2025/10/new-logo.png',
  logoIcon: '/wp-content/uploads/2025/10/logo-100x100.png',
  logoLarge: '/wp-content/uploads/2025/10/logo-300x300.png',
  ogImage: '/wp-content/uploads/2025/10/LOGO-INDUSTRIES.png',
};

const TERMS_AND_CONDITIONS = `
<div style="margin-top:24px;padding:20px 24px;background:linear-gradient(135deg,#fffbf0,#fff8f0);border:1px solid #f0d8a8;border-radius:12px;">
  <h4 style="font-size:14px;font-weight:700;color:#92400e;margin-bottom:12px;display:flex;align-items:center;gap:8px;">&#128221; Terms &amp; Conditions &ndash; ${COMPANY.shortName}</h4>
  <ol style="padding-left:20px;font-size:12px;color:#78350f;line-height:1.8;margin:0;">
    <li>All bookings are subject to final price confirmation by ${COMPANY.shortName}.</li>
    <li>Final approval is granted only after price confirmation, client agreement, and payment receipt.</li>
    <li>Work, delivery, and installation will be scheduled after payment confirmation.</li>
    <li>All services and materials are subject to availability at the time of confirmation.</li>
    <li>Delivery timelines will be shared after final approval and may vary based on project scope.</li>
    <li>All payments made after order confirmation are non-refundable.</li>
    <li>Client is responsible for site readiness and access.</li>
    <li>${COMPANY.shortName} is not liable for delays due to external factors (weather, authority approvals, etc.).</li>
  </ol>
</div>`;

// =========================================================
// Helper: Get notification email from DB settings, fallback to COMPANY.email
// =========================================================
async function getNotificationEmail(db: D1Database): Promise<string> {
  try {
    const row = await db.prepare(`SELECT value FROM site_settings WHERE key = 'notification_email'`).first() as any;
    return row?.value || COMPANY.email;
  } catch {
    return COMPANY.email;
  }
}

// =========================================================
// Email sending helper – contact form
// =========================================================
async function sendContactEmail(data: { name: string; email: string; inquiry: string; message: string }, toEmail: string) {
  const dateStr = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,Helvetica,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:24px 0;"><tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1);">
  <tr><td style="background:linear-gradient(135deg,#1a1a2e,#0f3460);padding:30px 40px;text-align:center;">
    <img src="https://mahrajindustries.com${COMPANY.logoUrl}" alt="${COMPANY.shortName}" style="height:50px;margin-bottom:12px;" />
    <h1 style="color:#fff;font-size:22px;margin:0 0 6px;">New Contact Form Submission</h1>
    <p style="color:#94a3b8;font-size:14px;margin:0;">${dateStr}</p>
  </td></tr>
  <tr><td style="background:#ea5501;padding:14px 40px;text-align:center;">
    <p style="color:#fff;font-size:14px;font-weight:700;margin:0;">&#128233; A visitor has sent a message via the Contact form</p>
  </td></tr>
  <tr><td style="padding:32px 40px;">
    <h3 style="color:#1a1a2e;font-size:16px;margin:0 0 16px;padding-bottom:8px;border-bottom:2px solid #f0f0f0;">&#128100; Sender Details</h3>
    <table width="100%" cellpadding="8" cellspacing="0" style="margin-bottom:24px;font-size:14px;">
      <tr style="background:#f8f9fa;"><td style="font-weight:600;color:#555;width:35%;padding:12px 16px;border:1px solid #e5e7eb;">Full Name</td><td style="padding:12px 16px;border:1px solid #e5e7eb;color:#1a1a2e;font-weight:600;">${data.name}</td></tr>
      <tr><td style="font-weight:600;color:#555;padding:12px 16px;border:1px solid #e5e7eb;">Email</td><td style="padding:12px 16px;border:1px solid #e5e7eb;"><a href="mailto:${data.email}" style="color:#ea5501;text-decoration:none;">${data.email}</a></td></tr>
      <tr style="background:#f8f9fa;"><td style="font-weight:600;color:#555;padding:12px 16px;border:1px solid #e5e7eb;">Inquiry Subject</td><td style="padding:12px 16px;border:1px solid #e5e7eb;">${data.inquiry || 'General Inquiry'}</td></tr>
    </table>
    <h3 style="color:#1a1a2e;font-size:16px;margin:0 0 12px;padding-bottom:8px;border-bottom:2px solid #f0f0f0;">&#128172; Message</h3>
    <div style="background:#f8f9fa;border:1px solid #e5e7eb;border-radius:8px;padding:20px;margin-bottom:24px;">
      <p style="font-size:14px;line-height:1.8;color:#333;margin:0;white-space:pre-wrap;">${data.message}</p>
    </div>
    <table width="100%" cellpadding="0" cellspacing="0"><tr>
      <td align="center" style="padding:8px;"><a href="mailto:${data.email}" style="display:inline-block;background:#ea5501;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:700;font-size:14px;">&#9993; Reply to ${data.name}</a></td>
      <td align="center" style="padding:8px;"><a href="tel:${data.email}" style="display:inline-block;background:#1a1a2e;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:700;font-size:14px;">&#128222; Call Customer</a></td>
    </tr></table>
  </td></tr>
  <tr><td style="background:#1a1a2e;padding:24px 40px;text-align:center;">
    <p style="color:#94a3b8;font-size:12px;margin:0 0 4px;">${COMPANY.name}</p>
    <p style="color:#64748b;font-size:11px;margin:0;">${COMPANY.phone1} | ${COMPANY.email}</p>
  </td></tr>
</table></td></tr></table></body></html>`;

  try {
    const res = await fetch('https://api.mailchannels.net/tx/v1/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: toEmail, name: COMPANY.shortName }] }],
        from: { email: 'noreply@mahrajindustries.com', name: 'Mahraj Contact Form' },
        subject: `[CONTACT] ${data.inquiry || 'General Inquiry'} | ${data.name}`,
        content: [{ type: 'text/html', value: html }],
      }),
    });
    console.log('Contact email status:', res.status);
    return res.ok;
  } catch (e) {
    console.error('Contact email error:', e);
    return false;
  }
}

// =========================================================
// Email sending helper – booking (with PDF-style slip)
// =========================================================
async function sendBookingEmail(booking: any, _product: any, toEmail?: string) {
  const bookingDate = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  
  const emailHtml = `<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background:#f5f5f5;font-family:Arial,Helvetica,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f5f5;padding:24px 0;">
<tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1);">
  <!-- Header -->
  <tr><td style="background:linear-gradient(135deg,#1a1a2e,#0f3460);padding:30px 40px;text-align:center;">
    <img src="https://mahrajindustries.com${COMPANY.logoUrl}" alt="${COMPANY.shortName}" style="height:50px;margin-bottom:12px;" />
    <h1 style="color:#ffffff;font-size:22px;margin:0 0 6px;">New Booking Received!</h1>
    <p style="color:#94a3b8;font-size:14px;margin:0;">Booking Reference: <strong style="color:#ea5501;">${booking.booking_ref}</strong></p>
  </td></tr>
  
  <!-- Alert Banner -->
  <tr><td style="background:#ea5501;padding:14px 40px;text-align:center;">
    <p style="color:#ffffff;font-size:14px;font-weight:700;margin:0;">&#128680; ACTION REQUIRED: Contact the customer within 30 minutes</p>
  </td></tr>
  
  <!-- Body -->
  <tr><td style="padding:32px 40px;">
    <!-- Product Info -->
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
      <tr>
        <td style="background:#fff8f5;border:2px solid #fed7aa;border-radius:10px;padding:20px;">
          <h3 style="color:#ea5501;font-size:16px;margin:0 0 8px;">&#128230; Product/Service Booked</h3>
          <p style="font-size:18px;font-weight:700;color:#1a1a2e;margin:0;">${booking.product_name || 'General Inquiry'}</p>
        </td>
      </tr>
    </table>
    
    <!-- Customer Details -->
    <h3 style="color:#1a1a2e;font-size:16px;margin:0 0 16px;padding-bottom:8px;border-bottom:2px solid #f0f0f0;">&#128100; Customer Details</h3>
    <table width="100%" cellpadding="8" cellspacing="0" style="margin-bottom:24px;font-size:14px;">
      <tr style="background:#f8f9fa;"><td style="font-weight:600;color:#555;width:40%;padding:12px 16px;border:1px solid #e5e7eb;">Full Name</td><td style="padding:12px 16px;border:1px solid #e5e7eb;color:#1a1a2e;font-weight:600;">${booking.contact_name}</td></tr>
      <tr><td style="font-weight:600;color:#555;padding:12px 16px;border:1px solid #e5e7eb;">Email</td><td style="padding:12px 16px;border:1px solid #e5e7eb;"><a href="mailto:${booking.contact_email}" style="color:#ea5501;text-decoration:none;">${booking.contact_email}</a></td></tr>
      <tr style="background:#f8f9fa;"><td style="font-weight:600;color:#555;padding:12px 16px;border:1px solid #e5e7eb;">Phone</td><td style="padding:12px 16px;border:1px solid #e5e7eb;"><a href="tel:${booking.contact_phone}" style="color:#ea5501;text-decoration:none;">${booking.contact_phone}</a></td></tr>
      <tr><td style="font-weight:600;color:#555;padding:12px 16px;border:1px solid #e5e7eb;">Client Type</td><td style="padding:12px 16px;border:1px solid #e5e7eb;">${booking.client_type === 'company' ? 'Company' : 'Individual'}</td></tr>
      <tr style="background:#f8f9fa;"><td style="font-weight:600;color:#555;padding:12px 16px;border:1px solid #e5e7eb;">Company Name</td><td style="padding:12px 16px;border:1px solid #e5e7eb;">${booking.company_name || 'N/A'}</td></tr>
    </table>
    
    <!-- Event Details -->
    <h3 style="color:#1a1a2e;font-size:16px;margin:0 0 16px;padding-bottom:8px;border-bottom:2px solid #f0f0f0;">&#128197; Event Details</h3>
    <table width="100%" cellpadding="8" cellspacing="0" style="margin-bottom:24px;font-size:14px;">
      <tr style="background:#f8f9fa;"><td style="font-weight:600;color:#555;width:40%;padding:12px 16px;border:1px solid #e5e7eb;">Event Location</td><td style="padding:12px 16px;border:1px solid #e5e7eb;">${booking.location || 'To be confirmed'}</td></tr>
      <tr><td style="font-weight:600;color:#555;padding:12px 16px;border:1px solid #e5e7eb;">Event Date</td><td style="padding:12px 16px;border:1px solid #e5e7eb;">${booking.event_date || 'To be confirmed'}</td></tr>
      <tr style="background:#f8f9fa;"><td style="font-weight:600;color:#555;padding:12px 16px;border:1px solid #e5e7eb;">Additional Notes</td><td style="padding:12px 16px;border:1px solid #e5e7eb;">${booking.notes || 'None'}</td></tr>
      <tr><td style="font-weight:600;color:#555;padding:12px 16px;border:1px solid #e5e7eb;">Booking Date</td><td style="padding:12px 16px;border:1px solid #e5e7eb;">${bookingDate}</td></tr>
    </table>
    
    <!-- Quick Actions -->
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
      <tr>
        <td align="center" style="padding:8px;">
          <a href="https://wa.me/${booking.contact_phone.replace(/[^0-9]/g,'')}" style="display:inline-block;background:#25d366;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:700;font-size:14px;">&#128172; WhatsApp Customer</a>
        </td>
        <td align="center" style="padding:8px;">
          <a href="tel:${booking.contact_phone}" style="display:inline-block;background:#ea5501;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:700;font-size:14px;">&#128222; Call Customer</a>
        </td>
        <td align="center" style="padding:8px;">
          <a href="mailto:${booking.contact_email}" style="display:inline-block;background:#1a1a2e;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:700;font-size:14px;">&#9993; Email Customer</a>
        </td>
      </tr>
    </table>
  </td></tr>
  
  <!-- Footer -->
  <tr><td style="background:#1a1a2e;padding:24px 40px;text-align:center;">
    <p style="color:#94a3b8;font-size:12px;margin:0 0 4px;">${COMPANY.name}</p>
    <p style="color:#64748b;font-size:11px;margin:0 0 4px;">${COMPANY.address}</p>
    <p style="color:#64748b;font-size:11px;margin:0;">${COMPANY.phone1} | ${COMPANY.email}</p>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

  // Generate PDF Slip HTML as attachment
  const slipHtml = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Booking Slip - ${booking.booking_ref}</title>
<style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:Arial,sans-serif;padding:40px;max-width:700px;margin:0 auto;color:#333}
.slip-header{text-align:center;border-bottom:3px solid #ea5501;padding-bottom:20px;margin-bottom:24px}
.slip-header h1{font-size:1.3rem;color:#1a1a2e}.slip-header p{font-size:12px;color:#888}
.slip-ref{text-align:center;background:#fff8f5;padding:16px;border-radius:8px;margin-bottom:24px;border:2px solid #ea5501}
.slip-ref h2{color:#ea5501;font-size:1.1rem}
.slip-table{width:100%;border-collapse:collapse;margin-bottom:24px}
.slip-table th,.slip-table td{padding:10px 14px;border:1px solid #e0e0e0;font-size:13px;text-align:left}
.slip-table th{background:#f8f9fa;font-weight:600;width:35%}
.slip-notice{background:#fff8f0;border:2px solid #f59e0b;border-radius:8px;padding:16px;text-align:center;margin-bottom:24px}
.slip-notice p{font-size:14px;color:#92400e;font-weight:600}
.slip-terms{margin:24px 0;padding:16px;background:#fffbf0;border:1px solid #f0d8a8;border-radius:8px}
.slip-terms h4{font-size:13px;color:#92400e;margin-bottom:10px}
.slip-terms ol{padding-left:20px;font-size:11px;color:#78350f;line-height:1.7}
.slip-footer{text-align:center;font-size:11px;color:#999;border-top:1px solid #eee;padding-top:16px}
</style></head><body>
<div class="slip-header">
<h1>${COMPANY.name}</h1>
<p>${COMPANY.address}</p>
<p>${COMPANY.poBox} | ${COMPANY.phone1} | ${COMPANY.email}</p>
</div>
<div class="slip-ref"><h2>Booking Reference: ${booking.booking_ref}</h2><p style="font-size:12px;color:#888;margin-top:4px">${bookingDate}</p></div>
<table class="slip-table">
<tr><th>Service / Product</th><td>${booking.product_name || 'General Inquiry'}</td></tr>
<tr><th>Customer Name</th><td>${booking.contact_name}</td></tr>
<tr><th>Contact Number</th><td>${booking.contact_phone}</td></tr>
<tr><th>Email</th><td>${booking.contact_email}</td></tr>
<tr><th>Client Type</th><td>${booking.client_type === 'company' ? 'Company' : 'Individual'}</td></tr>
<tr><th>Company Name</th><td>${booking.company_name || 'N/A'}</td></tr>
<tr><th>Event Location</th><td>${booking.location || 'To be confirmed'}</td></tr>
<tr><th>Event Date</th><td>${booking.event_date || 'To be confirmed'}</td></tr>
<tr><th>Additional Notes</th><td>${booking.notes || 'None'}</td></tr>
</table>
<div class="slip-notice">
<p>Our team will contact you within 30 minutes for confirmation &amp; quotation.</p>
<p style="font-size:12px;color:#78350f;margin-top:6px;">For urgent inquiries: ${COMPANY.phone1} | WhatsApp available</p>
</div>
<div class="slip-terms">
<h4>Terms &amp; Conditions - ${COMPANY.shortName}</h4>
<ol>
<li>All bookings are subject to final price confirmation by ${COMPANY.shortName}.</li>
<li>Final approval is granted only after price confirmation, client agreement, and payment receipt.</li>
<li>Work, delivery, and installation will be scheduled after payment confirmation.</li>
<li>All services and materials are subject to availability at the time of confirmation.</li>
<li>Delivery timelines will be shared after final approval and may vary based on project scope.</li>
<li>All payments made after order confirmation are non-refundable.</li>
<li>Client is responsible for site readiness and access.</li>
<li>${COMPANY.shortName} is not liable for delays due to external factors.</li>
</ol>
</div>
<div class="slip-footer">
<p><strong>${COMPANY.name}</strong></p>
<p>${COMPANY.address} | ${COMPANY.poBox}</p>
<p>${COMPANY.phone1} | ${COMPANY.phone2} | ${COMPANY.email}</p>
<p style="margin-top:8px;font-style:italic;">This is a booking confirmation slip. Final pricing will be confirmed by our team.</p>
</div>
</body></html>`;

  // Convert slip HTML to base64 for attachment
  const slipBase64 = btoa(unescape(encodeURIComponent(slipHtml)));

  // Try sending via MailChannels (free with Cloudflare Workers)
  try {
    const emailRes = await fetch('https://api.mailchannels.net/tx/v1/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        personalizations: [
          {
            to: [{ email: toEmail || COMPANY.email, name: COMPANY.shortName }],
          }
        ],
        from: { email: 'noreply@mahrajindustries.com', name: 'Mahraj Booking System' },
        subject: `[NEW BOOKING] ${booking.booking_ref} - ${booking.product_name || 'General Inquiry'} | ${booking.contact_name}`,
        content: [
          { type: 'text/html', value: emailHtml }
        ],
      }),
    });
    console.log('Email send status:', emailRes.status);

    // Also send a copy to the customer with the slip attached
    try {
      await fetch('https://api.mailchannels.net/tx/v1/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          personalizations: [
            { to: [{ email: booking.contact_email, name: booking.contact_name }] }
          ],
          from: { email: 'noreply@mahrajindustries.com', name: COMPANY.shortName },
          subject: `Booking Confirmed: ${booking.booking_ref} - ${COMPANY.shortName}`,
          content: [
            { type: 'text/html', value: `<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:24px;">
              <div style="text-align:center;margin-bottom:24px;">
                <img src="https://mahrajindustries.com${COMPANY.logoUrl}" alt="${COMPANY.shortName}" style="height:50px;" />
              </div>
              <h2 style="color:#1a1a2e;text-align:center;">Thank You for Your Booking!</h2>
              <p style="color:#555;text-align:center;margin:16px 0;">Dear ${booking.contact_name},</p>
              <p style="color:#555;line-height:1.7;">Your booking has been received and confirmed. Your reference number is <strong style="color:#ea5501;">${booking.booking_ref}</strong>.</p>
              <p style="color:#555;line-height:1.7;">Our team will contact you within <strong>30 minutes</strong> to confirm details and share a quotation.</p>
              <div style="background:#fff8f5;border:2px solid #ea5501;border-radius:12px;padding:20px;margin:24px 0;text-align:center;">
                <p style="font-size:16px;font-weight:700;color:#ea5501;margin:0;">Booking Reference: ${booking.booking_ref}</p>
                <p style="font-size:14px;color:#555;margin-top:8px;">Service: ${booking.product_name || 'General Inquiry'}</p>
              </div>
              <p style="color:#555;line-height:1.7;">Please find your booking slip attached to this email for your records.</p>
              <div style="text-align:center;margin:24px 0;">
                <a href="https://wa.me/971545424920" style="display:inline-block;background:#25d366;color:#fff;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:700;">WhatsApp Us for Quick Response</a>
              </div>
              <hr style="border:none;border-top:1px solid #eee;margin:24px 0;">
              <p style="font-size:12px;color:#999;text-align:center;">${COMPANY.name}<br>${COMPANY.address}<br>${COMPANY.phone1} | ${COMPANY.email}</p>
            </div>` }
          ],
          headers: { 'X-Entity-Ref-ID': booking.booking_ref },
        }),
      });
    } catch (custErr) {
      console.error('Customer email error:', custErr);
    }

    return emailRes.ok;
  } catch (e) {
    console.error('Email send error:', e);
    return false;
  }
}

const app = new Hono<{ Bindings: Bindings }>()

// CORS for API routes
app.use('/api/*', cors())
app.use('/wp-json/*', cors())

// =========================================================
// Performance: Security Headers for API responses
// =========================================================
app.use('/api/*', async (c, next) => {
  await next()
  c.header('X-Content-Type-Options', 'nosniff')
  c.header('X-Frame-Options', 'SAMEORIGIN')
  c.header('Cache-Control', 'no-store')
})

app.use('/wp-json/*', async (c, next) => {
  await next()
  c.header('X-Content-Type-Options', 'nosniff')
  c.header('Cache-Control', 'no-store')
})

// =========================================================
// Contact Form Handler (CF7 Compatible) – now sends real email
// =========================================================
app.post('/wp-json/contact-form-7/v1/contact-forms/:id/feedback', async (c) => {
  try {
    const body = await c.req.parseBody()
    const name = (body['full-name'] as string) || ''
    const email = (body['your-email'] as string) || ''
    const phone = (body['your-phone'] as string) || ''
    const inquiry = (body['your-inquiry'] as string) || ''
    const message = (body['your-message'] as string) || ''

    if (!name || !email || !message) {
      return c.json({ 
        status: 'validation_failed',
        message: 'Please fill in all required fields.',
        invalid_fields: [{ field: !name ? 'full-name' : !email ? 'your-email' : 'your-message' }]
      })
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return c.json({ 
        status: 'validation_failed',
        message: 'Please enter a valid email address.',
        invalid_fields: [{ field: 'your-email' }]
      })
    }

    // Store in DB
    const db = c.env.DB
    await ensureDB(db)
    await db.prepare(
      `INSERT INTO contact_submissions (name, email, phone, inquiry, message) VALUES (?, ?, ?, ?, ?)`
    ).bind(name, email, phone, inquiry, message).run()

    // Get notification email from settings
    const toEmail = await getNotificationEmail(db)

    // Send email (non-blocking)
    c.executionCtx.waitUntil(sendContactEmail({ name, email, inquiry, message }, toEmail))

    console.log('Contact form submission stored + email queued:', { name, email, inquiry })

    return c.json({ 
      status: 'mail_sent',
      message: 'Thank you for contacting us. We will get back to you shortly.',
      invalid_fields: []
    })
  } catch (e) {
    console.error('Contact form error:', e)
    return c.json({ 
      status: 'mail_failed',
      message: 'There was an error sending your message. Please try again.',
      invalid_fields: []
    }, 500)
  }
})

// Direct contact API (JSON)
app.post('/api/contact', async (c) => {
  try {
    const db = c.env.DB
    await ensureDB(db)

    let name = '', email = '', phone = '', inquiry = '', message = ''
    const ct = c.req.header('content-type') || ''
    if (ct.includes('application/json')) {
      const json = await c.req.json()
      name = json.name || json['full-name'] || ''
      email = json.email || json['your-email'] || ''
      phone = json.phone || json['your-phone'] || ''
      inquiry = json.inquiry || json['your-inquiry'] || ''
      message = json.message || json['your-message'] || ''
    } else {
      const body = await c.req.parseBody()
      name = (body['full-name'] as string) || (body['name'] as string) || ''
      email = (body['your-email'] as string) || (body['email'] as string) || ''
      phone = (body['your-phone'] as string) || (body['phone'] as string) || ''
      inquiry = (body['your-inquiry'] as string) || (body['inquiry'] as string) || ''
      message = (body['your-message'] as string) || (body['message'] as string) || ''
    }

    if (!name || !email || !message) {
      return c.json({ status: 'validation_failed', message: 'Please fill in all required fields.' }, 400)
    }

    // Store in DB
    await db.prepare(
      `INSERT INTO contact_submissions (name, email, phone, inquiry, message) VALUES (?, ?, ?, ?, ?)`
    ).bind(name, email, phone, inquiry, message).run()

    const toEmail = await getNotificationEmail(db)
    c.executionCtx.waitUntil(sendContactEmail({ name, email, inquiry, message }, toEmail))

    return c.json({ status: 'mail_sent', message: 'Thank you for your message. Our team will get back to you shortly.' })
  } catch (e) {
    console.error('Contact API error:', e)
    return c.json({ status: 'mail_failed', message: 'There was an error sending your message. Please try again.' }, 500)
  }
})

// =========================================================
// WP REST API compatibility stubs
// =========================================================

// Search endpoint
app.get('/wp-json/wp/v2/search', (c) => {
  return c.json([])
})

// Site info  
app.get('/wp-json', (c) => {
  return c.json({
    name: 'Mahraj Tents and Metal Works Industries LLC',
    description: 'Leading Tents Manufacturer UAE',
    url: c.req.url.split('/wp-json')[0],
    home: c.req.url.split('/wp-json')[0],
    namespaces: ['contact-form-7/v1']
  })
})

// Health check
app.get('/api/health', (c) => {
  return c.json({ 
    status: 'ok', 
    site: 'Mahraj Industries',
    timestamp: new Date().toISOString()
  })
})

// =========================================================
// Database initialization helper
// =========================================================
async function ensureDB(db: D1Database) {
  await db.prepare(`CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    content TEXT NOT NULL,
    excerpt TEXT,
    featured_image TEXT,
    category TEXT NOT NULL DEFAULT 'blog',
    tags TEXT,
    meta_title TEXT,
    meta_description TEXT,
    meta_keywords TEXT,
    canonical_url TEXT,
    og_image TEXT,
    author TEXT DEFAULT 'Mahraj Industries',
    status TEXT NOT NULL DEFAULT 'draft',
    featured INTEGER DEFAULT 0,
    views INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    published_at DATETIME
  )`).run()

  await db.prepare(`CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`).run()

  await db.prepare(`INSERT OR IGNORE INTO admin_users (username, password_hash) VALUES ('admin', 'mahraj2026')`).run()

  // Site Settings table (for configurable email, etc.)
  await db.prepare(`CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`).run()

  await db.prepare(`INSERT OR IGNORE INTO site_settings (key, value) VALUES ('notification_email', 'sales@mahrajindustries.com')`).run()

  // Contact Submissions table
  await db.prepare(`CREATE TABLE IF NOT EXISTS contact_submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    inquiry TEXT,
    message TEXT NOT NULL,
    status TEXT DEFAULT 'new',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`).run()

  // Event Products table
  await db.prepare(`CREATE TABLE IF NOT EXISTS event_products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    short_description TEXT,
    category TEXT NOT NULL DEFAULT 'general',
    image TEXT,
    gallery TEXT,
    price_info TEXT,
    meta_title TEXT,
    meta_description TEXT,
    meta_keywords TEXT,
    og_image TEXT,
    stock_status TEXT DEFAULT 'in_stock',
    is_hot_sale INTEGER DEFAULT 0,
    is_rental INTEGER DEFAULT 0,
    is_featured INTEGER DEFAULT 0,
    sort_order INTEGER DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'published',
    views INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`).run()

  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_ep_slug ON event_products(slug)`).run()
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_ep_category ON event_products(category)`).run()
  await db.prepare(`CREATE INDEX IF NOT EXISTS idx_ep_status ON event_products(status)`).run()

  // Bookings table
  await db.prepare(`CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    booking_ref TEXT UNIQUE NOT NULL,
    product_id INTEGER,
    product_name TEXT,
    contact_name TEXT NOT NULL,
    contact_email TEXT NOT NULL,
    contact_phone TEXT NOT NULL,
    company_name TEXT,
    client_type TEXT DEFAULT 'individual',
    location TEXT,
    event_date TEXT,
    notes TEXT,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`).run()
}

// =========================================================
// Event Products Public API Routes
// =========================================================

// Get all published event products
app.get('/api/event-products', async (c) => {
  try {
    const db = c.env.DB
    await ensureDB(db)
    const category = c.req.query('category')
    const hot = c.req.query('hot_sale')
    const rental = c.req.query('rental')

    let where = "WHERE status = 'published'"
    const params: any[] = []

    if (category) { where += " AND category = ?"; params.push(category) }
    if (hot === '1') { where += " AND is_hot_sale = 1" }
    if (rental === '1') { where += " AND is_rental = 1" }

    const products = await db.prepare(
      `SELECT * FROM event_products ${where} ORDER BY sort_order ASC, is_featured DESC, name ASC`
    ).bind(...params).all()

    return c.json({ products: products.results })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Get single event product by slug
app.get('/api/event-products/:slug', async (c) => {
  try {
    const db = c.env.DB
    await ensureDB(db)
    const slug = c.req.param('slug')
    const product = await db.prepare(
      `SELECT * FROM event_products WHERE slug = ? AND status = 'published'`
    ).bind(slug).first()
    if (!product) return c.json({ error: 'Product not found' }, 404)

    await db.prepare(`UPDATE event_products SET views = views + 1 WHERE slug = ?`).bind(slug).run()

    // Get related products in same category
    const related = await db.prepare(
      `SELECT id, name, slug, short_description, image, category, stock_status, is_hot_sale, is_rental
       FROM event_products WHERE category = ? AND slug != ? AND status = 'published'
       ORDER BY sort_order ASC LIMIT 4`
    ).bind((product as any).category, slug).all()

    return c.json({ product, related: related.results })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Get event product categories
app.get('/api/event-categories', async (c) => {
  try {
    const db = c.env.DB
    await ensureDB(db)
    const cats = await db.prepare(
      `SELECT category, COUNT(*) as count FROM event_products WHERE status = 'published' GROUP BY category ORDER BY category ASC`
    ).all()
    return c.json({ categories: cats.results })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// =========================================================
// Booking API Routes
// =========================================================

app.post('/api/bookings', async (c) => {
  try {
    const db = c.env.DB
    await ensureDB(db)
    const body = await c.req.json()

    if (!body.contact_name || !body.contact_email || !body.contact_phone) {
      return c.json({ error: 'Name, email, and phone are required' }, 400)
    }

    const ref = 'MHJ-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substring(2, 6).toUpperCase()

    await db.prepare(
      `INSERT INTO bookings (booking_ref, product_id, product_name, contact_name, contact_email, contact_phone, company_name, client_type, location, event_date, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      ref,
      body.product_id || null,
      body.product_name || '',
      body.contact_name,
      body.contact_email,
      body.contact_phone,
      body.company_name || '',
      body.client_type || 'individual',
      body.location || '',
      body.event_date || '',
      body.notes || ''
    ).run()

    // Send email notification to sales (fire and forget)
    const bookingData = {
      booking_ref: ref,
      product_id: body.product_id,
      product_name: body.product_name || '',
      contact_name: body.contact_name,
      contact_email: body.contact_email,
      contact_phone: body.contact_phone,
      company_name: body.company_name || '',
      client_type: body.client_type || 'individual',
      location: body.location || '',
      event_date: body.event_date || '',
      notes: body.notes || ''
    };
    
    // Get notification email from settings
    const toEmail = await getNotificationEmail(db)
    
    // Non-blocking email send
    c.executionCtx.waitUntil(sendBookingEmail(bookingData, null, toEmail));

    return c.json({ success: true, booking_ref: ref, message: 'Booking confirmed! Our team will contact you within 30 minutes.' })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Get booking by ref (for slip)
app.get('/api/bookings/:ref', async (c) => {
  try {
    const db = c.env.DB
    await ensureDB(db)
    const ref = c.req.param('ref')
    const booking = await db.prepare(`SELECT * FROM bookings WHERE booking_ref = ?`).bind(ref).first()
    if (!booking) return c.json({ error: 'Booking not found' }, 404)
    return c.json({ booking })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// =========================================================
// Blog/News Public API Routes
// =========================================================

// Get all published posts (with optional category filter)
app.get('/api/posts', async (c) => {
  try {
    const db = c.env.DB
    await ensureDB(db)
    
    const category = c.req.query('category')
    const page = parseInt(c.req.query('page') || '1')
    const limit = parseInt(c.req.query('limit') || '12')
    const offset = (page - 1) * limit
    const search = c.req.query('search') || ''
    const tag = c.req.query('tag') || ''

    let whereClause = "WHERE status = 'published'"
    const params: any[] = []

    if (category) {
      whereClause += " AND category = ?"
      params.push(category)
    }

    if (search) {
      whereClause += " AND (title LIKE ? OR content LIKE ? OR tags LIKE ?)"
      params.push(`%${search}%`, `%${search}%`, `%${search}%`)
    }

    if (tag) {
      whereClause += " AND tags LIKE ?"
      params.push(`%${tag}%`)
    }

    // Get total count
    const countResult = await db.prepare(
      `SELECT COUNT(*) as total FROM posts ${whereClause}`
    ).bind(...params).first()

    // Get posts
    const posts = await db.prepare(
      `SELECT id, title, slug, excerpt, featured_image, category, tags, author, featured, views, published_at, created_at
       FROM posts ${whereClause}
       ORDER BY featured DESC, published_at DESC
       LIMIT ? OFFSET ?`
    ).bind(...params, limit, offset).all()

    return c.json({
      posts: posts.results,
      pagination: {
        page,
        limit,
        total: (countResult as any)?.total || 0,
        pages: Math.ceil(((countResult as any)?.total || 0) / limit)
      }
    })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Get single post by slug (public)
app.get('/api/posts/:slug', async (c) => {
  try {
    const db = c.env.DB
    await ensureDB(db)
    const slug = c.req.param('slug')

    const post = await db.prepare(
      `SELECT * FROM posts WHERE slug = ? AND status = 'published'`
    ).bind(slug).first()

    if (!post) {
      return c.json({ error: 'Post not found' }, 404)
    }

    // Increment views
    await db.prepare(
      `UPDATE posts SET views = views + 1 WHERE slug = ?`
    ).bind(slug).run()

    // Get related posts
    const related = await db.prepare(
      `SELECT id, title, slug, excerpt, featured_image, category, published_at
       FROM posts
       WHERE category = ? AND slug != ? AND status = 'published'
       ORDER BY published_at DESC LIMIT 3`
    ).bind((post as any).category, slug).all()

    return c.json({ post, related: related.results })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Get all unique tags
app.get('/api/tags', async (c) => {
  try {
    const db = c.env.DB
    await ensureDB(db)

    const posts = await db.prepare(
      `SELECT tags FROM posts WHERE status = 'published' AND tags IS NOT NULL`
    ).all()

    const tagSet = new Set<string>()
    posts.results.forEach((p: any) => {
      if (p.tags) {
        p.tags.split(',').forEach((t: string) => tagSet.add(t.trim()))
      }
    })

    return c.json({ tags: Array.from(tagSet).sort() })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// =========================================================
// Admin Authentication
// =========================================================
app.post('/api/admin/login', async (c) => {
  try {
    const db = c.env.DB
    await ensureDB(db)
    const { username, password } = await c.req.json()

    const user = await db.prepare(
      `SELECT * FROM admin_users WHERE username = ? AND password_hash = ?`
    ).bind(username, password).first()

    if (!user) {
      return c.json({ error: 'Invalid credentials' }, 401)
    }

    // Simple token (in production use JWT)
    const token = btoa(`${username}:${Date.now()}:mahraj-admin-secret`)
    return c.json({ token, username })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Admin auth middleware
const adminAuth = async (c: any, next: any) => {
  const auth = c.req.header('Authorization')
  if (!auth || !auth.startsWith('Bearer ')) {
    return c.json({ error: 'Unauthorized' }, 401)
  }
  try {
    const decoded = atob(auth.replace('Bearer ', ''))
    if (!decoded.includes('mahraj-admin-secret')) {
      return c.json({ error: 'Invalid token' }, 401)
    }
    await next()
  } catch {
    return c.json({ error: 'Invalid token' }, 401)
  }
}

// =========================================================
// Admin CRUD Routes
// =========================================================

// Get all posts (admin - includes drafts)
app.get('/api/admin/posts', adminAuth, async (c) => {
  try {
    const db = c.env.DB
    const category = c.req.query('category')
    const status = c.req.query('status')

    let whereClause = "WHERE 1=1"
    const params: any[] = []

    if (category) {
      whereClause += " AND category = ?"
      params.push(category)
    }
    if (status) {
      whereClause += " AND status = ?"
      params.push(status)
    }

    const posts = await db.prepare(
      `SELECT id, title, slug, excerpt, category, status, featured, views, author, published_at, created_at, updated_at
       FROM posts ${whereClause}
       ORDER BY created_at DESC`
    ).bind(...params).all()

    return c.json({ posts: posts.results })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Get single post for editing (admin)
app.get('/api/admin/posts/:id', adminAuth, async (c) => {
  try {
    const db = c.env.DB
    const id = c.req.param('id')
    const post = await db.prepare(`SELECT * FROM posts WHERE id = ?`).bind(id).first()
    if (!post) return c.json({ error: 'Post not found' }, 404)
    return c.json({ post })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Create new post (admin)
app.post('/api/admin/posts', adminAuth, async (c) => {
  try {
    const db = c.env.DB
    const body = await c.req.json()

    const slug = body.slug || body.title.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')

    const result = await db.prepare(
      `INSERT INTO posts (title, slug, content, excerpt, featured_image, category, tags, meta_title, meta_description, meta_keywords, canonical_url, og_image, author, status, featured, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      body.title,
      slug,
      body.content || '',
      body.excerpt || '',
      body.featured_image || '',
      body.category || 'blog',
      body.tags || '',
      body.meta_title || body.title,
      body.meta_description || body.excerpt || '',
      body.meta_keywords || '',
      body.canonical_url || '',
      body.og_image || body.featured_image || '',
      body.author || 'Mahraj Industries',
      body.status || 'draft',
      body.featured ? 1 : 0,
      body.status === 'published' ? new Date().toISOString() : null
    ).run()

    return c.json({ success: true, id: result.meta.last_row_id, slug })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Update post (admin)
app.put('/api/admin/posts/:id', adminAuth, async (c) => {
  try {
    const db = c.env.DB
    const id = c.req.param('id')
    const body = await c.req.json()

    // Get existing post to check if newly published
    const existing = await db.prepare(`SELECT * FROM posts WHERE id = ?`).bind(id).first() as any

    const publishedAt = body.status === 'published' && existing?.status !== 'published'
      ? new Date().toISOString()
      : existing?.published_at || null

    await db.prepare(
      `UPDATE posts SET
        title = ?, slug = ?, content = ?, excerpt = ?, featured_image = ?,
        category = ?, tags = ?, meta_title = ?, meta_description = ?,
        meta_keywords = ?, canonical_url = ?, og_image = ?, author = ?,
        status = ?, featured = ?, updated_at = CURRENT_TIMESTAMP,
        published_at = ?
       WHERE id = ?`
    ).bind(
      body.title || existing?.title,
      body.slug || existing?.slug,
      body.content || existing?.content,
      body.excerpt || existing?.excerpt || '',
      body.featured_image || existing?.featured_image || '',
      body.category || existing?.category || 'blog',
      body.tags || existing?.tags || '',
      body.meta_title || body.title || existing?.meta_title,
      body.meta_description || existing?.meta_description || '',
      body.meta_keywords || existing?.meta_keywords || '',
      body.canonical_url || existing?.canonical_url || '',
      body.og_image || existing?.og_image || '',
      body.author || existing?.author || 'Mahraj Industries',
      body.status || existing?.status || 'draft',
      body.featured !== undefined ? (body.featured ? 1 : 0) : (existing?.featured || 0),
      publishedAt,
      id
    ).run()

    return c.json({ success: true })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Delete post (admin)
app.delete('/api/admin/posts/:id', adminAuth, async (c) => {
  try {
    const db = c.env.DB
    const id = c.req.param('id')
    await db.prepare(`DELETE FROM posts WHERE id = ?`).bind(id).run()
    return c.json({ success: true })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// =========================================================
// Image Upload API (stores as base64 data URI for D1 storage)
// =========================================================
app.post('/api/admin/upload-image', adminAuth, async (c) => {
  try {
    const body = await c.req.parseBody()
    const file = body['image'] as File
    if (!file || !(file instanceof File)) {
      return c.json({ error: 'No image file provided' }, 400)
    }

    // Validate file type
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
    if (!allowed.includes(file.type)) {
      return c.json({ error: 'Invalid file type. Allowed: JPG, PNG, WebP, GIF, SVG' }, 400)
    }

    // Max 2MB
    if (file.size > 2 * 1024 * 1024) {
      return c.json({ error: 'File too large. Maximum size is 2MB.' }, 400)
    }

    const buffer = await file.arrayBuffer()
    const base64 = btoa(String.fromCharCode(...new Uint8Array(buffer)))
    const dataUri = `data:${file.type};base64,${base64}`

    return c.json({ success: true, url: dataUri, filename: file.name, size: file.size })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// =========================================================
// Admin Event Products CRUD
// =========================================================

// List all event products (admin)
app.get('/api/admin/event-products', adminAuth, async (c) => {
  try {
    const db = c.env.DB
    await ensureDB(db)
    const category = c.req.query('category')
    let where = "WHERE 1=1"
    const params: any[] = []
    if (category) { where += " AND category = ?"; params.push(category) }

    const products = await db.prepare(
      `SELECT * FROM event_products ${where} ORDER BY sort_order ASC, created_at DESC`
    ).bind(...params).all()

    return c.json({ products: products.results })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Get single event product (admin)
app.get('/api/admin/event-products/:id', adminAuth, async (c) => {
  try {
    const db = c.env.DB
    const id = c.req.param('id')
    const product = await db.prepare(`SELECT * FROM event_products WHERE id = ?`).bind(id).first()
    if (!product) return c.json({ error: 'Product not found' }, 404)
    return c.json({ product })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Create event product (admin)
app.post('/api/admin/event-products', adminAuth, async (c) => {
  try {
    const db = c.env.DB
    const body = await c.req.json()

    const slug = body.slug || body.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

    const result = await db.prepare(
      `INSERT INTO event_products (name, slug, description, short_description, category, image, gallery, price_info, meta_title, meta_description, meta_keywords, og_image, stock_status, is_hot_sale, is_rental, is_featured, sort_order, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      body.name,
      slug,
      body.description || '',
      body.short_description || '',
      body.category || 'general',
      body.image || '',
      body.gallery || '',
      body.price_info || '',
      body.meta_title || body.name + ' - Mahraj Industries Event Management',
      body.meta_description || body.short_description || '',
      body.meta_keywords || '',
      body.og_image || body.image || '',
      body.stock_status || 'in_stock',
      body.is_hot_sale ? 1 : 0,
      body.is_rental ? 1 : 0,
      body.is_featured ? 1 : 0,
      body.sort_order || 0,
      body.status || 'published'
    ).run()

    return c.json({ success: true, id: result.meta.last_row_id, slug })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Update event product (admin)
app.put('/api/admin/event-products/:id', adminAuth, async (c) => {
  try {
    const db = c.env.DB
    const id = c.req.param('id')
    const body = await c.req.json()
    const existing = await db.prepare(`SELECT * FROM event_products WHERE id = ?`).bind(id).first() as any
    if (!existing) return c.json({ error: 'Product not found' }, 404)

    await db.prepare(
      `UPDATE event_products SET
        name = ?, slug = ?, description = ?, short_description = ?, category = ?,
        image = ?, gallery = ?, price_info = ?, meta_title = ?, meta_description = ?,
        meta_keywords = ?, og_image = ?, stock_status = ?, is_hot_sale = ?, is_rental = ?,
        is_featured = ?, sort_order = ?, status = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`
    ).bind(
      body.name || existing.name,
      body.slug || existing.slug,
      body.description !== undefined ? body.description : existing.description,
      body.short_description !== undefined ? body.short_description : existing.short_description,
      body.category || existing.category,
      body.image !== undefined ? body.image : existing.image,
      body.gallery !== undefined ? body.gallery : existing.gallery,
      body.price_info !== undefined ? body.price_info : existing.price_info,
      body.meta_title || existing.meta_title,
      body.meta_description !== undefined ? body.meta_description : existing.meta_description,
      body.meta_keywords !== undefined ? body.meta_keywords : existing.meta_keywords,
      body.og_image !== undefined ? body.og_image : existing.og_image,
      body.stock_status || existing.stock_status,
      body.is_hot_sale !== undefined ? (body.is_hot_sale ? 1 : 0) : existing.is_hot_sale,
      body.is_rental !== undefined ? (body.is_rental ? 1 : 0) : existing.is_rental,
      body.is_featured !== undefined ? (body.is_featured ? 1 : 0) : existing.is_featured,
      body.sort_order !== undefined ? body.sort_order : existing.sort_order,
      body.status || existing.status,
      id
    ).run()

    return c.json({ success: true })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Delete event product (admin)
app.delete('/api/admin/event-products/:id', adminAuth, async (c) => {
  try {
    const db = c.env.DB
    const id = c.req.param('id')
    await db.prepare(`DELETE FROM event_products WHERE id = ?`).bind(id).run()
    return c.json({ success: true })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Admin bookings list
app.get('/api/admin/bookings', adminAuth, async (c) => {
  try {
    const db = c.env.DB
    await ensureDB(db)
    const bookings = await db.prepare(
      `SELECT * FROM bookings ORDER BY created_at DESC`
    ).all()
    return c.json({ bookings: bookings.results })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Update booking status (admin)
app.put('/api/admin/bookings/:id', adminAuth, async (c) => {
  try {
    const db = c.env.DB
    const id = c.req.param('id')
    const body = await c.req.json()
    await db.prepare(`UPDATE bookings SET status = ? WHERE id = ?`).bind(body.status || 'pending', id).run()
    return c.json({ success: true })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// =========================================================
// Admin Settings API Routes
// =========================================================

// Get all settings
app.get('/api/admin/settings', adminAuth, async (c) => {
  try {
    const db = c.env.DB
    await ensureDB(db)
    const settings = await db.prepare(`SELECT * FROM site_settings ORDER BY key ASC`).all()
    return c.json({ settings: settings.results })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Update a setting
app.put('/api/admin/settings/:key', adminAuth, async (c) => {
  try {
    const db = c.env.DB
    await ensureDB(db)
    const key = c.req.param('key')
    const body = await c.req.json()
    await db.prepare(
      `INSERT OR REPLACE INTO site_settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)`
    ).bind(key, body.value).run()
    return c.json({ success: true })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Get contact submissions (admin)
app.get('/api/admin/contacts', adminAuth, async (c) => {
  try {
    const db = c.env.DB
    await ensureDB(db)
    const contacts = await db.prepare(`SELECT * FROM contact_submissions ORDER BY created_at DESC`).all()
    return c.json({ contacts: contacts.results })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Test email endpoint (admin)
app.post('/api/admin/test-email', adminAuth, async (c) => {
  try {
    const db = c.env.DB
    await ensureDB(db)
    const toEmail = await getNotificationEmail(db)
    
    const testResult = await sendContactEmail({
      name: 'Test User',
      email: 'test@example.com',
      inquiry: 'Email Test',
      message: 'This is a test email to verify the email sending functionality is working correctly. If you received this, the setup is correct!'
    }, toEmail)

    return c.json({ success: testResult, email: toEmail, message: testResult ? 'Test email sent successfully!' : 'Email sending failed. Check server logs.' })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Booking PDF slip data endpoint (for client-side PDF generation)
app.get('/api/bookings/:ref/slip', async (c) => {
  try {
    const db = c.env.DB
    await ensureDB(db)
    const ref = c.req.param('ref')
    const booking = await db.prepare(`SELECT * FROM bookings WHERE booking_ref = ?`).bind(ref).first()
    if (!booking) return c.json({ error: 'Booking not found' }, 404)
    return c.json({ 
      booking,
      company: COMPANY,
      terms: TERMS_AND_CONDITIONS
    })
  } catch (e: any) {
    return c.json({ error: e.message }, 500)
  }
})

// Booking slip as full HTML page (printable / save-as-PDF)
app.get('/api/bookings/:ref/slip-page', async (c) => {
  try {
    const db = c.env.DB
    await ensureDB(db)
    const ref = c.req.param('ref')
    const booking = await db.prepare(`SELECT * FROM bookings WHERE booking_ref = ?`).bind(ref).first() as any
    if (!booking) return c.text('Booking not found', 404)

    const bDate = booking.created_at ? new Date(booking.created_at).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }) : new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    return c.html(`<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Booking Slip - ${booking.booking_ref}</title>
<style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:Arial,sans-serif;padding:40px;max-width:700px;margin:0 auto;color:#333}
.slip-header{text-align:center;border-bottom:3px solid #ea5501;padding-bottom:20px;margin-bottom:24px}
.slip-header h1{font-size:1.3rem;color:#1a1a2e}.slip-header p{font-size:12px;color:#888}
.slip-ref{text-align:center;background:#fff8f5;padding:16px;border-radius:8px;margin-bottom:24px;border:2px solid #ea5501}
.slip-ref h2{color:#ea5501;font-size:1.1rem}
.slip-table{width:100%;border-collapse:collapse;margin-bottom:24px}
.slip-table th,.slip-table td{padding:10px 14px;border:1px solid #e0e0e0;font-size:13px;text-align:left}
.slip-table th{background:#f8f9fa;font-weight:600;width:35%}
.slip-notice{background:#fff8f0;border:2px solid #f59e0b;border-radius:8px;padding:16px;text-align:center;margin-bottom:24px}
.slip-notice p{font-size:14px;color:#92400e;font-weight:600}
.slip-footer{text-align:center;font-size:11px;color:#999;border-top:1px solid #eee;padding-top:16px}
@media print{button,.no-print{display:none!important}}
</style></head><body>
<div class="slip-header">
<img src="/wp-content/uploads/2025/10/new-logo.png" alt="${COMPANY.shortName}" style="height:50px;margin-bottom:10px" onerror="this.style.display='none'">
<h1>${COMPANY.name}</h1>
<p>${COMPANY.address}</p>
<p>${COMPANY.poBox} | ${COMPANY.phone1} | ${COMPANY.email}</p>
</div>
<div class="slip-ref"><h2>Booking Reference: ${booking.booking_ref}</h2><p style="font-size:12px;color:#888;margin-top:4px">${bDate}</p></div>
<table class="slip-table">
<tr><th>Service / Product</th><td>${booking.product_name || 'General Inquiry'}</td></tr>
<tr><th>Customer Name</th><td>${booking.contact_name}</td></tr>
<tr><th>Contact Number</th><td>${booking.contact_phone}</td></tr>
<tr><th>Email</th><td>${booking.contact_email}</td></tr>
<tr><th>Client Type</th><td>${booking.client_type === 'company' ? 'Company' : 'Individual'}</td></tr>
<tr><th>Company Name</th><td>${booking.company_name || 'N/A'}</td></tr>
<tr><th>Event Location</th><td>${booking.location || 'To be confirmed'}</td></tr>
<tr><th>Event Date</th><td>${booking.event_date || 'To be confirmed'}</td></tr>
<tr><th>Additional Notes</th><td>${booking.notes || 'None'}</td></tr>
<tr><th>Status</th><td>${booking.status || 'Pending'}</td></tr>
</table>
<div class="slip-notice">
<p>Our team will contact you within 30 minutes for confirmation &amp; quotation.</p>
</div>
<div class="slip-footer">
<p><strong>${COMPANY.name}</strong></p>
<p>${COMPANY.address} | ${COMPANY.poBox}</p>
<p>${COMPANY.phone1} | ${COMPANY.phone2} | ${COMPANY.email}</p>
<p style="margin-top:8px;font-style:italic;">This is a booking confirmation slip. Final pricing will be confirmed by our team.</p>
</div>
<div style="text-align:center;margin-top:20px" class="no-print">
<button onclick="window.print()" style="background:#ea5501;color:#fff;border:none;padding:12px 30px;border-radius:8px;font-size:14px;font-weight:600;cursor:pointer">Print / Save as PDF</button>
<button onclick="window.close()" style="background:#555;color:#fff;border:none;padding:12px 30px;border-radius:8px;font-size:14px;font-weight:600;cursor:pointer;margin-left:12px">Close</button>
</div>
</body></html>`)
  } catch (e: any) {
    return c.text('Error loading slip', 500)
  }
})

// =========================================================
// Server-Side Rendered Individual Event Product Pages
// =========================================================

function renderEventProductPage(product: any, related: any[]) {
  const metaTitle = product.meta_title || `${product.name} | Rent/Buy in UAE - ${COMPANY.shortName}`;
  const metaDesc = product.meta_description || product.short_description || `${product.name} available for rent and purchase in Dubai, Abu Dhabi & UAE. Professional event equipment from ${COMPANY.shortName}. Call ${COMPANY.phone1} for a free quote.`;
  const metaKeywords = product.meta_keywords || `${product.name}, ${product.name} UAE, ${product.name} Dubai, ${product.name} rental, event equipment UAE, ${COMPANY.shortName}`;
  const ogImage = product.og_image || product.image || COMPANY.ogImage;
  const canonicalUrl = `https://mahrajindustries.com/events-managment/${product.slug}/`;
  const gallery = product.gallery ? product.gallery.split(',').map((g: string) => g.trim()).filter(Boolean) : [];
  const stockLabel = product.stock_status === 'in_stock' ? 'In Stock' : product.stock_status === 'out_of_stock' ? 'Out of Stock' : 'Contact for Availability';
  const stockColor = product.stock_status === 'in_stock' ? '#16a34a' : product.stock_status === 'out_of_stock' ? '#dc2626' : '#f59e0b';

  const relatedHtml = related.length > 0 ? `
    <section style="margin-top:48px;padding-top:32px;border-top:2px solid #f0f0f0;">
      <h3 style="font-size:1.4rem;margin-bottom:24px;color:#1a1a2e;">Related Products</h3>
      <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:20px;">
        ${related.map((r: any) => `<a href="/events-managment/${r.slug}/" style="background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.06);text-decoration:none;color:inherit;transition:all 0.3s;">
          ${r.image ? `<img src="${r.image}" alt="${r.name}" loading="lazy" style="width:100%;height:160px;object-fit:cover;">` : ''}
          <div style="padding:14px 16px;">
            <h4 style="font-size:0.95rem;color:#1a1a2e;line-height:1.4;margin:0 0 6px;">${r.name}</h4>
            ${r.is_hot_sale ? '<span style="background:#fee2e2;color:#dc2626;padding:2px 8px;border-radius:10px;font-size:11px;font-weight:600;">HOT SALE</span>' : ''}
            ${r.is_rental ? '<span style="background:#e0f2fe;color:#0284c7;padding:2px 8px;border-radius:10px;font-size:11px;font-weight:600;">RENTAL</span>' : ''}
          </div>
        </a>`).join('')}
      </div>
    </section>` : '';

  const productSchema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Product",
    "name": product.name,
    "description": metaDesc,
    "image": ogImage.startsWith('http') ? ogImage : `https://mahrajindustries.com${ogImage}`,
    "brand": {"@type": "Brand", "name": COMPANY.shortName},
    "offers": {
      "@type": "Offer",
      "availability": product.stock_status === 'in_stock' ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      "priceCurrency": "AED",
      "url": canonicalUrl
    },
    "aggregateRating": {"@type": "AggregateRating", "ratingValue": "4.9", "reviewCount": "2506"}
  });

  const breadcrumbSchema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://mahrajindustries.com/"},
      {"@type": "ListItem", "position": 2, "name": "Event Management", "item": "https://mahrajindustries.com/events-managment/"},
      {"@type": "ListItem", "position": 3, "name": product.name, "item": canonicalUrl}
    ]
  });

  const faqSchema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      {
        "@type": "Question",
        "name": `How can I book ${product.name} from ${COMPANY.shortName}?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `You can book ${product.name} by clicking the 'Book Now' button on our website, calling us at ${COMPANY.phone1}, or WhatsApp us directly. Our team will confirm availability and provide a quotation within 30 minutes.`
        }
      },
      {
        "@type": "Question",
        "name": `Is ${product.name} available for rental in UAE?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `Yes, ${COMPANY.shortName} provides ${product.name} for both rental and purchase across Dubai, Abu Dhabi, Sharjah, and the entire UAE. We also serve clients in Saudi Arabia and other GCC countries.`
        }
      },
      {
        "@type": "Question",
        "name": `What is the delivery area for ${product.name}?`,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": `We deliver ${product.name} across all Emirates in the UAE including Dubai, Abu Dhabi, Sharjah, Ajman, RAK, Fujairah, and Umm Al Quwain. International delivery to KSA and GCC is also available.`
        }
      }
    ]
  });

  return `<!DOCTYPE html>
<html lang="en-US" prefix="og: https://ogp.me/ns#">
<head>
<meta charset="UTF-8">
<meta name="theme-color" content="#ea5501">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<meta http-equiv="x-dns-prefetch-control" content="on">
<link rel="preconnect" href="https://fonts.googleapis.com" crossorigin>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="image" href="${COMPANY.logoUrl}" fetchpriority="high">

<title>${metaTitle}</title>
<meta name="description" content="${metaDesc}">
<meta name="keywords" content="${metaKeywords}">
<meta name="robots" content="index, follow, max-snippet:-1, max-video-preview:-1, max-image-preview:large">
<link rel="canonical" href="${canonicalUrl}">
<meta property="og:locale" content="en_US">
<meta property="og:type" content="product">
<meta property="og:title" content="${metaTitle}">
<meta property="og:description" content="${metaDesc}">
<meta property="og:url" content="${canonicalUrl}">
<meta property="og:site_name" content="${COMPANY.shortName}">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${metaTitle}">
<meta name="twitter:description" content="${metaDesc}">
<meta name="twitter:image" content="${ogImage}">
<meta name="geo.region" content="AE-DU">
<meta name="geo.placename" content="Dubai, United Arab Emirates">
<link rel="alternate" hreflang="en" href="${canonicalUrl}">
<link rel="alternate" hreflang="x-default" href="${canonicalUrl}">

<script type="application/ld+json">${productSchema}</script>
<script type="application/ld+json">${breadcrumbSchema}</script>
<script type="application/ld+json">${faqSchema}</script>

<link rel="icon" href="${COMPANY.logoIcon}" sizes="32x32">
<link rel="icon" href="${COMPANY.logoLarge}" sizes="192x192">
<link rel="apple-touch-icon" href="${COMPANY.logoLarge}">

<link rel="stylesheet" href="/static/menu-styles.css">
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet"></noscript>

<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Inter','Space Grotesk',sans-serif;color:#333;background:#f8f9fa;line-height:1.6}
.elementor-menu-toggle,.elementor-nav-menu--dropdown,.elementor-nav-menu__container{display:none!important}
.mahraj-navbar{display:flex;align-items:center;justify-content:space-between;max-width:1200px;margin:0 auto;padding:10px 20px;position:relative}
.mahraj-navbar .mahraj-logo img{height:42px;width:auto;display:block}
.mahraj-navbar .mahraj-logo{text-decoration:none;flex-shrink:0}
.mahraj-nav-links{display:flex;align-items:center;gap:0;list-style:none;margin:0;padding:0}
.mahraj-nav-links>li{position:relative}
.mahraj-nav-links>li>a{color:#e0e0e0;text-decoration:none;font-size:14px;font-weight:500;padding:12px 14px;display:flex;align-items:center;gap:4px;font-family:'Inter',sans-serif;white-space:nowrap}
.mahraj-nav-links>li>a:hover{color:#ea5501}
.mahraj-nav-links>li>a.mahraj-cta-btn{background:#ea5501;color:#fff;border-radius:4px;padding:10px 18px;margin-left:8px}
.mahraj-nav-links>li>a.mahraj-cta-btn:hover{background:#d44a00}
.mahraj-dropdown{display:none;position:absolute;top:100%;left:0;background:#1f1f1f;min-width:220px;border-radius:0 0 8px 8px;box-shadow:0 8px 24px rgba(0,0,0,0.3);z-index:100;padding:8px 0}
.mahraj-nav-links>li:hover>.mahraj-dropdown{display:block}
.mahraj-dropdown a{display:block;padding:10px 20px;color:#ccc;text-decoration:none;font-size:13px;font-weight:400;transition:all 0.2s}
.mahraj-dropdown a:hover{color:#ea5501;background:rgba(234,85,1,0.05)}
.mahraj-hamburger{display:none;flex-direction:column;gap:5px;background:none;border:none;cursor:pointer;padding:8px}
.mahraj-hamburger span{display:block;width:24px;height:2px;background:#fff;transition:0.3s}
@media(max-width:1024px){.mahraj-nav-links,.mahraj-navbar>.mahraj-cta-btn{display:none!important}.mahraj-hamburger{display:flex!important}}
.mahraj-mobile-overlay{display:none;position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,.6);z-index:99995}
.mahraj-mobile-overlay.active{display:block}
.mahraj-mobile-sidebar{position:fixed;top:0;right:-320px;width:300px;max-width:85vw;height:100%;background:#111;z-index:99996;transition:right .35s ease;overflow-y:auto}
.mahraj-mobile-sidebar.active{right:0}
.mahraj-m-item{display:block;padding:14px 20px;color:#ddd;text-decoration:none;border-bottom:1px solid rgba(255,255,255,0.05);font-size:14px}
.mahraj-m-sub{display:none;background:rgba(0,0,0,0.3)}
.mahraj-m-sub.open{display:block}
.mahraj-m-sub a{display:block;padding:10px 20px 10px 36px;color:#aaa;text-decoration:none;font-size:13px;border-bottom:1px solid rgba(255,255,255,0.03)}
.mahraj-m-toggle{background:none;border:none;color:#ea5501;font-size:16px;cursor:pointer;padding:10px}

/* Product Page Styles */
.product-hero{background:linear-gradient(135deg,#1a1a2e 0%,#16213e 50%,#0f3460 100%);padding:50px 20px 30px;color:#fff}
.product-hero .container{max-width:1200px;margin:0 auto}
.product-hero .breadcrumb{font-size:14px;opacity:0.7;margin-bottom:16px}
.product-hero .breadcrumb a{color:#ea5501;text-decoration:none}
.product-hero .breadcrumb a:hover{text-decoration:underline}
.product-layout{max-width:1200px;margin:0 auto;padding:40px 20px;display:grid;grid-template-columns:1fr 1fr;gap:40px;align-items:start}
.product-gallery{position:sticky;top:100px}
.product-gallery .main-img{width:100%;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,0.1);aspect-ratio:4/3;object-fit:cover}
.product-gallery .thumb-row{display:flex;gap:8px;margin-top:12px;overflow-x:auto}
.product-gallery .thumb-row img{width:80px;height:60px;object-fit:cover;border-radius:6px;cursor:pointer;border:2px solid transparent;transition:border 0.3s}
.product-gallery .thumb-row img:hover,.product-gallery .thumb-row img.active{border-color:#ea5501}
.product-info h1{font-size:2rem;font-weight:800;color:#1a1a2e;margin-bottom:12px;line-height:1.3}
.product-badges{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}
.product-badges .badge{padding:5px 14px;border-radius:20px;font-size:12px;font-weight:700;text-transform:uppercase}
.badge-stock{background:#dcfce7;color:#16a34a}
.badge-out{background:#fee2e2;color:#dc2626}
.badge-hot{background:#fef3c7;color:#d97706}
.badge-rental{background:#dbeafe;color:#2563eb}
.badge-featured{background:#f3e8ff;color:#7c3aed}
.product-desc{font-size:1rem;line-height:1.8;color:#555;margin-bottom:24px}
.product-desc h2,.product-desc h3{color:#1a1a2e;margin:20px 0 10px}
.product-desc h4{color:#333;margin:16px 0 8px}
.product-desc ul{padding-left:20px;margin:10px 0}
.product-desc ol{padding-left:20px;margin:10px 0}
.product-desc li{margin-bottom:6px}
.product-desc a{color:#ea5501}
.product-desc p{margin-bottom:12px}
.product-desc img{max-width:100%;border-radius:8px;margin:12px 0}
.product-desc table{width:100%;border-collapse:collapse;margin:16px 0}
.product-desc table th,.product-desc table td{padding:10px 14px;border:1px solid #e0e0e0;font-size:14px;text-align:left}
.product-desc table th{background:#f8f9fa;font-weight:600}
.product-desc blockquote{border-left:4px solid #ea5501;padding:12px 16px;margin:16px 0;background:#fff8f5;border-radius:0 8px 8px 0;color:#555;font-style:italic}
.book-section{background:#fff;border:2px solid #ea5501;border-radius:16px;padding:24px;margin-top:24px}
.book-section h3{color:#ea5501;font-size:1.1rem;margin-bottom:16px;display:flex;align-items:center;gap:8px}
.book-btns{display:flex;gap:12px;flex-wrap:wrap}
.book-btn{display:inline-flex;align-items:center;gap:8px;padding:12px 24px;border-radius:10px;font-weight:700;font-size:14px;text-decoration:none;cursor:pointer;border:none;transition:all 0.3s}
.book-btn-primary{background:linear-gradient(135deg,#ea5501,#d44a00);color:#fff}
.book-btn-primary:hover{background:linear-gradient(135deg,#d44a00,#b33a00);transform:translateY(-2px)}
.book-btn-wa{background:#25d366;color:#fff}
.book-btn-wa:hover{background:#1eba57}
.book-btn-email{background:#1a1a2e;color:#fff}
.book-btn-email:hover{background:#0f0f1e}
.price-info{background:linear-gradient(135deg,#fff8f5,#fff3ed);padding:16px;border-radius:10px;margin-bottom:16px;border-left:4px solid #ea5501}
.price-info p{margin:0;font-size:14px;color:#555}

/* Product features grid */
.product-features{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px;margin:24px 0}
.product-feature-card{background:#fff;border:1px solid #e5e7eb;border-radius:10px;padding:16px;text-align:center;transition:all 0.3s}
.product-feature-card:hover{border-color:#ea5501;box-shadow:0 4px 12px rgba(234,85,1,0.1)}
.product-feature-card .feat-icon{font-size:28px;margin-bottom:8px}
.product-feature-card h4{font-size:13px;font-weight:600;color:#1a1a2e;margin-bottom:4px}
.product-feature-card p{font-size:12px;color:#888;margin:0}

/* Why Choose Us Section */
.why-choose{background:linear-gradient(135deg,#1a1a2e 0%,#16213e 100%);color:#fff;padding:48px 20px;margin-top:40px}
.why-choose .container{max-width:1200px;margin:0 auto}
.why-choose h2{text-align:center;font-size:1.6rem;margin-bottom:32px}
.why-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:24px}
.why-card{background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.1);border-radius:12px;padding:24px;text-align:center;transition:all 0.3s}
.why-card:hover{background:rgba(255,255,255,0.1);transform:translateY(-3px)}
.why-card .why-icon{font-size:32px;margin-bottom:12px}
.why-card h4{font-size:15px;margin-bottom:8px}
.why-card p{font-size:13px;color:#94a3b8;line-height:1.6}

/* FAQ Section */
.faq-section{max-width:1200px;margin:40px auto;padding:0 20px}
.faq-section h2{font-size:1.4rem;color:#1a1a2e;margin-bottom:20px;text-align:center}
.faq-item{background:#fff;border:1px solid #e5e7eb;border-radius:10px;margin-bottom:12px;overflow:hidden}
.faq-q{padding:16px 20px;font-weight:600;font-size:15px;color:#1a1a2e;cursor:pointer;display:flex;justify-content:space-between;align-items:center}
.faq-q:hover{color:#ea5501}
.faq-a{display:none;padding:0 20px 16px;font-size:14px;color:#555;line-height:1.7}
.faq-item.open .faq-a{display:block}
.faq-item.open .faq-arrow{transform:rotate(180deg)}
.faq-arrow{transition:transform 0.3s;font-size:12px;color:#ea5501}

@media(max-width:768px){
  .product-layout{grid-template-columns:1fr;gap:24px}
  .product-gallery{position:static}
  .product-info h1{font-size:1.5rem}
  .book-btns{flex-direction:column}
  .product-features{grid-template-columns:1fr 1fr}
  .why-grid{grid-template-columns:1fr}
}

/* Booking Modal */
.booking-modal-overlay{display:none;position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,0.6);z-index:10000;overflow-y:auto;padding:20px}
.booking-modal-overlay.active{display:flex;align-items:flex-start;justify-content:center}
.booking-modal{background:#fff;max-width:560px;width:100%;border-radius:16px;overflow:hidden;margin-top:40px}
.booking-modal-header{background:linear-gradient(135deg,#1a1a2e,#0f3460);color:#fff;padding:20px 24px;display:flex;justify-content:space-between;align-items:center}
.booking-modal-header h3{font-size:1.1rem}
.booking-modal-close{background:none;border:none;color:#fff;font-size:24px;cursor:pointer}
.booking-modal-body{padding:24px}
.booking-modal-body .form-group{margin-bottom:16px}
.booking-modal-body label{display:block;font-size:13px;font-weight:600;color:#555;margin-bottom:6px}
.booking-modal-body input,.booking-modal-body select,.booking-modal-body textarea{width:100%;padding:10px 14px;border:2px solid #e0e0e0;border-radius:8px;font-size:14px;font-family:inherit;outline:none;transition:border 0.3s}
.booking-modal-body input:focus,.booking-modal-body select:focus,.booking-modal-body textarea:focus{border-color:#ea5501}
.booking-modal-footer{padding:16px 24px;background:#f8f9fa;display:flex;justify-content:flex-end;gap:12px}
.booking-success{display:none;text-align:center;padding:40px 24px}
.booking-success h3{color:#16a34a;font-size:1.3rem;margin-bottom:12px}
.booking-success p{color:#555;margin-bottom:20px}
</style>
</head>
<body>

<header style="background:#1f1f1f;position:sticky;top:0;z-index:999;box-shadow:0 2px 10px rgba(0,0,0,0.3)">
<nav class="mahraj-navbar">
  <a href="/" class="mahraj-logo"><img decoding="async" fetchpriority="high" loading="eager" src="${COMPANY.logoUrl}" alt="${COMPANY.shortName}" width="184" height="50" style="height:50px;width:auto;" /></a>
  <ul class="mahraj-nav-links">
    <li><a href="/">Home</a></li>
    <li><a href="/about/">About Us</a></li>
    <li>
      <a href="/our-services/">Services &amp; Products <span class="mahraj-arrow">&#9660;</span></a>
      <div class="mahraj-dropdown">
        <a href="/">Tents Manufacturer/Supplier</a>
        <a href="/tents-rental-uae/">Tents Rental</a>
        <a href="/events-managment/">Events Management</a>
        <a href="/car-parking-shades-uae/">Car Parking Shades</a>
        <a href="/tensile-shades-uae/">Tensile Shades</a>
        <a href="/steel-works-uae/">Steel &amp; Metal Works</a>
        <a href="/civil-works-uae/">Civil Works</a>
        <a href="/our-services/tents/labour-tents/">Labour Rest Area Tent</a>
        <a href="/film-infrastructure/">Film Infrastructure</a>
        <a href="/ramadan-tents/">Ramadan Tents</a>
        <a href="/portacabins-in-uae/">Portacabins</a>
      </div>
    </li>
    <li><a href="/projects-clients/">Projects &amp; Clients</a></li>
    <li><a href="/blogs/">Blog</a></li>
    <li><a href="/news-press/">News</a></li>
    <li><a href="/our-team/">Our Team</a></li>
    <li><a href="/contact-us/" class="mahraj-cta-btn">Contact Us</a></li>
  </ul>
  <button class="mahraj-hamburger" onclick="toggleMahrajMenu()" aria-label="Menu"><span></span><span></span><span></span></button>
</nav>
</header>

<div class="mahraj-mobile-overlay" id="mahrajOverlay" onclick="toggleMahrajMenu()"></div>
<div class="mahraj-mobile-sidebar" id="mahrajSidebar">
  <div style="display:flex;justify-content:space-between;align-items:center;padding:15px 20px;border-bottom:1px solid rgba(255,255,255,0.1);">
    <a href="/"><img src="${COMPANY.logoUrl}" alt="Mahraj" style="height:35px;width:auto;"></a>
    <button onclick="toggleMahrajMenu()" style="background:none;border:none;color:#fff;font-size:24px;cursor:pointer;">&times;</button>
  </div>
  <div class="mahraj-mobile-nav">
    <a href="/" class="mahraj-m-item">Home</a>
    <a href="/about/" class="mahraj-m-item">About Us</a>
    <div>
      <div style="display:flex;align-items:center;">
        <a href="/our-services/" class="mahraj-m-item" style="flex:1;">Services &amp; Products</a>
        <button class="mahraj-m-toggle" onclick="toggleMahrajSub(this)">&#9660;</button>
      </div>
      <div class="mahraj-m-sub">
        <a href="/">Tents Manufacturer/Supplier</a>
        <a href="/tents-rental-uae/">Tents Rental</a>
        <a href="/events-managment/">Events Management</a>
        <a href="/car-parking-shades-uae/">Car Parking Shades</a>
        <a href="/tensile-shades-uae/">Tensile Shades</a>
        <a href="/steel-works-uae/">Steel &amp; Metal Works</a>
        <a href="/civil-works-uae/">Civil Works</a>
        <a href="/our-services/tents/labour-tents/">Labour Rest Area Tent</a>
        <a href="/film-infrastructure/">Film Infrastructure</a>
        <a href="/ramadan-tents/">Ramadan Tents</a>
        <a href="/portacabins-in-uae/">Portacabins</a>
      </div>
    </div>
    <a href="/projects-clients/" class="mahraj-m-item">Projects &amp; Clients</a>
    <a href="/blogs/" class="mahraj-m-item">Blog</a>
    <a href="/news-press/" class="mahraj-m-item">News &amp; Press</a>
    <a href="/our-team/" class="mahraj-m-item">Our Team</a>
    <a href="/contact-us/" class="mahraj-m-item" style="color:#e63946;">Contact Us</a>
  </div>
</div>

<script>
function toggleMahrajMenu(){document.getElementById('mahrajSidebar').classList.toggle('active');document.getElementById('mahrajOverlay').classList.toggle('active');document.body.style.overflow=document.getElementById('mahrajSidebar').classList.contains('active')?'hidden':'';}
function toggleMahrajSub(btn){btn.classList.toggle('open');var sub=btn.closest('div').querySelector(':scope > .mahraj-m-sub')||btn.parentElement.nextElementSibling;if(sub&&sub.classList.contains('mahraj-m-sub')){sub.classList.toggle('open');}}
</script>

<section class="product-hero">
  <div class="container">
    <div class="breadcrumb"><a href="/">Home</a> &raquo; <a href="/events-managment/">Event Management</a> &raquo; <strong>${product.name}</strong></div>
  </div>
</section>

<div class="product-layout">
  <div class="product-gallery">
    <img class="main-img" id="mainImg" src="${product.image || COMPANY.ogImage}" alt="${product.name}" loading="eager">
    ${gallery.length > 0 ? `<div class="thumb-row">
      <img src="${product.image}" alt="${product.name}" class="active" onclick="changeImg(this)">
      ${gallery.map((g: string) => `<img src="${g}" alt="${product.name}" onclick="changeImg(this)">`).join('')}
    </div>` : ''}
    
    <!-- Product Features -->
    <div class="product-features">
      <div class="product-feature-card">
        <div class="feat-icon">&#128666;</div>
        <h4>Free Delivery</h4>
        <p>Across UAE</p>
      </div>
      <div class="product-feature-card">
        <div class="feat-icon">&#128736;</div>
        <h4>Setup &amp; Install</h4>
        <p>Professional Team</p>
      </div>
      <div class="product-feature-card">
        <div class="feat-icon">&#128337;</div>
        <h4>24/7 Support</h4>
        <p>Always Available</p>
      </div>
      <div class="product-feature-card">
        <div class="feat-icon">&#9989;</div>
        <h4>Quality Assured</h4>
        <p>4.9/5 Rating</p>
      </div>
    </div>
  </div>

  <div class="product-info">
    <h1>${product.name}</h1>
    <div class="product-badges">
      <span class="badge ${product.stock_status === 'in_stock' ? 'badge-stock' : 'badge-out'}">${stockLabel}</span>
      ${product.is_hot_sale ? '<span class="badge badge-hot">&#128293; Hot Sale</span>' : ''}
      ${product.is_rental ? '<span class="badge badge-rental">&#128260; Rental Available</span>' : ''}
      ${product.is_featured ? '<span class="badge badge-featured">&#11088; Featured</span>' : ''}
      <span class="badge" style="background:#e0f2fe;color:#0369a1;">&#128205; UAE &amp; GCC</span>
    </div>

    ${product.price_info ? `<div class="price-info"><p><strong>&#128176; Pricing:</strong> ${product.price_info}</p></div>` : ''}

    <div class="product-desc">
      ${product.description || product.short_description || ''}
    </div>

    <div class="book-section">
      <h3>&#128197; Book This Service</h3>
      <div class="book-btns">
        <button class="book-btn book-btn-primary" onclick="openBookingModal()">&#128203; Book Now</button>
        <a class="book-btn book-btn-wa" href="https://wa.me/971545424920?text=${encodeURIComponent('Hi Mahraj Industries, I am interested in: ' + product.name + '. Please share details and pricing.')}" target="_blank">&#128172; WhatsApp</a>
        <a class="book-btn book-btn-email" href="mailto:${COMPANY.email}?subject=${encodeURIComponent('Inquiry: ' + product.name)}&body=${encodeURIComponent('Hi Mahraj Industries,\\n\\nI am interested in: ' + product.name + '.\\nPlease share details, pricing, and availability.\\n\\nThank you.')}" target="_blank">&#9993; Email Us</a>
      </div>
      <p style="font-size:12px;color:#888;margin-top:12px;">&#128222; Or call directly: <a href="tel:${COMPANY.phone1}" style="color:#ea5501;text-decoration:none;font-weight:600;">${COMPANY.phone1}</a></p>
    </div>

    ${relatedHtml}
  </div>
</div>

<!-- FAQ Section -->
<div class="faq-section">
  <h2>Frequently Asked Questions</h2>
  <div class="faq-item" onclick="this.classList.toggle('open')">
    <div class="faq-q">How can I book ${product.name}? <span class="faq-arrow">&#9660;</span></div>
    <div class="faq-a">You can book ${product.name} by clicking the 'Book Now' button above, calling us at <a href="tel:${COMPANY.phone1}" style="color:#ea5501">${COMPANY.phone1}</a>, or WhatsApp us directly. Our team confirms availability and provides a quotation within 30 minutes.</div>
  </div>
  <div class="faq-item" onclick="this.classList.toggle('open')">
    <div class="faq-q">Is ${product.name} available for rental across UAE? <span class="faq-arrow">&#9660;</span></div>
    <div class="faq-a">${COMPANY.shortName} provides ${product.name} for both rental and purchase across Dubai, Abu Dhabi, Sharjah, and the entire UAE. We also serve clients in Saudi Arabia and other GCC countries.</div>
  </div>
  <div class="faq-item" onclick="this.classList.toggle('open')">
    <div class="faq-q">What is included in the rental price? <span class="faq-arrow">&#9660;</span></div>
    <div class="faq-a">Our rental packages typically include delivery, professional setup, and dismantling. Final pricing depends on location, quantity, and duration. Contact us for a detailed quote tailored to your event.</div>
  </div>
  <div class="faq-item" onclick="this.classList.toggle('open')">
    <div class="faq-q">What is your cancellation policy? <span class="faq-arrow">&#9660;</span></div>
    <div class="faq-a">All payments made after order confirmation are non-refundable. Final approval is granted only after price confirmation, client agreement, and payment receipt. Work, delivery, and installation will be scheduled after payment confirmation.</div>
  </div>
</div>

<!-- Why Choose Us Section -->
<section class="why-choose">
  <div class="container">
    <h2>Why Choose ${COMPANY.shortName}?</h2>
    <div class="why-grid">
      <div class="why-card">
        <div class="why-icon">&#127942;</div>
        <h4>25+ Years Experience</h4>
        <p>Trusted by 2,500+ clients across UAE, KSA &amp; GCC since 1998.</p>
      </div>
      <div class="why-card">
        <div class="why-icon">&#11088;</div>
        <h4>4.9/5 Star Rating</h4>
        <p>Rated 4.9 from 2,506 verified customer reviews.</p>
      </div>
      <div class="why-card">
        <div class="why-icon">&#128666;</div>
        <h4>Free UAE Delivery</h4>
        <p>Complimentary delivery, setup &amp; dismantling across all Emirates.</p>
      </div>
      <div class="why-card">
        <div class="why-icon">&#128737;</div>
        <h4>Premium Quality</h4>
        <p>ISO certified, highest quality event equipment and structures.</p>
      </div>
    </div>
  </div>
</section>

<div style="max-width:1200px;margin:0 auto;padding:32px 20px;">
  <div style="background:#fff;padding:24px;border-radius:12px;box-shadow:0 2px 12px rgba(0,0,0,0.06);">
    <h3 style="font-size:1.1rem;color:#1a1a2e;margin-bottom:12px">About ${COMPANY.shortName} Event Management</h3>
    <p style="color:#555;line-height:1.7;font-size:0.95rem"><a href="/" style="color:#ea5501;text-decoration:none">${COMPANY.shortName}</a> is the UAE's leading <a href="/events-managment/" style="color:#ea5501;text-decoration:none">event management</a> and equipment rental company. We provide <a href="/events-managment/" style="color:#ea5501;text-decoration:none">crowd control barriers</a>, tents, stages, furniture, portable cabins, and complete event infrastructure across Dubai, Abu Dhabi, Sharjah &amp; KSA. <a href="/contact-us/" style="color:#ea5501;text-decoration:none">Contact us</a> for a free consultation.</p>
  </div>
</div>

<!-- Booking Modal -->
<div class="booking-modal-overlay" id="bookingOverlay">
  <div class="booking-modal">
    <div class="booking-modal-header">
      <h3>&#128197; Book: ${product.name}</h3>
      <button class="booking-modal-close" onclick="closeBookingModal()">&times;</button>
    </div>
    <div id="bookingForm">
      <div class="booking-modal-body">
        <div class="form-group">
          <label>Full Name *</label>
          <input type="text" id="bkName" placeholder="Your full name" required>
        </div>
        <div class="form-group">
          <label>Contact Number *</label>
          <input type="tel" id="bkPhone" placeholder="+971 ..." required>
        </div>
        <div class="form-group">
          <label>Email Address *</label>
          <input type="email" id="bkEmail" placeholder="your@email.com" required>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div class="form-group">
            <label>Company / Individual</label>
            <select id="bkType"><option value="individual">Individual</option><option value="company">Company</option></select>
          </div>
          <div class="form-group">
            <label>Company Name</label>
            <input type="text" id="bkCompany" placeholder="Company name (if applicable)">
          </div>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div class="form-group">
            <label>Event Location</label>
            <input type="text" id="bkLocation" placeholder="Dubai, Abu Dhabi, etc.">
          </div>
          <div class="form-group">
            <label>Event Date</label>
            <input type="date" id="bkDate">
          </div>
        </div>
        <div class="form-group">
          <label>Additional Details</label>
          <textarea id="bkNotes" rows="3" placeholder="Quantity, special requirements, etc."></textarea>
        </div>
        ${TERMS_AND_CONDITIONS}
        <div style="margin-top:12px;display:flex;align-items:flex-start;gap:8px;">
          <input type="checkbox" id="bkTerms" style="width:auto;margin-top:3px;accent-color:#ea5501;">
          <label for="bkTerms" style="font-size:12px;color:#555;cursor:pointer;">I have read and agree to the above <strong>Terms &amp; Conditions</strong> of ${COMPANY.name}.</label>
        </div>
      </div>
      <div class="booking-modal-footer">
        <button class="book-btn" style="background:#e0e0e0;color:#555" onclick="closeBookingModal()">Cancel</button>
        <button class="book-btn book-btn-primary" id="bookConfirmBtn" onclick="submitBooking()">&#10003; Book &amp; Confirm</button>
      </div>
    </div>
    <div class="booking-success" id="bookingSuccess">
      <div style="font-size:48px;margin-bottom:16px;">&#9989;</div>
      <h3>Booking Confirmed!</h3>
      <p>Your booking reference: <strong id="bookingRef"></strong></p>
      <p style="color:#ea5501;font-weight:600;">Our team will contact you within 30 minutes for confirmation &amp; quotation.</p>
      <p style="font-size:12px;color:#888;margin-top:8px;">A confirmation email has been sent to our sales team.</p>
      <button class="book-btn book-btn-primary" style="margin-top:16px" onclick="downloadSlip()">&#128196; Download Booking Slip</button>
      <button class="book-btn" style="background:#e0e0e0;color:#555;margin-top:8px" onclick="closeBookingModal()">Close</button>
    </div>
  </div>
</div>

<!-- FOOTER (same as homepage) -->
<footer id="colophon" role="contentinfo" style="margin:0;padding:0;">
<div style="background:#0a0a0a;color:#ccc;font-family:'Inter','Segoe UI',sans-serif;">
  <div style="max-width:1200px;margin:0 auto;padding:50px 20px 30px;">
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:40px;">
      <div>
        <img decoding="async" loading="lazy" src="${COMPANY.logoUrl}" alt="${COMPANY.name}" style="max-width:260px;margin-bottom:18px;" />
        <p style="font-size:14px;line-height:1.7;color:#999;margin:0 0 20px;">Mahraj Industries is a UAE-based tents manufacturer, tents supplier, and tents fabricator providing tensile shades, modular cabins, metal works, and civil projects. Quality, reliability, and performance in every structure.</p>
        <div style="display:flex;gap:12px;margin-top:15px;">
          <a href="${COMPANY.facebookUrl}" target="_blank" rel="noopener" style="width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:center;transition:all 0.3s;text-decoration:none;" onmouseover="this.style.background='#e63946'" onmouseout="this.style.background='rgba(255,255,255,0.08)'">
            <svg width="16" height="16" fill="#fff" viewBox="0 0 24 24"><path d="M9 8H6v4h3v12h5V12h3.642L18 8h-4V6.333C14 5.378 14.192 5 15.115 5H18V0h-3.808C10.596 0 9 1.583 9 4.615V8z"/></svg>
          </a>
          <a href="${COMPANY.whatsappUrl}" target="_blank" rel="noopener" style="width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:center;transition:all 0.3s;text-decoration:none;" onmouseover="this.style.background='#25D366'" onmouseout="this.style.background='rgba(255,255,255,0.08)'">
            <svg width="16" height="16" fill="#fff" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
          </a>
          <a href="mailto:${COMPANY.email}" style="width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:center;transition:all 0.3s;text-decoration:none;" onmouseover="this.style.background='#e63946'" onmouseout="this.style.background='rgba(255,255,255,0.08)'">
            <svg width="16" height="16" fill="#fff" viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
          </a>
        </div>
        <div style="display:flex;gap:14px;margin-top:20px;align-items:center;">
          <div style="background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);border-radius:8px;padding:10px 14px;display:flex;align-items:center;gap:8px;min-width:120px;">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z" fill="#e63946" opacity="0.2"/><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm7 10c0 4.52-2.98 8.69-7 9.93-4.02-1.24-7-5.41-7-9.93V6.3l7-3.11 7 3.11V11z" fill="#e63946"/><path d="M10 15.17l-3.59-3.58L5 13l5 5 9-9-1.41-1.42L10 15.17z" fill="#e63946"/></svg>
            <div>
              <div style="color:#fff;font-size:11px;font-weight:700;line-height:1.2;">VERIFIED</div>
              <div style="color:#999;font-size:9px;line-height:1.2;">Trusted Supplier</div>
            </div>
          </div>
          <div style="background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);border-radius:8px;padding:10px 14px;display:flex;align-items:center;gap:8px;min-width:120px;">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" fill="#FFD700" opacity="0.2"/><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" fill="#FFD700"/><path d="M12 6l1.45 4.46H18l-3.73 2.71 1.43 4.38L12 14.84l-3.7 2.71 1.43-4.38L6 10.46h4.55L12 6z" fill="#FFD700"/></svg>
            <div>
              <div style="color:#fff;font-size:11px;font-weight:700;line-height:1.2;">TOP RATED</div>
              <div style="color:#999;font-size:9px;line-height:1.2;">UAE 2026</div>
            </div>
          </div>
        </div>
      </div>
      <div>
        <h4 style="color:#fff;font-size:17px;font-weight:700;margin:0 0 20px;padding-bottom:10px;border-bottom:2px solid #e63946;display:inline-block;">Quick Links</h4>
        <ul style="list-style:none;padding:0;margin:0;">
          <li style="margin-bottom:10px;"><a href="/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Home</a></li>
          <li style="margin-bottom:10px;"><a href="/about/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> About Us</a></li>
          <li style="margin-bottom:10px;"><a href="/our-services/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Products &amp; Services</a></li>
          <li style="margin-bottom:10px;"><a href="/tents-rental-uae/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Tents Rental</a></li>
          <li style="margin-bottom:10px;"><a href="/projects-clients/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Projects &amp; Clients</a></li>
          <li style="margin-bottom:10px;"><a href="/our-team/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Our Team</a></li>
          <li style="margin-bottom:10px;"><a href="/events-managment/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Events Management</a></li>
          <li style="margin-bottom:10px;"><a href="/contact-us/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Contact Us</a></li>
        </ul>
      </div>
      <div>
        <h4 style="color:#fff;font-size:17px;font-weight:700;margin:0 0 20px;padding-bottom:10px;border-bottom:2px solid #e63946;display:inline-block;">Our Services</h4>
        <ul style="list-style:none;padding:0;margin:0;">
          <li style="margin-bottom:10px;"><a href="/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Tents Manufacturer/Supplier</a></li>
          <li style="margin-bottom:10px;"><a href="/tents-rental-uae/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Tents Rental</a></li>
          <li style="margin-bottom:10px;"><a href="/events-managment/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Events Management</a></li>
          <li style="margin-bottom:10px;"><a href="/car-parking-shades-uae/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Car Parking Shades</a></li>
          <li style="margin-bottom:10px;"><a href="/tensile-shades-uae/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Tensile Shades</a></li>
          <li style="margin-bottom:10px;"><a href="/steel-works-uae/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Steel &amp; Metal Works</a></li>
          <li style="margin-bottom:10px;"><a href="/civil-works-uae/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Civil Works</a></li>
        </ul>
      </div>
      <div>
        <h4 style="color:#fff;font-size:17px;font-weight:700;margin:0 0 20px;padding-bottom:10px;border-bottom:2px solid #e63946;display:inline-block;">Contact Us</h4>
        <div style="margin-bottom:16px;display:flex;align-items:flex-start;gap:12px;">
          <div style="min-width:32px;height:32px;border-radius:50%;background:rgba(230,57,70,0.15);display:flex;align-items:center;justify-content:center;margin-top:2px;">
            <svg width="14" height="14" fill="#e63946" viewBox="0 0 24 24"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
          </div>
          <div>
            <a href="tel:+971545424920" style="color:#ccc;text-decoration:none;font-size:14px;display:block;margin-bottom:4px;">${COMPANY.phone1}</a>
            <a href="tel:+971522192226" style="color:#ccc;text-decoration:none;font-size:14px;display:block;">${COMPANY.phone2}</a>
          </div>
        </div>
        <div style="margin-bottom:16px;display:flex;align-items:flex-start;gap:12px;">
          <div style="min-width:32px;height:32px;border-radius:50%;background:rgba(230,57,70,0.15);display:flex;align-items:center;justify-content:center;margin-top:2px;">
            <svg width="14" height="14" fill="#e63946" viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
          </div>
          <a href="mailto:${COMPANY.email}" style="color:#ccc;text-decoration:none;font-size:14px;">${COMPANY.email}</a>
        </div>
        <div style="margin-bottom:16px;display:flex;align-items:flex-start;gap:12px;">
          <div style="min-width:32px;height:32px;border-radius:50%;background:rgba(230,57,70,0.15);display:flex;align-items:center;justify-content:center;margin-top:2px;">
            <svg width="14" height="14" fill="#e63946" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
          </div>
          <a href="${COMPANY.mapUrl}" target="_blank" rel="noopener" style="color:#ccc;text-decoration:none;font-size:14px;line-height:1.5;">${COMPANY.address}</a>
        </div>
        <a href="${COMPANY.brochureUrl}" target="_blank" style="display:inline-flex;align-items:center;gap:8px;background:linear-gradient(135deg,#e63946,#c62828);color:#fff;padding:10px 22px;border-radius:6px;text-decoration:none;font-size:13px;font-weight:600;margin-top:8px;transition:all 0.3s;" onmouseover="this.style.transform='translateY(-2px)';this.style.boxShadow='0 6px 20px rgba(230,57,70,0.4)'" onmouseout="this.style.transform='none';this.style.boxShadow='none'">
          <svg width="14" height="14" fill="#fff" viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>
          Download Brochure
        </a>
      </div>
    </div>
  </div>
  <div style="border-top:1px solid rgba(255,255,255,0.08);padding:18px 20px;text-align:center;">
    <p style="margin:0;font-size:13px;color:#666;">&copy; <span id="mahraj-footer-year">2026</span> <a href="/" style="color:#e63946;text-decoration:none;">${COMPANY.shortName}</a> - ${COMPANY.name}. All Rights Reserved.</p>
  </div>
</div>
<script>try{document.getElementById('mahraj-footer-year').textContent=new Date().getFullYear();}catch(e){}</script>
</footer>

<script>
function changeImg(el){document.getElementById('mainImg').src=el.src;document.querySelectorAll('.thumb-row img').forEach(i=>i.classList.remove('active'));el.classList.add('active');}

function openBookingModal(){document.getElementById('bookingOverlay').classList.add('active');document.body.style.overflow='hidden';}
function closeBookingModal(){document.getElementById('bookingOverlay').classList.remove('active');document.body.style.overflow='';document.getElementById('bookingForm').style.display='';document.getElementById('bookingSuccess').style.display='none';}

let currentBookingRef = '';
let currentBookingData = {};
async function submitBooking(){
  const name=document.getElementById('bkName').value.trim();
  const phone=document.getElementById('bkPhone').value.trim();
  const email=document.getElementById('bkEmail').value.trim();
  if(!name||!phone||!email){alert('Please fill in Name, Phone, and Email.');return;}
  if(!document.getElementById('bkTerms').checked){alert('Please accept the Terms & Conditions to proceed.');return;}
  const btn=document.getElementById('bookConfirmBtn');
  btn.disabled=true;btn.textContent='Submitting...';
  currentBookingData = {
    product_name: '${product.name.replace(/'/g, "\\'")}',
    contact_name: name,
    contact_email: email,
    contact_phone: phone,
    company_name: document.getElementById('bkCompany').value,
    client_type: document.getElementById('bkType').value,
    location: document.getElementById('bkLocation').value,
    event_date: document.getElementById('bkDate').value,
    notes: document.getElementById('bkNotes').value
  };
  try{
    const res=await fetch('/api/bookings',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({
      product_id:${product.id},product_name:'${product.name.replace(/'/g, "\\'")}',
      contact_name:name,contact_email:email,contact_phone:phone,
      company_name:document.getElementById('bkCompany').value,
      client_type:document.getElementById('bkType').value,
      location:document.getElementById('bkLocation').value,
      event_date:document.getElementById('bkDate').value,
      notes:document.getElementById('bkNotes').value
    })});
    const data=await res.json();
    if(data.success){
      currentBookingRef=data.booking_ref;
      document.getElementById('bookingRef').textContent=data.booking_ref;
      document.getElementById('bookingForm').style.display='none';
      document.getElementById('bookingSuccess').style.display='block';
    }else{alert(data.error||'Booking failed. Please try again.');}
  }catch(e){alert('Network error. Please try again.');}
  btn.disabled=false;btn.textContent='\\u2713 Book & Confirm';
}

function downloadSlip(){
  if(!currentBookingRef)return;
  const d = currentBookingData;
  const w=window.open('','_blank');
  w.document.write(\`<!DOCTYPE html><html><head><title>Booking Slip - \${currentBookingRef}</title>
  <style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:Arial,sans-serif;padding:40px;max-width:700px;margin:0 auto;color:#333}
  .slip-header{text-align:center;border-bottom:3px solid #ea5501;padding-bottom:20px;margin-bottom:24px}
  .slip-header img{height:50px;margin-bottom:10px}
  .slip-header h1{font-size:1.3rem;color:#1a1a2e}
  .slip-header p{font-size:12px;color:#888}
  .slip-ref{text-align:center;background:#fff8f5;padding:16px;border-radius:8px;margin-bottom:24px;border:2px solid #ea5501}
  .slip-ref h2{color:#ea5501;font-size:1.1rem}
  .slip-table{width:100%;border-collapse:collapse;margin-bottom:24px}
  .slip-table th,.slip-table td{padding:10px 14px;border:1px solid #e0e0e0;font-size:13px;text-align:left}
  .slip-table th{background:#f8f9fa;font-weight:600;width:35%}
  .slip-notice{background:#fff8f0;border:2px solid #f59e0b;border-radius:8px;padding:16px;text-align:center;margin-bottom:24px}
  .slip-notice p{font-size:14px;color:#92400e;font-weight:600}
  .slip-footer{text-align:center;font-size:11px;color:#999;border-top:1px solid #eee;padding-top:16px}
  .slip-terms{margin:24px 0;padding:16px;background:#fffbf0;border:1px solid #f0d8a8;border-radius:8px}
  .slip-terms h4{font-size:13px;color:#92400e;margin-bottom:10px}
  .slip-terms ol{padding-left:20px;font-size:11px;color:#78350f;line-height:1.7}
  @media print{body{padding:20px}button{display:none!important}.no-print{display:none!important}}
  </style></head><body>
  <div class="slip-header">
    <img src="/wp-content/uploads/2025/10/new-logo.png" alt="Mahraj Industries" onerror="this.style.display='none'">
    <h1>${COMPANY.name}</h1>
    <p>${COMPANY.address}</p>
    <p>${COMPANY.poBox} | ${COMPANY.phone1} | ${COMPANY.email}</p>
  </div>
  <div class="slip-ref"><h2>Booking Reference: \${currentBookingRef}</h2><p style="font-size:12px;color:#888;margin-top:4px">\${new Date().toLocaleDateString('en-US',{weekday:'long',year:'numeric',month:'long',day:'numeric'})}</p></div>
  <table class="slip-table">
    <tr><th>Service / Product</th><td>\${d.product_name}</td></tr>
    <tr><th>Customer Name</th><td>\${d.contact_name}</td></tr>
    <tr><th>Contact Number</th><td>\${d.contact_phone}</td></tr>
    <tr><th>Email</th><td>\${d.contact_email}</td></tr>
    <tr><th>Client Type</th><td>\${d.client_type==='company'?'Company':'Individual'}</td></tr>
    <tr><th>Company Name</th><td>\${d.company_name||'N/A'}</td></tr>
    <tr><th>Event Location</th><td>\${d.location||'To be confirmed'}</td></tr>
    <tr><th>Event Date</th><td>\${d.event_date||'To be confirmed'}</td></tr>
    <tr><th>Additional Notes</th><td>\${d.notes||'None'}</td></tr>
  </table>
  <div class="slip-notice">
    <p>&#128222; Our team will contact you within 30 minutes for confirmation &amp; quotation.</p>
    <p style="font-size:12px;color:#78350f;margin-top:6px;">For urgent inquiries: ${COMPANY.phone1} | WhatsApp available</p>
  </div>
  <div class="slip-terms">
    <h4>&#128221; Terms &amp; Conditions &ndash; ${COMPANY.shortName}</h4>
    <ol>
      <li>All bookings are subject to final price confirmation by ${COMPANY.shortName}.</li>
      <li>Final approval is granted only after price confirmation, client agreement, and payment receipt.</li>
      <li>Work, delivery, and installation will be scheduled after payment confirmation.</li>
      <li>All services and materials are subject to availability at the time of confirmation.</li>
      <li>Delivery timelines will be shared after final approval and may vary based on project scope.</li>
      <li>All payments made after order confirmation are non-refundable.</li>
      <li>Client is responsible for site readiness and access.</li>
      <li>${COMPANY.shortName} is not liable for delays due to external factors (weather, authority approvals, etc.).</li>
    </ol>
  </div>
  <div class="slip-footer">
    <p><strong>${COMPANY.name}</strong></p>
    <p>${COMPANY.address}</p>
    <p>${COMPANY.poBox} | ${COMPANY.phone1} | ${COMPANY.phone2}</p>
    <p>${COMPANY.email} | ${COMPANY.website}</p>
    <p style="margin-top:8px;">Rated 4.9/5 from 2,506 Verified Reviews</p>
    <p style="margin-top:8px;font-style:italic;">This is a booking confirmation slip. Final pricing and details will be confirmed by our team.</p>
  </div>
  <div style="text-align:center;margin-top:20px;" class="no-print">
    <button onclick="window.print()" style="background:#ea5501;color:#fff;border:none;padding:12px 30px;border-radius:8px;font-size:14px;font-weight:600;cursor:pointer;">Print / Save as PDF</button>
  </div>
  </body></html>\`);
  w.document.close();
}
</script>

</body>
</html>`;
}

// Event product individual page route handler
async function handleEventProductPage(c: any) {
  try {
    const db = c.env.DB
    await ensureDB(db)
    const slug = c.req.param('slug').replace(/\/$/, '')
    if (!slug || slug === 'index.html') return c.redirect('/events-managment/')

    const product = await db.prepare(
      `SELECT * FROM event_products WHERE slug = ? AND status = 'published'`
    ).bind(slug).first()

    if (!product) return c.redirect('/events-managment/')

    await db.prepare(`UPDATE event_products SET views = views + 1 WHERE slug = ?`).bind(slug).run()

    const related = await db.prepare(
      `SELECT id, name, slug, short_description, image, category, stock_status, is_hot_sale, is_rental
       FROM event_products WHERE category = ? AND slug != ? AND status = 'published'
       ORDER BY sort_order ASC LIMIT 4`
    ).bind((product as any).category, slug).all()

    return c.html(renderEventProductPage(product, related.results))
  } catch (e: any) {
    return c.redirect('/events-managment/')
  }
}

// Register both with and without trailing slash to handle all URL patterns
app.get('/events-managment/:slug', handleEventProductPage)
app.get('/events-managment/:slug/', handleEventProductPage)

// =========================================================
// Server-Side Rendered Individual Post Pages
// =========================================================

// Helper: Generate full HTML page for a blog/news post
function renderPostPage(post: any, related: any[], pageType: 'blogs' | 'news-press') {
  const date = post.published_at ? new Date(post.published_at).toLocaleDateString('en-US', {year:'numeric',month:'long',day:'numeric'}) : '';
  const catLabel = post.category === 'blog' ? 'Article' : post.category === 'news' ? 'News' : 'Press Release';
  const backLabel = pageType === 'blogs' ? 'Blog' : 'News & Press';
  const backUrl = `/${pageType}/`;
  const canonicalUrl = post.canonical_url || `https://mahrajindustries.com/${pageType}/${post.slug}/`;
  const metaTitle = post.meta_title || `${post.title} | Mahraj Industries`;
  const metaDesc = post.meta_description || post.excerpt || '';
  const metaKeywords = post.meta_keywords || post.tags || '';
  const ogImage = post.og_image || post.featured_image || '/wp-content/uploads/2025/10/LOGO-INDUSTRIES.png';
  const tags = post.tags ? post.tags.split(',').map((t: string) => t.trim()).filter(Boolean) : [];

  const relatedHtml = related.length > 0 ? `
    <section class="related-posts">
      <h3>Related Articles</h3>
      <div class="related-grid">
        ${related.map((r: any) => {
          const rBase = r.category === 'blog' ? 'blogs' : 'news-press';
          const rDate = r.published_at ? new Date(r.published_at).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'}) : '';
          return `<a href="/${rBase}/${r.slug}/" class="related-card">
            ${r.featured_image ? `<img src="${r.featured_image}" alt="${r.title}" loading="lazy" style="width:100%;height:140px;object-fit:cover;border-radius:8px 8px 0 0;margin-bottom:12px">` : ''}
            <h4>${r.title}</h4>
            <p>${rDate}</p>
          </a>`;
        }).join('')}
      </div>
    </section>` : '';

  const breadcrumbSchema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {"@type": "ListItem", "position": 1, "name": "Home", "item": "https://mahrajindustries.com/"},
      {"@type": "ListItem", "position": 2, "name": backLabel, "item": `https://mahrajindustries.com${backUrl}`},
      {"@type": "ListItem", "position": 3, "name": post.title, "item": canonicalUrl}
    ]
  });

  const articleSchema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": post.category === 'press-release' ? 'NewsArticle' : 'BlogPosting',
    "headline": post.title,
    "description": metaDesc,
    "image": ogImage.startsWith('http') ? ogImage : `https://mahrajindustries.com${ogImage}`,
    "author": {"@type": "Organization", "name": post.author || "Mahraj Industries"},
    "publisher": {
      "@type": "Organization",
      "name": "Mahraj Industries",
      "logo": {"@type": "ImageObject", "url": "https://mahrajindustries.com/wp-content/uploads/2025/10/LOGO-INDUSTRIES.png"}
    },
    "datePublished": post.published_at,
    "dateModified": post.updated_at || post.published_at,
    "mainEntityOfPage": {"@type": "WebPage", "@id": canonicalUrl},
    "keywords": metaKeywords,
    "url": canonicalUrl
  });

  return `<!DOCTYPE html>
<html lang="en-US" prefix="og: https://ogp.me/ns#">
<head>
<meta charset="UTF-8">
<meta name="theme-color" content="#ea5501">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<meta http-equiv="x-dns-prefetch-control" content="on">
<link rel="preconnect" href="https://fonts.googleapis.com" crossorigin>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" as="image" href="/wp-content/uploads/2025/10/new-logo.png" fetchpriority="high">

<title>${metaTitle}</title>
<meta name="description" content="${metaDesc}">
<meta name="robots" content="follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large">
<link rel="canonical" href="${canonicalUrl}">
<meta property="og:locale" content="en_US">
<meta property="og:type" content="article">
<meta property="og:title" content="${metaTitle}">
<meta property="og:description" content="${metaDesc}">
<meta property="og:url" content="${canonicalUrl}">
<meta property="og:site_name" content="Mahraj Industries">
<meta property="og:image" content="${ogImage}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="article:published_time" content="${post.published_at}">
<meta property="article:modified_time" content="${post.updated_at || post.published_at}">
<meta property="article:author" content="${post.author || 'Mahraj Industries'}">
${tags.map((t: string) => `<meta property="article:tag" content="${t}">`).join('\n')}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${metaTitle}">
<meta name="twitter:description" content="${metaDesc}">
<meta name="twitter:image" content="${ogImage}">
<meta name="keywords" content="${metaKeywords}">
<meta name="author" content="${post.author || 'Mahraj Industries'}">
<meta name="geo.region" content="AE-DU">
<meta name="geo.placename" content="Dubai, United Arab Emirates">
<link rel="alternate" hreflang="en" href="${canonicalUrl}">
<link rel="alternate" hreflang="x-default" href="${canonicalUrl}">
<link rel="alternate" type="application/rss+xml" title="Mahraj Industries Blog Feed" href="/api/blog-feed.xml">

<script type="application/ld+json">${articleSchema}</script>
<script type="application/ld+json">${breadcrumbSchema}</script>

<link rel="icon" href="/wp-content/uploads/2025/10/logo-100x100.png" sizes="32x32">
<link rel="icon" href="/wp-content/uploads/2025/10/logo-300x300.png" sizes="192x192">
<link rel="apple-touch-icon" href="/wp-content/uploads/2025/10/logo-300x300.png">

<link rel="stylesheet" href="/static/litespeed-ucss.css" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="/static/litespeed-ucss.css"></noscript>
<link rel="stylesheet" href="/static/menu-styles.css" media="print" onload="this.media='all'">
<noscript><link rel="stylesheet" href="/static/menu-styles.css"></noscript>
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"></noscript>

<script defer type="text/javascript" src="/wp-includes/js/jquery/jquery.min.js?ver=3.7.1"></script>

<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Inter','Space Grotesk',sans-serif;color:#333;background:#f8f9fa;line-height:1.6}
.elementor-menu-toggle,.elementor-nav-menu--dropdown,.elementor-nav-menu__container{display:none!important}
.mahraj-navbar{display:flex;align-items:center;justify-content:space-between;max-width:1200px;margin:0 auto;padding:10px 20px;position:relative}
.mahraj-navbar .mahraj-logo img{height:42px;width:auto;display:block}
.mahraj-navbar .mahraj-logo{text-decoration:none;flex-shrink:0}
.mahraj-nav-links{display:flex;align-items:center;gap:0;list-style:none;margin:0;padding:0}
.mahraj-nav-links>li{position:relative}
.mahraj-nav-links>li>a{color:#e0e0e0;text-decoration:none;font-size:14px;font-weight:500;padding:12px 14px;display:flex;align-items:center;gap:4px;font-family:'Inter',sans-serif;white-space:nowrap}
.mahraj-nav-links>li>a:hover{color:#ea5501}
.mahraj-nav-links>li>a.mahraj-cta-btn{background:#ea5501;color:#fff;border-radius:4px;padding:10px 18px;margin-left:8px}
.mahraj-nav-links>li>a.mahraj-cta-btn:hover{background:#d44a00}
.mahraj-dropdown{display:none;position:absolute;top:100%;left:0;background:#1f1f1f;min-width:220px;border-radius:0 0 8px 8px;box-shadow:0 8px 24px rgba(0,0,0,0.3);z-index:100;padding:8px 0}
.mahraj-nav-links>li:hover>.mahraj-dropdown{display:block}
.mahraj-dropdown a{display:block;padding:10px 20px;color:#ccc;text-decoration:none;font-size:13px;font-weight:400;transition:all 0.2s}
.mahraj-dropdown a:hover{color:#ea5501;background:rgba(234,85,1,0.05)}
.mahraj-hamburger{display:none;flex-direction:column;gap:5px;background:none;border:none;cursor:pointer;padding:8px}
.mahraj-hamburger span{display:block;width:24px;height:2px;background:#fff;transition:0.3s}
@media(max-width:1024px){.mahraj-nav-links,.mahraj-navbar>.mahraj-cta-btn{display:none!important}.mahraj-hamburger{display:flex!important}}

/* Post Page Styles */
.post-hero{background:linear-gradient(135deg,#1a1a2e 0%,#16213e 50%,#0f3460 100%);padding:60px 20px 40px;color:#fff;text-align:center}
.post-hero .breadcrumb{font-size:14px;opacity:0.7;margin-bottom:16px}
.post-hero .breadcrumb a{color:#ea5501;text-decoration:none}
.post-hero .breadcrumb a:hover{text-decoration:underline}
.post-hero h1{font-size:2.2rem;font-weight:700;max-width:800px;margin:0 auto 16px;line-height:1.3}
.post-hero .post-meta{display:flex;justify-content:center;gap:16px;flex-wrap:wrap;font-size:14px;opacity:0.8}
.post-hero .cat-badge{background:rgba(234,85,1,0.3);color:#fff;padding:4px 14px;border-radius:20px;font-size:12px;font-weight:600;text-transform:uppercase}

.post-container{max-width:800px;margin:0 auto;padding:40px 20px}
.post-featured-img{width:100%;max-height:450px;object-fit:cover;border-radius:12px;margin-bottom:32px;box-shadow:0 4px 20px rgba(0,0,0,0.1)}
.post-content{font-size:1.05rem;line-height:1.9;color:#444}
.post-content h2{font-size:1.6rem;color:#1a1a2e;margin:36px 0 16px;font-weight:700;border-left:4px solid #ea5501;padding-left:16px}
.post-content h3{font-size:1.3rem;color:#1a1a2e;margin:28px 0 12px;font-weight:600}
.post-content p{margin-bottom:18px}
.post-content ul,.post-content ol{margin:18px 0;padding-left:28px}
.post-content li{margin-bottom:10px}
.post-content strong{color:#1a1a2e}
.post-content a{color:#ea5501;text-decoration:none;border-bottom:1px solid rgba(234,85,1,0.3)}
.post-content a:hover{border-bottom-color:#ea5501}
.post-content blockquote{border-left:4px solid #ea5501;padding:16px 20px;margin:24px 0;background:#fff8f5;border-radius:0 8px 8px 0;font-style:italic;color:#555}
.post-content img{max-width:100%;height:auto;border-radius:8px;margin:16px 0}

.post-tags-section{margin-top:36px;padding-top:24px;border-top:2px solid #f0f0f0}
.post-tags-section h4{font-size:14px;font-weight:600;color:#555;margin-bottom:12px}
.post-tags-section .tag{display:inline-block;background:#f5f5f5;color:#555;padding:6px 14px;border-radius:20px;margin:4px;font-size:13px;text-decoration:none;transition:all 0.3s}
.post-tags-section .tag:hover{background:#ea5501;color:#fff}

.post-share{margin-top:32px;padding:24px;background:#fff;border-radius:12px;box-shadow:0 2px 12px rgba(0,0,0,0.06);text-align:center}
.post-share h4{font-size:15px;color:#555;margin-bottom:16px}
.share-btns{display:flex;justify-content:center;gap:12px;flex-wrap:wrap}
.share-btns a{display:inline-flex;align-items:center;gap:8px;padding:10px 20px;border-radius:8px;color:#fff;text-decoration:none;font-size:14px;font-weight:500;transition:opacity 0.3s}
.share-btns a:hover{opacity:0.85}
.share-fb{background:#1877f2}
.share-tw{background:#1da1f2}
.share-li{background:#0a66c2}
.share-wa{background:#25d366}
.share-email{background:#555}

.related-posts{margin-top:48px;padding-top:32px;border-top:2px solid #f0f0f0}
.related-posts h3{font-size:1.4rem;margin-bottom:24px;color:#1a1a2e}
.related-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:20px}
.related-card{background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,0.06);text-decoration:none;color:inherit;transition:all 0.3s}
.related-card:hover{transform:translateY(-3px);box-shadow:0 6px 24px rgba(0,0,0,0.12)}
.related-card h4{font-size:0.95rem;color:#1a1a2e;padding:14px 16px 8px;line-height:1.4}
.related-card p{font-size:0.8rem;color:#999;padding:0 16px 14px}

.post-nav{display:flex;justify-content:center;margin-top:40px;margin-bottom:40px}
.post-nav a{display:inline-flex;align-items:center;gap:8px;padding:12px 28px;background:#ea5501;color:#fff;text-decoration:none;border-radius:8px;font-weight:600;font-size:15px;transition:background 0.3s}
.post-nav a:hover{background:#d44a00}

.post-footer-seo{max-width:800px;margin:0 auto 40px;padding:24px;background:#fff;border-radius:12px;box-shadow:0 2px 12px rgba(0,0,0,0.06)}
.post-footer-seo h3{font-size:1.1rem;color:#1a1a2e;margin-bottom:12px}
.post-footer-seo p{color:#555;line-height:1.7;font-size:0.95rem}
.post-footer-seo a{color:#ea5501;text-decoration:none}

@media(max-width:768px){
  .post-hero h1{font-size:1.6rem}
  .post-container{padding:24px 16px}
  .share-btns{flex-direction:column}
  .share-btns a{justify-content:center}
  .related-grid{grid-template-columns:1fr}
}
</style>
</head>
<body class="root-node">

<header style="background:#1f1f1f;position:sticky;top:0;z-index:999;box-shadow:0 2px 10px rgba(0,0,0,0.3)">
<nav class="mahraj-navbar">
  <a href="/" class="mahraj-logo"><img decoding="async" fetchpriority="high" loading="eager" src="/wp-content/uploads/2025/10/new-logo.png" alt="Mahraj Industries" width="184" height="50" style="height:50px;width:auto;" /></a>
  <ul class="mahraj-nav-links">
    <li><a href="/">Home</a></li>
    <li><a href="/about/">About Us</a></li>
    <li>
      <a href="/our-services/">Services &amp; Products <span class="mahraj-arrow">&#9660;</span></a>
      <div class="mahraj-dropdown">
        <a href="/">Tents Manufacturer/Supplier</a>
        <a href="/tents-rental-uae/">Tents Rental</a>
        <a href="/events-managment/">Events Management</a>
        <a href="/car-parking-shades-uae/">Car Parking Shades</a>
        <a href="/tensile-shades-uae/">Tensile Shades</a>
        <a href="/steel-works-uae/">Steel &amp; Metal Works</a>
        <a href="/civil-works-uae/">Civil Works</a>
        <a href="/our-services/tents/labour-tents/">Labour Rest Area Tent</a>
        <a href="/film-infrastructure/">Film Infrastructure</a>
        <a href="/ramadan-tents/">Ramadan Tents</a>
        <a href="/portacabins-in-uae/">Portacabins</a>
      </div>
    </li>
    <li><a href="/projects-clients/">Projects &amp; Clients</a></li>
    <li><a href="/blogs/">Blog</a></li>
    <li><a href="/news-press/">News</a></li>
    <li><a href="/our-team/">Our Team</a></li>
    <li><a href="/contact-us/" class="mahraj-cta-btn">Contact Us</a></li>
  </ul>
  <button class="mahraj-hamburger" onclick="toggleMahrajMenu()" aria-label="Menu">
    <span></span><span></span><span></span>
  </button>
</nav>
</header>

<div class="mahraj-mobile-overlay" id="mahrajOverlay" onclick="toggleMahrajMenu()"></div>
<div class="mahraj-mobile-sidebar" id="mahrajSidebar">
  <div style="display:flex;justify-content:space-between;align-items:center;padding:15px 20px;border-bottom:1px solid rgba(255,255,255,0.1);">
    <a href="/"><img src="/wp-content/uploads/2025/10/new-logo.png" alt="Mahraj" style="height:35px;width:auto;"></a>
    <button onclick="toggleMahrajMenu()" style="background:none;border:none;color:#fff;font-size:24px;cursor:pointer;">&times;</button>
  </div>
  <div class="mahraj-mobile-nav">
    <a href="/" class="mahraj-m-item">Home</a>
    <a href="/about/" class="mahraj-m-item">About Us</a>
    <div>
      <div style="display:flex;align-items:center;">
        <a href="/our-services/" class="mahraj-m-item" style="flex:1;">Services &amp; Products</a>
        <button class="mahraj-m-toggle" onclick="toggleMahrajSub(this)" style="margin-right:15px;">&#9660;</button>
      </div>
      <div class="mahraj-m-sub">
        <a href="/">Tents Manufacturer/Supplier</a>
        <a href="/tents-rental-uae/">Tents Rental</a>
        <a href="/events-managment/">Events Management</a>
        <a href="/car-parking-shades-uae/">Car Parking Shades</a>
        <a href="/tensile-shades-uae/">Tensile Shades</a>
        <a href="/steel-works-uae/">Steel &amp; Metal Works</a>
        <a href="/civil-works-uae/">Civil Works</a>
        <a href="/our-services/tents/labour-tents/">Labour Rest Area Tent</a>
        <a href="/film-infrastructure/">Film Infrastructure</a>
        <a href="/ramadan-tents/">Ramadan Tents</a>
        <a href="/portacabins-in-uae/">Portacabins</a>
      </div>
    </div>
    <a href="/projects-clients/" class="mahraj-m-item">Projects &amp; Clients</a>
    <a href="/blogs/" class="mahraj-m-item">Blog</a>
    <a href="/news-press/" class="mahraj-m-item">News &amp; Press</a>
    <a href="/our-team/" class="mahraj-m-item">Our Team</a>
    <a href="/contact-us/" class="mahraj-m-item" style="color:#e63946;">Contact Us</a>
  </div>
</div>

<script>
function toggleMahrajMenu(){document.getElementById('mahrajSidebar').classList.toggle('active');document.getElementById('mahrajOverlay').classList.toggle('active');document.querySelector('.mahraj-hamburger').classList.toggle('active');document.body.style.overflow=document.getElementById('mahrajSidebar').classList.contains('active')?'hidden':'';}
function toggleMahrajSub(btn){btn.classList.toggle('open');var sub=btn.closest('div').querySelector(':scope > .mahraj-m-sub')||btn.parentElement.nextElementSibling;if(sub&&sub.classList.contains('mahraj-m-sub')){sub.classList.toggle('open');}}
</script>

<section class="post-hero">
  <div class="breadcrumb"><a href="/">Home</a> &raquo; <a href="${backUrl}">${backLabel}</a> &raquo; <strong>${post.title}</strong></div>
  <h1>${post.title}</h1>
  <div class="post-meta">
    <span class="cat-badge">${catLabel}</span>
    <span>${date}</span>
    <span>By ${post.author || 'Mahraj Industries'}</span>
    <span>${post.views || 0} views</span>
  </div>
</section>

<div class="post-container">
  ${post.featured_image ? `<img class="post-featured-img" src="${post.featured_image}" alt="${post.title}" loading="eager">` : ''}
  
  <article class="post-content">
    ${post.content}
  </article>

  ${tags.length > 0 ? `
  <div class="post-tags-section">
    <h4>Tags:</h4>
    ${tags.map((t: string) => `<a href="/${pageType}/?tag=${encodeURIComponent(t)}" class="tag">${t}</a>`).join('')}
  </div>` : ''}

  <div class="post-share">
    <h4>Share This ${catLabel}</h4>
    <div class="share-btns">
      <a href="https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(canonicalUrl)}" target="_blank" rel="noopener noreferrer" class="share-fb">&#9758; Facebook</a>
      <a href="https://twitter.com/intent/tweet?url=${encodeURIComponent(canonicalUrl)}&text=${encodeURIComponent(post.title)}" target="_blank" rel="noopener noreferrer" class="share-tw">&#9758; Twitter</a>
      <a href="https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(canonicalUrl)}&title=${encodeURIComponent(post.title)}" target="_blank" rel="noopener noreferrer" class="share-li">&#9758; LinkedIn</a>
      <a href="https://wa.me/?text=${encodeURIComponent(post.title + ' ' + canonicalUrl)}" target="_blank" rel="noopener noreferrer" class="share-wa">&#9758; WhatsApp</a>
      <a href="mailto:?subject=${encodeURIComponent(post.title)}&body=${encodeURIComponent('Check out this article: ' + canonicalUrl)}" class="share-email">&#9993; Email</a>
    </div>
  </div>

  ${relatedHtml}

  <div class="post-nav">
    <a href="${backUrl}">&larr; Back to ${backLabel}</a>
  </div>
</div>

<div class="post-footer-seo">
  <h3>About Mahraj Industries</h3>
  <p><a href="/">Mahraj Industries</a> is a leading <a href="/our-services/">tents manufacturer</a> and infrastructure provider in the UAE, serving Dubai, Abu Dhabi, and across the GCC since 1998. We specialize in <a href="/tensile-shades-uae/">tensile shade structures</a>, <a href="/car-parking-shades-uae/">car parking shades</a>, <a href="/steel-works-uae/">steel &amp; metal works</a>, <a href="/civil-works-uae/">civil construction</a>, <a href="/events-managment/">event management</a>, and <a href="/film-infrastructure/">film infrastructure services</a>. <a href="/contact-us/">Contact us</a> for a free consultation.</p>
</div>

</body>
</html>`;
}

// Blog individual post route: /blogs/:slug/ or /blogs/:slug
app.get('/blogs/:slug', async (c) => {
  try {
    const db = c.env.DB
    await ensureDB(db)
    const slug = c.req.param('slug').replace(/\/$/, '')

    if (!slug || slug === 'index.html') {
      return c.redirect('/blogs/')
    }

    const post = await db.prepare(
      `SELECT * FROM posts WHERE slug = ? AND status = 'published'`
    ).bind(slug).first()

    if (!post) {
      return c.redirect('/blogs/')
    }

    // Increment views
    await db.prepare(
      `UPDATE posts SET views = views + 1 WHERE slug = ?`
    ).bind(slug).run()

    // Get related posts
    const related = await db.prepare(
      `SELECT id, title, slug, excerpt, featured_image, category, published_at
       FROM posts WHERE category = ? AND slug != ? AND status = 'published'
       ORDER BY published_at DESC LIMIT 3`
    ).bind((post as any).category, slug).all()

    const html = renderPostPage(post, related.results, 'blogs')
    return c.html(html)
  } catch (e: any) {
    return c.redirect('/blogs/')
  }
})

// News/Press individual post route: /news-press/:slug/ or /news-press/:slug
app.get('/news-press/:slug', async (c) => {
  try {
    const db = c.env.DB
    await ensureDB(db)
    const slug = c.req.param('slug').replace(/\/$/, '')

    if (!slug || slug === 'index.html') {
      return c.redirect('/news-press/')
    }

    const post = await db.prepare(
      `SELECT * FROM posts WHERE slug = ? AND status = 'published'`
    ).bind(slug).first()

    if (!post) {
      return c.redirect('/news-press/')
    }

    // Increment views
    await db.prepare(
      `UPDATE posts SET views = views + 1 WHERE slug = ?`
    ).bind(slug).run()

    // Get related posts
    const related = await db.prepare(
      `SELECT id, title, slug, excerpt, featured_image, category, published_at
       FROM posts WHERE category = ? AND slug != ? AND status = 'published'
       ORDER BY published_at DESC LIMIT 3`
    ).bind((post as any).category, slug).all()

    const html = renderPostPage(post, related.results, 'news-press')
    return c.html(html)
  } catch (e: any) {
    return c.redirect('/news-press/')
  }
})

// =========================================================
// SEO Routes - Sitemap & RSS Feed
// =========================================================
app.get('/api/blog-sitemap.xml', async (c) => {
  try {
    const db = c.env.DB
    await ensureDB(db)

    const posts = await db.prepare(
      `SELECT slug, category, updated_at, published_at FROM posts WHERE status = 'published' ORDER BY published_at DESC`
    ).all()

    const baseUrl = 'https://mahrajindustries.com'
    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${baseUrl}/blogs/</loc><changefreq>daily</changefreq><priority>0.8</priority></url>
  <url><loc>${baseUrl}/news-press/</loc><changefreq>weekly</changefreq><priority>0.7</priority></url>`

    posts.results.forEach((p: any) => {
      const pageBase = p.category === 'blog' ? 'blogs' : 'news-press'
      xml += `
  <url>
    <loc>${baseUrl}/${pageBase}/${p.slug}/</loc>
    <lastmod>${p.updated_at || p.published_at}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.6</priority>
  </url>`
    })

    xml += '\n</urlset>'
    return c.text(xml, 200, { 'Content-Type': 'application/xml' })
  } catch (e: any) {
    return c.text('Error generating sitemap', 500)
  }
})

// RSS Feed
app.get('/api/blog-feed.xml', async (c) => {
  try {
    const db = c.env.DB
    await ensureDB(db)

    const posts = await db.prepare(
      `SELECT title, slug, excerpt, category, author, published_at FROM posts WHERE status = 'published' ORDER BY published_at DESC LIMIT 20`
    ).all()

    const baseUrl = 'https://mahrajindustries.com'
    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Mahraj Industries Blog &amp; News</title>
  <link>${baseUrl}/blogs/</link>
  <description>Latest updates, industry insights, and news from Mahraj Industries - Leading Tents Manufacturer UAE</description>
  <language>en-US</language>
  <atom:link href="${baseUrl}/api/blog-feed.xml" rel="self" type="application/rss+xml"/>`

    posts.results.forEach((p: any) => {
      const pageBase = (p as any).category === 'blog' ? 'blogs' : 'news-press'
      xml += `
  <item>
    <title>${(p as any).title}</title>
    <link>${baseUrl}/${pageBase}/${(p as any).slug}/</link>
    <description>${(p as any).excerpt || ''}</description>
    <author>${(p as any).author}</author>
    <pubDate>${new Date((p as any).published_at).toUTCString()}</pubDate>
    <guid>${baseUrl}/${pageBase}/${(p as any).slug}/</guid>
  </item>`
    })

    xml += '\n</channel>\n</rss>'
    return c.text(xml, 200, { 'Content-Type': 'application/xml' })
  } catch (e: any) {
    return c.text('Error generating feed', 500)
  }
})

export default app
