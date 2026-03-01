#!/usr/bin/env python3
"""
Create the Events Management page at /events-managment/index.html
Uses the same nav/footer/loader from about page as template, 
with new custom content featuring all rental products from Mahraj Events.
"""

import os

PROJECT = "/home/user/webapp/public"

# Read template parts
with open('/tmp/page_head.txt', 'r') as f: head_tmpl = f.read()
with open('/tmp/page_loader.txt', 'r') as f: loader_tmpl = f.read()
with open('/tmp/page_nav.txt', 'r') as f: nav_tmpl = f.read()
with open('/tmp/page_footer.txt', 'r') as f: footer_tmpl = f.read()

# Modify head for events management page - replace title and meta but keep structure
# We need a clean head with events management specific meta
custom_head = '''<!DOCTYPE html><html lang="en-US" prefix="og: https://ogp.me/ns#"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
<title>Event Management &amp; Rental Services UAE | Mahraj Industries</title>
<meta name="description" content="Mahraj Industries offers premium event management and rental services across UAE. Crowd control barriers, tents, furniture, stage, lighting, fabrication, power & AC solutions for all events."/>
<meta name="robots" content="follow, index, max-snippet:-1, max-video-preview:-1, max-image-preview:large"/>
<link rel="canonical" href="/events-managment/" />
<meta property="og:locale" content="en_US" />
<meta property="og:type" content="article" />
<meta property="og:title" content="Event Management & Rental Services UAE | Mahraj Industries" />
<meta property="og:description" content="Mahraj Industries offers premium event management and rental services across UAE. Crowd control barriers, tents, furniture, stage, lighting, fabrication, power & AC solutions." />
<meta property="og:url" content="/events-managment/" />
<meta property="og:site_name" content="mahrajindustries.com" />
<meta property="og:image" content="/wp-content/uploads/2025/10/LOGO-INDUSTRIES.png" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="Event Management & Rental Services UAE | Mahraj Industries" />
<meta name="twitter:description" content="Premium event management and rental services across UAE - barriers, tents, furniture, stage, lighting and more." />
<link rel="icon" href="/wp-content/uploads/2025/10/logo-100x100.png" sizes="32x32" />
<link rel="icon" href="/wp-content/uploads/2025/10/logo-300x300.png" sizes="192x192" />
<link rel="apple-touch-icon" href="/wp-content/uploads/2025/10/logo-300x300.png" />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
'''

# Extract the menu CSS from head template
menu_css_start = head_tmpl.find('<!-- MAHRAJ REDESIGNED MENU STYLES START -->')
menu_css_end = head_tmpl.find('<!-- MAHRAJ REDESIGNED MENU STYLES END -->') + len('<!-- MAHRAJ REDESIGNED MENU STYLES END -->')
menu_css = head_tmpl[menu_css_start:menu_css_end] if menu_css_start > 0 else ''

