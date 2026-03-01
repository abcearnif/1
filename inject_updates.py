#!/usr/bin/env python3
"""
Inject updated footer, menu redesign, and loading screen into all HTML pages.
SCOPE: Only modifies footer, header/nav menu design, and adds loading screen.
Does NOT change any content, images, URLs, or page structure.
"""

import os
import re
import glob

PUBLIC_DIR = '/home/user/webapp/public'

# ============================================================
# 1. LOADING SCREEN HTML (injected right after <body...>)
# ============================================================
LOADING_SCREEN_HTML = '''
<!-- MAHRAJ LOADING SCREEN START -->
<div id="mahraj-loader" style="position:fixed;top:0;left:0;width:100%;height:100%;background:#111111;z-index:999999;display:flex;align-items:center;justify-content:center;flex-direction:column;transition:opacity 0.5s ease;">
  <div style="text-align:center;padding:20px;">
    <img src="/wp-content/uploads/2025/10/LOGO-INDUSTRIES.png" alt="Mahraj Industries" style="max-width:280px;width:80%;margin-bottom:30px;animation:mahrajPulse 1.5s ease-in-out infinite;" />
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

# ============================================================
# 2. NEW FOOTER HTML
# ============================================================
NEW_FOOTER_HTML = '''<footer id="colophon" role="contentinfo" style="margin:0;padding:0;">
<div style="background:#0a0a0a;color:#ccc;font-family:'Inter','Segoe UI',sans-serif;">
  <!-- Main Footer -->
  <div style="max-width:1200px;margin:0 auto;padding:50px 20px 30px;">
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:40px;">
      <!-- Col 1: About -->
      <div>
        <img src="/wp-content/uploads/2025/10/LOGO-INDUSTRIES.png" alt="Mahraj Industries" style="max-width:220px;margin-bottom:18px;" />
        <p style="font-size:14px;line-height:1.7;color:#999;margin:0 0 20px;">Mahraj Industries is a UAE-based tents manufacturer, tents supplier, and tents fabricator providing tensile shades, modular cabins, metal works, and civil projects. Quality, reliability, and performance in every structure.</p>
        <div style="display:flex;gap:12px;margin-top:15px;">
          <a href="https://www.facebook.com/profile.php?id=61578032726877" target="_blank" rel="noopener" style="width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:center;transition:all 0.3s;text-decoration:none;" onmouseover="this.style.background='#e63946'" onmouseout="this.style.background='rgba(255,255,255,0.08)'">
            <svg width="16" height="16" fill="#fff" viewBox="0 0 24 24"><path d="M9 8H6v4h3v12h5V12h3.642L18 8h-4V6.333C14 5.378 14.192 5 15.115 5H18V0h-3.808C10.596 0 9 1.583 9 4.615V8z"/></svg>
          </a>
          <a href="https://wa.me/971545424920" target="_blank" rel="noopener" style="width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:center;transition:all 0.3s;text-decoration:none;" onmouseover="this.style.background='#25D366'" onmouseout="this.style.background='rgba(255,255,255,0.08)'">
            <svg width="16" height="16" fill="#fff" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
          </a>
          <a href="mailto:sales@mahrajindustries.com" style="width:36px;height:36px;border-radius:50%;background:rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:center;transition:all 0.3s;text-decoration:none;" onmouseover="this.style.background='#e63946'" onmouseout="this.style.background='rgba(255,255,255,0.08)'">
            <svg width="16" height="16" fill="#fff" viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
          </a>
        </div>
      </div>
      <!-- Col 2: Quick Links -->
      <div>
        <h4 style="color:#fff;font-size:17px;font-weight:700;margin:0 0 20px;padding-bottom:10px;border-bottom:2px solid #e63946;display:inline-block;">Quick Links</h4>
        <ul style="list-style:none;padding:0;margin:0;">
          <li style="margin-bottom:10px;"><a href="/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Home</a></li>
          <li style="margin-bottom:10px;"><a href="/about/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> About Us</a></li>
          <li style="margin-bottom:10px;"><a href="/our-services/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Products &amp; Services</a></li>
          <li style="margin-bottom:10px;"><a href="/tents-rental-uae/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Tents Rental</a></li>
          <li style="margin-bottom:10px;"><a href="/projects-clients/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Projects &amp; Clients</a></li>
          <li style="margin-bottom:10px;"><a href="/contact-us/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Contact Us</a></li>
        </ul>
      </div>
      <!-- Col 3: Our Services -->
      <div>
        <h4 style="color:#fff;font-size:17px;font-weight:700;margin:0 0 20px;padding-bottom:10px;border-bottom:2px solid #e63946;display:inline-block;">Our Services</h4>
        <ul style="list-style:none;padding:0;margin:0;">
          <li style="margin-bottom:10px;"><a href="/our-services/tents/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Tents</a></li>
          <li style="margin-bottom:10px;"><a href="/our-services/tensile-shades-and-car-parking/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Tensile &amp; Car Parking Shades</a></li>
          <li style="margin-bottom:10px;"><a href="/our-services/metal-and-aluminium-structures/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Metal &amp; Aluminium Fabrication</a></li>
          <li style="margin-bottom:10px;"><a href="/our-services/civil-works/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Civil &amp; Infrastructure Works</a></li>
          <li style="margin-bottom:10px;"><a href="/ramadan-tents/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Ramadan Tents</a></li>
          <li style="margin-bottom:10px;"><a href="/portacabins-in-uae/" style="color:#999;text-decoration:none;font-size:14px;transition:all 0.3s;display:flex;align-items:center;gap:8px;" onmouseover="this.style.color='#e63946';this.style.paddingLeft='5px'" onmouseout="this.style.color='#999';this.style.paddingLeft='0'"><span style="color:#e63946;">&#9656;</span> Portacabins</a></li>
        </ul>
      </div>
      <!-- Col 4: Contact Info -->
      <div>
        <h4 style="color:#fff;font-size:17px;font-weight:700;margin:0 0 20px;padding-bottom:10px;border-bottom:2px solid #e63946;display:inline-block;">Contact Us</h4>
        <div style="margin-bottom:16px;display:flex;align-items:flex-start;gap:12px;">
          <div style="min-width:32px;height:32px;border-radius:50%;background:rgba(230,57,70,0.15);display:flex;align-items:center;justify-content:center;margin-top:2px;">
            <svg width="14" height="14" fill="#e63946" viewBox="0 0 24 24"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
          </div>
          <div>
            <a href="tel:+971545424920" style="color:#ccc;text-decoration:none;font-size:14px;display:block;margin-bottom:4px;">+971 54 542 4920</a>
            <a href="tel:+971522192226" style="color:#ccc;text-decoration:none;font-size:14px;display:block;">+971 52 219 2226</a>
          </div>
        </div>
        <div style="margin-bottom:16px;display:flex;align-items:flex-start;gap:12px;">
          <div style="min-width:32px;height:32px;border-radius:50%;background:rgba(230,57,70,0.15);display:flex;align-items:center;justify-content:center;margin-top:2px;">
            <svg width="14" height="14" fill="#e63946" viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
          </div>
          <a href="mailto:sales@mahrajindustries.com" style="color:#ccc;text-decoration:none;font-size:14px;">sales@mahrajindustries.com</a>
        </div>
        <div style="margin-bottom:16px;display:flex;align-items:flex-start;gap:12px;">
          <div style="min-width:32px;height:32px;border-radius:50%;background:rgba(230,57,70,0.15);display:flex;align-items:center;justify-content:center;margin-top:2px;">
            <svg width="14" height="14" fill="#e63946" viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
          </div>
          <a href="https://maps.app.goo.gl/HeCajvU1JCDNoNNH9" target="_blank" rel="noopener" style="color:#ccc;text-decoration:none;font-size:14px;line-height:1.5;">2208 B2B Office Tower, Marasi Drive, Business Bay, Dubai</a>
        </div>
        <a href="/wp-content/uploads/2025/10/Mahraj-Industries_llc.pdf" target="_blank" style="display:inline-flex;align-items:center;gap:8px;background:linear-gradient(135deg,#e63946,#c62828);color:#fff;padding:10px 22px;border-radius:6px;text-decoration:none;font-size:13px;font-weight:600;margin-top:8px;transition:all 0.3s;" onmouseover="this.style.transform='translateY(-2px)';this.style.boxShadow='0 6px 20px rgba(230,57,70,0.4)'" onmouseout="this.style.transform='none';this.style.boxShadow='none'">
          <svg width="14" height="14" fill="#fff" viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>
          Download Brochure
        </a>
      </div>
    </div>
  </div>
  <!-- Bottom Bar -->
  <div style="border-top:1px solid rgba(255,255,255,0.08);padding:18px 20px;text-align:center;">
    <p style="margin:0;font-size:13px;color:#666;">&copy; <span id="mahraj-footer-year">2025</span> <a href="/" style="color:#e63946;text-decoration:none;">Mahraj Industries</a> - Mahraj Tents and Metal Works Industries LLC. All Rights Reserved.</p>
  </div>
