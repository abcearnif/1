#!/usr/bin/env python3
"""
Script to update navigation menu across ALL pages.
Changes:
1. Add Film Infrastructure to Services dropdown (desktop + mobile)
2. Add Blog and News as top-level nav items (desktop + mobile)
"""
import os
import re

PUBLIC_DIR = '/home/user/webapp/public'

# Pages we already created with the correct menu (skip these)
SKIP_FILES = [
    os.path.join(PUBLIC_DIR, 'blogs', 'index.html'),
    os.path.join(PUBLIC_DIR, 'news-press', 'index.html'),
    os.path.join(PUBLIC_DIR, 'admin', 'index.html'),
]

def find_html_files(root):
    files = []
    for dirpath, dirnames, filenames in os.walk(root):
        for f in filenames:
            if f == 'index.html':
                fp = os.path.join(dirpath, f)
                files.append(fp)
    return files

def update_nav(html):
    changed = False
    
    # ==========================================
    # 1. Add Film Infrastructure to desktop Services dropdown
    # ==========================================
    # Pattern: Look for the last item in dropdown before closing </div>
    # The dropdown currently ends with labour-tents link
    
    # Check if Film Infrastructure is already in dropdown
    if '/film-infrastructure/' not in html.split('mahraj-dropdown')[1].split('</div>')[0] if 'mahraj-dropdown' in html else True:
        # Add Film Infrastructure link to desktop dropdown
        old_dropdown_end = '<a href="/our-services/tents/labour-tents/">Labour Rest Area Tent</a>\n      </div>'
        new_dropdown_end = '<a href="/our-services/tents/labour-tents/">Labour Rest Area Tent</a>\n        <a href="/film-infrastructure/">Film Infrastructure</a>\n      </div>'
        if old_dropdown_end in html:
            html = html.replace(old_dropdown_end, new_dropdown_end, 1)
            changed = True
        else:
            # Try without newline variations
            old2 = 'Labour Rest Area Tent</a>\n      </div>'
            new2 = 'Labour Rest Area Tent</a>\n        <a href="/film-infrastructure/">Film Infrastructure</a>\n      </div>'
            if old2 in html:
                html = html.replace(old2, new2, 1)
                changed = True
    
    # ==========================================
    # 2. Add Blog and News to desktop nav (before Our Team)
    # ==========================================
    # Current: Projects & Clients -> Our Team -> Contact Us
    # New:     Projects & Clients -> Blog -> News -> Our Team -> Contact Us
    
    if '<li><a href="/blogs/">Blog</a></li>' not in html:
        old_team = '<li><a href="/our-team/">Our Team</a></li>'
        new_team = '<li><a href="/blogs/">Blog</a></li>\n    <li><a href="/news-press/">News</a></li>\n    <li><a href="/our-team/">Our Team</a></li>'
        if old_team in html:
            html = html.replace(old_team, new_team, 1)
            changed = True
    
    # ==========================================
    # 3. Add Film Infrastructure to mobile dropdown
    # ==========================================
    if 'mahraj-m-sub' in html:
        # Find mobile dropdown section
        mobile_dropdown_old = '<a href="/our-services/tents/labour-tents/">Labour Rest Area Tent</a>\n      </div>\n    </div>'
        mobile_dropdown_new = '<a href="/our-services/tents/labour-tents/">Labour Rest Area Tent</a>\n        <a href="/film-infrastructure/">Film Infrastructure</a>\n      </div>\n    </div>'
        if mobile_dropdown_old in html and '/film-infrastructure/' not in html.split('mahraj-m-sub')[1].split('</div>')[0] if 'mahraj-m-sub' in html else True:
            html = html.replace(mobile_dropdown_old, mobile_dropdown_new, 1)
            changed = True
    
    # ==========================================
    # 4. Add Blog and News to mobile nav (before Our Team)
    # ==========================================
    if '<a href="/blogs/" class="mahraj-m-item">Blog</a>' not in html:
        old_mobile_team = '<a href="/our-team/" class="mahraj-m-item">Our Team</a>'
        new_mobile_team = '<a href="/blogs/" class="mahraj-m-item">Blog</a>\n    <a href="/news-press/" class="mahraj-m-item">News &amp; Press</a>\n    <a href="/our-team/" class="mahraj-m-item">Our Team</a>'
        if old_mobile_team in html:
            html = html.replace(old_mobile_team, new_mobile_team, 1)
            changed = True
    
    return html, changed

def main():
    html_files = find_html_files(PUBLIC_DIR)
    updated = 0
    skipped = 0
    errors = 0
    
    for filepath in html_files:
        if filepath in SKIP_FILES:
            print(f'  SKIP: {filepath}')
            skipped += 1
            continue
            
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                html = f.read()
            
            # Only process files that have our nav
            if 'mahraj-nav-links' not in html:
                continue
            
            new_html, changed = update_nav(html)
            
            if changed:
                with open(filepath, 'w', encoding='utf-8') as f:
                    f.write(new_html)
                print(f'  UPDATED: {filepath}')
                updated += 1
            else:
                print(f'  NO CHANGE: {filepath}')
        except Exception as e:
            print(f'  ERROR: {filepath} - {e}')
            errors += 1
    
    print(f'\nSummary: {updated} updated, {skipped} skipped, {errors} errors')

if __name__ == '__main__':
    main()
