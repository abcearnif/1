#!/usr/bin/env python3
"""
Apply all 4 scope-limited changes to Mahraj Industries website:
1. Hero Section - animated with tents background color, 60-80% screen
2. Loading screen - show "Mahraj Industries" text instead of logo image
3. Add "Our Team" & "Events Management" to main Menu & Footer (homepage)
4. Same menu/footer changes for all other pages
"""

import os
import re
import glob

PROJECT = "/home/user/webapp/public"

# ============================================================
# TASK 1: Enhanced Hero Section CSS (replace existing hero styles)
# ============================================================
NEW_HERO_CSS = """/* ==========================================================
   SECTION 1: HERO SECTION - Enhanced Animation & Tents BG Color
   Covers 60-80% of viewport, animated with tents theme
   ========================================================== */
.elementor-element-68a70f9b {
  position: relative !important;
  overflow: hidden !important;
  min-height: 70vh !important;
  max-height: 80vh !important;
  display: flex !important;
  align-items: center !important;
}
/* Animated tents-themed overlay with color shifting */
.elementor-element-68a70f9b::before {
  animation: heroTentOverlay 10s ease-in-out infinite !important;
  background: linear-gradient(135deg, rgba(26,15,10,0.78), rgba(45,25,15,0.65), rgba(20,12,8,0.72)) !important;
  z-index: 1 !important;
}
@keyframes heroTentOverlay {
  0% { background: linear-gradient(135deg, rgba(26,15,10,0.78), rgba(45,25,15,0.65), rgba(20,12,8,0.72)); }
  25% { background: linear-gradient(135deg, rgba(35,18,12,0.72), rgba(60,30,18,0.6), rgba(30,15,10,0.68)); }
  50% { background: linear-gradient(135deg, rgba(45,22,14,0.68), rgba(70,35,20,0.55), rgba(40,20,12,0.65)); }
  75% { background: linear-gradient(135deg, rgba(35,18,12,0.72), rgba(55,28,16,0.6), rgba(25,14,10,0.7)); }
  100% { background: linear-gradient(135deg, rgba(26,15,10,0.78), rgba(45,25,15,0.65), rgba(20,12,8,0.72)); }
}

/* Animated floating particles effect */
.elementor-element-68a70f9b::after {
  content: '' !important;
  position: absolute !important;
  top: 0; left: 0; right: 0; bottom: 0 !important;
  background:
    radial-gradient(2px 2px at 20% 30%, rgba(230,57,70,0.3), transparent),
    radial-gradient(2px 2px at 40% 70%, rgba(255,107,53,0.2), transparent),
    radial-gradient(2px 2px at 60% 20%, rgba(230,57,70,0.25), transparent),
    radial-gradient(2px 2px at 80% 60%, rgba(255,200,150,0.15), transparent),
    radial-gradient(3px 3px at 10% 80%, rgba(230,57,70,0.2), transparent),
    radial-gradient(2px 2px at 90% 40%, rgba(255,107,53,0.18), transparent) !important;
  animation: heroParticles 15s linear infinite !important;
  z-index: 1 !important;
  pointer-events: none !important;
}
@keyframes heroParticles {
  0% { transform: translateY(0) translateX(0); opacity: 0.6; }
  25% { transform: translateY(-10px) translateX(5px); opacity: 0.8; }
  50% { transform: translateY(-5px) translateX(-5px); opacity: 0.6; }
  75% { transform: translateY(-15px) translateX(3px); opacity: 0.9; }
  100% { transform: translateY(0) translateX(0); opacity: 0.6; }
}

/* Ensure content is above overlays */
.elementor-element-68a70f9b > .e-con-inner {
  position: relative !important;
  z-index: 2 !important;
}

/* Hero H1 - Enhanced animation */
.elementor-element-68a70f9b .elementor-element-63e82934 .elementor-heading-title {
  color: #ffffff !important;
  font-size: clamp(28px, 5vw, 56px) !important;
  font-weight: 800 !important;
  line-height: 1.15 !important;
  letter-spacing: -0.5px !important;
  text-shadow: 0 2px 30px rgba(0,0,0,0.5), 0 0 60px rgba(230,57,70,0.15) !important;
  animation: heroTitleReveal 1.2s cubic-bezier(0.22,1,0.36,1) forwards !important;
  opacity: 0;
  font-family: 'Inter', sans-serif !important;
}

/* Hero H2 - Enhanced animation */
.elementor-element-68a70f9b .elementor-element-434bc840 .elementor-heading-title {
  color: rgba(255,255,255,0.88) !important;
  font-size: clamp(14px, 2.2vw, 20px) !important;
  font-weight: 400 !important;
  line-height: 1.6 !important;
  max-width: 650px !important;
  margin: 0 auto !important;
  text-shadow: 0 1px 15px rgba(0,0,0,0.4) !important;
  animation: heroTitleReveal 1.2s cubic-bezier(0.22,1,0.36,1) 0.3s forwards !important;
  opacity: 0;
  font-family: 'Inter', sans-serif !important;
}

/* Hero Explore More Button - Enhanced */
.elementor-element-68a70f9b .elementor-element-76477db9 .elementor-button {
  background: linear-gradient(135deg, #e63946, #c62828) !important;
  color: #fff !important;
  padding: 14px 36px !important;
  border-radius: 6px !important;
  font-weight: 600 !important;
  font-size: 15px !important;
  letter-spacing: 0.5px !important;
  transition: all 0.4s cubic-bezier(0.22,1,0.36,1) !important;
  animation: heroTitleReveal 1.2s cubic-bezier(0.22,1,0.36,1) 0.6s forwards !important;
  opacity: 0;
  box-shadow: 0 4px 20px rgba(230,57,70,0.35) !important;
  position: relative !important;
  overflow: hidden !important;
}
.elementor-element-68a70f9b .elementor-element-76477db9 .elementor-button::before {
  content: '' !important;
  position: absolute !important;
  top: 0; left: -100%; width: 100%; height: 100% !important;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.15), transparent) !important;
  transition: left 0.5s ease !important;
}
.elementor-element-68a70f9b .elementor-element-76477db9 .elementor-button:hover::before {
  left: 100% !important;
}
.elementor-element-68a70f9b .elementor-element-76477db9 .elementor-button:hover {
  transform: translateY(-3px) scale(1.02) !important;
  box-shadow: 0 8px 30px rgba(230,57,70,0.5) !important;
}

@keyframes heroTitleReveal {
  from { opacity: 0; transform: translateY(40px) scale(0.97); filter: blur(4px); }
  to { opacity: 1; transform: translateY(0) scale(1); filter: blur(0); }
}

/* Hero section responsive - maintain 60-80% screen */
@media (max-width: 768px) {
  .elementor-element-68a70f9b {
    min-height: 60vh !important;
    max-height: 75vh !important;
  }
}
@media (min-width: 769px) and (max-width: 1024px) {
  .elementor-element-68a70f9b {
    min-height: 65vh !important;
    max-height: 78vh !important;
  }
}"""