# The events page content
events_page_content = '''
<!-- EVENTS MANAGEMENT PAGE STYLES -->
<style id="events-page-styles">
/* Reset and base */
.events-page { font-family: 'Inter', sans-serif; color: #333; overflow-x: hidden; }
.events-page * { box-sizing: border-box; }

/* Hero Slider */
.events-hero {
  position: relative;
  width: 100%;
  height: 65vh;
  min-height: 400px;
  max-height: 600px;
  overflow: hidden;
  background: #0a0a0a;
}
.events-hero-slides {
  display: flex;
  width: 700%;
  height: 100%;
  animation: eventsSlideAuto 28s ease-in-out infinite;
}
.events-hero-slide {
  width: 14.2857%;
  height: 100%;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 40px 20px;
}
.events-hero-slide::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0; bottom: 0;
  background: linear-gradient(135deg, rgba(10,10,10,0.8), rgba(30,15,10,0.65));
  z-index: 1;
}
.events-hero-slide .slide-content {
  position: relative;
  z-index: 2;
  max-width: 800px;
}
.events-hero-slide h2 {
  color: #fff;
  font-size: clamp(24px, 4vw, 48px);
  font-weight: 800;
  margin: 0 0 15px;
  text-shadow: 0 2px 20px rgba(0,0,0,0.5);
}
.events-hero-slide p {
  color: rgba(255,255,255,0.85);
  font-size: clamp(14px, 2vw, 18px);
  margin: 0 0 25px;
  line-height: 1.6;
}
.events-hero-slide .slide-btn {
  display: inline-block;
  background: linear-gradient(135deg, #e63946, #c62828);
  color: #fff;
  padding: 12px 32px;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 600;
  font-size: 14px;
  transition: all 0.3s;
}
.events-hero-slide .slide-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(230,57,70,0.4);
}

/* Slide backgrounds */
.events-hero-slide:nth-child(1) { background: linear-gradient(135deg, #1a0f0a, #2d1910, #0a0a0a); }
.events-hero-slide:nth-child(2) { background: linear-gradient(135deg, #0a1a2a, #1a2a3a, #0a0f1a); }
.events-hero-slide:nth-child(3) { background: linear-gradient(135deg, #1a1a0a, #2a2a10, #0a0a0a); }
.events-hero-slide:nth-child(4) { background: linear-gradient(135deg, #0a1a0a, #102a10, #0a0a0a); }
.events-hero-slide:nth-child(5) { background: linear-gradient(135deg, #1a0a1a, #2a102a, #0a0a0a); }
.events-hero-slide:nth-child(6) { background: linear-gradient(135deg, #0a0a1a, #10102a, #0a0a0a); }
.events-hero-slide:nth-child(7) { background: linear-gradient(135deg, #1a100a, #2a1a10, #0a0a0a); }

@keyframes eventsSlideAuto {
  0%, 10%    { transform: translateX(0); }
  14.28%, 24.28% { transform: translateX(-14.2857%); }
  28.57%, 38.57% { transform: translateX(-28.5714%); }
  42.85%, 52.85% { transform: translateX(-42.8571%); }
  57.14%, 67.14% { transform: translateX(-57.1428%); }
  71.42%, 81.42% { transform: translateX(-71.4285%); }
  85.71%, 95.71% { transform: translateX(-85.7142%); }
  100% { transform: translateX(0); }
}

/* Slider dots */
.events-hero-dots {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
  z-index: 5;
}
.events-hero-dots span {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: rgba(255,255,255,0.3);
  cursor: pointer;
  transition: all 0.3s;
}
.events-hero-dots span.active {
  background: #e63946;
  width: 30px;
  border-radius: 5px;
}

/* Intro Section */
.events-intro {
  padding: 60px 20px;
  text-align: center;
  background: #fff;
}
.events-intro .container { max-width: 900px; margin: 0 auto; }
.events-intro .label {
  color: #e63946;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 3px;
  text-transform: uppercase;
  margin-bottom: 12px;
}
.events-intro h2 {
  font-size: clamp(24px, 3.5vw, 38px);
  font-weight: 800;
  color: #1a1a2e;
  margin: 0 0 20px;
  line-height: 1.3;
}
.events-intro p {
  font-size: 16px;
  line-height: 1.7;
  color: #666;
  margin: 0;
}

/* Categories Section */
.events-categories {
  padding: 60px 20px;
  background: #f8f9fa;
}
.events-categories .container { max-width: 1200px; margin: 0 auto; }
.events-categories h2 {
  text-align: center;
  font-size: clamp(22px, 3vw, 34px);
  font-weight: 800;
  color: #1a1a2e;
  margin: 0 0 10px;
}
.events-categories .subtitle {
  text-align: center;
  color: #888;
  font-size: 15px;
  margin: 0 0 40px;
}
.events-cat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 24px;
}
.events-cat-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0,0,0,0.06);
  transition: all 0.4s cubic-bezier(0.22,1,0.36,1);
  cursor: pointer;
}
.events-cat-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 12px 40px rgba(0,0,0,0.12);
}
.events-cat-card .cat-icon {
  height: 180px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 60px;
  background: linear-gradient(135deg, #f8f9fa, #eee);
  transition: all 0.4s;
}
.events-cat-card:hover .cat-icon {
  background: linear-gradient(135deg, #e63946, #c62828);
  color: #fff;
}
.events-cat-card .cat-icon svg { transition: transform 0.4s; }
.events-cat-card:hover .cat-icon svg { transform: scale(1.15); }
.events-cat-card .cat-info {
  padding: 20px;
}
.events-cat-card .cat-info h3 {
  font-size: 18px;
  font-weight: 700;
  color: #1a1a2e;
  margin: 0 0 8px;
}
.events-cat-card .cat-info p {
  font-size: 13px;
  color: #888;
  margin: 0;
  line-height: 1.5;
}

/* Products Grid */
.events-products {
  padding: 60px 20px;
  background: #fff;
}
.events-products .container { max-width: 1200px; margin: 0 auto; }
.events-products h2 {
  text-align: center;
  font-size: clamp(22px, 3vw, 34px);
  font-weight: 800;
  color: #1a1a2e;
  margin: 0 0 10px;
}
.events-products .subtitle {
  text-align: center;
  color: #888;
  font-size: 15px;
  margin: 0 0 40px;
}
.events-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 24px;
}
.event-product-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #f0f0f0;
  transition: all 0.4s cubic-bezier(0.22,1,0.36,1);
}
.event-product-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 12px 35px rgba(0,0,0,0.1);
  border-color: transparent;
}
.event-product-card .prod-img {
  height: 180px;
  background: #f5f5f5;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  position: relative;
}
.event-product-card .prod-img::after {
  content: '';
  position: absolute;
  bottom: 0; left: 0; right: 0;
  height: 60px;
  background: linear-gradient(transparent, rgba(0,0,0,0.05));
}
.event-product-card .prod-img svg {
  width: 50px;
  height: 50px;
  fill: #ccc;
  transition: all 0.3s;
}
.event-product-card:hover .prod-img svg { fill: #e63946; transform: scale(1.1); }
.event-product-card .prod-info {
  padding: 16px;
}
.event-product-card .prod-info h4 {
  font-size: 15px;
  font-weight: 700;
  color: #1a1a2e;
  margin: 0 0 6px;
}
.event-product-card .prod-info p {
  font-size: 12px;
  color: #999;
  margin: 0 0 12px;
  line-height: 1.5;
}
.event-product-card .prod-info .prod-tag {
  display: inline-block;
  padding: 4px 12px;
  background: rgba(230,57,70,0.08);
  color: #e63946;
  font-size: 11px;
  font-weight: 600;
  border-radius: 20px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* CTA Section */
.events-cta {
  padding: 60px 20px;
  background: linear-gradient(135deg, #1a1a2e, #0a0a1a);
  text-align: center;
}
.events-cta .container { max-width: 700px; margin: 0 auto; }
.events-cta h2 {
  color: #fff;
  font-size: clamp(22px, 3vw, 34px);
  font-weight: 800;
  margin: 0 0 15px;
}
.events-cta p {
  color: rgba(255,255,255,0.7);
  font-size: 16px;
  margin: 0 0 30px;
  line-height: 1.6;
}
.events-cta .cta-buttons { display: flex; gap: 15px; justify-content: center; flex-wrap: wrap; }
.events-cta .cta-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 32px;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 600;
  font-size: 14px;
  transition: all 0.3s;
}
.events-cta .cta-btn-primary {
  background: linear-gradient(135deg, #e63946, #c62828);
  color: #fff;
}
.events-cta .cta-btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(230,57,70,0.4);
}
.events-cta .cta-btn-secondary {
  background: rgba(255,255,255,0.1);
  color: #fff;
  border: 1px solid rgba(255,255,255,0.2);
}
.events-cta .cta-btn-secondary:hover {
  background: rgba(255,255,255,0.2);
  transform: translateY(-2px);
}

/* Responsive */
@media (max-width: 768px) {
  .events-hero { height: 50vh; min-height: 350px; }
  .events-hero-slide h2 { font-size: 24px; }
  .events-cat-grid { grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); }
  .events-grid { grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); }
}
</style>
'''

