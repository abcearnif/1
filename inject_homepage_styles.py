#!/usr/bin/env python3
"""
Inject comprehensive home page styling into index.html
Scope: Home page styling ONLY - no content changes, no tag changes, no content removal
"""

import re

# Read the file
with open('public/index.html', 'r', encoding='utf-8') as f:
    html = f.read()

# ============================================================
# COMPREHENSIVE CSS STYLES
# ============================================================
css_styles = '''
<style id="mahraj-homepage-styling">
/* ==========================================================
   SECTION 1: HERO SECTION - Animation & Styling
   ========================================================== */
.elementor-element-68a70f9b {
  position: relative !important;
  overflow: hidden !important;
}
.elementor-element-68a70f9b::before {
  animation: heroOverlayPulse 8s ease-in-out infinite !important;
}
@keyframes heroOverlayPulse {
  0%,100% { background-color: rgba(15,15,15,0.7); }
  50% { background-color: rgba(15,15,15,0.55); }
}

/* Hero H1 */
.elementor-element-68a70f9b .elementor-element-63e82934 .elementor-heading-title {
  color: #ffffff !important;
  font-size: clamp(28px, 5vw, 56px) !important;
  font-weight: 800 !important;
  line-height: 1.15 !important;
  letter-spacing: -0.5px !important;
  text-shadow: 0 2px 20px rgba(0,0,0,0.4) !important;
  animation: heroFadeInUp 1s ease-out forwards !important;
  opacity: 0;
  font-family: 'Inter', sans-serif !important;
}

/* Hero H2 */
.elementor-element-68a70f9b .elementor-element-434bc840 .elementor-heading-title {
  color: rgba(255,255,255,0.85) !important;
  font-size: clamp(14px, 2.2vw, 20px) !important;
  font-weight: 400 !important;
  line-height: 1.6 !important;
  max-width: 650px !important;
  margin: 0 auto !important;
  text-shadow: 0 1px 10px rgba(0,0,0,0.3) !important;
  animation: heroFadeInUp 1s ease-out 0.3s forwards !important;
  opacity: 0;
  font-family: 'Inter', sans-serif !important;
}

/* Hero Explore More Button */
.elementor-element-68a70f9b .elementor-element-76477db9 .elementor-button {
  background: linear-gradient(135deg, #e63946, #c62828) !important;
  color: #fff !important;
  padding: 14px 36px !important;
  border-radius: 6px !important;
  font-weight: 600 !important;
  font-size: 15px !important;
  letter-spacing: 0.5px !important;
  transition: all 0.3s ease !important;
  animation: heroFadeInUp 1s ease-out 0.6s forwards !important;
  opacity: 0;
  box-shadow: 0 4px 15px rgba(230,57,70,0.3) !important;
}
.elementor-element-68a70f9b .elementor-element-76477db9 .elementor-button:hover {
  transform: translateY(-3px) !important;
  box-shadow: 0 8px 25px rgba(230,57,70,0.5) !important;
}

@keyframes heroFadeInUp {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}

/* ==========================================================
   SECTION 1b: Image after hero (About image section) - smaller
   ========================================================== */
.elementor-element-490a6d4 .elementor-element-78592e5,
.elementor-element-490a6d4 .elementor-element-24fd1ad {
  max-width: 350px !important;
}
.elementor-element-490a6d4 .elementor-element-78592e5 img,
.elementor-element-490a6d4 .elementor-element-24fd1ad img {
  max-width: 100% !important;
  height: auto !important;
  border-radius: 12px !important;
}

/* ==========================================================
   SECTION 2: ABOUT MAHRAJ INDUSTRIES - Card Style
   ========================================================== */
.elementor-element-a304fab {
  background: #ffffff !important;
  border-radius: 16px !important;
  box-shadow: 0 4px 30px rgba(0,0,0,0.08) !important;
  padding: 40px 36px !important;
  margin: 10px 0 !important;
  transition: box-shadow 0.3s ease !important;
  overflow: hidden !important;
}
.elementor-element-a304fab:hover {
  box-shadow: 0 8px 40px rgba(0,0,0,0.12) !important;
}

/* About sub-text label */
.elementor-element-04113cf .sub-text {
  color: #e63946 !important;
  font-size: 13px !important;
  font-weight: 700 !important;
  letter-spacing: 2px !important;
  text-transform: uppercase !important;
  display: inline-flex !important;
  align-items: center !important;
  gap: 6px !important;
  margin-bottom: 8px !important;
}

/* About H2 Title - center top of card */
.elementor-element-04113cf .title {
  font-size: clamp(22px, 3vw, 32px) !important;
  font-weight: 700 !important;
  color: #1a1a2e !important;
  line-height: 1.3 !important;
  text-align: center !important;
  margin-bottom: 20px !important;
}

/* About Description - truncated with Read All */
.elementor-element-04113cf .description {
  position: relative !important;
  max-height: 120px !important;
  overflow: hidden !important;
  transition: max-height 0.5s ease !important;
  color: #555 !important;
  font-size: 15px !important;
  line-height: 1.75 !important;
}
.elementor-element-04113cf .description.expanded {
  max-height: 2000px !important;
}
.elementor-element-04113cf .description::after {
  content: '';
  position: absolute;
  bottom: 0; left: 0; right: 0;
  height: 50px;
  background: linear-gradient(transparent, #ffffff);
  pointer-events: none;
  transition: opacity 0.3s;
}
.elementor-element-04113cf .description.expanded::after {
  opacity: 0 !important;
}

/* ==========================================================
   SECTION 3: SEO MANUFACTURER UAE - Professional Styling
   ========================================================== */
.seo-manufacturer-uae {
  background: #f8f9fa !important;
  border-radius: 14px !important;
  padding: 36px 32px !important;
  margin: 20px 0 !important;
  border-left: 4px solid #e63946 !important;
}
.seo-manufacturer-uae h2 {
  font-size: clamp(20px, 2.5vw, 28px) !important;
  font-weight: 700 !important;
  color: #1a1a2e !important;
  margin-bottom: 16px !important;
  line-height: 1.3 !important;
}
.seo-manufacturer-uae h3 {
  font-size: clamp(17px, 2vw, 22px) !important;
  font-weight: 600 !important;
  color: #2d3436 !important;
  margin: 24px 0 12px !important;
}
.seo-manufacturer-uae p {
  color: #555 !important;
  font-size: 15px !important;
  line-height: 1.75 !important;
  margin-bottom: 12px !important;
}
.seo-manufacturer-uae ul {
  padding-left: 20px !important;
  margin: 16px 0 !important;
}
.seo-manufacturer-uae ul li {
  color: #555 !important;
  font-size: 15px !important;
  line-height: 1.8 !important;
  position: relative !important;
  padding-left: 8px !important;
}
.seo-manufacturer-uae ul li::marker {
  color: #e63946 !important;
}

/* ==========================================================
   SECTION 4: MAHRAJ INDUSTRIES TENTS SUPPLIER - Card + Know More
   ========================================================== */
.elementor-element-2d61e51 .prelements-heading {
  background: #ffffff !important;
  border-radius: 16px !important;
  box-shadow: 0 4px 30px rgba(0,0,0,0.08) !important;
  padding: 40px 36px !important;
  overflow: hidden !important;
}
.elementor-element-2d61e51 .sub-text {
  color: #e63946 !important;
  font-size: 13px !important;
  font-weight: 700 !important;
  letter-spacing: 2px !important;
  text-transform: uppercase !important;
  display: inline-flex !important;
  align-items: center !important;
  gap: 6px !important;
}
.elementor-element-2d61e51 .title {
  font-size: clamp(22px, 3vw, 32px) !important;
  font-weight: 700 !important;
  color: #1a1a2e !important;
  text-align: center !important;
  margin-bottom: 20px !important;
}
.elementor-element-2d61e51 .description {
  position: relative !important;
  max-height: 120px !important;
  overflow: hidden !important;
  transition: max-height 0.5s ease !important;
  color: #555 !important;
  font-size: 15px !important;
  line-height: 1.75 !important;
}
.elementor-element-2d61e51 .description.expanded {
  max-height: 8000px !important;
}
.elementor-element-2d61e51 .description::after {
  content: '';
  position: absolute;
  bottom: 0; left: 0; right: 0;
  height: 50px;
  background: linear-gradient(transparent, #ffffff);
  pointer-events: none;
  transition: opacity 0.3s;
}
.elementor-element-2d61e51 .description.expanded::after {
  opacity: 0 !important;
}

/* Know More button styling */
.elementor-element-2d61e51 .rs-btn {
  display: inline-flex !important;
  align-items: center !important;
  gap: 8px !important;
  background: linear-gradient(135deg, #e63946, #c62828) !important;
  color: #fff !important;
  padding: 12px 28px !important;
  border-radius: 6px !important;
  font-weight: 600 !important;
  font-size: 14px !important;
  transition: all 0.3s ease !important;
  text-decoration: none !important;
  margin-top: 16px !important;
}
.elementor-element-2d61e51 .rs-btn:hover {
  transform: translateY(-2px) !important;
  box-shadow: 0 6px 20px rgba(230,57,70,0.4) !important;
}

/* ==========================================================
   SECTION 5: FEATURES SLIDER (4 service boxes)
   ========================================================== */
.elementor-element-d732a03 {
  padding: 50px 0 !important;
  overflow: hidden !important;
}
.elementor-element-d732a03 .e-con-inner {
  display: flex !important;
  overflow: hidden !important;
  position: relative !important;
}

/* Features slider container */
.mahraj-features-slider-wrap {
  overflow: hidden;
  width: 100%;
  position: relative;
}
.mahraj-features-slider-track {
  display: flex;
  animation: mahrajFeaturesSlide 12s linear infinite;
  width: max-content;
}
.mahraj-features-slider-track .mahraj-feature-card {
  flex: 0 0 280px;
  margin: 0 12px;
  background: #fff;
  border-radius: 12px;
  padding: 24px 20px;
  box-shadow: 0 2px 16px rgba(0,0,0,0.06);
  transition: all 0.3s;
  text-align: center;
}
.mahraj-features-slider-track .mahraj-feature-card:hover {
  box-shadow: 0 8px 30px rgba(0,0,0,0.12);
  transform: translateY(-4px);
}
.mahraj-features-slider-track .mahraj-feature-card .feature-icon {
  width: 50px; height: 50px;
  margin: 0 auto 12px;
}
.mahraj-features-slider-track .mahraj-feature-card .feature-icon svg {
  width: 50px !important; height: 50px !important;
}
.mahraj-features-slider-track .mahraj-feature-card h3 {
  font-size: 16px; font-weight: 700; color: #1a1a2e;
  margin: 0 0 8px; line-height: 1.3;
}
.mahraj-features-slider-track .mahraj-feature-card p {
  font-size: 13px; color: #666; line-height: 1.6; margin: 0;
}
@keyframes mahrajFeaturesSlide {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}

/* Hide original 4 service grid boxes since we replace with slider */
.elementor-element-d732a03 > .elementor-element-c978fec {
  display: none !important;
}

/* ==========================================================
   SECTION 6: TOP TENT MANUFACTURER - Card style paragraphs
   ========================================================== */
.elementor-element-41161c7 {
  padding: 60px 20px !important;
}

/* Section heading */
.elementor-element-41161c7 .elementor-element-a774342 .elementor-heading-title {
  font-size: clamp(22px, 3vw, 34px) !important;
  font-weight: 800 !important;
  color: #1a1a2e !important;
  text-align: center !important;
  margin-bottom: 30px !important;
}

/* Content paragraphs - card style */
.elementor-element-41161c7 .elementor-element-626712d .elementor-widget-container {
  background: #ffffff !important;
  border-radius: 16px !important;
  box-shadow: 0 4px 25px rgba(0,0,0,0.07) !important;
  padding: 36px 32px !important;
  position: relative !important;
  max-height: 180px !important;
  overflow: hidden !important;
  transition: max-height 0.5s ease !important;
}
.elementor-element-41161c7 .elementor-element-626712d .elementor-widget-container.expanded {
  max-height: 5000px !important;
}
.elementor-element-41161c7 .elementor-element-626712d .elementor-widget-container::after {
  content: '';
  position: absolute;
  bottom: 0; left: 0; right: 0;
  height: 60px;
  background: linear-gradient(transparent, #ffffff);
  pointer-events: none;
  transition: opacity 0.3s;
}
.elementor-element-41161c7 .elementor-element-626712d .elementor-widget-container.expanded::after {
  opacity: 0;
}
.elementor-element-41161c7 .elementor-element-626712d p {
  color: #555 !important;
  font-size: 15px !important;
  line-height: 1.75 !important;
}

/* ==========================================================
   SECTION 7: SERVICES - Professional sizing
   ========================================================== */
.elementor-element-f50b9b5 {
  padding: 60px 0 !important;
}
.elementor-element-f50b9b5 .sub-text {
  color: #e63946 !important;
  font-size: 13px !important;
  font-weight: 700 !important;
  letter-spacing: 2px !important;
}
.elementor-element-f50b9b5 .title {
  font-size: clamp(22px, 3vw, 34px) !important;
  font-weight: 700 !important;
  color: #1a1a2e !important;
}

/* Service tabs styling */
.rstab-main .tab-menu-wrapper .nav-tabs .nav-link {
  font-size: 14px !important;
  padding: 14px 20px !important;
  font-weight: 600 !important;
  background: #f8f9fa !important;
  color: #333 !important;
  border: none !important;
  border-left: 3px solid transparent !important;
  transition: all 0.3s !important;
}
.rstab-main .tab-menu-wrapper .nav-tabs .nav-link.active,
.rstab-main .tab-menu-wrapper .nav-tabs .nav-link:hover {
  background: #fff3f3 !important;
  color: #e63946 !important;
  border-left-color: #e63946 !important;
}
.content--teb-area .image--right-area img {
  border-radius: 12px !important;
  max-height: 280px !important;
  object-fit: cover !important;
}
.content--teb-area .content--left-area .title {
  font-size: 22px !important;
  font-weight: 700 !important;
  color: #1a1a2e !important;
  margin-bottom: 12px !important;
}
.content--teb-area .desc_btn_wrapper p {
  font-size: 15px !important;
  color: #555 !important;
  line-height: 1.7 !important;
}

/* View All Solutions button */
.elementor-element-533d760 .rs-btn {
  background: linear-gradient(135deg, #e63946, #c62828) !important;
  color: #fff !important;
  padding: 12px 28px !important;
  border-radius: 6px !important;
  font-weight: 600 !important;
  transition: all 0.3s !important;
  display: inline-flex !important;
  align-items: center !important;
  gap: 8px !important;
}
.elementor-element-533d760 .rs-btn:hover {
  transform: translateY(-2px) !important;
  box-shadow: 0 6px 20px rgba(230,57,70,0.4) !important;
}

/* ==========================================================
   SECTION 8: FEEDBACK / TESTIMONIALS - Animated Slider
   ========================================================== */
.elementor-element-f50b9b5 .elementor-element-1ca4d84 {
  padding: 40px 0 !important;
}
.elementor-element-4d9b39f .sub-text {
  color: #e63946 !important;
  font-size: 13px !important;
  font-weight: 700 !important;
  letter-spacing: 2px !important;
}
.elementor-element-4d9b39f .title {
  font-size: clamp(22px, 3vw, 34px) !important;
  font-weight: 700 !important;
  color: #1a1a2e !important;
}

/* Testimonial slider - make it compact animated slider */
.mahraj-feedback-slider-wrap {
  overflow: hidden;
  width: 100%;
  position: relative;
  padding: 10px 0;
}
.mahraj-feedback-slider-track {
  display: flex;
  transition: transform 0.5s ease;
}
.mahraj-feedback-card {
  flex: 0 0 320px;
  margin: 0 10px;
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 20px rgba(0,0,0,0.06);
  border: 1px solid rgba(0,0,0,0.06);
}
.mahraj-feedback-card .feedback-stars { color: #f5a623; font-size: 14px; margin-bottom: 10px; }
.mahraj-feedback-card .feedback-text { font-size: 14px; color: #555; line-height: 1.6; margin-bottom: 14px; }
.mahraj-feedback-card .feedback-author { display: flex; align-items: center; gap: 12px; }
.mahraj-feedback-card .feedback-author img { width: 40px; height: 40px; border-radius: 50%; object-fit: cover; }
.mahraj-feedback-card .feedback-name { font-weight: 600; font-size: 14px; color: #1a1a2e; }
.mahraj-feedback-card .feedback-role { font-size: 12px; color: #999; }

/* ==========================================================
   SECTION 9: PARTNERS WHO TRUST US (Bottom) - 2x2 Grid Slider
   ========================================================== */
.mahraj-partners-grid-wrap {
  overflow: hidden;
  width: 100%;
  position: relative;
  padding: 20px 0;
}
.mahraj-partners-grid-track {
  display: flex;
  transition: transform 0.6s ease;
}
.mahraj-partners-grid-page {
  flex: 0 0 100%;
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: 16px;
  padding: 0 10px;
}
.mahraj-partners-grid-page .partner-logo-item {
  background: #f7f7f7;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  height: 120px;
  transition: all 0.3s;
}
.mahraj-partners-grid-page .partner-logo-item:hover {
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
  transform: scale(1.02);
}
.mahraj-partners-grid-page .partner-logo-item img {
  max-width: 80px; max-height: 60px; object-fit: contain;
}

/* Partners heading styling */
.elementor-element-f50b9b5 .elementor-element-daef150 .sub-text,
.elementor-element-f50b9b5 [data-id="daef150"] .sub-text {
  color: #e63946 !important;
  font-size: 13px !important;
  font-weight: 700 !important;
  letter-spacing: 2px !important;
}

/* ==========================================================
   SECTION 10: FAQ - Expandable
   ========================================================== */
.elementor-element-6679f33 .elementor-widget-container {
  max-width: 900px !important;
  margin: 0 auto !important;
}
.elementor-element-6679f33 .container {
  padding: 0 !important;
}
.elementor-element-6679f33 .container h1 {
  font-size: clamp(22px, 3vw, 34px) !important;
  font-weight: 800 !important;
  color: #1a1a2e !important;
  text-align: center !important;
  margin-bottom: 30px !important;
}
/* FAQ sections - hide by default, show only heading with toggle */
.elementor-element-6679f33 .faq-section {
  background: #fff !important;
  border-radius: 12px !important;
  margin-bottom: 12px !important;
  box-shadow: 0 2px 12px rgba(0,0,0,0.05) !important;
  overflow: hidden !important;
  border: 1px solid rgba(0,0,0,0.06) !important;
}
.elementor-element-6679f33 .faq-section h2 {
  font-size: 17px !important;
  font-weight: 600 !important;
  color: #1a1a2e !important;
  padding: 16px 20px !important;
  margin: 0 !important;
  cursor: pointer !important;
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
  transition: background 0.3s !important;
}
.elementor-element-6679f33 .faq-section h2:hover {
  background: #f8f9fa !important;
}
.elementor-element-6679f33 .faq-section h2::after {
  content: '+';
  font-size: 22px;
  color: #e63946;
  font-weight: 400;
  transition: transform 0.3s;
  flex-shrink: 0;
  margin-left: 12px;
}
.elementor-element-6679f33 .faq-section.faq-open h2::after {
  content: '-';
}
.elementor-element-6679f33 .faq-section details {
  display: none !important;
}
.elementor-element-6679f33 .faq-section.faq-open details {
  display: block !important;
  padding: 0 20px !important;
}
.elementor-element-6679f33 details summary {
  font-size: 15px !important;
  font-weight: 600 !important;
  color: #333 !important;
  padding: 12px 0 !important;
  cursor: pointer !important;
  border-bottom: 1px solid rgba(0,0,0,0.06) !important;
  list-style: none !important;
  display: flex !important;
  align-items: center !important;
  justify-content: space-between !important;
}
.elementor-element-6679f33 details summary::marker,
.elementor-element-6679f33 details summary::-webkit-details-marker {
  display: none !important;
}
.elementor-element-6679f33 details summary::after {
  content: '\\25BC';
  font-size: 10px;
  color: #e63946;
  transition: transform 0.3s;
}
.elementor-element-6679f33 details[open] summary::after {
  transform: rotate(180deg);
}
.elementor-element-6679f33 .answer {
  font-size: 14px !important;
  color: #555 !important;
  line-height: 1.7 !important;
  padding: 10px 0 16px !important;
}
.elementor-element-6679f33 .cta {
  text-align: center !important;
  padding: 20px !important;
}
.elementor-element-6679f33 .cta a {
  color: #e63946 !important;
  font-weight: 600 !important;
}

/* ==========================================================
   SECTION 11: CONTACT US SECTION
   ========================================================== */
.elementor-element-953ac4e {
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%) !important;
  border-radius: 16px !important;
  padding: 50px 30px !important;
  margin: 20px 0 !important;
}
.elementor-element-953ac4e .title {
  color: #ffffff !important;
  font-size: clamp(24px, 3vw, 36px) !important;
  font-weight: 700 !important;
  text-align: center !important;
}
.elementor-element-953ac4e .description p {
  color: rgba(255,255,255,0.7) !important;
  text-align: center !important;
  font-size: 15px !important;
}

/* Contact form styling */
.elementor-element-953ac4e .wpcf7 input[type="text"],
.elementor-element-953ac4e .wpcf7 input[type="email"],
.elementor-element-953ac4e .wpcf7 select,
.elementor-element-953ac4e .wpcf7 textarea {
  background: rgba(255,255,255,0.08) !important;
  border: 1px solid rgba(255,255,255,0.15) !important;
  border-radius: 8px !important;
  color: #fff !important;
  padding: 12px 16px !important;
  font-size: 14px !important;
  width: 100% !important;
  transition: border-color 0.3s !important;
  font-family: 'Inter', sans-serif !important;
}
.elementor-element-953ac4e .wpcf7 input:focus,
.elementor-element-953ac4e .wpcf7 textarea:focus,
.elementor-element-953ac4e .wpcf7 select:focus {
  border-color: #e63946 !important;
  outline: none !important;
}
.elementor-element-953ac4e .wpcf7 input[type="submit"] {
  background: linear-gradient(135deg, #e63946, #c62828) !important;
  color: #fff !important;
  padding: 14px 40px !important;
  border-radius: 8px !important;
  border: none !important;
  font-weight: 600 !important;
  font-size: 15px !important;
  cursor: pointer !important;
  transition: all 0.3s !important;
}
.elementor-element-953ac4e .wpcf7 input[type="submit"]:hover {
  transform: translateY(-2px) !important;
  box-shadow: 0 6px 20px rgba(230,57,70,0.4) !important;
}

/* Contact info boxes */
.elementor-element-f50b9b5 .rs-iconbox-area .box-inner {
  background: rgba(255,255,255,0.05) !important;
  border-radius: 12px !important;
  padding: 24px !important;
  border: 1px solid rgba(255,255,255,0.08) !important;
  transition: all 0.3s !important;
}
.elementor-element-f50b9b5 .rs-iconbox-area .box-inner:hover {
  background: rgba(255,255,255,0.08) !important;
  transform: translateY(-2px) !important;
}
.elementor-element-f50b9b5 .rs-iconbox-area .icon-area {
  background: linear-gradient(135deg, #e63946, #c62828) !important;
  padding: 14px !important;
  border-radius: 10px !important;
}
.elementor-element-f50b9b5 .rs-iconbox-area .icon-area svg {
  fill: #fff !important;
}
.elementor-element-f50b9b5 .rs-iconbox-area .text-area .title {
  color: #fff !important;
  font-size: 18px !important;
  font-weight: 600 !important;
}
.elementor-element-f50b9b5 .rs-iconbox-area .text-area p {
  color: rgba(255,255,255,0.7) !important;
  font-size: 14px !important;
}
.elementor-element-f50b9b5 .rs-iconbox-area .text-area p a {
  color: rgba(255,255,255,0.8) !important;
  transition: color 0.3s !important;
}
.elementor-element-f50b9b5 .rs-iconbox-area .text-area p a:hover {
  color: #e63946 !important;
}

/* ==========================================================
   GLOBAL READ ALL BUTTON STYLE
   ========================================================== */
.mahraj-read-all-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: linear-gradient(135deg, #e63946, #c62828);
  color: #fff;
  padding: 10px 24px;
  border-radius: 6px;
  border: none;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
  transition: all 0.3s;
  margin-top: 16px;
  font-family: 'Inter', sans-serif;
}
.mahraj-read-all-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(230,57,70,0.4);
}
.mahraj-read-all-btn svg {
  width: 14px; height: 14px; fill: #fff;
  transition: transform 0.3s;
}
.mahraj-read-all-btn.expanded svg {
  transform: rotate(180deg);
}

/* ==========================================================
   PARTNERS FIRST SECTION (top) - Logo Slider
   ========================================================== */
.mahraj-top-partners-slider {
  overflow: hidden;
  width: 100%;
  padding: 20px 0;
}
.mahraj-top-partners-track {
  display: flex;
  animation: mahrajPartnersScroll 20s linear infinite;
  width: max-content;
}
.mahraj-top-partners-track .partner-slide {
  flex: 0 0 160px;
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 12px;
  background: #f7f7f7;
  border-radius: 10px;
  padding: 16px;
  transition: all 0.3s;
}
.mahraj-top-partners-track .partner-slide:hover {
  box-shadow: 0 4px 15px rgba(0,0,0,0.1);
  transform: scale(1.05);
}
.mahraj-top-partners-track .partner-slide img {
  max-width: 80px; max-height: 60px; object-fit: contain;
}
@keyframes mahrajPartnersScroll {
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
}

/* ==========================================================
   RESPONSIVE ADJUSTMENTS
   ========================================================== */
@media (max-width: 768px) {
  .elementor-element-a304fab,
  .elementor-element-2d61e51 .prelements-heading {
    padding: 24px 20px !important;
    margin: 10px 0 !important;
  }
  .mahraj-features-slider-track .mahraj-feature-card {
    flex: 0 0 240px;
  }
  .mahraj-feedback-card {
    flex: 0 0 280px;
  }
  .mahraj-partners-grid-page .partner-logo-item {
    height: 90px;
    padding: 14px;
  }
  .seo-manufacturer-uae {
    padding: 24px 20px !important;
  }
  .elementor-element-953ac4e {
    padding: 30px 16px !important;
  }
}
</style>
'''

