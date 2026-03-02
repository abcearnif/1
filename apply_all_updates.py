#!/usr/bin/env python3
"""
Apply all requested changes to Mahraj Industries website:
1. Upgrade logo in header and footer on all pages
2. Add moving headline ticker on top of all pages
3. Fix Our Team page - menu issue and update texts
4. Fix loading screen - make it smooth and premium
"""

import os
import re
import glob

PUBLIC_DIR = '/home/user/webapp/public'
NEW_LOGO = '/wp-content/uploads/2025/10/new-logo.png'
OLD_LOGO_HEADER = '/wp-content/uploads/2025/10/LOGO-INDUSTRIES.png'

# Find all HTML files
html_files = glob.glob(os.path.join(PUBLIC_DIR, '**', '*.html'), recursive=True)
html_files.append(os.path.join(PUBLIC_DIR, 'index.html'))
html_files = list(set(html_files))

print(f"Found {len(html_files)} HTML files to process")

# =============================================================================
# HEADLINE TICKER HTML (to inject after <body> tag, before loader)
# =============================================================================
HEADLINE_TICKER = '''<!-- MAHRAJ TOP HEADLINE TICKER START -->
<div id="mahraj-top-ticker" style="position:fixed;top:0;left:0;right:0;z-index:999990;background:linear-gradient(90deg,#b71c1c,#e63946,#b71c1c);height:38px;display:flex;align-items:center;overflow:hidden;box-shadow:0 2px 10px rgba(0,0,0,0.3);font-family:'Inter','Segoe UI',sans-serif;">
  <div style="display:flex;align-items:center;white-space:nowrap;animation:mahrajTickerScroll 28s linear infinite;padding-left:100%;">
    <span style="color:#fff;font-size:13px;font-weight:600;margin-right:60px;display:inline-flex;align-items:center;gap:8px;">
      <svg width="14" height="14" fill="#FFD700" viewBox="0 0 24 24"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
      Call Us: <a href="tel:+971545424920" style="color:#FFD700;text-decoration:none;font-weight:700;">+971 54 542 4920</a> &nbsp;|&nbsp; <a href="tel:+971522192226" style="color:#FFD700;text-decoration:none;font-weight:700;">+971 52 219 2226</a>
    </span>
    <span style="color:#fff;font-size:13px;font-weight:700;margin-right:60px;display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,0.15);padding:4px 16px;border-radius:20px;">
      <svg width="14" height="14" fill="#FFD700" viewBox="0 0 24 24"><path d="M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58.55 0 1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42zM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7z"/></svg>
      UP TO 20% OFF ON ALL ITEMS &mdash; LIMITED TIME OFFER!
    </span>
    <span style="color:#fff;font-size:13px;font-weight:600;margin-right:60px;display:inline-flex;align-items:center;gap:8px;">
      <svg width="14" height="14" fill="#FFD700" viewBox="0 0 24 24"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>
      Offer Ends In: <span id="mahraj-countdown" style="color:#FFD700;font-weight:800;font-size:14px;letter-spacing:1px;background:rgba(0,0,0,0.3);padding:2px 10px;border-radius:4px;">2:55:25</span>
    </span>
    <span style="color:#fff;font-size:13px;font-weight:600;margin-right:60px;display:inline-flex;align-items:center;gap:8px;">
      <svg width="14" height="14" fill="#FFD700" viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>
      Email: <a href="mailto:sales@mahrajindustries.com" style="color:#FFD700;text-decoration:none;font-weight:700;">sales@mahrajindustries.com</a>
    </span>
    <span style="color:#fff;font-size:13px;font-weight:600;margin-right:60px;display:inline-flex;align-items:center;gap:8px;">
      <svg width="14" height="14" fill="#FFD700" viewBox="0 0 24 24"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>
      Call Us: <a href="tel:+971545424920" style="color:#FFD700;text-decoration:none;font-weight:700;">+971 54 542 4920</a> &nbsp;|&nbsp; <a href="tel:+971522192226" style="color:#FFD700;text-decoration:none;font-weight:700;">+971 52 219 2226</a>
    </span>
    <span style="color:#fff;font-size:13px;font-weight:700;margin-right:60px;display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,0.15);padding:4px 16px;border-radius:20px;">
      <svg width="14" height="14" fill="#FFD700" viewBox="0 0 24 24"><path d="M21.41 11.58l-9-9C12.05 2.22 11.55 2 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58.55 0 1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42zM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7z"/></svg>
      UP TO 20% OFF ON ALL ITEMS &mdash; LIMITED TIME OFFER!
    </span>
    <span style="color:#fff;font-size:13px;font-weight:600;margin-right:60px;display:inline-flex;align-items:center;gap:8px;">
      <svg width="14" height="14" fill="#FFD700" viewBox="0 0 24 24"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>
      Offer Ends In: <span class="mahraj-countdown-mirror" style="color:#FFD700;font-weight:800;font-size:14px;letter-spacing:1px;background:rgba(0,0,0,0.3);padding:2px 10px;border-radius:4px;">2:55:25</span>
    </span>
  </div>
</div>
<style>
@keyframes mahrajTickerScroll{0%{transform:translateX(0)}100%{transform:translateX(-50%)}}
#mahraj-top-ticker{-webkit-font-smoothing:antialiased;}
#mahraj-top-ticker a:hover{text-decoration:underline !important;}
</style>
<script>
(function(){
  var totalSeconds = 2*3600 + 55*60 + 25;
  var storageKey = 'mahraj_countdown_end';
  var stored = sessionStorage.getItem(storageKey);
  var endTime;
  if(stored){
    endTime = parseInt(stored,10);
  } else {
    endTime = Date.now() + totalSeconds*1000;
    sessionStorage.setItem(storageKey, endTime.toString());
  }
  function pad(n){return n<10?'0'+n:''+n;}
  function updateCountdown(){
    var remaining = Math.max(0, Math.floor((endTime - Date.now())/1000));
    var h = Math.floor(remaining/3600);
    var m = Math.floor((remaining%3600)/60);
    var s = remaining%60;
    var text = h+':'+pad(m)+':'+pad(s);
    var el = document.getElementById('mahraj-countdown');
    if(el) el.textContent = text;
    var mirrors = document.querySelectorAll('.mahraj-countdown-mirror');
    mirrors.forEach(function(mir){mir.textContent = text;});
    if(remaining > 0) requestAnimationFrame(updateCountdown);
  }
  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', updateCountdown);
  } else {
    updateCountdown();
  }
})();
</script>
<!-- MAHRAJ TOP HEADLINE TICKER END -->
'''