# ============================================================
# TASK 2: Loading screen replacement - text logo instead of image
# ============================================================
OLD_LOADER_IMG = '<img src="/wp-content/uploads/2025/10/LOGO-INDUSTRIES.png" alt="Mahraj Industries" style="max-width:280px;width:80%;margin-bottom:30px;animation:mahrajPulse 1.5s ease-in-out infinite;" />'

NEW_LOADER_TEXT = '''<div style="margin-bottom:30px;animation:mahrajPulse 1.5s ease-in-out infinite;">
      <div style="font-family:'Inter',sans-serif;font-size:clamp(28px,6vw,42px);font-weight:800;color:#fff;letter-spacing:1px;line-height:1.2;text-align:center;">
        <span style="color:#e63946;">Mahraj</span> Industries
      </div>
      <div style="font-family:'Inter',sans-serif;font-size:clamp(10px,2.5vw,13px);font-weight:500;color:rgba(255,255,255,0.5);letter-spacing:4px;text-transform:uppercase;text-align:center;margin-top:6px;">Tents &amp; Metal Works LLC</div>
    </div>'''


def fix_loader_in_file(filepath):
    """Replace logo image with text in the loader for any page."""
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    if OLD_LOADER_IMG in content:
        content = content.replace(OLD_LOADER_IMG, NEW_LOADER_TEXT)
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"  [LOADER] Fixed loader in: {filepath}")
        return True
    else:
        print(f"  [LOADER] Logo img not found in: {filepath}")
        return False


