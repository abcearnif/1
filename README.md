# Mahraj Tents and Metal Works Industries LLC

## Project Overview
- **Name**: Mahraj Industries Website
- **Goal**: Full static website for Mahraj Tents and Metal Works Industries LLC, deployed on Cloudflare Pages
- **Original Domain**: mahrajindustries.com
- **Tech Stack**: Hono + Vite + Cloudflare Pages + Static HTML/CSS/JS

## URLs
- **Production**: https://mahraj-industries-5in.pages.dev/
- **Project**: mahraj-industries on Cloudflare Pages

## All Pages (39 pages)

### Main Pages
| URL | Page |
|-----|------|
| `/` | Homepage - Tents Manufacturer UAE |
| `/about/` | About Us |
| `/blogs/` | Blog |
| `/contact-us/` | Contact Us |
| `/media/` | Media |
| `/news-events/` | News & Events |
| `/projects-clients/` | Projects & Clients |
| `/ramadan-tents/` | Ramadan Tents |
| `/tents-rental-uae/` | Tents Rental UAE |

### Our Services
| URL | Page |
|-----|------|
| `/our-services/` | All Services |
| `/our-services/civil-works/` | Civil Works |
| `/our-services/civil-works/infrastructure/` | Infrastructure |
| `/our-services/civil-works/landscaping/` | Landscaping |
| `/our-services/civil-works/roads/` | Roads |

### Metal & Aluminium Structures
| URL | Page |
|-----|------|
| `/our-services/metal-and-aluminium-structures/` | Metal & Aluminium Structures |
| `/our-services/metal-and-aluminium-structures/aluminum-works/` | Aluminum Works |
| `/our-services/metal-and-aluminium-structures/bollards/` | Bollards |
| `/our-services/metal-and-aluminium-structures/fencing/` | Fencing |
| `/our-services/metal-and-aluminium-structures/flagpoles/` | Flagpoles |
| `/our-services/metal-and-aluminium-structures/gates-doors-windows-balcony/` | Gates, Doors, Windows & Balcony |
| `/our-services/metal-and-aluminium-structures/handrails/` | Handrails |
| `/our-services/metal-and-aluminium-structures/partitions/` | Partitions |
| `/our-services/metal-and-aluminium-structures/platforms-mezzanine-floors/` | Platforms & Mezzanine Floors |
| `/our-services/metal-and-aluminium-structures/stair-case/` | Stair Case |
| `/our-services/metal-and-aluminium-structures/steel-sign-boards/` | Steel Sign Boards |
| `/our-services/metal-and-aluminium-structures/steel-structure-works/` | Steel Structure Works |

### Tensile Shades & Car Parking
| URL | Page |
|-----|------|
| `/our-services/tensile-shades-and-car-parking/` | Tensile Shades & Car Parking |
| `/our-services/tensile-shades-and-car-parking/canopies-umbrellas-and-awnings/` | Canopies, Umbrellas & Awnings |
| `/our-services/tensile-shades-and-car-parking/car-parking-shades/` | Car Parking Shades |
| `/our-services/tensile-shades-and-car-parking/car-parking-shades/bottom-support/` | Bottom Support |
| `/our-services/tensile-shades-and-car-parking/car-parking-shades/corrugated/` | Corrugated |
| `/our-services/tensile-shades-and-car-parking/car-parking-shades/solar/` | Solar |
| `/our-services/tensile-shades-and-car-parking/sail-type-shades/` | Sail Type Shades |
| `/our-services/tensile-shades-and-car-parking/sail-type-shades/3-point-sail-shades/` | 3-Point Sail Shades |
| `/our-services/tensile-shades-and-car-parking/sail-type-shades/4-point-sail-shades/` | 4-Point Sail Shades |
| `/our-services/tensile-shades-and-car-parking/sail-type-shades/multiple-point-sail-shades/` | Multiple Point Sail Shades |
| `/our-services/tensile-shades-and-car-parking/swimming-pool-shades/` | Swimming Pool Shades |
| `/our-services/tensile-shades-and-car-parking/tensile-shade-structure/` | Tensile Shade Structure |
| `/our-services/tents/` | Tents |

### SEO & Assets
| URL | Purpose |
|-----|---------|
| `/robots.txt` | Search engine crawling rules |
| `/sitemap_index.xml` | XML Sitemap Index |
| `/page-sitemap.xml` | Page-level sitemap |
| `/main-sitemap.xsl` | Sitemap stylesheet |
| `/api/health` | API health check endpoint |

## Architecture
- **Frontend**: Static HTML pages with WordPress Elementor styling, Tailwind-like classes
- **Backend**: Hono worker for contact form API (`/api/*`, `/wp-json/*`)
- **Assets**: 551 images, 54 CSS files, 66 JS files in `wp-content/` directory
- **Total Files**: 783 files in dist directory

## SEO Features
- Full XML sitemaps (sitemap_index.xml, page-sitemap.xml)
- robots.txt with proper crawl directives
- Meta tags preserved from original WordPress site
- Proper URL structure with trailing slashes
- All images and media files included

## Deployment
- **Platform**: Cloudflare Pages
- **Status**: Active
- **Last Updated**: 2026-03-01
- **Deploy Method**: Direct Upload API (Cloudflare Pages v4 API)

## Development
```bash
npm install
npm run build
pm2 start ecosystem.config.cjs
```

## Contact Form
The contact form at `/contact-us/` is handled by the Hono worker at:
- `POST /wp-json/contact-form-7/v1/contact-forms/:id/feedback`
- `POST /api/contact`
