import { Hono } from 'hono'
import { cors } from 'hono/cors'

type Bindings = {
  DB: D1Database;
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
}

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