def fix_hero_css_in_homepage(filepath):
    """Replace the hero section CSS in homepage only."""
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Find and replace the hero CSS block
    # The CSS is inside <style id="mahraj-homepage-styling">
    start_marker = '/* ==========================================================\n   SECTION 1: HERO SECTION - Animation & Styling\n   ========================================================== */'
    end_marker = '/* ==========================================================\n   SECTION 1b: Image after hero'
    
    idx_start = content.find(start_marker)
    idx_end = content.find(end_marker)
    
    if idx_start == -1 or idx_end == -1:
        # Try without newlines (minified)
        start_marker2 = 'SECTION 1: HERO SECTION'
        end_marker2 = 'SECTION 1b: Image after hero'
        idx_start = content.find(start_marker2)
        idx_end = content.find(end_marker2)
        if idx_start == -1 or idx_end == -1:
            print(f"  [HERO] Could not find hero CSS markers")
            return False
        # Go back to find the comment start
        idx_start = content.rfind('/*', max(0, idx_start - 200), idx_start)
        # idx_end should point to start of next section comment
        idx_end = content.rfind('/*', max(0, idx_end - 200), idx_end)
    
    if idx_start >= 0 and idx_end > idx_start:
        old_hero_css = content[idx_start:idx_end]
        content = content[:idx_start] + NEW_HERO_CSS + "\n\n" + content[idx_end:]
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f"  [HERO] Updated hero CSS in homepage")
        return True
    else:
        print(f"  [HERO] Failed to locate hero CSS boundaries")
        return False


def add_menu_items_to_nav(content):
    """Add 'Our Team' and 'Events Management' to desktop nav (only if not already there)."""
    
    # Check if Events Management already in desktop nav
    if '/events-managment/' in content:
        print("  [MENU] Events Management already present in nav")
        return content
    
    # Desktop nav: Add Events Management after "Our Team" link (before Contact Us CTA)
    old_desktop_menu = '<li><a href="/our-team/">Our Team</a></li>\n    <li><a href="/contact-us/" class="mahraj-cta-btn">Contact Us</a></li>'
    new_desktop_menu = '<li><a href="/our-team/">Our Team</a></li>\n    <li><a href="/events-managment/">Events Management</a></li>\n    <li><a href="/contact-us/" class="mahraj-cta-btn">Contact Us</a></li>'
    
    if old_desktop_menu in content:
        content = content.replace(old_desktop_menu, new_desktop_menu)
        print("  [MENU] Added Events Management to desktop nav")
    else:
        # Try without exact whitespace
        # Find the Our Team link in desktop nav and add Events Management after it
        pattern_desk = r'(<li><a href="/our-team/">Our Team</a></li>\s*<li><a href="/contact-us/" class="mahraj-cta-btn">Contact Us</a></li>)'
        replacement_desk = '<li><a href="/our-team/">Our Team</a></li>\n    <li><a href="/events-managment/">Events Management</a></li>\n    <li><a href="/contact-us/" class="mahraj-cta-btn">Contact Us</a></li>'
        content_new = re.sub(pattern_desk, replacement_desk, content, count=1)
        if content_new != content:
            content = content_new
            print("  [MENU] Added Events Management to desktop nav (regex)")
        else:
            print("  [MENU] WARNING: Could not find desktop nav pattern for Events Management")
    
    return content