# =============================================================================
# NEW PREMIUM LOADING SCREEN 
# =============================================================================
NEW_LOADER = '''<!-- MAHRAJ LOADING SCREEN START -->
<div id="mahraj-loader" style="position:fixed;top:0;left:0;width:100%;height:100%;background:linear-gradient(135deg,#0a0a0a 0%,#1a1a2e 50%,#0a0a0a 100%);z-index:999999;display:flex;align-items:center;justify-content:center;flex-direction:column;transition:opacity 0.8s cubic-bezier(0.4,0,0.2,1),transform 0.8s cubic-bezier(0.4,0,0.2,1);">
  <div style="text-align:center;padding:20px;">
    <div style="margin-bottom:20px;">
      <img src="/wp-content/uploads/2025/10/new-logo.png" alt="Mahraj Industries" style="height:60px;width:auto;animation:mahrajLogoFade 2s ease-in-out infinite alternate;" />
    </div>
    <div style="margin-top:25px;width:180px;height:2px;background:rgba(255,255,255,0.08);border-radius:3px;overflow:hidden;margin-left:auto;margin-right:auto;position:relative;">
      <div id="mahraj-loader-bar" style="width:0%;height:100%;background:linear-gradient(90deg,#e63946,#ff6b35,#e63946);background-size:200% 100%;animation:mahrajBarShimmer 1.5s ease infinite;border-radius:3px;transition:width 0.15s ease-out;"></div>
    </div>
    <div style="margin-top:14px;color:rgba(255,255,255,0.35);font-family:'Inter',sans-serif;font-size:11px;letter-spacing:3px;text-transform:uppercase;">Loading</div>
  </div>
</div>
<style>
@keyframes mahrajLogoFade{0%{opacity:0.6;transform:scale(0.97)}100%{opacity:1;transform:scale(1)}}
@keyframes mahrajBarShimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
</style>
<script>
(function(){
  var bar=document.getElementById('mahraj-loader-bar');
  var start=Date.now();
  var duration=1200;
  function tick(){
    var elapsed=Date.now()-start;
    var pct=Math.min((elapsed/duration)*100,100);
    if(bar)bar.style.width=pct+'%';
    if(pct<100)requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  function hideLoader(){
    var loader=document.getElementById('mahraj-loader');
    if(loader){
      loader.style.opacity='0';
      loader.style.transform='scale(1.02)';
      setTimeout(function(){loader.style.display='none';},800);
    }
  }
  var maxWait=setTimeout(hideLoader,1800);
  window.addEventListener('load',function(){
    var elapsed=Date.now()-start;
    var remaining=Math.max(800-elapsed,0);
    clearTimeout(maxWait);
    setTimeout(hideLoader,remaining);
  });
})();
</script>
<!-- MAHRAJ LOADING SCREEN END -->'''

