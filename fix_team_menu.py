#!/usr/bin/env python3
"""
Phase 4: Fix Our Team page mobile menu + Fix mobile sidebar logo on all pages
"""
import os
import re
import glob

PUBLIC_DIR = '/home/user/webapp/public'

# Mobile sidebar + JS to inject into our-team page
MOBILE_SIDEBAR_HTML = '''
<div class="mahraj-mobile-overlay" id="mahrajOverlay" onclick="toggleMahrajMenu()"></div>
<div class="mahraj-mobile-sidebar" id="mahrajSidebar">
  <div class="mahraj-mobile-header">
    <a href="/"><img decoding="async" fetchpriority="high" src="/wp-content/uploads/2025/10/new-logo.png" alt="Mahraj Tents and Metal Industries LLC" /></a>
    <button class="mahraj-mobile-close" onclick="toggleMahrajMenu()">&times;</button>
  </div>
  <div class="mahraj-mobile-nav">
    <a href="/" class="mahraj-m-item">Home</a>
    <a href="/about/" class="mahraj-m-item">About Us</a>
    <div>
      <div style="display:flex;align-items:center;">
        <a href="/our-services/" class="mahraj-m-item" style="flex:1;">Products &amp; Services</a>
        <button class="mahraj-m-toggle" onclick="toggleMahrajSub(this)" style="margin-right:15px;">&#9660;</button>
      </div>
      <div class="mahraj-m-sub">
        <div>
          <div style="display:flex;align-items:center;">
            <a href="/our-services/tents/" class="mahraj-m-item" style="flex:1;padding-left:35px;font-size:14px;">Tents</a>
            <button class="mahraj-m-toggle" onclick="toggleMahrajSub(this)" style="margin-right:15px;">&#9660;</button>
          </div>
          <div class="mahraj-m-sub">
            <a href="/ramadan-tents/">Ramadan Tents</a>
            <a href="/our-services/tents/marquee-tents/">Marquee Tents</a>
            <a href="/our-services/tents/labour-tents/">Labour Tents</a>
            <a href="/our-services/tents/medical-tents/">Medical Tents</a>
            <a href="/our-services/tents/agricultural-tents/">Agricultural Tents</a>
            <a href="/our-services/tents/arch-tents/">Arch Tents</a>
            <a href="/our-services/tents/dome-tents/">Dome Tents</a>
            <a href="/our-services/tents/double-decker-tents/">Double Decker Tents</a>
            <a href="/our-services/tents/polygon-tents/">Polygon Tents</a>
            <a href="/our-services/tents/warehouse-tents/">Warehouse Tents</a>
            <a href="/our-services/tents/steel-tents/">Steel Tents</a>
            <a href="/our-services/tents/storage-tents/">Storage Tents</a>
            <a href="/our-services/tents/mess-hall-tents/">Mess Hall Tents</a>
            <a href="/our-services/tents/aircraft-hangers/">Aircraft Hangers</a>
            <a href="/our-services/tents/refugee-tents/">Refugee Tents</a>
            <a href="/our-services/tents/rope-and-baitshar/">Rope and Baitshar</a>
          </div>
        </div>
        <div>
          <div style="display:flex;align-items:center;">
            <a href="/our-services/tensile-shades-and-car-parking/" class="mahraj-m-item" style="flex:1;padding-left:35px;font-size:14px;">Tensile &amp; Car Parking</a>
            <button class="mahraj-m-toggle" onclick="toggleMahrajSub(this)" style="margin-right:15px;">&#9660;</button>
          </div>
          <div class="mahraj-m-sub">
            <a href="/our-services/tensile-shades-and-car-parking/tensile-shade-structure/">Tensile Shade Structure</a>
            <a href="/our-services/tensile-shades-and-car-parking/sail-type-shades/">Sail Type Shades</a>
            <a href="/our-services/tensile-shades-and-car-parking/car-parking-shades/">Car Parking Shades</a>
            <a href="/our-services/tensile-shades-and-car-parking/swimming-pool-shades/">Swimming Pool Shades</a>
            <a href="/our-services/tensile-shades-and-car-parking/canopies-umbrellas-and-awnings/">Canopies &amp; Awnings</a>
          </div>
        </div>
        <div>
          <div style="display:flex;align-items:center;">
            <a href="/our-services/metal-and-aluminium-structures/" class="mahraj-m-item" style="flex:1;padding-left:35px;font-size:14px;">Metal &amp; Aluminium</a>
            <button class="mahraj-m-toggle" onclick="toggleMahrajSub(this)" style="margin-right:15px;">&#9660;</button>
          </div>
          <div class="mahraj-m-sub">
            <a href="/our-services/metal-and-aluminium-structures/partitions/">Partitions</a>
            <a href="/our-services/metal-and-aluminium-structures/fencing/">Fencing</a>
            <a href="/our-services/metal-and-aluminium-structures/platforms-mezzanine-floors/">Platforms &amp; Mezzanine</a>
            <a href="/our-services/metal-and-aluminium-structures/stair-case/">Stair Case</a>
            <a href="/our-services/metal-and-aluminium-structures/handrails/">Handrails</a>
            <a href="/our-services/metal-and-aluminium-structures/steel-sign-boards/">Steel Sign Boards</a>
            <a href="/our-services/metal-and-aluminium-structures/flagpoles/">Flagpoles</a>
            <a href="/our-services/metal-and-aluminium-structures/bollards/">Bollards</a>
            <a href="/our-services/metal-and-aluminium-structures/steel-structure-works/">Steel Structure Works</a>
            <a href="/our-services/metal-and-aluminium-structures/aluminum-works/">Aluminum Works</a>
            <a href="/our-services/metal-and-aluminium-structures/gates-doors-windows-balcony/">Gates/Doors/Windows</a>
          </div>
        </div>
        <div>
          <div style="display:flex;align-items:center;">
            <a href="/our-services/civil-works/" class="mahraj-m-item" style="flex:1;padding-left:35px;font-size:14px;">Civil Works</a>
            <button class="mahraj-m-toggle" onclick="toggleMahrajSub(this)" style="margin-right:15px;">&#9660;</button>
          </div>
          <div class="mahraj-m-sub">
            <a href="/our-services/civil-works/landscaping/">Landscaping</a>
            <a href="/our-services/civil-works/roads/">Roads</a>
            <a href="/our-services/civil-works/infrastructure/">Infrastructure</a>
          </div>
        </div>
        <div>
          <div style="display:flex;align-items:center;">
            <a href="/portacabins-in-uae/" class="mahraj-m-item" style="flex:1;padding-left:35px;font-size:14px;">Portacabins</a>
            <button class="mahraj-m-toggle" onclick="toggleMahrajSub(this)" style="margin-right:15px;">&#9660;</button>
          </div>
          <div class="mahraj-m-sub">
            <a href="/portacabins-in-uae/storage-containers/">Storage Containers</a>
            <a href="/portacabins-in-uae/security-cabins/">Security Cabins</a>
            <a href="/portacabins-in-uae/prefabricated-cabins/">Prefabricated Cabins</a>
            <a href="/portacabins-in-uae/office-cabins/">Office Cabins</a>
            <a href="/portacabins-in-uae/multi-storey-cabins/">Multi Storey Cabins</a>
            <a href="/portacabins-in-uae/modified-containers/">Modified Containers</a>
            <a href="/portacabins-in-uae/portable-restrooms/">Portable Restrooms</a>
            <a href="/portacabins-in-uae/mobile-containers/">Mobile Containers</a>
            <a href="/portacabins-in-uae/labor-camps/">Labor Camps</a>
          </div>
        </div>
      </div>
    </div>
    <a href="/tents-rental-uae/" class="mahraj-m-item">Tents Rental</a>
    <a href="/projects-clients/" class="mahraj-m-item">Projects &amp; Clients</a>
    <a href="/our-team/" class="mahraj-m-item active">Our Team</a>
    <a href="/events-managment/" class="mahraj-m-item">Events Management</a>
    <a href="/contact-us/" class="mahraj-m-item" style="color:#e63946;">Contact Us</a>
  </div>
  <div class="mahraj-mobile-contact">
    <a href="tel:+971545424920"><svg width="16" height="16" fill="#e63946" viewBox="0 0 24 24"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg> +971 54 542 4920</a>
    <a href="mailto:sales@mahrajindustries.com"><svg width="16" height="16" fill="#e63946" viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg> sales@mahrajindustries.com</a>
    <a href="/wp-content/uploads/2025/10/Mahraj-Industries_llc.pdf" target="_blank" class="mahraj-m-cta">Download Brochure</a>
  </div>
</div>
<script>
function toggleMahrajMenu(){
  document.getElementById('mahrajSidebar').classList.toggle('active');
  document.getElementById('mahrajOverlay').classList.toggle('active');
  document.querySelector('.mahraj-hamburger').classList.toggle('active');
  document.body.style.overflow=document.getElementById('mahrajSidebar').classList.contains('active')?'hidden':'';
}
function toggleMahrajSub(btn){
  btn.classList.toggle('open');
  var sub=btn.closest('div').querySelector(':scope > .mahraj-m-sub') || btn.parentElement.nextElementSibling;
  if(sub && sub.classList.contains('mahraj-m-sub')){sub.classList.toggle('open');}
}
</script>
'''