def add_menu_items_to_mobile(content):
    """Add 'Our Team' and 'Events Management' to mobile sidebar."""
    
    if 'events-managment' in content and content.count('events-managment') >= 2:
        print("  [MOBILE] Events Management already in mobile menu")
        return content
    
    # Mobile sidebar: Add after Projects & Clients, before Contact Us
    # Look for the pattern in mobile nav
    old_mobile = '<a href="/projects-clients/" class="mahraj-m-item">Projects &amp; Clients</a>\n    <a href="/contact-us/" class="mahraj-m-item"'
    new_mobile = '<a href="/projects-clients/" class="mahraj-m-item">Projects &amp; Clients</a>\n    <a href="/our-team/" class="mahraj-m-item">Our Team</a>\n    <a href="/events-managment/" class="mahraj-m-item">Events Management</a>\n    <a href="/contact-us/" class="mahraj-m-item"'
    
    if old_mobile in content:
        content = content.replace(old_mobile, new_mobile)
        print("  [MOBILE] Added Our Team & Events Management to mobile menu")
    else:
        # Regex approach
        pattern_mob = r'(<a href="/projects-clients/" class="mahraj-m-item">Projects &amp; Clients</a>\s*<a href="/contact-us/" class="mahraj-m-item")'
        replacement_mob = '<a href="/projects-clients/" class="mahraj-m-item">Projects &amp; Clients</a>\n    <a href="/our-team/" class="mahraj-m-item">Our Team</a>\n    <a href="/events-managment/" class="mahraj-m-item">Events Management</a>\n    <a href="/contact-us/" class="mahraj-m-item"'
        content_new = re.sub(pattern_mob, replacement_mob, content, count=1)
        if content_new != content:
            content = content_new
            print("  [MOBILE] Added Our Team & Events Management to mobile menu (regex)")
        else:
            print("  [MOBILE] WARNING: Could not find mobile menu pattern")
    
    return content


def add_footer_links(content):
    """Add Our Team & Events Management to footer Quick Links."""
    
    if 'events-managment' in content and content.count('events-managment') >= 3:
        print("  [FOOTER] Events Management already in footer")
        return content
    
    # Footer: Add after "Projects & Clients" in Quick Links, before "Contact Us"
    footer_contact_link = """<li style="margin-bottom:10px;"><a href="/contact-us/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Contact Us</a></li>"""
    
    new_footer_items = """<li style="margin-bottom:10px;"><a href="/our-team/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Our Team</a></li>
          <li style="margin-bottom:10px;"><a href="/events-managment/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Events Management</a></li>
          """ + footer_contact_link
    
    if footer_contact_link in content:
        content = content.replace(footer_contact_link, new_footer_items, 1)
        print("  [FOOTER] Added Our Team & Events Management to footer Quick Links")
    else:
        print("  [FOOTER] WARNING: Could not find footer Contact Us link pattern")
    
    return content


# ============================================================
# MAIN EXECUTION
# ============================================================

print("=" * 60)
print("TASK 1: Fix Hero Section CSS on Homepage")
print("=" * 60)
fix_hero_css_in_homepage(os.path.join(PROJECT, "index.html"))

print("\n" + "=" * 60)
print("TASK 2: Fix Loader on ALL pages")
print("=" * 60)

# Fix loader in homepage
fix_loader_in_file(os.path.join(PROJECT, "index.html"))

# Fix loader in all subpages
for html_file in glob.glob(os.path.join(PROJECT, "**/index.html"), recursive=True):
    if html_file != os.path.join(PROJECT, "index.html"):
        fix_loader_in_file(html_file)

print("\n" + "=" * 60)
print("TASK 4: Add Menu & Footer items to Homepage")
print("=" * 60)

# Process homepage
hp_path = os.path.join(PROJECT, "index.html")
with open(hp_path, 'r', encoding='utf-8') as f:
    hp_content = f.read()

hp_content = add_menu_items_to_nav(hp_content)
hp_content = add_menu_items_to_mobile(hp_content)
hp_content = add_footer_links(hp_content)

with open(hp_path, 'w', encoding='utf-8') as f:
    f.write(hp_content)

print("\n" + "=" * 60)
print("TASK 4: Add Menu & Footer items to ALL other pages")
print("=" * 60)

# Process all other pages
for html_file in glob.glob(os.path.join(PROJECT, "**/index.html"), recursive=True):
    if html_file == hp_path:
        continue
    print(f"\nProcessing: {html_file}")
    with open(html_file, 'r', encoding='utf-8') as f:
        page_content = f.read()
    
    page_content = add_menu_items_to_nav(page_content)
    page_content = add_menu_items_to_mobile(page_content)
    page_content = add_footer_links(page_content)
    
    with open(html_file, 'w', encoding='utf-8') as f:
        f.write(page_content)

print("\n" + "=" * 60)
print("ALL TASKS COMPLETE!")
print("=" * 60)