# =============================================================================
# PROCESS EACH FILE
# =============================================================================
for filepath in sorted(html_files):
    try:
        with open(filepath, 'r', encoding='utf-8', errors='replace') as f:
            content = f.read()
        
        original = content
        relpath = os.path.relpath(filepath, PUBLIC_DIR)
        
        # =====================================================================
        # 1. REPLACE LOGO IN HEADER (mahraj-navbar logo)
        # =====================================================================
        # Header logo in the mahraj-navbar
        content = content.replace(
            'src="/wp-content/uploads/2025/10/LOGO-INDUSTRIES.png" alt="Mahraj Industries" style="height:42px;width:auto;"',
            'src="/wp-content/uploads/2025/10/new-logo.png" alt="Mahraj Tents and Metal Industries LLC" style="height:50px;width:auto;"'
        )
        # Also handle lazy-loaded version
        content = content.replace(
            'data-src="/wp-content/uploads/2025/10/LOGO-INDUSTRIES.png" alt="Mahraj Industries" style="height:42px;width:auto;"',
            'data-src="/wp-content/uploads/2025/10/new-logo.png" alt="Mahraj Tents and Metal Industries LLC" style="height:50px;width:auto;"'
        )
        
        # =====================================================================
        # 2. REPLACE LOGO IN FOOTER
        # =====================================================================
        content = content.replace(
            'src="/wp-content/uploads/2025/10/LOGO-INDUSTRIES.png" alt="Mahraj Industries" style="max-width:220px;margin-bottom:18px;"',
            'src="/wp-content/uploads/2025/10/new-logo.png" alt="Mahraj Tents and Metal Industries LLC" style="max-width:260px;margin-bottom:18px;"'
        )
        
        # =====================================================================
        # 3. REPLACE LOGO IN MOBILE SIDEBAR HEADER
        # =====================================================================
        content = content.replace(
            'src="/wp-content/uploads/2025/10/LOGO-INDUSTRIES.png" alt="Mahraj Industries" style="height:32px;width:auto;"',
            'src="/wp-content/uploads/2025/10/new-logo.png" alt="Mahraj Tents and Metal Industries LLC" style="height:38px;width:auto;"'
        )
        
        # =====================================================================
        # 4. ADD HEADLINE TICKER - after body tag but before loader
        # =====================================================================
        # Check if ticker already added
        if '<!-- MAHRAJ TOP HEADLINE TICKER START -->' not in content:
            # Find the body tag opening (various patterns)
            body_pattern = re.compile(r'(<body[^>]*>)', re.IGNORECASE)
            match = body_pattern.search(content)
            if match:
                insert_pos = match.end()
                content = content[:insert_pos] + '\n' + HEADLINE_TICKER + '\n' + content[insert_pos:]
        
        # =====================================================================
        # 5. UPDATE BODY PADDING for ticker + header
        # =====================================================================
        # The ticker is 38px, header is 62px, total = 100px
        content = content.replace(
            'body { padding-top:62px !important; }',
            'body { padding-top:100px !important; }'
        )
        
        # Also adjust the header position to account for ticker
        content = content.replace(
            '#header_pop { \n  position:fixed !important; top:0;',
            '#header_pop { \n  position:fixed !important; top:38px;'
        )
        # Single line version
        content = content.replace(
            '#header_pop {\n  position:fixed !important; top:0;',
            '#header_pop {\n  position:fixed !important; top:38px;'
        )
        # Handle inline version
        content = content.replace(
            '#header_pop { \r\n  position:fixed !important; top:0;',
            '#header_pop { \r\n  position:fixed !important; top:38px;'
        )
        
        # =====================================================================
        # 6. REPLACE LOADING SCREEN with premium version
        # =====================================================================
        # Remove old loading screen
        old_loader_pattern = re.compile(
            r'<!-- MAHRAJ LOADING SCREEN START -->.*?<!-- MAHRAJ LOADING SCREEN END -->',
            re.DOTALL
        )
        if old_loader_pattern.search(content):
            content = old_loader_pattern.sub(NEW_LOADER, content)
        
        # =====================================================================
        # 7. FIX: adjust hero banner margin-top for pages with ticker
        # =====================================================================
        # The hero banner sections had margin-top:62px, now need 100px
        content = content.replace(
            'padding:80px 0 60px;margin-top:62px;',
            'padding:80px 0 60px;margin-top:100px;'
        )
        
        # Write back if changed
        if content != original:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(content)
            print(f"  Updated: {relpath}")
        else:
            print(f"  No changes needed: {relpath}")
            
    except Exception as e:
        print(f"  ERROR processing {filepath}: {e}")

