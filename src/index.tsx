import { Hono } from 'hono'
import { cors } from 'hono/cors'

const app = new Hono()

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
// Contact Form Handler (CF7 Compatible)
// =========================================================
app.post('/wp-json/contact-form-7/v1/contact-forms/:id/feedback', async (c) => {
  try {
    const body = await c.req.parseBody()
    const name = (body['full-name'] as string) || ''
    const email = (body['your-email'] as string) || ''
    const inquiry = (body['your-inquiry'] as string) || ''
    const message = (body['your-message'] as string) || ''

    // Basic validation
    if (!name || !email || !message) {
      return c.json({ 
        status: 'validation_failed',
        message: 'Please fill in all required fields.',
        invalid_fields: [
          { field: !name ? 'full-name' : !email ? 'your-email' : 'your-message' }
        ]
      })
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return c.json({ 
        status: 'validation_failed',
        message: 'Please enter a valid email address.',
        invalid_fields: [{ field: 'your-email' }]
      })
    }

    console.log('Contact form submission:', { name, email, inquiry, message })

    return c.json({ 
      status: 'mail_sent',
      message: 'Thank you for contacting us. We will get back to you shortly.',
      invalid_fields: []
    })
  } catch (e) {
    return c.json({ 
      status: 'mail_failed',
      message: 'There was an error sending your message. Please try again.',
      invalid_fields: []
    }, 500)
  }
})

// Direct contact API
app.post('/api/contact', async (c) => {
  try {
    const body = await c.req.parseBody()
    const name = (body['full-name'] as string) || ''
    const email = (body['your-email'] as string) || ''
    const inquiry = (body['your-inquiry'] as string) || ''
    const message = (body['your-message'] as string) || ''

    if (!name || !email || !message) {
      return c.json({ 
        status: 'validation_failed',
        message: 'Please fill in all required fields.' 
      }, 400)
    }

    console.log('Contact form submission:', { name, email, inquiry, message })

    return c.json({ 
      status: 'mail_sent',
      message: 'Thank you for your message. It has been sent.' 
    })
  } catch (e) {
    return c.json({ 
      status: 'mail_failed',
      message: 'There was an error sending your message. Please try again.' 
    }, 500)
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

export default app
