
if('requestIdleCallback' in window){
  requestIdleCallback(function(){initHomepageStyling()},{timeout:800});
}else{
  setTimeout(initHomepageStyling,300);
}

function initHomepageStyling() {
  // =======================================
  // 1. HERO SECTION - Animated Scrolling Images (TV Ticker)
  // =======================================
  var heroSection = document.querySelector('.elementor-element-68a70f9b');
  if (heroSection) {
    heroSection.classList.add('e-lazyloaded');
    // Remove any existing ticker
    var existingTicker = heroSection.querySelector('.hero-ticker-track');
    if (existingTicker) existingTicker.remove();
    
    // Create the scrolling ticker track
    var tickerTrack = document.createElement('div');
    tickerTrack.className = 'hero-ticker-track';
    
    // Two images, duplicated for seamless loop (img1, img2, img1, img2)
    var imgSources = [
      '/static/hero/hero-image-1-opt.jpg',
      '/static/hero/hero-image-2-opt.jpg'
    ];
    
    // Create 2 sets for seamless infinite scroll
    for (var s = 0; s < 2; s++) {
      for (var i = 0; i < imgSources.length; i++) {
        var img = document.createElement('img');
        img.src = imgSources[i];
        img.alt = 'Mahraj Industries Tents';
        img.loading = (s === 0 && i === 0) ? 'eager' : 'lazy';
        tickerTrack.appendChild(img);
      }
    }
    
    // Insert ticker as first child (behind content)
    heroSection.insertBefore(tickerTrack, heroSection.firstChild);
  }

  // Fix lazy-loaded images - only above fold
  var viewH = window.innerHeight;
  document.querySelectorAll('img[data-src]').forEach(function(img) {
    var rect = img.getBoundingClientRect();
    if (rect.top < viewH * 2) {
      img.src = img.getAttribute('data-src');
      img.removeAttribute('data-lazyloaded');
      if (img.dataset.srcset) { img.srcset = img.dataset.srcset; }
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
        (t.img ? '<img decoding="async" loading="lazy" src="' + t.img + '" alt="' + t.name + '">' : '') +
        '<div><div class="feedback-name">' + t.name + '</div>' +
        '<div class="feedback-role">' + t.role + '</div></div>' +
      '</div>';
    track.appendChild(card);
  });

  wrap.appendChild(track);
  feedbackSection.querySelector('.e-con-inner').appendChild(wrap);

  // Auto-slide - use requestAnimationFrame for smoother transitions
  var slideIndex = 0;
  var cardWidth = 340;
  setInterval(function() {
    slideIndex++;
    if (slideIndex >= testimonials.length) slideIndex = 0;
    track.style.transform = 'translate3d(-' + (slideIndex * cardWidth) + 'px,0,0)';
  }, 4000);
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
      item.innerHTML = '<img decoding="async" loading="lazy" src="' + logos[idx] + '" alt="Partner ' + (idx + 1) + '">';
      page.appendChild(item);
    }
    track.appendChild(page);
  }

  wrap.appendChild(track);
  var faqWidget = partnersSection.querySelector('.elementor-element-6679f33');
  var conInner = partnersSection.querySelector('.e-con-inner');
  if (faqWidget && conInner) { conInner.insertBefore(wrap, faqWidget); } else if (conInner) { conInner.appendChild(wrap); }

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