print("\n=== Phase 1 Complete: Logo, Ticker, Loading screen updated ===\n")

# =============================================================================
# PHASE 2: Fix Our Team page specifically
# =============================================================================
team_file = os.path.join(PUBLIC_DIR, 'our-team', 'index.html')
print(f"Processing Our Team page: {team_file}")

with open(team_file, 'r', encoding='utf-8', errors='replace') as f:
    content = f.read()

# Fix CEO text - Raja Mansoor is Founder and CEO of Mahraj Industries (a division of Mahraj Group)
content = content.replace(
    'As the Founder and CEO of Mahraj Group of Companies, Muhammad Raja Mansoor has built a legacy of excellence in tents manufacturing, metal works, tensile shades, and civil engineering projects across the United Arab Emirates.',
    'As the Founder and CEO of Mahraj Industries, Raja Mansoor has built a legacy of excellence in tents manufacturing, metal works, tensile shades, and civil engineering projects across the United Arab Emirates. Mahraj Industries is a division of Mahraj Group of Companies.'
)

content = content.replace(
    'With a vision to deliver world-class quality and an unwavering commitment to client satisfaction, he has led Mahraj Industries to become one of the most trusted names in the UAE\'s construction and manufacturing sector. Under his leadership, the company continues to expand its capabilities, taking on landmark projects and setting new benchmarks in the industry.',
    'With a vision to deliver world-class quality and an unwavering commitment to client satisfaction, he has led Mahraj Industries to become one of the most trusted names in the UAE\'s construction and manufacturing sector. Under his leadership, the company continues to expand its capabilities, taking on landmark projects and setting new benchmarks in the industry.'
)

# Fix Majid text - Co-Founder of Mahraj Industries and Chairman of Mahraj Group of Companies
content = content.replace(
    'Co-Founder and Chairman of Mahraj Group of Companies, providing strategic direction and governance for the group\'s continued growth and success.',
    'Co-Founder of Mahraj Industries and Chairman of Mahraj Group of Companies. Mahraj Industries is a division of Mahraj Group of Companies. Mr. Majid provides strategic direction and governance for the group\'s continued growth and success across all divisions.'
)

# Also update the header section text about the team
content = content.replace(
    'The driving force behind Mahraj Group of Companies &#x2014; a team of visionary leaders committed to excellence in manufacturing, infrastructure, and innovation across the UAE.',
    'The driving force behind Mahraj Group of Companies &mdash; a team of visionary leaders committed to excellence in manufacturing, infrastructure, and innovation across the UAE. Mahraj Industries is a proud division of Mahraj Group of Companies.'
)

# Ensure "Mahraj Industries" references are correct in CEO caption
# Already correct: "Founder & CEO"

with open(team_file, 'w', encoding='utf-8') as f:
    f.write(content)

print("  Our Team page texts updated")
print("\n=== Phase 2 Complete: Our Team page fixed ===\n")

# =============================================================================  
# PHASE 3: Fix the header_pop top position with a direct CSS injection
# Since the #header_pop style might be inline or in various formats,
# let's add an additional CSS override in all pages
# =============================================================================
print("Phase 3: Adding CSS fixes for ticker offset...")

TICKER_CSS_FIX = '''<style id="mahraj-ticker-fix">
#header_pop, header[data-elementor-type="header"] { top:38px !important; }
.mahraj-navbar { position: relative; }
@media(max-width:767px){
  #mahraj-top-ticker { height:32px; }
  #mahraj-top-ticker div > div { font-size:11px !important; }
  body { padding-top:94px !important; }
  #header_pop, header[data-elementor-type="header"] { top:32px !important; }
}
</style>'''

for filepath in sorted(html_files):
    try:
        with open(filepath, 'r', encoding='utf-8', errors='replace') as f:
            content = f.read()
        
        if 'mahraj-ticker-fix' in content:
            continue
            
        original = content
        
        # Insert before </head>
        content = content.replace('</head>', TICKER_CSS_FIX + '\n</head>')
        
        if content != original:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(content)
            relpath = os.path.relpath(filepath, PUBLIC_DIR)
            print(f"  Added ticker CSS fix: {relpath}")
    except Exception as e:
        print(f"  ERROR: {e}")

print("\n=== Phase 3 Complete ===\n")
print("All updates applied successfully!")