</div>
<script>try{document.getElementById('mahraj-footer-year').textContent=new Date().getFullYear();}catch(e){}</script>
</footer>'''

# ============================================================
# 3. CSS + JS for redesigned menu (injected before </head>)
# ============================================================
MENU_CSS_JS = '''
<!-- MAHRAJ REDESIGNED MENU STYLES START -->
<style id="mahraj-menu-redesign">
/* Hide old mobile menu toggle & elements - we replace with new design */
.elementor-menu-toggle,
.elementor-nav-menu--dropdown,
.elementor-nav-menu__container { display:none !important; }

/* Override old header styling */
#header_pop { 
  position:fixed !important; top:0; left:0; right:0; z-index:99990 !important;
  background:rgba(10,10,10,0.95) !important; backdrop-filter:blur(12px); -webkit-backdrop-filter:blur(12px);
  padding:0 !important; margin:0 !important; box-shadow:0 2px 20px rgba(0,0,0,0.3);
}
#header_pop .e-con-inner { padding:0 !important; }

/* New nav bar container */
.mahraj-navbar {
  display:flex; align-items:center; justify-content:space-between;
  max-width:1200px; margin:0 auto; padding:10px 20px; position:relative;
}
.mahraj-navbar .mahraj-logo img { height:42px; width:auto; display:block; }
.mahraj-navbar .mahraj-logo { text-decoration:none; flex-shrink:0; }

