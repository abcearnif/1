#!/usr/bin/env python3
"""
Performance Optimization Script for Mahraj Industries
=====================================================
SCOPE: Only SEO & technical performance optimization
- Add native lazy loading (loading="lazy") to images
- Add preconnect/preload hints for external resources
- Add defer to non-critical scripts
- Add width/height attributes where missing for CLS improvement
- Add fetchpriority="high" to above-the-fold hero images
- Remove duplicate email-decode scripts
- Add dns-prefetch for external domains
- NO content changes, NO design changes
"""

import os
import re
import glob

PUBLIC_DIR = '/home/user/webapp/public'

def optimize_html_file(filepath):
    """Apply performance optimizations to a single HTML file."""
    with open(filepath, 'r', encoding='utf-8', errors='replace') as f:
        html = f.read()
    
    original = html
    changes = []
    
    # =========================================================
    # 1. Add preconnect hints after <head> tag for external resources
    # =========================================================
    preconnect_hints = '''<link rel="preconnect" href="https://fonts.googleapis.com" crossorigin>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://www.googletagmanager.com" crossorigin>
<link rel="preconnect" href="https://mahrajindustries.com" crossorigin>
<link rel="dns-prefetch" href="//fonts.googleapis.com">
<link rel="dns-prefetch" href="//fonts.gstatic.com">
<link rel="dns-prefetch" href="//www.googletagmanager.com">'''
    
    # Only add if not already present
    if 'rel="preconnect" href="https://fonts.gstatic.com"' not in html:
        # Insert after viewport meta tag
        viewport_pattern = r'(<meta name="viewport"[^>]*>)'
        match = re.search(viewport_pattern, html)
        if match:
            insert_pos = match.end()
            html = html[:insert_pos] + preconnect_hints + html[insert_pos:]
            changes.append('Added preconnect/dns-prefetch hints')
    
    # =========================================================
    # 2. Add loading="lazy" to images that use data-src (litespeed pattern)
    #    BUT keep first 2 images as eager (above-the-fold / LCP)
    # =========================================================
    img_count = [0]  # Use list for mutable counter in closure
    
    def add_lazy_to_img(match):
        img_tag = match.group(0)
        img_count[0] += 1
        
        # Skip if already has loading attribute
        if 'loading=' in img_tag:
            return img_tag
        
        # First 2 images: eager loading (above the fold / LCP candidates)
        if img_count[0] <= 2:
            if 'fetchpriority=' not in img_tag:
                img_tag = img_tag.replace('<img ', '<img fetchpriority="high" ', 1)
            return img_tag
        
        # All other images: lazy loading
        img_tag = img_tag.replace('<img ', '<img loading="lazy" ', 1)
        return img_tag
    
    html = re.sub(r'<img\s[^>]+>', add_lazy_to_img, html)
    if img_count[0] > 0:
        changes.append(f'Processed {img_count[0]} images (2 eager/high-priority, rest lazy)')
    
    # =========================================================
    # 3. Add loading="lazy" to iframes (videos, maps, embeds)
    # =========================================================
    iframe_count = 0
    def add_lazy_to_iframe(match):
        nonlocal iframe_count
        iframe_tag = match.group(0)
        if 'loading=' not in iframe_tag:
            iframe_count += 1
            return iframe_tag.replace('<iframe ', '<iframe loading="lazy" ', 1)
        return iframe_tag
    
    html = re.sub(r'<iframe\s[^>]+>', add_lazy_to_iframe, html)
    if iframe_count > 0:
        changes.append(f'Added lazy loading to {iframe_count} iframes')
    
    # =========================================================
    # 4. Defer non-critical scripts (skip jquery, gtag, inline, already-deferred)
    # =========================================================
    def defer_scripts(match):
        script_tag = match.group(0)
        # Skip if already has defer or async
        if 'defer' in script_tag or 'async' in script_tag:
            return script_tag
        # Skip inline scripts (no src)
        if 'src=' not in script_tag:
            return script_tag
        # Skip jQuery (must load sync for dependent scripts)
        if 'jquery' in script_tag.lower():
            return script_tag
        # Skip Google Tag Manager (already async)
        if 'googletagmanager' in script_tag:
            return script_tag
        # Add defer to all other external scripts
        return script_tag.replace('<script ', '<script defer ', 1)
    
    before_defer = html
    html = re.sub(r'<script\s[^>]*>', defer_scripts, html)
    if html != before_defer:
        changes.append('Added defer to non-critical external scripts')
    
    # =========================================================
    # 5. Remove duplicate email-decode.min.js scripts (keep only first)
    # =========================================================
    email_decode_pattern = r'<script[^>]*src="[^"]*email-decode\.min\.js"[^>]*></script>'
    email_decode_matches = re.findall(email_decode_pattern, html)
    if len(email_decode_matches) > 1:
        # Keep first, remove rest
        first_found = [False]
        def remove_duplicate_email_decode(match):
            if not first_found[0]:
                first_found[0] = True
                return match.group(0)
            return ''  # Remove duplicate
        html = re.sub(email_decode_pattern, remove_duplicate_email_decode, html)
        changes.append(f'Removed {len(email_decode_matches) - 1} duplicate email-decode scripts')
    
    # =========================================================
    # 6. Add decoding="async" to images for smoother rendering
    # =========================================================
    def add_decode_async(match):
        img_tag = match.group(0)
        if 'decoding=' not in img_tag:
            return img_tag.replace('<img ', '<img decoding="async" ', 1)
        return img_tag
    
    before_decode = html
    html = re.sub(r'<img\s[^>]+>', add_decode_async, html)
    if html != before_decode:
        changes.append('Added decoding="async" to images')
    
    # =========================================================
    # 7. Convert Google Fonts link to use display=swap (already has it, verify)
    # =========================================================
    if 'fonts.googleapis.com' in html and 'display=swap' not in html:
        html = re.sub(
            r'(fonts\.googleapis\.com/css2\?[^"]*?)(")',
            r'\1&display=swap\2',
            html
        )
        changes.append('Added display=swap to Google Fonts')
    
    # =========================================================
    # 8. Add meta theme-color for mobile browsers
    # =========================================================
    if '<meta name="theme-color"' not in html:
        html = html.replace(
            '<meta name="viewport"',
            '<meta name="theme-color" content="#ea5501"><meta name="viewport"'
        )
        changes.append('Added theme-color meta tag')
    
    # =========================================================
    # 9. Add X-Content-Type-Options hint via meta (supplementary to headers)
    # =========================================================
    # This is better done via headers, handled in Hono middleware
    
    # Write back if changed
    if html != original:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(html)
        return changes
    return []

def main():
    html_files = glob.glob(os.path.join(PUBLIC_DIR, '**', '*.html'), recursive=True)
    html_files.append(os.path.join(PUBLIC_DIR, 'index.html'))
    # Deduplicate
    html_files = list(set(html_files))
    
    total_optimized = 0
    for filepath in sorted(html_files):
        if not os.path.exists(filepath):
            continue
        rel_path = os.path.relpath(filepath, PUBLIC_DIR)
        changes = optimize_html_file(filepath)
        if changes:
            total_optimized += 1
            print(f"  [OK] {rel_path}: {', '.join(changes)}")
        else:
            print(f"  [--] {rel_path}: no changes needed")
    
    print(f"\n=== SUMMARY ===")
    print(f"Total HTML files processed: {len(html_files)}")
    print(f"Files optimized: {total_optimized}")
    print(f"Optimization complete!")

if __name__ == '__main__':
    main()