events_body_content = '''
<div class="events-page">

<!-- HERO AUTO SLIDER -->
<section class="events-hero">
  <div class="events-hero-slides">
    <div class="events-hero-slide">
      <div class="slide-content">
        <h2>Premium Event Rental Services in UAE</h2>
        <p>From crowd control barriers to luxury furniture, tents, stages, and lighting - your complete event solution partner across UAE and KSA.</p>
        <a href="/contact-us/" class="slide-btn">Get a Free Quote</a>
      </div>
    </div>
    <div class="events-hero-slide">
      <div class="slide-content">
        <h2>Crowd Control &amp; Barrier Solutions</h2>
        <p>Mojo barriers, police barriers, heras fencing, stanchions, concrete barriers, and more. Customized with your branding.</p>
        <a href="/contact-us/" class="slide-btn">Explore Solutions</a>
      </div>
    </div>
    <div class="events-hero-slide">
      <div class="slide-content">
        <h2>Tents &amp; Shade Structures</h2>
        <p>Event tents, Ramadan tents, marquee tents, party tents - adding elegance and protection to your outdoor events.</p>
        <a href="/contact-us/" class="slide-btn">View Tents</a>
      </div>
    </div>
    <div class="events-hero-slide">
      <div class="slide-content">
        <h2>Stage, Flooring &amp; Fabrication</h2>
        <p>Custom stage setups, glitter flooring, LED lighting systems, and professional backdrop fabrication for any event size.</p>
        <a href="/contact-us/" class="slide-btn">Request Setup</a>
      </div>
    </div>
    <div class="events-hero-slide">
      <div class="slide-content">
        <h2>Furniture &amp; Decor Rentals</h2>
        <p>Contemporary, industrial, and minimalistic furniture designs to match any theme - conferences, weddings, or corporate events.</p>
        <a href="/contact-us/" class="slide-btn">Browse Collection</a>
      </div>
    </div>
    <div class="events-hero-slide">
      <div class="slide-content">
        <h2>Power, AC &amp; Generator Solutions</h2>
        <p>Reliable power supply, industrial AC units, and generator rentals for events of any scale across the UAE.</p>
        <a href="/contact-us/" class="slide-btn">Power Solutions</a>
      </div>
    </div>
    <div class="events-hero-slide">
      <div class="slide-content">
        <h2>Complete Event Management</h2>
        <p>Delivery, installation, maintenance, and dismantling. Your one-stop solution for events in UAE and Saudi Arabia.</p>
        <a href="/contact-us/" class="slide-btn">Contact Us Now</a>
      </div>
    </div>
  </div>
  <div class="events-hero-dots">
    <span class="active"></span><span></span><span></span><span></span><span></span><span></span><span></span>
  </div>
</section>

<!-- INTRO SECTION -->
<section class="events-intro">
  <div class="container">
    <div class="label">Event Rental Services</div>
    <h2>Your Trusted Event Management Partner in UAE</h2>
    <p>With over 15 years in the Event Rentals &amp; Services industry, Mahraj Industries is your trusted partner for complete event solutions from start to finish. We are the leading suppliers of crowd control barriers, event furniture, tents, stages, and all event essentials across UAE and Saudi Arabia. From corporate events to weddings, exhibitions to concerts - we deliver, install, maintain, and dismantle everything you need.</p>
  </div>
</section>

<!-- SERVICE CATEGORIES -->
<section class="events-categories">
  <div class="container">
    <h2>Event Service Categories</h2>
    <p class="subtitle">Comprehensive rental solutions for every type of event</p>
    <div class="events-cat-grid">
      <div class="events-cat-card">
        <div class="cat-icon">
          <svg width="60" height="60" viewBox="0 0 24 24" fill="#999"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/></svg>
        </div>
        <div class="cat-info">
          <h3>Crowd Control</h3>
          <p>Customized barriers and fencing with your branding. All to suit your every request!</p>
        </div>
      </div>
      <div class="events-cat-card">
        <div class="cat-icon">
          <svg width="60" height="60" viewBox="0 0 24 24" fill="#999"><path d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
        </div>
        <div class="cat-info">
          <h3>Power &amp; AC</h3>
          <p>Generators, industrial AC units, and complete power solutions for events of any scale.</p>
        </div>
      </div>
      <div class="events-cat-card">
        <div class="cat-icon">
          <svg width="60" height="60" viewBox="0 0 24 24" fill="#999"><path d="M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24z"/></svg>
        </div>
        <div class="cat-info">
          <h3>Fabrication</h3>
          <p>We tailor all kinds of structures, staging, and fencing for Public &amp; Private Events.</p>
        </div>
      </div>
      <div class="events-cat-card">
        <div class="cat-icon">
          <svg width="60" height="60" viewBox="0 0 24 24" fill="#999"><path d="M19 9.3V4h-3v2.6L12 3 2 12h3v8h5v-6h4v6h5v-8h3l-3-2.7z"/></svg>
        </div>
        <div class="cat-info">
          <h3>Ablution Units</h3>
          <p>Our range of designed ablution cabins is the perfect solution for your outdoor events.</p>
        </div>
      </div>
      <div class="events-cat-card">
        <div class="cat-icon">
          <svg width="60" height="60" viewBox="0 0 24 24" fill="#999"><path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9zM17 15.99l-5 2.73-5-2.73v-3.72L12 15l5-2.73v3.72z"/></svg>
        </div>
        <div class="cat-info">
          <h3>Tents &amp; Shades</h3>
          <p>Adding shades to your event space is an elegant approach to shield from the sun.</p>
        </div>
      </div>
      <div class="events-cat-card">
        <div class="cat-icon">
          <svg width="60" height="60" viewBox="0 0 24 24" fill="#999"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zM4 6h16v2H4V6zm0 12v-6h16v6H4z"/></svg>
        </div>
        <div class="cat-info">
          <h3>Cabins &amp; Offices</h3>
          <p>Portable cabins and office solutions perfect for event management and on-site operations.</p>
        </div>
      </div>
      <div class="events-cat-card">
        <div class="cat-icon">
          <svg width="60" height="60" viewBox="0 0 24 24" fill="#999"><path d="M11 21H5c-1.1 0-2-.9-2-2V5c0-1.1.9-2 2-2h6v18zm2 0h6c1.1 0 2-.9 2-2v-7h-8v9zm8-11V5c0-1.1-.9-2-2-2h-6v7h8z"/></svg>
        </div>
        <div class="cat-info">
          <h3>Furniture</h3>
          <p>Our furniture will help you enhance the look and feel of your theme for any occasion.</p>
        </div>
      </div>
      <div class="events-cat-card">
        <div class="cat-icon">
          <svg width="60" height="60" viewBox="0 0 24 24" fill="#999"><path d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z"/></svg>
        </div>
        <div class="cat-info">
          <h3>Decor &amp; Lighting</h3>
          <p>Professional decor and lighting solutions to create the perfect ambiance for your event.</p>
        </div>
      </div>
    </div>
  </div>
</section>

<!-- ALL RENTAL PRODUCTS -->
<section class="events-products">
  <div class="container">
    <h2>All Rental Products in UAE</h2>
    <p class="subtitle">Premium quality equipment available for rent across UAE and KSA</p>
    <div class="events-grid">

      <!-- Crowd Control Products -->
      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z"/></svg>
        </div>
        <div class="prod-info">
          <h4>Barasti Fence</h4>
          <p>Traditional barasti-style fencing for events with authentic UAE aesthetics.</p>
          <span class="prod-tag">Crowd Control</span>
        </div>
      </div>

      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4z"/></svg>
        </div>
        <div class="prod-info">
          <h4>Mojo Barriers</h4>
          <p>Professional stage barriers for concerts, festivals, and large-scale events.</p>
          <span class="prod-tag">Crowd Control</span>
        </div>
      </div>

      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zM9 8V6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9z"/></svg>
        </div>
        <div class="prod-info">
          <h4>Police Barriers</h4>
          <p>Heavy-duty barriers for road closures, crowd management, and VIP areas.</p>
          <span class="prod-tag">Crowd Control</span>
        </div>
      </div>

      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M3 5v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2zm8 14H5V5h6v14zm8 0h-6V5h6v14z"/></svg>
        </div>
        <div class="prod-info">
          <h4>Heras Fencing</h4>
          <p>Temporary fencing panels perfect for construction sites and event perimeters.</p>
          <span class="prod-tag">Crowd Control</span>
        </div>
      </div>

      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
        </div>
        <div class="prod-info">
          <h4>Concrete Barriers</h4>
          <p>Double-sided and single-sided concrete barriers for heavy-duty crowd management.</p>
          <span class="prod-tag">Crowd Control</span>
        </div>
      </div>

      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3z"/></svg>
        </div>
        <div class="prod-info">
          <h4>Corrugated Fence</h4>
          <p>Durable corrugated metal fencing for event boundaries and construction zones.</p>
          <span class="prod-tag">Crowd Control</span>
        </div>
      </div>

      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h2v-2h-2V9h8v10z"/></svg>
        </div>
        <div class="prod-info">
          <h4>Picket Fencing</h4>
          <p>Decorative picket fencing for elegant event boundaries and garden parties.</p>
          <span class="prod-tag">Crowd Control</span>
        </div>
      </div>

      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z"/></svg>
        </div>
        <div class="prod-info">
          <h4>Water Barriers</h4>
          <p>Fillable water barriers for flexible, safe perimeter control at any event.</p>
          <span class="prod-tag">Crowd Control</span>
        </div>
      </div>

      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z"/></svg>
        </div>
        <div class="prod-info">
          <h4>Queue Poles &amp; Stanchions</h4>
          <p>Gold and silver stanchion poles for VIP lines, exhibitions, and hotel lobbies.</p>
          <span class="prod-tag">Crowd Control</span>
        </div>
      </div>

      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>
        </div>
        <div class="prod-info">
          <h4>Traffic Cones</h4>
          <p>High-visibility traffic cones for event parking and traffic management zones.</p>
          <span class="prod-tag">Crowd Control</span>
        </div>
      </div>

      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M9 11H7v2h2v-2zm4 0h-2v2h2v-2zm4 0h-2v2h2v-2zm2-7h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2z"/></svg>
        </div>
        <div class="prod-info">
          <h4>T-Top Bollards</h4>
          <p>Flexible delineator bollards for traffic guidance and event area demarcation.</p>
          <span class="prod-tag">Crowd Control</span>
        </div>
      </div>

      <!-- Tents & Shades -->
      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3z"/></svg>
        </div>
        <div class="prod-info">
          <h4>Party Tents</h4>
          <p>Elegant party tents for weddings, birthday celebrations, and corporate events.</p>
          <span class="prod-tag">Tents &amp; Shades</span>
        </div>
      </div>

      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M19 9.3V4h-3v2.6L12 3 2 12h3v8h5v-6h4v6h5v-8h3l-3-2.7z"/></svg>
        </div>
        <div class="prod-info">
          <h4>Ramadan Tents</h4>
          <p>Traditional and modern Ramadan tent setups for Iftar gatherings and celebrations.</p>
          <span class="prod-tag">Tents &amp; Shades</span>
        </div>
      </div>

      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M12 3L1 9l4 2.18v6L12 21l7-3.82v-6l2-1.09V17h2V9L12 3zm6.82 6L12 12.72 5.18 9 12 5.28 18.82 9z"/></svg>
        </div>
        <div class="prod-info">
          <h4>Exhibition Tents</h4>
          <p>Large-scale exhibition tents for trade shows, expos, and outdoor exhibitions.</p>
          <span class="prod-tag">Tents &amp; Shades</span>
        </div>
      </div>

      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z"/></svg>
        </div>
        <div class="prod-info">
          <h4>Marquee Tents</h4>
          <p>Premium marquee tents for high-end events with customizable interiors.</p>
          <span class="prod-tag">Tents &amp; Shades</span>
        </div>
      </div>

      <!-- Stage & Fabrication -->
      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24z"/></svg>
        </div>
        <div class="prod-info">
          <h4>Stage Rental</h4>
          <p>Custom stage setups with LED lighting, backdrop fabrication, and glitter flooring.</p>
          <span class="prod-tag">Stage &amp; Flooring</span>
        </div>
      </div>

      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM8 20H4v-4h4v4zm0-6H4v-4h4v4zm0-6H4V4h4v4zm6 12h-4v-4h4v4zm0-6h-4v-4h4v4zm0-6h-4V4h4v4zm6 12h-4v-4h4v4zm0-6h-4v-4h4v4zm0-6h-4V4h4v4z"/></svg>
        </div>
        <div class="prod-info">
          <h4>Event Branding</h4>
          <p>Custom event branding, signage, and visual identity solutions for all occasions.</p>
          <span class="prod-tag">Fabrication</span>
        </div>
      </div>

      <!-- Furniture & Decor -->
      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M11 21H5c-1.1 0-2-.9-2-2V5c0-1.1.9-2 2-2h6v18zm2 0h6c1.1 0 2-.9 2-2v-7h-8v9zm8-11V5c0-1.1-.9-2-2-2h-6v7h8z"/></svg>
        </div>
        <div class="prod-info">
          <h4>Event Furniture</h4>
          <p>Contemporary, industrial, and minimalistic furniture designs for any theme.</p>
          <span class="prod-tag">Furniture</span>
        </div>
      </div>

      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7z"/></svg>
        </div>
        <div class="prod-info">
          <h4>Decor &amp; Lighting</h4>
          <p>Professional event lighting, LED installations, and decorative elements rental.</p>
          <span class="prod-tag">Decor</span>
        </div>
      </div>

      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z"/></svg>
        </div>
        <div class="prod-info">
          <h4>Dressing Mirrors</h4>
          <p>Dressing mirrors with lights for concerts, fashion shows, weddings, and exhibitions.</p>
          <span class="prod-tag">Furniture</span>
        </div>
      </div>

      <!-- Power & AC -->
      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
        </div>
        <div class="prod-info">
          <h4>Generators</h4>
          <p>Industrial generators for reliable power supply at outdoor events and remote sites.</p>
          <span class="prod-tag">Power &amp; AC</span>
        </div>
      </div>

      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M22 11h-4.17l3.24-3.24-1.41-1.42L15 11h-2V9l4.66-4.66-1.42-1.41L13 6.17V2h-2v4.17L7.76 2.93 6.34 4.34 11 9v2H9L4.34 6.34 2.93 7.76 6.17 11H2v2h4.17l-3.24 3.24 1.41 1.42L9 13h2v2l-4.66 4.66 1.42 1.41L11 17.83V22h2v-4.17l3.24 3.24 1.42-1.41L13 15v-2h2l4.66 4.66 1.41-1.42L17.83 13H22z"/></svg>
        </div>
        <div class="prod-info">
          <h4>Industrial AC Units</h4>
          <p>Large-capacity AC units to keep your event comfortable in UAE's hot climate.</p>
          <span class="prod-tag">Power &amp; AC</span>
        </div>
      </div>

      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm4.25-12.15L11 13.1V7h-2v7.9l5.75-3.59 1.05 1.69L12 15.27V17h-2v-1.73L8 16.36l-1.05-1.69L11 12.4V7.73l5.3 3.31-1.05 1.71z"/></svg>
        </div>
        <div class="prod-info">
          <h4>Tower Lights</h4>
          <p>Portable tower lights for night events, construction sites, and outdoor venues.</p>
          <span class="prod-tag">Power &amp; AC</span>
        </div>
      </div>

      <!-- Ablution & Cabins -->
      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M19 9.3V4h-3v2.6L12 3 2 12h3v8h14v-8h3l-3-2.7zM12 17.5c-1.1 0-2-.9-2-2 0-.78.99-2.44 2-3.73 1.01 1.29 2 2.95 2 3.73 0 1.1-.9 2-2 2z"/></svg>
        </div>
        <div class="prod-info">
          <h4>Ablution Cabins</h4>
          <p>Designed portable ablution cabins ideal for outdoor events and remote locations.</p>
          <span class="prod-tag">Ablution</span>
        </div>
      </div>

      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zM4 6h16v2H4V6zm0 12v-6h16v6H4z"/></svg>
        </div>
        <div class="prod-info">
          <h4>Portable Cabins &amp; Offices</h4>
          <p>On-site office solutions and portable cabins for event management operations.</p>
          <span class="prod-tag">Cabins</span>
        </div>
      </div>

      <div class="event-product-card">
        <div class="prod-img">
          <svg viewBox="0 0 24 24"><path d="M12 7V3H2v18h20V7H12zM6 19H4v-2h2v2zm0-4H4v-2h2v2zm0-4H4V9h2v2zm0-4H4V5h2v2zm4 12H8v-2h2v2zm0-4H8v-2h2v2zm0-4H8V9h2v2zm0-4H8V5h2v2zm10 12h-8v-2h2v-2h-2v-2h2v-2h-2V9h8v10z"/></svg>
        </div>
        <div class="prod-info">
          <h4>Storage Containers</h4>
          <p>Secure storage containers for event equipment and supplies at any venue.</p>
          <span class="prod-tag">Storage</span>
        </div>
      </div>

    </div>
  </div>
</section>

<!-- CTA Section -->
<section class="events-cta">
  <div class="container">
    <h2>Ready to Plan Your Next Event?</h2>
    <p>Contact Mahraj Industries today for competitive rates on event rental equipment. We deliver, install, maintain, and dismantle across UAE and KSA.</p>
    <div class="cta-buttons">
      <a href="/contact-us/" class="cta-btn cta-btn-primary">
        <svg width="16" height="16" fill="#fff" viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
        Get a Free Quote
      </a>
      <a href="https://wa.me/971545424920" target="_blank" rel="noopener" class="cta-btn cta-btn-secondary">
        <svg width="16" height="16" fill="#fff" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/></svg>
        WhatsApp Us
      </a>
    </div>
  </div>
</section>

</div>
'''