/* Desktop nav links */
.mahraj-nav-links { display:flex; align-items:center; gap:0; list-style:none; margin:0; padding:0; }
.mahraj-nav-links > li { position:relative; }
.mahraj-nav-links > li > a {
  color:#e0e0e0; text-decoration:none; font-size:14px; font-weight:500;
  padding:12px 14px; display:flex; align-items:center; gap:4px;
  transition:color 0.3s; font-family:'Inter','Segoe UI',sans-serif; white-space:nowrap;
}
.mahraj-nav-links > li > a:hover, .mahraj-nav-links > li > a.active { color:#e63946; }

/* Submenu arrow */
.mahraj-nav-links > li > a .mahraj-arrow { 
  font-size:10px; transition:transform 0.3s; display:inline-block; margin-left:2px;
}
.mahraj-nav-links > li:hover > a .mahraj-arrow { transform:rotate(180deg); }

/* Desktop dropdown */
.mahraj-dropdown {
  position:absolute; top:100%; left:0; background:#1a1a1a; border:1px solid rgba(255,255,255,0.06);
  min-width:240px; border-radius:8px; padding:8px 0; opacity:0; visibility:hidden;
  transform:translateY(10px); transition:all 0.25s ease; z-index:99999;
  box-shadow:0 15px 40px rgba(0,0,0,0.5); max-height:400px; overflow-y:auto;
}
.mahraj-nav-links > li:hover > .mahraj-dropdown { opacity:1; visibility:visible; transform:translateY(0); }
.mahraj-dropdown a {
  display:block; padding:9px 20px; color:#bbb; text-decoration:none; font-size:13px;
  transition:all 0.2s; font-family:'Inter','Segoe UI',sans-serif; border-left:2px solid transparent;
}
.mahraj-dropdown a:hover { color:#e63946; background:rgba(230,57,70,0.08); border-left-color:#e63946; padding-left:24px; }

/* Sub-dropdown (nested) */
.mahraj-dropdown .mahraj-sub-parent { position:relative; }
.mahraj-dropdown .mahraj-sub-parent > .mahraj-sub-dropdown {
  position:absolute; left:100%; top:0; background:#1a1a1a; border:1px solid rgba(255,255,255,0.06);
  min-width:220px; border-radius:8px; padding:8px 0; opacity:0; visibility:hidden;
  transform:translateX(10px); transition:all 0.25s; z-index:99999;
  box-shadow:0 15px 40px rgba(0,0,0,0.5); max-height:350px; overflow-y:auto;
}
.mahraj-dropdown .mahraj-sub-parent:hover > .mahraj-sub-dropdown { opacity:1; visibility:visible; transform:translateX(0); }

/* Hamburger button */
.mahraj-hamburger {
  display:none; background:none; border:none; cursor:pointer; padding:8px;
  flex-direction:column; gap:5px; z-index:99999;
}
.mahraj-hamburger span {
  display:block; width:24px; height:2px; background:#fff; border-radius:2px;
  transition:all 0.3s ease;
}
.mahraj-hamburger.active span:nth-child(1) { transform:rotate(45deg) translate(5px,5px); }
.mahraj-hamburger.active span:nth-child(2) { opacity:0; }
.mahraj-hamburger.active span:nth-child(3) { transform:rotate(-45deg) translate(5px,-5px); }

/* CTA button */
.mahraj-cta-btn {
  background:linear-gradient(135deg,#e63946,#c62828); color:#fff !important;
  padding:8px 20px !important; border-radius:5px; font-size:13px !important;
  font-weight:600 !important; transition:all 0.3s !important;
}
.mahraj-cta-btn:hover { transform:translateY(-1px); box-shadow:0 5px 15px rgba(230,57,70,0.4); }

/* Mobile sidebar */
.mahraj-mobile-overlay {
  display:none; position:fixed; top:0; left:0; width:100%; height:100%;
  background:rgba(0,0,0,0.6); z-index:99995; backdrop-filter:blur(3px);
}
.mahraj-mobile-overlay.active { display:block; }
.mahraj-mobile-sidebar {
  position:fixed; top:0; right:-320px; width:300px; max-width:85vw; height:100%;
  background:#111; z-index:99996; transition:right 0.35s ease; overflow-y:auto;
  box-shadow:-5px 0 30px rgba(0,0,0,0.5); padding:0;
}
.mahraj-mobile-sidebar.active { right:0; }
.mahraj-mobile-sidebar .mahraj-mobile-header {
  display:flex; align-items:center; justify-content:space-between;
  padding:15px 20px; border-bottom:1px solid rgba(255,255,255,0.08);
}
.mahraj-mobile-sidebar .mahraj-mobile-header img { height:32px; width:auto; }
.mahraj-mobile-close {
  background:none; border:none; color:#fff; font-size:24px; cursor:pointer;
  width:36px; height:36px; display:flex; align-items:center; justify-content:center;
  border-radius:50%; transition:background 0.3s;
}
.mahraj-mobile-close:hover { background:rgba(230,57,70,0.2); }

/* Mobile menu items */
.mahraj-mobile-nav { padding:10px 0; }
.mahraj-mobile-nav .mahraj-m-item {
  display:flex; align-items:center; justify-content:space-between;
  padding:13px 20px; color:#ddd; text-decoration:none; font-size:15px;
  font-family:'Inter','Segoe UI',sans-serif; border-bottom:1px solid rgba(255,255,255,0.04);
  transition:all 0.2s;
}
.mahraj-mobile-nav .mahraj-m-item:hover, .mahraj-mobile-nav .mahraj-m-item.active { color:#e63946; background:rgba(230,57,70,0.05); }
.mahraj-m-toggle {
  background:none; border:1px solid rgba(255,255,255,0.15); color:#fff; cursor:pointer;
  width:30px; height:30px; border-radius:4px; display:flex; align-items:center; justify-content:center;
  font-size:14px; transition:all 0.3s; flex-shrink:0;
}
.mahraj-m-toggle.open { background:rgba(230,57,70,0.2); border-color:#e63946; color:#e63946; transform:rotate(180deg); }
.mahraj-m-sub {
  display:none; background:rgba(0,0,0,0.3); padding:0;
}
.mahraj-m-sub.open { display:block; }
.mahraj-m-sub a {
  display:block; padding:10px 20px 10px 35px; color:#aaa; text-decoration:none;
  font-size:14px; border-bottom:1px solid rgba(255,255,255,0.03); transition:all 0.2s;
}
.mahraj-m-sub a:hover { color:#e63946; padding-left:40px; }
.mahraj-m-sub .mahraj-m-sub a { padding-left:50px; }
.mahraj-m-sub .mahraj-m-sub a:hover { padding-left:55px; }

/* Mobile contact bar at bottom of sidebar */
.mahraj-mobile-contact {
  padding:20px; border-top:1px solid rgba(255,255,255,0.08); margin-top:10px;
}
.mahraj-mobile-contact a {
  display:flex; align-items:center; gap:10px; color:#ccc; text-decoration:none;
  font-size:14px; margin-bottom:12px; transition:color 0.3s;
}
.mahraj-mobile-contact a:hover { color:#e63946; }
.mahraj-mobile-contact .mahraj-m-cta {
  display:block; text-align:center; background:linear-gradient(135deg,#e63946,#c62828);
  color:#fff; padding:12px; border-radius:6px; font-weight:600; font-size:14px;
  text-decoration:none; margin-top:15px; transition:all 0.3s;
}
.mahraj-mobile-contact .mahraj-m-cta:hover { box-shadow:0 5px 15px rgba(230,57,70,0.4); }

/* Responsive */
@media(max-width:1024px){
  .mahraj-nav-links, .mahraj-navbar > .mahraj-cta-btn { display:none !important; }
  .mahraj-hamburger { display:flex !important; }
}
@media(min-width:1025px){
  .mahraj-mobile-sidebar, .mahraj-mobile-overlay { display:none !important; }
}

/* Fix body padding for fixed header */
body { padding-top:62px !important; }

/* Dropdown scrollbar */
.mahraj-dropdown::-webkit-scrollbar, .mahraj-mobile-sidebar::-webkit-scrollbar { width:4px; }
.mahraj-dropdown::-webkit-scrollbar-thumb, .mahraj-mobile-sidebar::-webkit-scrollbar-thumb { background:rgba(230,57,70,0.3); border-radius:4px; }
</style>
<!-- MAHRAJ REDESIGNED MENU STYLES END -->
'''

# ============================================================
# 4. NEW HEADER HTML (replaces old <header>...</header>)
# ============================================================
NEW_HEADER_HTML = '''<header data-elementor-type="header" class="elementor elementor-location-header" id="header_pop" style="position:fixed;top:0;left:0;right:0;z-index:99990;background:rgba(10,10,10,0.95);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);box-shadow:0 2px 20px rgba(0,0,0,0.3);">
<nav class="mahraj-navbar">
  <a href="/" class="mahraj-logo"><img src="/wp-content/uploads/2025/10/LOGO-INDUSTRIES.png" alt="Mahraj Industries" style="height:42px;width:auto;" /></a>
  <ul class="mahraj-nav-links">
    <li><a href="/">Home</a></li>
    <li><a href="/about/">About Us</a></li>
    <li>
      <a href="/our-services/">Products &amp; Services <span class="mahraj-arrow">&#9660;</span></a>
      <div class="mahraj-dropdown">
        <div class="mahraj-sub-parent">
          <a href="/our-services/tents/" style="display:flex;justify-content:space-between;align-items:center;">Tents <span style="font-size:10px;">&#9654;</span></a>
          <div class="mahraj-sub-dropdown">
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
        <div class="mahraj-sub-parent">
          <a href="/our-services/tensile-shades-and-car-parking/" style="display:flex;justify-content:space-between;align-items:center;">Tensile Shades &amp; Car Parking <span style="font-size:10px;">&#9654;</span></a>
          <div class="mahraj-sub-dropdown">
            <a href="/our-services/tensile-shades-and-car-parking/tensile-shade-structure/">Tensile Shade Structure</a>
            <a href="/our-services/tensile-shades-and-car-parking/sail-type-shades/">Sail Type Shades</a>
            <a href="/our-services/tensile-shades-and-car-parking/car-parking-shades/">Car Parking Shades</a>
            <a href="/our-services/tensile-shades-and-car-parking/swimming-pool-shades/">Swimming Pool Shades</a>
            <a href="/our-services/tensile-shades-and-car-parking/canopies-umbrellas-and-awnings/">Canopies &amp; Awnings</a>
          </div>
        </div>
        <div class="mahraj-sub-parent">
          <a href="/our-services/metal-and-aluminium-structures/" style="display:flex;justify-content:space-between;align-items:center;">Metal &amp; Aluminium <span style="font-size:10px;">&#9654;</span></a>
          <div class="mahraj-sub-dropdown">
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
        <div class="mahraj-sub-parent">
          <a href="/our-services/civil-works/" style="display:flex;justify-content:space-between;align-items:center;">Civil Works <span style="font-size:10px;">&#9654;</span></a>
          <div class="mahraj-sub-dropdown">
            <a href="/our-services/civil-works/landscaping/">Landscaping</a>
            <a href="/our-services/civil-works/roads/">Roads</a>
            <a href="/our-services/civil-works/infrastructure/">Infrastructure</a>
          </div>
        </div>
        <div class="mahraj-sub-parent">
          <a href="/portacabins-in-uae/" style="display:flex;justify-content:space-between;align-items:center;">Portacabins <span style="font-size:10px;">&#9654;</span></a>
          <div class="mahraj-sub-dropdown">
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
    </li>
    <li><a href="/tents-rental-uae/">Tents Rental</a></li>
    <li><a href="/projects-clients/">Projects &amp; Clients</a></li>
    <li><a href="/contact-us/" class="mahraj-cta-btn">Contact Us</a></li>
  </ul>
  <button class="mahraj-hamburger" onclick="toggleMahrajMenu()" aria-label="Menu">
    <span></span><span></span><span></span>
  </button>
</nav>
</header>

<!-- Mobile Sidebar -->
<div class="mahraj-mobile-overlay" id="mahrajOverlay" onclick="toggleMahrajMenu()"></div>
<div class="mahraj-mobile-sidebar" id="mahrajSidebar">
  <div class="mahraj-mobile-header">
    <a href="/"><img src="/wp-content/uploads/2025/10/LOGO-INDUSTRIES.png" alt="Mahraj Industries" /></a>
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
</script>'''


def process_html_file(filepath):
    """Process a single HTML file to inject footer, menu, and loading screen."""
    with open(filepath, 'r', encoding='utf-8', errors='replace') as f:
        content = f.read()
    
    original = content
    
    # ---- 1. Inject loading screen after <body...> ----
    # Remove any previously injected loading screen
    content = re.sub(r'<!-- MAHRAJ LOADING SCREEN START -->.*?<!-- MAHRAJ LOADING SCREEN END -->', '', content, flags=re.DOTALL)
    
    # Find <body...> tag and inject after it
    body_match = re.search(r'(<body[^>]*>)', content)
    if body_match:
        body_tag = body_match.group(1)
        content = content.replace(body_tag, body_tag + LOADING_SCREEN_HTML, 1)
    
    # ---- 2. Inject menu CSS before </head> ----
    # Remove any previously injected menu styles
    content = re.sub(r'<!-- MAHRAJ REDESIGNED MENU STYLES START -->.*?<!-- MAHRAJ REDESIGNED MENU STYLES END -->', '', content, flags=re.DOTALL)
    
    # Add Google Fonts link + menu CSS before </head>
    fonts_link = '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">'
    # Remove any previously injected font link
    content = content.replace(fonts_link, '')
    head_injection = fonts_link + MENU_CSS_JS
    content = content.replace('</head>', head_injection + '</head>', 1)
    
    # ---- 3. Replace header ----
    header_match = re.search(r'<header[^>]*>.*?</header>', content, re.DOTALL)
    if header_match:
        old_header = header_match.group(0)
        content = content.replace(old_header, NEW_HEADER_HTML, 1)
    
    # ---- 4. Replace footer ----
    footer_match = re.search(r'<footer[^>]*>.*?</footer>', content, re.DOTALL)
    if footer_match:
        old_footer = footer_match.group(0)
        content = content.replace(old_footer, NEW_FOOTER_HTML, 1)
    
    # ---- 5. Write back ----
    if content != original:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        return True
    return False


def main():
    html_files = glob.glob(os.path.join(PUBLIC_DIR, '**', 'index.html'), recursive=True)
    html_files.append(os.path.join(PUBLIC_DIR, 'index.html'))
    html_files = list(set(html_files))
    html_files.sort()
    
    success = 0
    failed = 0
    skipped = 0
    
    for filepath in html_files:
        if not os.path.isfile(filepath):
            continue
        try:
            result = process_html_file(filepath)
            if result:
                rel = os.path.relpath(filepath, PUBLIC_DIR)
                print(f"  [OK] {rel}")
                success += 1
            else:
                rel = os.path.relpath(filepath, PUBLIC_DIR)
                print(f"  [SKIP] {rel} (no changes needed)")
                skipped += 1
        except Exception as e:
            rel = os.path.relpath(filepath, PUBLIC_DIR)
            print(f"  [FAIL] {rel}: {e}")
            failed += 1
    
    print(f"\nDone! Processed {success + failed + skipped} files:")
    print(f"  Updated: {success}")
    print(f"  Skipped: {skipped}")
    print(f"  Failed:  {failed}")


if __name__ == '__main__':
    main()
