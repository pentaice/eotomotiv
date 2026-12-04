/**
 * Emre Otomotiv - Main Application Script
 * Hardened for security & Core Web Vitals performance
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- Safe Dynamic Year (Replaces document.write) ---
    const yearEl = document.getElementById('currentYear');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // --- Sticky Header & Active Navigation Context ---
    const navbar = document.querySelector('.navbar');
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');

    let isScrolling = false;

    function handleScroll() {
        const scrollY = window.scrollY || window.pageYOffset;

        // Sticky Header Effect
        if (navbar) {
            if (scrollY > 50) {
                navbar.style.padding = '5px 0';
                navbar.style.boxShadow = '0 4px 15px rgba(0,0,0,0.1)';
            } else {
                navbar.style.padding = '0';
                navbar.style.boxShadow = '0 2px 10px rgba(0,0,0,0.05)';
            }
        }

        // Active Link Highlighting (Safe calculation without thrashing)
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            if (scrollY >= (sectionTop - 160)) {
                current = section.getAttribute('id');
            }
        });

        if (current) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                const href = link.getAttribute('href');
                if (href && href.includes(current)) {
                    link.classList.add('active');
                }
            });
        }

        isScrolling = false;
    }

    // Passive & throttled scroll listener (prevents layout thrashing & improves INP)
    window.addEventListener('scroll', () => {
        if (!isScrolling) {
            window.requestAnimationFrame(handleScroll);
            isScrolling = true;
        }
    }, { passive: true });

    // Initial check
    handleScroll();

    // --- Mobile Menu Toggle ---
    const mobileToggle = document.querySelector('.mobile-toggle');
    const navList = document.querySelector('.nav-list');

    if (mobileToggle && navList) {
        mobileToggle.addEventListener('click', () => {
            navList.classList.toggle('show-menu');

            // Toggle Icon
            const icon = mobileToggle.querySelector('i');
            if (icon) {
                if (navList.classList.contains('show-menu')) {
                    icon.classList.remove('ph-list');
                    icon.classList.add('ph-x');
                } else {
                    icon.classList.remove('ph-x');
                    icon.classList.add('ph-list');
                }
            }
        });

        // Close menu when clicking a link
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                navList.classList.remove('show-menu');
                const icon = mobileToggle.querySelector('i');
                if (icon) {
                    icon.classList.remove('ph-x');
                    icon.classList.add('ph-list');
                }
            });
        });
    }

    // --- KVKK Cookie & Google Maps Consent Manager ---
    const CONSENT_KEY = 'emre_map_consent_v1';
    const consentBar = document.getElementById('consentBar');
    const consentAcceptBtn = document.getElementById('consentAcceptBtn');
    const consentRejectBtn = document.getElementById('consentRejectBtn');
    const openCookiePrefsBtn = document.getElementById('openCookiePrefsBtn');
    const mapContainer = document.querySelector('.map-container');
    const initialMapConsent = document.getElementById('mapConsent');
    const mapPlaceholderHtml = initialMapConsent ? initialMapConsent.outerHTML : '';
    const mapEmbedSrc = initialMapConsent ? initialMapConsent.getAttribute('data-map-src') : '';

    function readConsent() {
        try {
            return window.localStorage.getItem(CONSENT_KEY);
        } catch (err) {
            return null;
        }
    }

    function saveConsent(value) {
        try {
            window.localStorage.setItem(CONSENT_KEY, value);
        } catch (err) {
            // Storage may be disabled in private browsing; apply for current session
        }
    }

    function showConsentBar() {
        if (!consentBar) return;
        consentBar.hidden = false;
        document.body.classList.add('has-consent-bar');
    }

    function hideConsentBar() {
        if (!consentBar) return;
        consentBar.hidden = true;
        document.body.classList.remove('has-consent-bar');
    }

    function mountGoogleMap() {
        if (!mapContainer || !mapEmbedSrc) return;
        if (mapContainer.querySelector('iframe')) return;

        const iframe = document.createElement('iframe');
        iframe.title = 'Emre Otomotiv Bucak Google Harita Konumu';
        iframe.src = mapEmbedSrc;
        iframe.width = '100%';
        iframe.height = '400';
        iframe.style.border = '0';
        iframe.allowFullscreen = true;
        iframe.loading = 'lazy';
        iframe.referrerPolicy = 'no-referrer-when-downgrade';

        mapContainer.innerHTML = '';
        mapContainer.appendChild(iframe);
    }

    function unmountGoogleMap() {
        if (!mapContainer || !mapPlaceholderHtml) return;
        if (mapContainer.querySelector('#mapConsent')) return;

        mapContainer.innerHTML = mapPlaceholderHtml;
        bindInlineMapButton();
    }

    function applyConsent(choice, persist) {
        if (persist) {
            saveConsent(choice);
        }
        hideConsentBar();

        if (choice === 'accepted') {
            mountGoogleMap();
        } else {
            unmountGoogleMap();
        }
    }

    function bindInlineMapButton() {
        const loadMapBtn = document.getElementById('loadMapBtn');
        if (loadMapBtn) {
            loadMapBtn.addEventListener('click', () => {
                applyConsent('accepted', true);
            });
        }
    }

    bindInlineMapButton();

    if (consentAcceptBtn) {
        consentAcceptBtn.addEventListener('click', () => {
            applyConsent('accepted', true);
        });
    }

    if (consentRejectBtn) {
        consentRejectBtn.addEventListener('click', () => {
            applyConsent('declined', true);
        });
    }

    if (openCookiePrefsBtn) {
        openCookiePrefsBtn.addEventListener('click', () => {
            showConsentBar();
        });
    }

    const storedConsent = readConsent();
    if (storedConsent === 'accepted') {
        mountGoogleMap();
    } else if (storedConsent !== 'declined') {
        showConsentBar();
    }

    // --- Safe Smooth Scrolling for Anchor Links ---
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (!href) return;

            // Handle bare '#' (e.g. logo click) - safely scroll to top without DOMException
            if (href === '#' || href === '#!') {
                e.preventDefault();
                window.scrollTo({
                    top: 0,
                    behavior: "smooth"
                });
                return;
            }

            // Safe selector lookup
            try {
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    const headerOffset = 80; // Height of sticky navbar
                    const elementPosition = target.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + (window.scrollY || window.pageYOffset) - headerOffset;

                    window.scrollTo({
                        top: offsetPosition,
                        behavior: "smooth"
                    });
                }
            } catch (err) {
                // If selector is invalid, fallback to default browser behavior
                console.warn('Invalid anchor selector:', href);
            }
        });
    });
});