# Assemble the full page - modify body class for events page
body_tag = '<body class="page events-management-page wp-singular page-template page-template-elementor_header_footer wp-custom-logo wp-theme-industrie theme-industrie woocommerce-no-js ehf-footer elementor-default elementor-template-full-width elementor-kit-29474">'

# Build full page
full_page = custom_head + '\n' + menu_css + '\n' + events_page_content + '\n</head>\n'
full_page += body_tag + '\n'

# Add loader
loader_html = '''<!-- MAHRAJ LOADING SCREEN START -->
<div id="mahraj-loader" style="position:fixed;top:0;left:0;width:100%;height:100%;background:#111111;z-index:999999;display:flex;align-items:center;justify-content:center;flex-direction:column;transition:opacity 0.5s ease;">
  <div style="text-align:center;padding:20px;">
    <div style="margin-bottom:30px;animation:mahrajPulse 1.5s ease-in-out infinite;">
      <div style="font-family:'Inter',sans-serif;font-size:clamp(28px,6vw,42px);font-weight:800;color:#fff;letter-spacing:1px;line-height:1.2;text-align:center;">
        <span style="color:#e63946;">Mahraj</span> Industries
      </div>
      <div style="font-family:'Inter',sans-serif;font-size:clamp(10px,2.5vw,13px);font-weight:500;color:rgba(255,255,255,0.5);letter-spacing:4px;text-transform:uppercase;text-align:center;margin-top:6px;">Tents &amp; Metal Works LLC</div>
    </div>
    <div style="display:flex;justify-content:center;gap:8px;margin-top:20px;flex-wrap:wrap;">
      <span class="mahraj-loader-tag" style="animation-delay:0s;">Affordable</span>
      <span class="mahraj-loader-tag" style="animation-delay:0.3s;">Quality</span>
      <span class="mahraj-loader-tag" style="animation-delay:0.6s;">24/7 Support</span>
    </div>
    <div style="margin-top:30px;width:200px;height:3px;background:rgba(255,255,255,0.1);border-radius:3px;overflow:hidden;margin-left:auto;margin-right:auto;">
      <div id="mahraj-loader-bar" style="width:0%;height:100%;background:linear-gradient(90deg,#e63946,#ff6b35);border-radius:3px;transition:width 0.1s linear;"></div>
    </div>
  </div>
</div>
<style>
@keyframes mahrajPulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.05);opacity:0.85}}
@keyframes mahrajTagGlow{0%,100%{background:rgba(230,57,70,0.15);color:#ff6b6b;border-color:rgba(230,57,70,0.4)}50%{background:rgba(230,57,70,0.35);color:#fff;border-color:rgba(230,57,70,0.8)}}
.mahraj-loader-tag{display:inline-block;padding:6px 18px;border:1px solid rgba(230,57,70,0.3);border-radius:20px;color:#ff6b6b;font-family:'Inter',sans-serif;font-size:13px;font-weight:600;letter-spacing:1px;text-transform:uppercase;animation:mahrajTagGlow 1.5s ease-in-out infinite;}
</style>
<script>
(function(){
  var bar=document.getElementById('mahraj-loader-bar');
  var start=Date.now();
  var duration=1800;
  function tick(){
    var elapsed=Date.now()-start;
    var pct=Math.min((elapsed/duration)*100,100);
    if(bar)bar.style.width=pct+'%';
    if(pct<100)requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  function hideLoader(){
    var loader=document.getElementById('mahraj-loader');
    if(loader){loader.style.opacity='0';setTimeout(function(){loader.style.display='none';},500);}
  }
  var maxWait=setTimeout(hideLoader,2000);
  window.addEventListener('load',function(){
    var elapsed=Date.now()-start;
    var remaining=Math.max(1200-elapsed,0);
    clearTimeout(maxWait);
    setTimeout(hideLoader,remaining);
  });
})();
</script>
<!-- MAHRAJ LOADING SCREEN END -->
'''

full_page += loader_html + '\n'

# Add nav section from template
full_page += nav_tmpl + '\n'

# Add main content
full_page += '<main id="content" class="site-content">\n'
full_page += events_body_content
full_page += '\n</main>\n'

# Add footer
full_page += footer_tmpl + '\n'

# Close body/html  
full_page += '</body></html>'

# Write the file
output_path = os.path.join(PROJECT, "events-managment", "index.html")
with open(output_path, 'w', encoding='utf-8') as f:
    f.write(full_page)

print(f"Events Management page created: {output_path}")
print(f"File size: {len(full_page)} chars")
