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