# ============================================================
# COMPREHENSIVE JAVASCRIPT
# ============================================================
js_script = '''
<script id="mahraj-homepage-js">
document.addEventListener('DOMContentLoaded', function() {
  // Wait for page to fully load before applying
  setTimeout(function() {
    initHomepageStyling();
  }, 500);
});

function initHomepageStyling() {
  // =======================================
  // 1. HERO IMAGE - Fix lazy load + animate
  // =======================================
  var heroSection = document.querySelector('.elementor-element-68a70f9b');
  if (heroSection) {
    heroSection.style.backgroundImage = 'url(/wp-content/uploads/2026/02/sdv.png)';
    heroSection.style.backgroundSize = 'cover';
    heroSection.style.backgroundPosition = 'center';
    heroSection.classList.add('e-lazyloaded');
  }

  // Fix all lazy-loaded images
  document.querySelectorAll('img[data-src]').forEach(function(img) {
    img.src = img.getAttribute('data-src');
    img.removeAttribute('data-lazyloaded');
    if (img.dataset.srcset) {
      img.srcset = img.dataset.srcset;
    }
  });

  // =======================================
  // 2. ABOUT SECTION - Read All button
  // =======================================
  addReadAllButton('.elementor-element-04113cf .description', 'about');

  // =======================================
  // 3. MAHRAJ TENTS SUPPLIER - Read All button
  // =======================================
  addReadAllButton('.elementor-element-2d61e51 .description', 'supplier');

  // =======================================
  // 4. TOP TENT MANUFACTURER - Read All button
  // =======================================
  var topTentContent = document.querySelector('.elementor-element-41161c7 .elementor-element-626712d .elementor-widget-container');
  if (topTentContent) {
    var btn = createReadAllBtn('tent-mfr');
    topTentContent.parentElement.appendChild(btn);
    btn.addEventListener('click', function() {
      topTentContent.classList.toggle('expanded');
      this.classList.toggle('expanded');
      this.querySelector('span').textContent = topTentContent.classList.contains('expanded') ? 'Show Less' : 'Read All';
    });
  }

  // =======================================
  // 5. FEATURES - Create animated slider
  // =======================================
  createFeaturesSlider();

  // =======================================
  // 6. FEEDBACK - Create animated slider
  // =======================================
  createFeedbackSlider();

  // =======================================
  // 7. PARTNERS (Bottom) - 2x2 Grid Slider
  // =======================================
  createPartnersGridSlider();

  // =======================================
  // 8. FAQ - Make expandable sections
  // =======================================
  initFaqSections();

  // =======================================
  // 9. FIX ELEMENTOR INVISIBLE ELEMENTS
  // =======================================
  document.querySelectorAll('.elementor-invisible').forEach(function(el) {
    el.classList.remove('elementor-invisible');
    el.style.visibility = 'visible';
    el.style.opacity = '1';
  });
}

// ========================================
// HELPER: Create Read All Button
// ========================================
function createReadAllBtn(id) {
  var btn = document.createElement('button');
  btn.className = 'mahraj-read-all-btn';
  btn.id = 'mahraj-readall-' + id;
  btn.innerHTML = '<span>Read All</span> <svg viewBox="0 0 24 24"><path d="M7 10l5 5 5-5z"/></svg>';
  return btn;
}

function addReadAllButton(selector, id) {
  var desc = document.querySelector(selector);
  if (!desc) return;
  var btn = createReadAllBtn(id);
  desc.parentElement.appendChild(btn);
  btn.addEventListener('click', function() {
    desc.classList.toggle('expanded');
    this.classList.toggle('expanded');
    this.querySelector('span').textContent = desc.classList.contains('expanded') ? 'Show Less' : 'Read All';
  });
}

// ========================================
// FEATURES SLIDER
// ========================================
function createFeaturesSlider() {
  var featuresContainer = document.querySelector('.elementor-element-d732a03');
  if (!featuresContainer) return;

  // Collect feature data from existing service boxes
  var features = [];
  featuresContainer.querySelectorAll('.rs-addon-services.style1').forEach(function(box) {
    var iconEl = box.querySelector('.icon_style svg');
    var titleEl = box.querySelector('.services-title .title') || box.querySelector('h3.title');
    var descEl = box.querySelector('.desc-text');
    if (titleEl) {
      features.push({
        icon: iconEl ? iconEl.outerHTML : '',
        title: titleEl ? titleEl.textContent.trim().replace(/^[^a-zA-Z]*/, '') : '',
        desc: descEl ? descEl.textContent.trim() : ''
      });
    }
  });

  if (features.length === 0) return;

  // Create slider HTML
  var sliderWrap = document.createElement('div');
  sliderWrap.className = 'mahraj-features-slider-wrap';
  var track = document.createElement('div');
  track.className = 'mahraj-features-slider-track';

  // Duplicate for infinite loop
  var allFeatures = features.concat(features).concat(features);
  allFeatures.forEach(function(f) {
    var card = document.createElement('div');
    card.className = 'mahraj-feature-card';
    card.innerHTML = '<div class="feature-icon">' + f.icon + '</div>' +
      '<h3>' + f.title + '</h3>' +
      '<p>' + f.desc + '</p>';
    track.appendChild(card);
  });

  sliderWrap.appendChild(track);

  // Insert after the container inner
  var innerCon = featuresContainer.querySelector('.e-con-inner') || featuresContainer;
  innerCon.appendChild(sliderWrap);
}

// ========================================
// FEEDBACK SLIDER
// ========================================
function createFeedbackSlider() {
  var feedbackSection = document.querySelector('.elementor-element-676bde1');
  if (!feedbackSection) return;

  // Collect testimonials
  var testimonials = [];
  feedbackSection.querySelectorAll('.testimonial-inner').forEach(function(t) {
    var descEl = t.querySelector('.description');
    var nameEl = t.querySelector('.name');
    var roleEl = t.querySelector('.testi-designation');
    var imgEl = t.querySelector('.vendor-img img');
    var ratingEl = t.querySelector('.ratings');
    testimonials.push({
      text: descEl ? descEl.textContent.trim() : '',
      name: nameEl ? nameEl.textContent.trim() : '',
      role: roleEl ? roleEl.textContent.trim() : '',
      img: imgEl ? (imgEl.getAttribute('data-src') || imgEl.src) : '',
      stars: ratingEl ? ratingEl.innerHTML : ''
    });
  });

  if (testimonials.length === 0) return;

  // Hide original slider
  var origSlider = feedbackSection.querySelector('.rsaddon-unique-slider');
  if (origSlider) origSlider.style.display = 'none';

  // Create new compact slider
  var wrap = document.createElement('div');
  wrap.className = 'mahraj-feedback-slider-wrap';
  var track = document.createElement('div');
  track.className = 'mahraj-feedback-slider-track';

  var allTestimonials = testimonials.concat(testimonials);
  allTestimonials.forEach(function(t) {
    var card = document.createElement('div');
    card.className = 'mahraj-feedback-card';
    card.innerHTML = 
      '<div class="feedback-stars">' + t.stars + '</div>' +
      '<div class="feedback-text">' + t.text + '</div>' +
      '<div class="feedback-author">' +
        (t.img ? '<img src="' + t.img + '" alt="' + t.name + '">' : '') +
        '<div><div class="feedback-name">' + t.name + '</div>' +
        '<div class="feedback-role">' + t.role + '</div></div>' +
      '</div>';
    track.appendChild(card);
  });

  wrap.appendChild(track);
  feedbackSection.querySelector('.e-con-inner').appendChild(wrap);

  // Auto-slide
  var slideIndex = 0;
  var cardWidth = 340;
  setInterval(function() {
    slideIndex++;
    if (slideIndex >= testimonials.length) slideIndex = 0;
    track.style.transform = 'translateX(-' + (slideIndex * cardWidth) + 'px)';
  }, 3000);
}

// ========================================
// PARTNERS 2x2 GRID SLIDER (Bottom section)
// ========================================
function createPartnersGridSlider() {
  var partnersSection = document.querySelector('.elementor-element-daef150');
  if (!partnersSection) return;

  // Collect logos
  var logos = [];
  partnersSection.querySelectorAll('.logo-img img').forEach(function(img) {
    var src = img.getAttribute('data-src') || img.src;
    if (src && !src.includes('data:image')) logos.push(src);
  });

  if (logos.length === 0) return;

  // Hide original slider
  var origSlider = partnersSection.querySelector('.rsaddon-unique-slider');
  if (origSlider) origSlider.style.display = 'none';

  // Create 2x2 grid pages
  var wrap = document.createElement('div');
  wrap.className = 'mahraj-partners-grid-wrap';
  var track = document.createElement('div');
  track.className = 'mahraj-partners-grid-track';

  var logosPerPage = 4;
  var totalPages = Math.ceil(logos.length / logosPerPage);

  for (var p = 0; p < totalPages; p++) {
    var page = document.createElement('div');
    page.className = 'mahraj-partners-grid-page';
    for (var i = 0; i < logosPerPage; i++) {
      var idx = (p * logosPerPage + i) % logos.length;
      var item = document.createElement('div');
      item.className = 'partner-logo-item';
      item.innerHTML = '<img src="' + logos[idx] + '" alt="Partner ' + (idx + 1) + '">';
      page.appendChild(item);
    }
    track.appendChild(page);
  }

  wrap.appendChild(track);
  partnersSection.querySelector('.e-con-inner').appendChild(wrap);

  // Auto-slide pages
  var pageIndex = 0;
  setInterval(function() {
    pageIndex++;
    if (pageIndex >= totalPages) pageIndex = 0;
    track.style.transform = 'translateX(-' + (pageIndex * 100) + '%)';
  }, 3000);
}

// ========================================
// FAQ EXPANDABLE SECTIONS
// ========================================
function initFaqSections() {
  var faqContainer = document.querySelector('.elementor-element-6679f33');
  if (!faqContainer) return;

  var sections = faqContainer.querySelectorAll('.faq-section');
  sections.forEach(function(section) {
    var h2 = section.querySelector('h2');
    if (!h2) return;

    // Make section collapsed by default
    section.classList.remove('faq-open');

    h2.addEventListener('click', function() {
      // Close all other sections
      sections.forEach(function(s) {
        if (s !== section) s.classList.remove('faq-open');
      });
      section.classList.toggle('faq-open');
    });
  });
}
</script>
'''

# ============================================================
# INJECT INTO HTML
# ============================================================

# Inject CSS before </head>
html = html.replace('</head>', css_styles + '\n</head>', 1)

# Inject JS before </body>
html = html.replace('</body>', js_script + '\n</body>', 1)

# Write back
with open('public/index.html', 'w', encoding='utf-8') as f:
    f.write(html)

print("SUCCESS: Homepage styling injected into index.html")
print(f"File size: {len(html)} bytes")