# =====================================================
# Fix Our Team page: inject mobile sidebar + JS
# =====================================================
team_file = os.path.join(PUBLIC_DIR, 'our-team', 'index.html')
with open(team_file, 'r', encoding='utf-8', errors='replace') as f:
    content = f.read()

# Insert before the Team Page Hero Banner section
if 'function toggleMahrajMenu' not in content:
    # Find the </header> or the Team Page Hero Banner
    insert_marker = '<!-- Team Page Hero Banner -->'
    if insert_marker in content:
        content = content.replace(insert_marker, MOBILE_SIDEBAR_HTML + '\n' + insert_marker)
        print("Injected mobile sidebar before Team Hero Banner")
    else:
        # Alternative: insert before </nav> closing of the mahraj-navbar
        # or before the footer
        insert_marker2 = '</header>'
        if insert_marker2 in content:
            content = content.replace(insert_marker2, insert_marker2 + '\n' + MOBILE_SIDEBAR_HTML)
            print("Injected mobile sidebar after </header>")

with open(team_file, 'w', encoding='utf-8') as f:
    f.write(content)

# =====================================================
# Fix mobile sidebar logo on ALL pages (old logo ref)
# =====================================================
html_files = glob.glob(os.path.join(PUBLIC_DIR, '**', '*.html'), recursive=True)
html_files.append(os.path.join(PUBLIC_DIR, 'index.html'))
html_files = list(set(html_files))

for filepath in sorted(html_files):
    try:
        with open(filepath, 'r', encoding='utf-8', errors='replace') as f:
            content = f.read()
        original = content
        
        # Fix mobile sidebar logo (inside mahraj-mobile-header)
        content = content.replace(
            'src="/wp-content/uploads/2025/10/LOGO-INDUSTRIES.png" alt="Mahraj Industries" />',
            'src="/wp-content/uploads/2025/10/new-logo.png" alt="Mahraj Tents and Metal Industries LLC" />'
        )
        
        # Also fix any remaining old logo references in mobile sidebar (fetchpriority variants)
        content = content.replace(
            'fetchpriority="high" src="/wp-content/uploads/2025/10/LOGO-INDUSTRIES.png" alt="Mahraj Industries"',
            'fetchpriority="high" src="/wp-content/uploads/2025/10/new-logo.png" alt="Mahraj Tents and Metal Industries LLC"'
        )
        
        if content != original:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(content)
            relpath = os.path.relpath(filepath, PUBLIC_DIR)
            print(f"  Fixed mobile sidebar logo: {relpath}")
    except Exception as e:
        print(f"  ERROR: {e}")

print("\nPhase 4 complete!")
