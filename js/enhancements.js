/**
 * Portfolio Enhancements Script
 * Includes: Matrix Rain, Scroll Animations, Parallax, Lazy Loading, Performance Optimizations
 * Author: Umang Gupta
 * Version: 2.0
 */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ========== 1. LOADING SCREEN (FAST DISMISS) ==========
const dismissLoadingScreen = () => {
    const loadingScreen = document.querySelector('.loading-screen');
    if (loadingScreen && !loadingScreen.classList.contains('hidden')) {
        loadingScreen.style.transition = 'opacity 0.25s ease-out, visibility 0.25s ease-out';
        loadingScreen.style.opacity = '0';
        setTimeout(() => {
            loadingScreen.classList.add('hidden');
            loadingScreen.style.display = 'none';
            document.body.classList.add('page-transition');
        }, 250);
    }
};

if (document.readyState === 'interactive' || document.readyState === 'complete') {
    dismissLoadingScreen();
} else {
    document.addEventListener('DOMContentLoaded', dismissLoadingScreen, { once: true });
}
// Fallback in case anything blocks DOMContentLoaded
setTimeout(dismissLoadingScreen, 1200);

// ========== 2. MATRIX RAIN EFFECT (OPTIMIZED 30 FPS / ZERO REFLOW) ==========
class MatrixRain {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;

        this.chars = [
            '9621272014',
            'raghavans5711+portfolio@gmail.com',
            'ug_5711',
            'ug5711',
            'rg',
            'mini-page',
            'raghavan',
            'umang gupta',
            'UG-SOC',
            'security',
            'automation'
        ].join(' ');
        this.fontSize = 14;
        this.columns = Math.floor(this.canvas.width / this.fontSize);
        this.drops = Array(this.columns).fill(1);
        this.theme = document.documentElement.getAttribute('data-theme') || 'light';

        this.animFrameId = null;
        this.isRunning = false;
        this.lastTime = 0;
        this.fpsInterval = 1000 / 30; // Cap at 30fps to save battery & CPU
        this.cachedScrollRatio = 0;
        this.cachedBaseHue = 24;
        this.cachedRange = 22;
        this.isPageVisible = !document.hidden && document.visibilityState === 'visible';

        this.updateThemeCache();
        this.init();
    }

    updateThemeCache() {
        this.theme = document.documentElement.getAttribute('data-theme') || 'light';
        const styles = getComputedStyle(document.documentElement);
        this.cachedBaseHue = this.theme === 'dark'
            ? parseFloat(styles.getPropertyValue('--matrix-hue-dark')) || 24
            : parseFloat(styles.getPropertyValue('--matrix-hue-light')) || 28;
        this.cachedRange = parseFloat(styles.getPropertyValue('--matrix-hue-range')) || 22;
    }

    pauseLoop() {
        if (this.animFrameId) {
            cancelAnimationFrame(this.animFrameId);
            this.animFrameId = null;
        }
    }

    syncVisibility() {
        this.isPageVisible = !document.hidden && document.visibilityState === 'visible';
        if (!this.isPageVisible) {
            this.pauseLoop();
        } else if (this.isRunning && !this.animFrameId) {
            this.lastTime = performance.now();
            this.loop(this.lastTime);
        }
    }

    init() {
        window.addEventListener('resize', () => this.resize(), { passive: true });
        window.addEventListener('themechange', (e) => {
            this.theme = e.detail?.theme || this.theme;
            this.updateThemeCache();
        }, { passive: true });
        document.addEventListener('visibilitychange', () => this.syncVisibility());
        window.addEventListener('pagehide', () => {
            this.isPageVisible = false;
            this.pauseLoop();
        });
        window.addEventListener('pageshow', () => this.syncVisibility());
        this.start();
    }

    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.canvas.style.display = 'block';
        this.isPageVisible = !document.hidden && document.visibilityState === 'visible';
        if (this.isPageVisible && !this.animFrameId) {
            this.lastTime = performance.now();
            this.loop(this.lastTime);
        }
    }

    stop() {
        if (!this.isRunning) return;
        this.isRunning = false;
        this.pauseLoop();
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.canvas.style.display = 'none';
    }

    loop(currentTime) {
        if (!this.isRunning || !this.isPageVisible) {
            this.animFrameId = null;
            return;
        }
        this.animFrameId = requestAnimationFrame((t) => this.loop(t));

        const elapsed = currentTime - this.lastTime;
        if (elapsed > this.fpsInterval) {
            this.lastTime = currentTime - (elapsed % this.fpsInterval);
            this.draw();
        }
    }

    updateScrollRatio(ratio) {
        this.cachedScrollRatio = ratio;
    }

    draw() {
        const fade = this.theme === 'dark' ? 'rgba(2, 6, 23, 0.08)' : 'rgba(248, 250, 252, 0.12)';
        this.ctx.fillStyle = fade;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        const hue = this.cachedBaseHue + (this.cachedScrollRatio * this.cachedRange);
        const sat = this.theme === 'dark' ? 82 : 76;
        const light = this.theme === 'dark' ? 58 : 48;
        this.ctx.fillStyle = `hsl(${hue} ${sat}% ${light}%)`;
        this.ctx.font = this.fontSize + 'px monospace';

        const charsLen = this.chars.length;
        const dropLimit = this.canvas.height;
        for (let i = 0; i < this.drops.length; i++) {
            const text = this.chars[Math.floor(Math.random() * charsLen)];
            this.ctx.fillText(text, i * this.fontSize, this.drops[i] * this.fontSize);

            if (this.drops[i] * this.fontSize > dropLimit && Math.random() > 0.975) {
                this.drops[i] = 0;
            }
            this.drops[i]++;
        }
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.columns = Math.floor(this.canvas.width / this.fontSize);
        this.drops = Array(this.columns).fill(1);
    }
}

// Initialize Matrix Rain
document.addEventListener('DOMContentLoaded', () => {
    if (!prefersReducedMotion) {
        const saved = localStorage.getItem('matrixRain');
        const shouldStart = saved !== 'off';
        window.matrixRain = new MatrixRain('matrix-canvas');
        if (!shouldStart && window.matrixRain) {
            window.matrixRain.stop();
        }
    }
});

window.toggleMatrixRain = () => {
    if (prefersReducedMotion) return;
    if (!window.matrixRain) {
        window.matrixRain = new MatrixRain('matrix-canvas');
    }
    const shouldEnable = !window.matrixRain.isRunning;
    if (shouldEnable) {
        window.matrixRain.start();
        localStorage.setItem('matrixRain', 'on');
    } else {
        window.matrixRain.stop();
        localStorage.setItem('matrixRain', 'off');
    }
};

// ========== 3. UNIFIED HIGH-PERFORMANCE SCROLL MANAGER ==========
let scrollTicking = false;
let scrollProgressEl = null;
let backToTopEl = null;
let parallaxEls = [];

function initScrollManager() {
    scrollProgressEl = document.querySelector('.scroll-progress');
    backToTopEl = document.querySelector('.back-to-top');
    parallaxEls = prefersReducedMotion ? [] : Array.from(document.querySelectorAll('.parallax'));

    if (backToTopEl) {
        backToTopEl.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    const onScrollTick = () => {
        const scrollY = window.pageYOffset || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollRatio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

        // Progress bar
        if (scrollProgressEl) {
            scrollProgressEl.style.width = (scrollRatio * 100) + '%';
        }

        // Back to top visibility
        if (backToTopEl) {
            if (scrollY > 300) {
                backToTopEl.classList.add('visible');
            } else {
                backToTopEl.classList.remove('visible');
            }
        }

        // Parallax elements
        if (parallaxEls.length) {
            parallaxEls.forEach((el) => {
                const speed = parseFloat(el.dataset.speed) || 0.5;
                el.style.transform = `translate3d(0, ${-(scrollY * speed)}px, 0)`;
            });
        }

        // Update Matrix Rain color hue based on scroll
        if (window.matrixRain && window.matrixRain.isRunning) {
            window.matrixRain.updateScrollRatio(scrollRatio);
        }

        scrollTicking = false;
    };

    window.addEventListener('scroll', () => {
        if (!scrollTicking) {
            requestAnimationFrame(onScrollTick);
            scrollTicking = true;
        }
    }, { passive: true });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initScrollManager, { once: true });
} else {
    initScrollManager();
}

// ========== 4. SCROLL-TRIGGERED ANIMATIONS ==========
class ScrollAnimations {
    constructor() {
        this.elements = document.querySelectorAll('.scroll-reveal, .scroll-reveal-left, .scroll-reveal-right, .scroll-reveal-scale');
        if (prefersReducedMotion) {
            this.elements.forEach(el => el.classList.add('active'));
            return;
        }
        this.observer = new IntersectionObserver(
            (entries) => this.handleIntersection(entries),
            { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
        );

        this.init();
    }

    init() {
        this.elements.forEach(el => this.observer.observe(el));
    }

    handleIntersection(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                this.observer.unobserve(entry.target);
            }
        });
    }
}

new ScrollAnimations();

// ========== 7. LAZY LOADING IMAGES ==========
class LazyLoader {
    constructor() {
        this.images = document.querySelectorAll('img[data-src]');
        if (this.images.length === 0) return;
        
        this.observer = new IntersectionObserver(
            (entries) => this.handleIntersection(entries),
            { rootMargin: '50px' }
        );
        
        this.init();
    }
    
    init() {
        this.images.forEach(img => this.observer.observe(img));
    }
    
    handleIntersection(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                img.src = img.dataset.src;
                img.addEventListener('load', () => {
                    img.classList.add('loaded');
                    img.removeAttribute('data-src');
                });
                this.observer.unobserve(img);
            }
        });
    }
}

new LazyLoader();

// ========== 8. TYPING ANIMATION ==========
function initTypingCycle() {
    const typingElement = document.querySelector('.typing-text');
    if (!typingElement || typingElement.closest('.error-typing')) return;

    const raw = typingElement.getAttribute('data-phrases') || '';
    const phrases = raw.split(',').map(p => p.trim()).filter(Boolean);
    const fallback = typingElement.textContent.replace(/\s+/g, ' ').trim();
    const items = phrases.length ? phrases : (fallback ? [fallback] : []);
    const typingSlot = typingElement.closest('.typing-slot');
    const heroHeading = typingElement.closest('h1') || typingElement.parentElement;

    if (typingSlot && items.length) {
        // Populate hidden grid-stacked sizers for every phrase so the typing slot never loses height
        const existingSizer = typingSlot.querySelector('.typing-sizer');
        const firstPhrase = items[0];
        if (existingSizer) {
            existingSizer.textContent = firstPhrase;
        }
        const existingTexts = new Set(
            Array.from(typingSlot.querySelectorAll('.typing-sizer')).map(el => el.textContent.trim())
        );
        const textWrap = typingSlot.querySelector('.typing-text-wrap');
        items.forEach((phrase) => {
            if (existingTexts.has(phrase)) return;
            const sizer = document.createElement('span');
            sizer.className = 'typing-sizer';
            sizer.setAttribute('aria-hidden', 'true');
            sizer.textContent = phrase;
            if (textWrap) {
                typingSlot.insertBefore(sizer, textWrap);
            } else {
                typingSlot.appendChild(sizer);
            }
        });
    } else {
        // Fallback height reservation when .typing-slot is not present
        const reserveHeadlineSpace = () => {
            if (!heroHeading || !items.length) return;
            const currentContent = typingElement.textContent;
            heroHeading.style.minHeight = '';
            let maxHeight = heroHeading.getBoundingClientRect().height;

            for (const phrase of items) {
                typingElement.textContent = phrase;
                const h = heroHeading.getBoundingClientRect().height;
                if (h > maxHeight) maxHeight = h;
            }

            typingElement.textContent = currentContent;
            if (maxHeight > 0) {
                heroHeading.style.minHeight = `${Math.ceil(maxHeight)}px`;
            }
        };

        typingElement.style.minWidth = '';
        reserveHeadlineSpace();

        let resizeTimer = null;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(reserveHeadlineSpace, 120);
        }, { passive: true });
        window.addEventListener('load', reserveHeadlineSpace, { once: true });
        document.fonts?.ready?.then(reserveHeadlineSpace).catch(() => {});
    }

    if (!items.length || prefersReducedMotion) {
        if (items[0] || fallback) typingElement.textContent = items[0] || fallback;
        typingElement.classList.add('typing-paused');
        return;
    }

    const observeTarget = typingSlot || typingElement;
    const isTargetVisibleInViewport = () => {
        if (!observeTarget) return true;
        const rect = observeTarget.getBoundingClientRect();
        const navClearance = 72;
        return rect.bottom > navClearance && rect.top < window.innerHeight;
    };

    let phraseIndex = 0;
    let charIndex = items[0].length;
    let isDeleting = true;
    let timerId = null;
    let isInViewport = isTargetVisibleInViewport();
    let isPageVisible = !document.hidden && document.visibilityState === 'visible';
    let paused = !(isInViewport && isPageVisible);

    // Seed initial text immediately without jumping from empty to phrase[0]
    typingElement.textContent = items[0];
    if (paused) {
        typingElement.classList.add('typing-paused');
    }

    const type = () => {
        if (paused || !isInViewport || !isPageVisible) {
            timerId = null;
            return;
        }
        const current = items[phraseIndex % items.length];
        const nextText = isDeleting
            ? current.slice(0, Math.max(0, charIndex - 1))
            : current.slice(0, charIndex + 1);

        // Keep zero-width space when empty so the inline line box & caret never collapse
        typingElement.textContent = nextText || '\u200B';
        charIndex = nextText.length;

        let delay = isDeleting ? 35 : 55;

        if (!isDeleting && charIndex === current.length) {
            delay = 1400;
            isDeleting = true;
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            phraseIndex++;
            delay = 350;
        }

        timerId = setTimeout(type, delay);
    };

    const syncTypingState = () => {
        const shouldRun = isInViewport && isPageVisible;
        if (!shouldRun) {
            paused = true;
            typingElement.classList.add('typing-paused');
            if (timerId) {
                clearTimeout(timerId);
                timerId = null;
            }
        } else if (paused || !timerId) {
            paused = false;
            typingElement.classList.remove('typing-paused');
            if (!timerId) {
                timerId = setTimeout(type, 350);
            }
        }
    };

    if (observeTarget && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                isInViewport = entry.isIntersecting;
                syncTypingState();
            });
        }, { rootMargin: '-72px 0px 0px 0px', threshold: 0.05 });
        observer.observe(observeTarget);
    }

    const handleVisibility = () => {
        isPageVisible = !document.hidden && document.visibilityState === 'visible';
        syncTypingState();
    };

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', () => {
        isPageVisible = false;
        syncTypingState();
    });
    window.addEventListener('pageshow', handleVisibility);

    if (isInViewport && isPageVisible) {
        timerId = setTimeout(type, 1200);
    } else {
        syncTypingState();
    }
}

// Initialize typing animation as soon as DOM is ready so hero height locks immediately
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTypingCycle);
} else {
    initTypingCycle();
}

// ========== 9. SMOOTH SCROLL FOR ANCHOR LINKS ==========
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href !== '#' && href.length > 1) {
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        }
    });
});

// ========== 10. PERFORMANCE: REQUEST IDLE CALLBACK ==========
if ('requestIdleCallback' in window) {
    requestIdleCallback(() => {
        // Load non-critical resources
        console.log('Portfolio loaded successfully');
    });
}

// ========== 11. OFFLINE SUPPORT (Service Worker Registration) ==========
const siteRootPrefix = window.location.pathname.includes('/pages/') ? '../' : './';

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register(`${siteRootPrefix}sw.js`)
            .then(registration => {
                console.log('ServiceWorker registered:', registration.scope);
            })
            .catch(err => {
                console.log('ServiceWorker registration failed:', err);
            });
    });
}

// ========== 12. PAGE VISIBILITY & VIEWPORT ANIMATION PAUSER ==========
function syncPageVisibilityState() {
    const isHidden = document.hidden || document.visibilityState !== 'visible';
    document.documentElement.classList.toggle('page-hidden', isHidden);
}

syncPageVisibilityState();
document.addEventListener('visibilitychange', syncPageVisibilityState);
window.addEventListener('pagehide', () => {
    document.documentElement.classList.add('page-hidden');
});
window.addEventListener('pageshow', syncPageVisibilityState);

function initViewportAnimationPauser() {
    if (!('IntersectionObserver' in window)) return;
    const selector = [
        '.status-dot',
        '.status-dot-blue',
        '.animate-pulse',
        '.animate-pulse-slow',
        '.animate-float',
        '.animate-spin',
        '.animate-bounce',
        '.animate-ping',
        '.fa-spin',
        '.fa-pulse',
        '.fa-beat',
        '.live-demo',
        '.download-btn-enhanced'
    ].join(', ');
    const animatedEls = document.querySelectorAll(selector);
    if (!animatedEls.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            entry.target.classList.toggle('offscreen-paused', !entry.isIntersecting);
        });
    }, { threshold: 0.01 });

    animatedEls.forEach((el) => observer.observe(el));
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initViewportAnimationPauser);
} else {
    initViewportAnimationPauser();
}

// ========== 13. PERFORMANCE MONITORING ==========
if ('PerformanceObserver' in window) {
    // Monitor Largest Contentful Paint
    const lcpObserver = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const lastEntry = entries[entries.length - 1];
        console.log('LCP:', lastEntry.renderTime || lastEntry.loadTime);
    });
    lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
    
    // Monitor First Input Delay
    const fidObserver = new PerformanceObserver((list) => {
        list.getEntries().forEach(entry => {
            console.log('FID:', entry.processingStart - entry.startTime);
        });
    });
    fidObserver.observe({ entryTypes: ['first-input'] });
}

// ========== 14. INTERSECTION OBSERVER FOR ANALYTICS ==========
// Track when sections come into view
const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            console.log('Section viewed:', entry.target.id);
            // Send to analytics
        }
    });
}, { threshold: 0.5 });

document.querySelectorAll('section[id]').forEach(section => {
    sectionObserver.observe(section);
});

// ========== 17.5 PROJECT POPOVER (TOUCH) ==========
const prefersHover = window.matchMedia('(hover: hover)').matches;
if (!prefersHover) {
    document.querySelectorAll('.project-card').forEach(card => {
        card.addEventListener('click', (e) => {
            const liveDemo = e.target.closest('a.live-demo');
            if (liveDemo) {
                return;
            }

            if (!card.classList.contains('show-popover')) {
                e.preventDefault();
                e.stopImmediatePropagation();
                card.classList.add('show-popover');
                setTimeout(() => card.classList.remove('show-popover'), 2500);
            }
        }, true);
    });
}

// ========== 18. METRICS COUNTER ==========
const metrics = document.querySelectorAll('#metrics [data-count]');
if (metrics.length) {
    const metricsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const target = parseInt(el.getAttribute('data-count'), 10);
            if (Number.isNaN(target)) return;
            if (prefersReducedMotion || document.hidden) {
                el.textContent = target + '+';
                metricsObserver.unobserve(el);
                return;
            }
            let current = 0;
            const step = Math.max(1, Math.floor(target / 60));
            const tick = () => {
                if (document.hidden) {
                    el.textContent = target + '+';
                    return;
                }
                current += step;
                if (current >= target) {
                    el.textContent = target + '+';
                    return;
                }
                el.textContent = current;
                requestAnimationFrame(tick);
            };
            tick();
            metricsObserver.unobserve(el);
        });
    }, { threshold: 0.4 });

    metrics.forEach(el => metricsObserver.observe(el));
}

// ========== 15. MICRO-INTERACTIONS ==========
// Add hover effects
document.querySelectorAll('.hover-lift, .hover-glow, .hover-scale').forEach(el => {
    el.addEventListener('mouseenter', function() {
        this.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
    });
});

// ========== 19. TESTIMONIALS (FRAGMENT + CAROUSEL) ==========
async function loadTestimonials() {
    const container = document.getElementById('testimonials-container');
    if (!container) return;
    try {
        const res = await fetch(`${siteRootPrefix}pages/testimonials.html`);
        const html = await res.text();
        container.innerHTML = html;
        initTestimonialsCarousel();
    } catch (err) {
        console.log('Testimonials load failed:', err);
    }
}

function initTestimonialsCarousel() {
    const carousel = document.querySelector('.testimonial-carousel');
    if (!carousel) return;

    const track = carousel.querySelector('.testimonial-track');
    const cards = carousel.querySelectorAll('.testimonial-card');
    const prevBtn = carousel.querySelector('.carousel-btn.prev');
    const nextBtn = carousel.querySelector('.carousel-btn.next');
    if (!track || cards.length <= 1) return;

    let index = 0;
    let timer = null;
    let isHovered = false;
    let isInView = true;

    const update = () => {
        track.style.transform = `translateX(-${index * 100}%)`;
    };

    const stopTimer = () => {
        if (timer) {
            clearInterval(timer);
            timer = null;
        }
    };

    const syncTimer = () => {
        const shouldRun = isInView && !isHovered && !document.hidden;
        if (!shouldRun) {
            stopTimer();
        } else if (!timer) {
            timer = setInterval(() => {
                index = (index + 1) % cards.length;
                update();
            }, 4500);
        }
    };

    prevBtn?.addEventListener('click', () => {
        index = (index - 1 + cards.length) % cards.length;
        update();
    });

    nextBtn?.addEventListener('click', () => {
        index = (index + 1) % cards.length;
        update();
    });

    carousel.addEventListener('mouseenter', () => {
        isHovered = true;
        syncTimer();
    });
    carousel.addEventListener('mouseleave', () => {
        isHovered = false;
        syncTimer();
    });

    document.addEventListener('visibilitychange', syncTimer);

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                isInView = entry.isIntersecting;
                syncTimer();
            });
        }, { threshold: 0.1 });
        observer.observe(carousel);
    }

    syncTimer();
}

loadTestimonials();


// ========== 21. INTERACTIVE TERMINAL ==========
function initTerminal() {
    const input = document.getElementById('terminalInput');
    const output = document.getElementById('terminalOutput');
    const terminalShell = document.querySelector('.terminal-shell');
    if (!input || !output || !terminalShell) return;
    const ghost = document.createElement('div');
    ghost.className = 'terminal-ghost';
    input.parentElement.appendChild(ghost);

    const printLine = (text) => {
        const line = document.createElement('div');
        line.className = 'terminal-line';
        line.innerHTML = text;
        output.appendChild(line);
        output.scrollTop = output.scrollHeight;
    };

    const statusEl = document.getElementById('terminalStatus');
    const themeChip = statusEl?.querySelector('[data-terminal-theme]');
    const matrixChip = statusEl?.querySelector('[data-terminal-matrix]');
    const soundChip = statusEl?.querySelector('[data-terminal-sound]');

    const updateStatus = () => {
        if (themeChip) {
            const theme = document.documentElement.getAttribute('data-theme') || 'light';
            themeChip.textContent = `Theme:${theme}`;
        }
        if (matrixChip) {
            const on = window.matrixRain?.isRunning ?? (localStorage.getItem('matrixRain') !== 'off');
            matrixChip.textContent = `Matrix:${on ? 'on' : 'off'}`;
        }
        if (soundChip && window.ugSocSound) {
            soundChip.textContent = `Audio:${window.ugSocSound.isEnabled() ? 'on' : 'off'}`;
        }
    };

    updateStatus();
    window.addEventListener('themechange', updateStatus);
    window.addEventListener('soundchange', updateStatus);

    const commands = {
        help: () => {
            printLine('<span class="terminal-accent">Core</span> help, status, clear, history');
            printLine('<span class="terminal-accent">Actions</span> theme [dark|light], matrix [on|off], sound [on|off], palette');
            printLine('<span class="terminal-accent">Tools</span> calc &lt;expr&gt;, ping &lt;host&gt;, uptime, whoami, version');
        },
        status: () => {
            const theme = document.documentElement.getAttribute('data-theme') || 'light';
            const matrixOn = window.matrixRain?.isRunning ?? (localStorage.getItem('matrixRain') !== 'off');
            const soundOn = window.ugSocSound?.isEnabled() ?? false;
            printLine(`Theme: <span class="terminal-accent">${theme}</span> · Matrix: <span class="terminal-accent">${matrixOn ? 'on' : 'off'}</span> · Audio: <span class="terminal-accent">${soundOn ? 'on' : 'off'}</span>`);
        },
        clear: () => {
            output.innerHTML = '';
        },
        history: () => {
            if (!history.length) {
                printLine('No history yet.');
                return;
            }
            const slice = history.slice(-8);
            printLine(`Recent: ${slice.map(cmd => `<span class="terminal-accent">${cmd}</span>`).join(' · ')}`);
        },
        theme: (arg) => {
            if (arg === 'dark' || arg === 'light') {
                if (typeof setTheme === 'function') {
                    setTheme(arg);
                }
                updateStatus();
                return;
            }
            if (typeof toggleTheme === 'function') {
                toggleTheme();
            }
            updateStatus();
        },
        matrix: (arg) => {
            if (arg === 'on') {
                if (typeof window.toggleMatrixRain === 'function' && window.matrixRain && !window.matrixRain.isRunning) {
                    window.toggleMatrixRain();
                }
            } else if (arg === 'off') {
                if (typeof window.toggleMatrixRain === 'function' && window.matrixRain && window.matrixRain.isRunning) {
                    window.toggleMatrixRain();
                }
            } else if (typeof window.toggleMatrixRain === 'function') {
                window.toggleMatrixRain();
            }
            updateStatus();
        },
        sound: (arg) => {
            if (!window.ugSocSound) return;
            if (arg === 'on') window.ugSocSound.toggle(true);
            else if (arg === 'off') window.ugSocSound.toggle(false);
            else window.ugSocSound.toggle();
            printLine(`Audio feedback: <span class="terminal-accent">${window.ugSocSound.isEnabled() ? 'on' : 'off'}</span>`);
            updateStatus();
        },
        palette: () => {
            if (typeof toggleCommandPalette === 'function') {
                toggleCommandPalette();
            }
        },
        search: () => {
            if (typeof toggleCommandPalette === 'function') {
                toggleCommandPalette();
            }
        },
        calc: (arg) => {
            if (!arg) {
                printLine('Usage: <span class="terminal-accent">calc 12*8+3</span>');
                return;
            }
            try {
                const safe = arg.replace(/[^-()/*+%.0-9 ]/g, '');
                const result = Function(`"use strict"; return (${safe})`)();
                printLine(`Result: <span class="terminal-accent">${result}</span>`);
            } catch (err) {
                printLine('Calc error. Check the expression.');
            }
        },
        ping: (arg) => {
            const host = arg || 'localhost';
            const ms = Math.floor(Math.random() * 60) + 12;
            printLine(`Pinging ${host} ... <span class="terminal-accent">${ms}ms</span>`);
        },
        uptime: () => {
            const secs = Math.floor(performance.now() / 1000);
            const mins = Math.floor(secs / 60);
            const hrs = Math.floor(mins / 60);
            printLine(`Uptime: <span class="terminal-accent">${hrs}h ${mins % 60}m ${secs % 60}s</span>`);
        },
        whoami: () => {
            printLine('umang-gupta@ug-soc · Security Automation Engineer');
        },
        version: () => {
            printLine('UG-SOC terminal v4.0');
        }
    };

    const aliases = {
        cls: 'clear',
        h: 'help',
        t: 'theme',
        m: 'matrix',
        s: 'sound',
        k: 'palette',
        c: 'calc'
    };

    const commandList = Object.keys(commands);
    const subcommands = {
        theme: ['dark', 'light'],
        matrix: ['on', 'off'],
        sound: ['on', 'off']
    };
    const history = [];
    let historyIndex = -1;
    const updateGhost = (value) => {
        if (!value) {
            ghost.textContent = '';
            return;
        }
        const tokens = value.split(' ').filter(Boolean);
        if (tokens.length === 1) {
            const match = commandList.find(cmd => cmd.startsWith(tokens[0]));
            if (!match || match === tokens[0]) {
                ghost.textContent = '';
                return;
            }
            ghost.textContent = match.slice(tokens[0].length);
            return;
        }
        const base = tokens[0];
        const tail = tokens[tokens.length - 1];
        const options = subcommands[base];
        if (!options) {
            ghost.textContent = '';
            return;
        }
        const match = options.find(cmd => cmd.startsWith(tail));
        if (!match || match === tail) {
            ghost.textContent = '';
            return;
        }
        ghost.textContent = match.slice(tail.length);
    };

    input.addEventListener('input', () => {
        updateGhost(input.value.trim().toLowerCase());
        window.ugSocSound?.play('key');
    });

    input.addEventListener('keydown', (e) => {
        let value = input.value.trim().toLowerCase();

        if (e.key === 'Tab') {
            e.preventDefault();
            if (!value) return;
            const tokens = value.split(' ').filter(Boolean);
            if (tokens.length === 1) {
                const matches = commandList.filter(cmd => cmd.startsWith(tokens[0]));
                if (matches.length === 1) {
                    input.value = matches[0];
                    updateGhost(matches[0]);
                } else if (matches.length > 1) {
                    printLine(`Suggestions: ${matches.map(m => `<span class="terminal-accent">${m}</span>`).join(', ')}`);
                }
            } else {
                const base = tokens[0];
                const tail = tokens[tokens.length - 1];
                const options = subcommands[base] || [];
                const matches = options.filter(cmd => cmd.startsWith(tail));
                if (matches.length === 1) {
                    tokens[tokens.length - 1] = matches[0];
                    input.value = tokens.join(' ');
                    updateGhost(input.value);
                } else if (matches.length > 1) {
                    printLine(`Suggestions: ${matches.map(m => `<span class="terminal-accent">${m}</span>`).join(', ')}`);
                }
            }
            return;
        }

        if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (!history.length) return;
            historyIndex = Math.min(historyIndex + 1, history.length - 1);
            input.value = history[history.length - 1 - historyIndex];
            return;
        }

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (!history.length) return;
            historyIndex = Math.max(historyIndex - 1, -1);
            input.value = historyIndex === -1 ? '' : history[history.length - 1 - historyIndex];
            return;
        }

        if (e.key !== 'Enter') return;
        if (!value) return;

        if (aliases[value]) {
            value = aliases[value];
        }
        printLine(`<span class="terminal-accent">$</span> ${value}`);
        history.push(value);
        historyIndex = -1;
        input.value = '';
        updateGhost('');

        const parts = value.split(' ').filter(Boolean);
        const cmd = parts[0];
        const arg = parts[1];
        if (commands[cmd]) {
            commands[cmd](arg);
            window.ugSocSound?.play('click');
        } else {
            printLine(`Unknown command. Type <span class="terminal-accent">help</span>.`);
        }
    });

    terminalShell.querySelectorAll('[data-terminal-cmd]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const cmd = btn.getAttribute('data-terminal-cmd');
            if (!cmd) return;
            input.value = cmd;
            input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
            input.focus();
        });
    });
}

// ========== 22. PROJECTS COLLAPSE (MOBILE ONLY) ==========
function initProjectsToggle() {
    const section = document.getElementById('projects');
    const button = document.getElementById('projectsToggle');
    if (!section || !button) return;

    const label = button.querySelector('span');
    const media = window.matchMedia('(max-width: 767px)');
    let isCollapsed = true;

    const applyState = () => {
        if (media.matches) {
            section.classList.toggle('projects-collapsed', isCollapsed);
            button.style.display = 'inline-flex';
            button.setAttribute('aria-expanded', String(!isCollapsed));
            button.classList.toggle('is-expanded', !isCollapsed);
            if (label) {
                label.textContent = isCollapsed ? 'Show more projects' : 'Show fewer projects';
            }
        } else {
            section.classList.remove('projects-collapsed');
            button.style.display = 'none';
        }
    };

    button.addEventListener('click', () => {
        isCollapsed = !isCollapsed;
        applyState();
    });

    applyState();
    if (media.addEventListener) {
        media.addEventListener('change', applyState);
    } else if (media.addListener) {
        media.addListener(applyState);
    }
}

initTerminal();
initProjectsToggle();

// ========== 22.1 SKILL CAROUSEL ==========
function initSkillCarousel() {
    const track = document.querySelector('.skill-track');
    if (!track) return;
    const carousel = track.closest('.skill-carousel') || track.parentElement;
    const items = track.querySelectorAll('.skill-item');
    const rect = carousel?.getBoundingClientRect();
    let isInView = rect ? (rect.bottom > 0 && rect.top < window.innerHeight) : false;
    let isHoveredOrFocused = false;
    let clickResumeTimer = null;

    const syncPlayback = () => {
        const isPageVisible = !document.hidden && document.visibilityState === 'visible';
        const shouldPause = !isInView || isHoveredOrFocused || !isPageVisible;
        track.classList.toggle('paused', shouldPause);
    };

    const pauseFromInteraction = () => {
        isHoveredOrFocused = true;
        syncPlayback();
    };
    const resumeFromInteraction = () => {
        isHoveredOrFocused = false;
        syncPlayback();
    };

    carousel?.addEventListener('mouseenter', pauseFromInteraction);
    carousel?.addEventListener('mouseleave', resumeFromInteraction);
    carousel?.addEventListener('focusin', pauseFromInteraction);
    carousel?.addEventListener('focusout', resumeFromInteraction);

    track.addEventListener('click', () => {
        isHoveredOrFocused = true;
        syncPlayback();
        clearTimeout(clickResumeTimer);
        clickResumeTimer = setTimeout(() => {
            isHoveredOrFocused = false;
            syncPlayback();
        }, 5000);
    });

    items.forEach((item) => {
        item.addEventListener('click', () => {
            items.forEach((el) => el.classList.remove('is-active'));
            item.classList.add('is-active');
        });
    });

    document.addEventListener('visibilitychange', syncPlayback);
    window.addEventListener('pagehide', () => track.classList.add('paused'));
    window.addEventListener('pageshow', syncPlayback);

    if (carousel && 'IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                isInView = entry.isIntersecting;
                syncPlayback();
            });
        }, { threshold: 0.01 });
        observer.observe(carousel);
    }

    syncPlayback();
}

initSkillCarousel();

// ========== 22.2 VAULT FILTERS ==========
function initVaultFilters() {
    const filterWrap = document.querySelector('.vault-filters');
    const grid = document.querySelector('.vault-grid');
    const searchInput = document.querySelector('.vault-search input');
    if (!filterWrap || !grid) return;

    const items = grid.querySelectorAll('.vault-item');
    items.forEach((item) => {
        if (item.getAttribute('data-category')) {
            const key = item.getAttribute('data-key');
            if (!key) {
                const text = item.textContent || '';
                item.setAttribute('data-key', text.trim().toLowerCase());
            }
            return;
        }
        const img = item.querySelector('img');
        if (!img) return;
        const src = img.getAttribute('src') || '';
        const alt = img.getAttribute('alt') || '';
        const name = src.split('/').pop() || '';
        const ext = src.split('.').pop()?.toLowerCase() || '';
        let category = 'personal';
        if (ext === 'png') category = 'projects';
        if (ext === 'webp') category = 'certificates';
        if (ext === 'pdf') category = 'docs';
        if (ext === 'svg') category = 'resources';
        item.setAttribute('data-category', category);
        item.setAttribute('data-key', `${alt} ${name}`.toLowerCase());
    });

    const applyFilter = (filter, query) => {
        filterWrap.querySelectorAll('.vault-filter').forEach((btn) => {
            btn.classList.toggle('active', btn.getAttribute('data-filter') === filter);
        });
        items.forEach((item) => {
            const cat = item.getAttribute('data-category') || 'personal';
            const key = item.getAttribute('data-key') || '';
            const matchesQuery = !query || key.includes(query);
            const matchesFilter = filter === 'all' || filter === cat;
            item.style.display = (matchesFilter && matchesQuery) ? '' : 'none';
        });
    };

    filterWrap.querySelectorAll('.vault-filter').forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.getAttribute('data-filter') || 'all';
            const query = searchInput?.value.trim().toLowerCase() || '';
            applyFilter(filter, query);
        });
    });

    searchInput?.addEventListener('input', () => {
        const active = filterWrap.querySelector('.vault-filter.active');
        const filter = active?.getAttribute('data-filter') || 'all';
        const query = searchInput.value.trim().toLowerCase();
        applyFilter(filter, query);
    });
}

initVaultFilters();

// ========== 22.5 METRICS TOGGLE (MOBILE ONLY) ==========
function initMetricsToggle() {
    const section = document.getElementById('metrics');
    const button = document.getElementById('metricsToggle');
    if (!section || !button) return;

    const label = button.querySelector('span');
    const media = window.matchMedia('(max-width: 767px)');
    let isCollapsed = true;

    const applyState = () => {
        if (media.matches) {
            section.classList.toggle('metrics-collapsed', isCollapsed);
            button.style.display = 'inline-flex';
            button.setAttribute('aria-expanded', String(!isCollapsed));
            button.classList.toggle('is-expanded', !isCollapsed);
            if (label) {
                label.textContent = isCollapsed ? 'Show more metrics' : 'Show fewer metrics';
            }
        } else {
            section.classList.remove('metrics-collapsed');
            button.style.display = 'none';
        }
    };

    button.addEventListener('click', () => {
        isCollapsed = !isCollapsed;
        applyState();
    });

    applyState();
    if (media.addEventListener) {
        media.addEventListener('change', applyState);
    } else if (media.addListener) {
        media.addListener(applyState);
    }
}

initMetricsToggle();

// ========== 22.6 CERTIFICATE & BUILT-IN PDF VIEWER MODAL ==========
function initCertificateModal() {
    const modal = document.getElementById('certModal');
    const dialog = modal?.querySelector('.cert-modal-dialog');
    const titleEl = document.getElementById('certModalTitle');
    const imageEl = document.getElementById('certModalImage');
    const pdfEl = document.getElementById('certModalPdf');
    const detailsEl = document.getElementById('certModalDetails');
    const actionsEl = document.getElementById('certModalActions');
    const openPdfEl = document.getElementById('certModalOpenPdf');
    const downloadPdfEl = document.getElementById('certModalDownloadPdf');

    // Built-in PDF.js viewer controls
    const pdfViewerContainer = document.getElementById('pdfViewerContainer');
    const pdfLoadingSpinner = document.getElementById('pdfLoadingSpinner');
    const pdfCanvas = document.getElementById('certModalPdfCanvas');
    const pdfPrevPage = document.getElementById('pdfPrevPage');
    const pdfNextPage = document.getElementById('pdfNextPage');
    const pdfPageNum = document.getElementById('pdfPageNum');
    const pdfPageCount = document.getElementById('pdfPageCount');
    const pdfZoomIn = document.getElementById('pdfZoomIn');
    const pdfZoomOut = document.getElementById('pdfZoomOut');
    const pdfZoomLevel = document.getElementById('pdfZoomLevel');
    const pdfControls = document.getElementById('pdfControls');

    if (!modal || !dialog || !titleEl || !imageEl || !detailsEl) return;

    let currentPdfDoc = null;
    let currentPdfPage = 1;
    let currentPdfScale = 1.0;
    let pageRendering = false;
    let pageNumPending = null;

    let pdfJsPromise = null;
    const getPdfLib = () => {
        if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
        if (!pdfJsPromise) {
            pdfJsPromise = new Promise((resolve, reject) => {
                const s = document.createElement('script');
                s.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
                s.async = true;
                s.onload = () => {
                    if (window.pdfjsLib) {
                        window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
                        resolve(window.pdfjsLib);
                    } else {
                        reject(new Error('PDF.js not loaded'));
                    }
                };
                s.onerror = reject;
                document.head.appendChild(s);
            });
        }
        return pdfJsPromise;
    };

    const renderPdfPage = (num) => {
        if (!currentPdfDoc || !pdfCanvas) return;
        pageRendering = true;

        currentPdfDoc.getPage(num).then((page) => {
            const ctx = pdfCanvas.getContext('2d');
            const viewport = page.getViewport({ scale: currentPdfScale });

            const outputScale = window.devicePixelRatio || 1;
            pdfCanvas.width = Math.floor(viewport.width * outputScale);
            pdfCanvas.height = Math.floor(viewport.height * outputScale);
            pdfCanvas.style.width = Math.floor(viewport.width) + 'px';
            pdfCanvas.style.height = Math.floor(viewport.height) + 'px';

            const transform = outputScale !== 1 ? [outputScale, 0, 0, outputScale, 0, 0] : null;

            const renderContext = {
                canvasContext: ctx,
                transform: transform,
                viewport: viewport
            };

            const renderTask = page.render(renderContext);
            renderTask.promise.then(() => {
                pageRendering = false;
                if (pageNumPending !== null) {
                    renderPdfPage(pageNumPending);
                    pageNumPending = null;
                }
            });
        }).catch((err) => {
            console.error('PDF page render error:', err);
            pageRendering = false;
        });

        if (pdfPageNum) pdfPageNum.textContent = num;
        if (pdfPageCount && currentPdfDoc) pdfPageCount.textContent = currentPdfDoc.numPages;
        if (pdfPrevPage) pdfPrevPage.disabled = (num <= 1);
        if (pdfNextPage && currentPdfDoc) pdfNextPage.disabled = (num >= currentPdfDoc.numPages);
        if (pdfZoomLevel) pdfZoomLevel.textContent = Math.round(currentPdfScale * 100) + '%';
    };

    const queueRenderPage = (num) => {
        if (pageRendering) {
            pageNumPending = num;
        } else {
            renderPdfPage(num);
        }
    };

    if (pdfPrevPage) {
        pdfPrevPage.addEventListener('click', () => {
            if (currentPdfPage <= 1) return;
            currentPdfPage--;
            queueRenderPage(currentPdfPage);
        });
    }

    if (pdfNextPage) {
        pdfNextPage.addEventListener('click', () => {
            if (!currentPdfDoc || currentPdfPage >= currentPdfDoc.numPages) return;
            currentPdfPage++;
            queueRenderPage(currentPdfPage);
        });
    }

    if (pdfZoomIn) {
        pdfZoomIn.addEventListener('click', () => {
            if (currentPdfScale >= 2.5) return;
            currentPdfScale = Math.min(2.5, +(currentPdfScale + 0.2).toFixed(1));
            queueRenderPage(currentPdfPage);
        });
    }

    if (pdfZoomOut) {
        pdfZoomOut.addEventListener('click', () => {
            if (currentPdfScale <= 0.6) return;
            currentPdfScale = Math.max(0.6, +(currentPdfScale - 0.2).toFixed(1));
            queueRenderPage(currentPdfPage);
        });
    }

    const openModal = (src, title, details, mode = 'image') => {
        titleEl.textContent = title || 'Document Preview';

        if (actionsEl) actionsEl.hidden = true;
        if (openPdfEl) openPdfEl.setAttribute('href', '#');
        if (downloadPdfEl) downloadPdfEl.setAttribute('href', '#');
        imageEl.removeAttribute('src');
        imageEl.style.display = 'none';
        if (pdfEl) {
            pdfEl.removeAttribute('src');
            pdfEl.style.display = 'none';
        }
        if (pdfViewerContainer) pdfViewerContainer.style.display = 'none';
        if (pdfLoadingSpinner) pdfLoadingSpinner.style.display = 'none';

        dialog.classList.remove('is-text-preview');
        dialog.classList.remove('is-pdf-preview');
        detailsEl.classList.remove('active');
        detailsEl.innerHTML = '';

        if (mode === 'pdf' && src) {
            const absolutePdfUrl = new URL(src, window.location.href).href;
            dialog.classList.add('is-pdf-preview');
            if (actionsEl) actionsEl.hidden = false;
            if (openPdfEl) openPdfEl.setAttribute('href', absolutePdfUrl);
            if (downloadPdfEl) downloadPdfEl.setAttribute('href', absolutePdfUrl);

            if (pdfViewerContainer && pdfCanvas) {
                pdfViewerContainer.style.display = 'flex';
                if (pdfLoadingSpinner) pdfLoadingSpinner.style.display = 'flex';
                if (pdfControls) pdfControls.style.display = 'inline-flex';

                const containerWidth = Math.min(window.innerWidth * 0.85, 900);
                currentPdfScale = containerWidth < 600 ? 0.75 : 1.1;
                currentPdfPage = 1;

                getPdfLib().then((pdfjsLib) => {
                    return pdfjsLib.getDocument(absolutePdfUrl).promise;
                }).then((pdfDoc) => {
                    currentPdfDoc = pdfDoc;
                    if (pdfLoadingSpinner) pdfLoadingSpinner.style.display = 'none';
                    if (pdfPageCount) pdfPageCount.textContent = pdfDoc.numPages;
                    renderPdfPage(currentPdfPage);
                }).catch((err) => {
                    console.warn('PDF.js dynamic load/render failed, falling back to iframe:', err);
                    if (pdfLoadingSpinner) pdfLoadingSpinner.style.display = 'none';
                    if (pdfViewerContainer) pdfViewerContainer.style.display = 'none';
                    if (pdfControls) pdfControls.style.display = 'none';
                    if (pdfEl) {
                        pdfEl.src = `${absolutePdfUrl}#view=FitH`;
                        pdfEl.style.display = 'block';
                    }
                });
            } else if (pdfEl) {
                if (pdfControls) pdfControls.style.display = 'none';
                pdfEl.src = `${absolutePdfUrl}#view=FitH`;
                pdfEl.style.display = 'block';
            }
        } else if (src) {
            imageEl.src = encodeURI(src);
            imageEl.style.display = 'block';
        } else {
            dialog.classList.add('is-text-preview');
            const points = (details || '').split('|').map(p => p.trim()).filter(Boolean);
            const parsed = points.map((p) => {
                const idx = p.indexOf(':');
                if (idx === -1) return null;
                return {
                    heading: p.slice(0, idx).trim(),
                    body: p.slice(idx + 1).trim()
                };
            }).filter(Boolean);

            if (parsed.length) {
                const getMeta = (heading) => {
                    const key = heading.toLowerCase();
                    if (key.includes('cert')) {
                        return { cls: 'cert-modal-section--certifications', icon: 'fa-solid fa-certificate' };
                    }
                    if (key.includes('intern')) {
                        return { cls: 'cert-modal-section--internships', icon: 'fa-solid fa-briefcase' };
                    }
                    if (key.includes('project')) {
                        return { cls: 'cert-modal-section--projects', icon: 'fa-solid fa-diagram-project' };
                    }
                    return { cls: '', icon: 'fa-solid fa-list-check' };
                };

                detailsEl.innerHTML = `
                    <div class="cert-modal-sections">
                        ${parsed.map(item => `
                            <div class="cert-modal-section ${getMeta(item.heading).cls}">
                                <h4><i class="${getMeta(item.heading).icon}"></i>${item.heading}</h4>
                                <ul class="cert-modal-list">
                                    ${item.body
                                        .split(/,|;|•/)
                                        .map(x => x.trim())
                                        .filter(Boolean)
                                        .map(point => `<li class="cert-modal-item"><i class="fa-solid fa-angle-right"></i><span>${point}</span></li>`)
                                        .join('')}
                                </ul>
                            </div>
                        `).join('')}
                    </div>
                `;
            } else {
                detailsEl.innerHTML = `<ul>${points.map(p => `<li>${p}</li>`).join('')}</ul>`;
            }
            detailsEl.classList.add('active');
        }

        modal.classList.add('active');
        modal.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    };

    const closeModal = () => {
        modal.classList.remove('active');
        modal.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
        imageEl.removeAttribute('src');
        imageEl.style.display = '';
        if (pdfEl) {
            pdfEl.removeAttribute('src');
            pdfEl.style.display = 'none';
        }
        if (pdfViewerContainer) pdfViewerContainer.style.display = 'none';
        currentPdfDoc = null;
        dialog.classList.remove('is-text-preview');
        dialog.classList.remove('is-pdf-preview');
        detailsEl.classList.remove('active');
        detailsEl.innerHTML = '';
        if (actionsEl) actionsEl.hidden = true;
        if (openPdfEl) openPdfEl.setAttribute('href', '#');
        if (downloadPdfEl) downloadPdfEl.setAttribute('href', '#');
    };

    document.querySelectorAll('.cert-card[data-cert-image]').forEach((card) => {
        const src = card.getAttribute('data-cert-image');
        const title = card.getAttribute('data-cert-title') || '';
        const details = card.getAttribute('data-cert-details') || '';
        if (!src) return;

        card.addEventListener('click', () => openModal(src, title, details, 'image'));
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openModal(src, title, details, 'image');
            }
        });
    });

    document.querySelectorAll('.cert-card[data-cert-details]:not([data-cert-image])').forEach((card) => {
        const title = card.getAttribute('data-cert-title') || '';
        const details = card.getAttribute('data-cert-details') || '';
        card.addEventListener('click', () => openModal('', title, details, 'text'));
        card.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openModal('', title, details, 'text');
            }
        });
    });

    // Handle all academic & resume documents with data-doc-pdf (dynamic lookup at click time)
    document.addEventListener('click', (e) => {
        const doc = e.target.closest('[data-doc-pdf]');
        if (!doc) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const src = doc.getAttribute('data-doc-pdf');
        const title = doc.getAttribute('data-doc-title') || 'Academic Document';
        if (!src) return;
        e.preventDefault();
        openModal(src, title, '', 'pdf');
    });

    // Project card click delegation to repo link
    document.querySelectorAll('.project-card[data-repo]').forEach((card) => {
        card.addEventListener('click', (e) => {
            if (e.target.closest('a, button')) return;
            const repo = card.getAttribute('data-repo');
            if (repo) window.open(repo, '_blank', 'noopener,noreferrer');
        });
        card.addEventListener('keydown', (e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('a, button')) {
                e.preventDefault();
                const repo = card.getAttribute('data-repo');
                if (repo) window.open(repo, '_blank', 'noopener,noreferrer');
            }
        });
    });

    modal.querySelectorAll('[data-cert-close]').forEach((el) => {
        el.addEventListener('click', closeModal);
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });
}

initCertificateModal();

// ========== 23. STACK RINGS ==========
document.querySelectorAll('.stack-ring').forEach(ring => {
    const level = Math.min(100, Math.max(0, parseInt(ring.dataset.level || '0', 10)));
    const deg = Math.round((level / 100) * 360);
    ring.style.background = `conic-gradient(#F97316 0deg ${deg}deg, rgba(148, 163, 184, 0.2) ${deg}deg 360deg)`;
});

// ========== 23. SKILL MAP PANEL ==========
function toggleSkillMapPanel(forceOpen) {
    const panel = document.getElementById('skillMapPanel');
    if (!panel) return;
    const shouldOpen = typeof forceOpen === 'boolean' ? forceOpen : !panel.classList.contains('open');
    panel.classList.toggle('open', shouldOpen);
    panel.setAttribute('aria-hidden', shouldOpen ? 'false' : 'true');
    document.querySelectorAll('[data-skillmap-toggle]').forEach((btn) => {
        btn.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
    });
    window.ugSocSound?.play('click');
}

window.toggleSkillMapPanel = toggleSkillMapPanel;

// Close on outside click
document.addEventListener('click', (e) => {
    const panel = document.getElementById('skillMapPanel');
    if (!panel || !panel.classList.contains('open')) return;
    const toggle = e.target.closest('[data-skillmap-toggle]');
    if (panel.contains(e.target) || toggle) return;
    toggleSkillMapPanel(false);
});

document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const panel = document.getElementById('skillMapPanel');
    if (panel?.classList.contains('open')) {
        toggleSkillMapPanel(false);
    }
    const terminalInput = document.getElementById('terminalInput');
    if (terminalInput && document.activeElement === terminalInput) {
        terminalInput.value = '';
    }
});

// ========== 24. OPTIONAL WEB AUDIO SOUND FX (DEFAULT OFF) ==========
const ugSocSound = (() => {
    let ctx = null;
    let enabled = false;
    try {
        enabled = localStorage.getItem('soundFx') === 'on';
    } catch (e) {}

    const ensureCtx = () => {
        if (!enabled) return null;
        if (!ctx) {
            const AudioCtx = window.AudioContext || window.webkitAudioContext;
            if (AudioCtx) ctx = new AudioCtx();
        }
        if (ctx && ctx.state === 'suspended') {
            ctx.resume().catch(() => {});
        }
        return ctx;
    };

    const tone = (freq, duration, type = 'sine', gainVal = 0.03) => {
        if (prefersReducedMotion || !enabled) return;
        const audio = ensureCtx();
        if (!audio) return;
        try {
            const osc = audio.createOscillator();
            const gain = audio.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, audio.currentTime);
            gain.gain.setValueAtTime(gainVal, audio.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + duration);
            osc.connect(gain);
            gain.connect(audio.destination);
            osc.start();
            osc.stop(audio.currentTime + duration);
        } catch (e) {}
    };

    const syncButtons = () => {
        document.querySelectorAll('#soundFxToggle, [data-sound-toggle]').forEach((btn) => {
            btn.classList.toggle('active', enabled);
            btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
            const icon = btn.querySelector('i');
            if (icon) {
                icon.className = enabled ? 'fa-solid fa-volume-high' : 'fa-solid fa-volume-xmark';
            }
            btn.title = enabled ? 'Sound FX: ON (Click to mute)' : 'Sound FX: OFF (Click to enable)';
        });
    };

    return {
        isEnabled: () => enabled,
        play: (kind) => {
            if (!enabled) return;
            if (kind === 'key') tone(520, 0.025, 'triangle', 0.015);
            else if (kind === 'success') {
                tone(660, 0.06, 'sine', 0.028);
                setTimeout(() => tone(880, 0.08, 'sine', 0.025), 55);
            } else if (kind === 'toggle') tone(440, 0.05, 'sine', 0.025);
            else tone(380, 0.035, 'sine', 0.022);
        },
        toggle: (force) => {
            enabled = typeof force === 'boolean' ? force : !enabled;
            try {
                localStorage.setItem('soundFx', enabled ? 'on' : 'off');
            } catch (e) {}
            syncButtons();
            if (enabled) tone(580, 0.07, 'sine', 0.03);
            window.dispatchEvent(new CustomEvent('soundchange', { detail: { enabled } }));
            return enabled;
        },
        sync: syncButtons
    };
})();

window.ugSocSound = ugSocSound;

// ========== 25. GLOBAL THEME FALLBACK & SUBPAGE SYNC ==========
function syncAllThemeIcons(theme) {
    ['themeIcon', 'subpageThemeIcon'].forEach((id) => {
        const icon = document.getElementById(id);
        if (icon) {
            icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
        }
    });
}

if (typeof window.setTheme !== 'function') {
    window.setTheme = function (theme) {
        document.documentElement.setAttribute('data-theme', theme);
        try { localStorage.setItem('theme', theme); } catch (e) {}
        syncAllThemeIcons(theme);
        window.dispatchEvent(new CustomEvent('themechange', { detail: { theme } }));
    };
}

if (typeof window.toggleTheme !== 'function') {
    window.toggleTheme = function () {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        const next = current === 'dark' ? 'light' : 'dark';
        window.setTheme(next);
        window.ugSocSound?.play('toggle');
    };
}

window.addEventListener('themechange', (e) => {
    const theme = e.detail?.theme || document.documentElement.getAttribute('data-theme') || 'light';
    syncAllThemeIcons(theme);
});

// ========== 16. KEYBOARD SHORTCUTS ==========
document.addEventListener('keydown', (e) => {
    // Alt + T for theme toggle
    if (e.altKey && e.key === 't') {
        e.preventDefault();
        if (typeof window.toggleTheme === 'function') {
            window.toggleTheme();
        }
    }
    
    // Alt + H for home
    if (e.altKey && e.key === 'h') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    
    // Alt + C for contact
    if (e.altKey && e.key === 'c') {
        e.preventDefault();
        const contact = document.getElementById('contact');
        if (contact) {
            contact.scrollIntoView({ behavior: 'smooth' });
        }
    }
});

// ========== 17. REDUCE MOTION FOR ACCESSIBILITY ==========
if (prefersReducedMotion) {
    document.documentElement.style.scrollBehavior = 'auto';
}

// ========== 26. CASE STUDY TERMINAL SIMULATIONS ==========
function initCaseStudySimulations() {
    document.querySelectorAll('.sim-terminal').forEach((widget) => {
        const runBtn = widget.querySelector('[data-sim-run]');
        const body = widget.querySelector('.sim-terminal-body');
        const scriptEl = widget.querySelector('script[type="application/json"]');
        if (!runBtn || !body || !scriptEl) return;

        let lines = [];
        try {
            lines = JSON.parse(scriptEl.textContent || '[]');
        } catch (e) {
            return;
        }

        let timerIds = [];
        const clearTimers = () => {
            timerIds.forEach((id) => clearTimeout(id));
            timerIds = [];
        };

        const runSimulation = () => {
            clearTimers();
            body.innerHTML = '';
            runBtn.innerHTML = '<i class="fa-solid fa-rotate-right"></i> Replay';
            window.ugSocSound?.play('click');

            if (prefersReducedMotion) {
                lines.forEach((item) => {
                    const div = document.createElement('div');
                    div.className = `sim-line ${item.cls || ''}`;
                    div.textContent = item.text;
                    body.appendChild(div);
                });
                return;
            }

            let delay = 40;
            lines.forEach((item) => {
                delay += item.delay || 260;
                const id = setTimeout(() => {
                    const div = document.createElement('div');
                    div.className = `sim-line ${item.cls || ''}`;
                    div.textContent = item.text;
                    body.appendChild(div);
                    body.scrollTop = body.scrollHeight;
                    window.ugSocSound?.play('key');
                }, delay);
                timerIds.push(id);
            });
        };

        runBtn.addEventListener('click', runSimulation);
    });
}

// ========== 27. SUBPAGE & GLOBAL UNIFIED INTERACTIONS ==========
function initSubpageInteractions() {
    // Sync initial theme icons and sound toggle
    const initialTheme = document.documentElement.getAttribute('data-theme') || localStorage.getItem('theme') || 'light';
    if (!document.documentElement.getAttribute('data-theme')) {
        document.documentElement.setAttribute('data-theme', initialTheme);
    }
    syncAllThemeIcons(initialTheme);
    ugSocSound.sync();

    document.querySelectorAll('#soundFxToggle, [data-sound-toggle]').forEach((btn) => {
        btn.addEventListener('click', () => ugSocSound.toggle());
    });

    // Floating Terminal Dock Button
    const terminalDockBtn = document.getElementById('terminalDockBtn');
    if (terminalDockBtn) {
        terminalDockBtn.addEventListener('click', () => {
            const termSection = document.getElementById('terminal');
            const termInput = document.getElementById('terminalInput');
            const termShell = document.querySelector('.terminal-shell');
            window.ugSocSound?.play('click');
            if (termSection) {
                termSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
                setTimeout(() => {
                    termInput?.focus({ preventScroll: true });
                    if (termShell) {
                        termShell.classList.remove('dock-highlight');
                        void termShell.offsetWidth;
                        termShell.classList.add('dock-highlight');
                    }
                }, 420);
            } else {
                window.location.href = '../index.html#terminal';
            }
        });
    }

    // Sync aria-expanded on <details> dropdowns
    document.querySelectorAll('details').forEach((detailsEl) => {
        const summary = detailsEl.querySelector('summary');
        if (!summary) return;
        const sync = () => summary.setAttribute('aria-expanded', detailsEl.open ? 'true' : 'false');
        sync();
        detailsEl.addEventListener('toggle', sync);
    });

    // 1. Highlight active subpage link
    const path = window.location.pathname.toLowerCase();
    document.querySelectorAll('.subpage-link').forEach(link => {
        const href = (link.getAttribute('href') || '').toLowerCase();
        const cleanHref = href.replace(/^\.\.\//, '').replace(/^\.\//, '');
        if (cleanHref && path.endsWith(cleanHref)) {
            link.classList.add('active');
        }
    });

    // 2. Universal Code Block Copy Buttons (delegated so modal code blocks also work)
    document.addEventListener('click', async (e) => {
        const btn = e.target.closest('.code-copy-btn');
        if (!btn) return;
        const wrapper = btn.closest('.code-block-wrapper');
        const codeEl = wrapper?.querySelector('code, pre');
        const textToCopy = btn.getAttribute('data-copy') || codeEl?.textContent || '';
        if (!textToCopy) return;

        try {
            await navigator.clipboard.writeText(textToCopy.trim());
            window.ugSocSound?.play('success');
            const originalHtml = btn.innerHTML;
            btn.classList.add('copied');
            btn.innerHTML = '<i class="fa-solid fa-check"></i> Copied!';
            setTimeout(() => {
                btn.classList.remove('copied');
                btn.innerHTML = originalHtml;
            }, 2000);
        } catch (err) {
            console.warn('Copy failed:', err);
        }
    });

    // 3. Subpage Generic Filter & Search (Tool Index, Archive, Blog, Log)
    const filterWrappers = document.querySelectorAll('[data-filter-group]');
    filterWrappers.forEach(group => {
        const targetSelector = group.getAttribute('data-filter-target');
        const items = document.querySelectorAll(targetSelector);
        const searchInput = group.querySelector('.subpage-search-input');
        const filterPills = group.querySelectorAll('.filter-pill');

        const runFilter = () => {
            const activePill = group.querySelector('.filter-pill.active');
            const category = activePill ? activePill.getAttribute('data-category') : 'all';
            const query = (searchInput?.value || '').trim().toLowerCase();

            items.forEach(item => {
                const itemCat = (item.getAttribute('data-category') || 'all').toLowerCase();
                const itemText = (item.getAttribute('data-search') || item.textContent || '').toLowerCase();
                const matchesCat = category === 'all' || itemCat.split(' ').includes(category);
                const matchesQuery = !query || itemText.includes(query);
                item.style.display = (matchesCat && matchesQuery) ? '' : 'none';
            });

            // Update item count if present
            const countEl = group.querySelector('.filter-count');
            if (countEl) {
                const visibleCount = Array.from(items).filter(i => i.style.display !== 'none').length;
                countEl.textContent = `Showing ${visibleCount} of ${items.length}`;
            }
        };

        filterPills.forEach(pill => {
            pill.addEventListener('click', () => {
                filterPills.forEach(p => p.classList.remove('active'));
                pill.classList.add('active');
                window.ugSocSound?.play('click');
                runFilter();
            });
        });

        if (searchInput) {
            searchInput.addEventListener('input', runFilter);
        }
    });

    // 4. Blog Article Modal Reader (with dynamic breadcrumb)
    const articleModal = document.getElementById('articleModal');
    if (articleModal) {
        const modalBackdrop = articleModal.querySelector('.article-modal-backdrop');
        const modalClose = articleModal.querySelector('.article-modal-close');
        const modalContent = document.getElementById('articleModalContent');
        const modalBreadcrumb = document.getElementById('articleModalBreadcrumb');

        const closeArticle = () => {
            articleModal.classList.remove('active');
            document.body.style.overflow = '';
        };

        if (modalBackdrop) modalBackdrop.addEventListener('click', closeArticle);
        if (modalClose) modalClose.addEventListener('click', closeArticle);

        document.querySelectorAll('[data-read-article]').forEach(trigger => {
            trigger.addEventListener('click', (e) => {
                e.preventDefault();
                const articleId = trigger.getAttribute('data-read-article');
                const articleSource = document.getElementById(`article-data-${articleId}`);
                if (articleSource && modalContent) {
                    const cardTitle = trigger.querySelector('h2')?.textContent?.trim() || 'Article';
                    if (modalBreadcrumb) {
                        modalBreadcrumb.textContent = `UG-SOC / Blog / ${cardTitle}`;
                    }
                    modalContent.innerHTML = articleSource.innerHTML;
                    articleModal.classList.add('active');
                    document.body.style.overflow = 'hidden';
                    window.ugSocSound?.play('click');
                }
            });
        });
    }

    // 5. Vault Lightbox
    const vaultLightbox = document.getElementById('vaultLightbox');
    if (vaultLightbox) {
        const lightboxImg = document.getElementById('vaultLightboxImg');
        const lightboxTitle = document.getElementById('vaultLightboxTitle');
        const lightboxDownload = document.getElementById('vaultLightboxDownload');
        const lightboxClose = vaultLightbox.querySelector('.vault-lightbox-close');
        const lightboxBackdrop = vaultLightbox.querySelector('.vault-lightbox-backdrop');

        const closeLightbox = () => {
            vaultLightbox.classList.remove('active');
            document.body.style.overflow = '';
        };

        if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
        if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);

        document.querySelectorAll('.vault-item img').forEach(img => {
            img.style.cursor = 'zoom-in';
            img.addEventListener('click', () => {
                const src = img.getAttribute('src');
                const alt = img.getAttribute('alt') || 'Vault Media Preview';
                if (lightboxImg) lightboxImg.src = src;
                if (lightboxTitle) lightboxTitle.textContent = alt;
                if (lightboxDownload) lightboxDownload.href = src;
                vaultLightbox.classList.add('active');
                document.body.style.overflow = 'hidden';
                window.ugSocSound?.play('click');
            });
        });
    }

    // 6. Initialize Case Study Terminal Simulations
    initCaseStudySimulations();

    // 7. Initialize Role Resume Console, Project Domain Filters & About Matrix Portrait
    initRoleResumeConsole();
    initProjectDomainFilters();
    initAboutPortraitMatrix();

    // 8. Global Escape handler for subpage modals
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            const articleModalEl = document.getElementById('articleModal');
            if (articleModalEl && articleModalEl.classList.contains('active')) {
                articleModalEl.classList.remove('active');
                document.body.style.overflow = '';
            }
            const vaultLightboxEl = document.getElementById('vaultLightbox');
            if (vaultLightboxEl && vaultLightboxEl.classList.contains('active')) {
                vaultLightboxEl.classList.remove('active');
                document.body.style.overflow = '';
            }
        }
    });
}

// ========== 28. ROLE-BASED ATS RESUME CONSOLE ==========
const RESUME_PROFILES = {
    uiux: {
        roleLabel: 'UI/UX Designer',
        headline: 'UI/UX & Product Designer',
        summary: 'Human-centered interface designer combining Figma design tokens, WCAG accessibility, responsive systems, and live frontend prototyping (React, TypeScript, Kotlin Jetpack) to remove user friction.',
        focusStat: 'UI/UX Design',
        pdf: './assets/resumes/UmangGupta_UI_UX_Designer_Resume.pdf',
        downloadName: 'UmangGupta_UI_UX_Designer_Resume.pdf',
        modalTitle: 'Umang Gupta — UI/UX Designer Resume (ATS PDF)',
        tags: ['Figma', 'Design Systems', 'Interaction Design', 'Responsive UI', 'Accessibility (WCAG)', 'TypeScript / React', 'Kotlin Jetpack', 'CSS Architecture']
    },
    dev: {
        roleLabel: 'Software Developer',
        headline: 'Software Developer (Web, Android & CLI)',
        summary: 'Product-minded full-stack and mobile engineer building production apps in TypeScript, React, Next.js, Kotlin/Jetpack, Flutter, Python, Go, and PowerShell with modular architectures.',
        focusStat: 'Software Dev',
        pdf: './assets/resumes/UmangGupta_Software_Developer_Resume.pdf',
        downloadName: 'UmangGupta_Software_Developer_Resume.pdf',
        modalTitle: 'Umang Gupta — Software Developer Resume (ATS PDF)',
        tags: ['TypeScript', 'React / Next.js', 'Python', 'Kotlin / Android', 'Flutter / Dart', 'Go', 'Java', 'REST APIs / Git']
    },
    systems: {
        roleLabel: 'Systems & Workflow Architect',
        headline: 'Systems Architect & Workflow Designer',
        summary: 'Engineered modular CLI orchestration suites, automated Windows/Linux pipelines, offline-first PWAs, and failure-safe workflows—automating 35+ repetitive processes and saving 120+ hours.',
        focusStat: 'Architecture',
        pdf: './assets/resumes/UmangGupta_Systems_Architect_Workflow_Resume.pdf',
        downloadName: 'UmangGupta_Systems_Architect_Workflow_Resume.pdf',
        modalTitle: 'Umang Gupta — Systems Architect & Workflow Resume (ATS PDF)',
        tags: ['Workflow Design', 'Automation Pipelines', 'Windows Internals', 'Linux Systems', 'PowerShell', 'PWA / Caching', 'Cloud & BigData', 'Robocopy / VSS']
    },
    security: {
        roleLabel: 'Security Consultant & SOC',
        headline: 'Security Consultant & SOC Engineer',
        summary: 'Security-focused practitioner specializing in vulnerability assessment, network & packet analysis (Nmap, Wireshark), AWS ransomware incident response, NTFS ACL hardening, and SecOps automation.',
        focusStat: 'SecOps / SOC',
        pdf: './assets/resumes/UmangGupta_Security_SOC_Resume.pdf',
        downloadName: 'UmangGupta_Security_SOC_Resume.pdf',
        modalTitle: 'Umang Gupta — Security & SOC Resume (ATS PDF)',
        tags: ['SOC Operations', 'Vulnerability Assessment', 'Nmap / Wireshark', 'Incident Response', 'Digital Forensics', 'Kali Linux', 'Burp Suite', 'NTFS Security']
    },
    all: {
        roleLabel: 'Multidisciplinary Profile',
        headline: 'Full Multidisciplinary Resume',
        summary: 'Complete snapshot spanning UI/UX Design, Software Development, Systems & Workflow Architecture, and Security Consulting—backed by 15+ deployed projects and a 9.7 CGPA BCA degree.',
        focusStat: 'Full Stack + SOC',
        pdf: './assets/UmangGupta_Resume.pdf',
        downloadName: 'UmangGupta_Resume.pdf',
        modalTitle: 'Umang Gupta — Master Resume (Latest 2026 ATS PDF)',
        tags: ['UI/UX Design', 'Full-Stack Dev', 'Systems Design', 'Workflow Automation', 'Security / SOC', 'Python / TS', 'Kotlin', 'PowerShell']
    }
};

function selectResumeRole(roleKey, shouldScroll = false) {
    const profile = RESUME_PROFILES[roleKey] || RESUME_PROFILES.uiux;
    const tabs = document.querySelectorAll('[data-resume-role]');
    const titleEl = document.getElementById('resumeRoleTitle');
    const summaryEl = document.getElementById('resumeRoleSummary');
    const tagsEl = document.getElementById('resumeRoleTags');
    const focusStatEl = document.getElementById('resumeFocusStat');
    const previewBtns = document.querySelectorAll('[data-resume-preview]');
    const downloadBtn = document.getElementById('resumeDownloadBtn');

    tabs.forEach((tab) => {
        const isActive = tab.getAttribute('data-resume-role') === roleKey;
        tab.classList.toggle('active', isActive);
        tab.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    if (titleEl) titleEl.textContent = profile.headline;
    if (summaryEl) summaryEl.textContent = profile.summary;
    if (focusStatEl) focusStatEl.textContent = profile.focusStat;

    if (tagsEl) {
        const palette = [
            'bg-blue-50 text-blue-600',
            'bg-purple-50 text-purple-600',
            'bg-cyan-50 text-cyan-600',
            'bg-pink-50 text-pink-600',
            'bg-emerald-50 text-emerald-600',
            'bg-amber-50 text-amber-600',
            'bg-violet-50 text-violet-600',
            'bg-rose-50 text-rose-600'
        ];
        tagsEl.innerHTML = profile.tags
            .map((tag, i) => `<span class="px-3 py-1 ${palette[i % palette.length]} rounded-full text-xs sm:text-sm">${tag}</span>`)
            .join('');
    }

    previewBtns.forEach((btn) => {
        btn.setAttribute('href', profile.pdf);
        btn.setAttribute('data-doc-pdf', profile.pdf);
        btn.setAttribute('data-doc-title', profile.modalTitle);
    });

    if (downloadBtn) {
        downloadBtn.setAttribute('href', profile.pdf);
        downloadBtn.setAttribute('download', profile.downloadName);
    }

    if (shouldScroll) {
        document.getElementById('resume')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

window.selectResumeRole = selectResumeRole;

function initRoleResumeConsole() {
    const tabs = document.querySelectorAll('[data-resume-role]');
    if (!tabs.length) return;

    tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
            const roleKey = tab.getAttribute('data-resume-role');
            window.ugSocSound?.play('click');
            selectResumeRole(roleKey, false);
        });
    });
}

// ========== 29. PROJECT DOMAIN FILTERS ==========
function initProjectDomainFilters() {
    const pills = document.querySelectorAll('[data-project-filter]');
    const section = document.getElementById('projects');
    const grid = document.getElementById('projectsGrid');
    const toggleBtn = document.getElementById('projectsToggle');
    if (!pills.length || !grid) return;

    const cards = Array.from(grid.querySelectorAll('.project-card'));

    // Keep filter pill counts synchronized with actual project cards
    pills.forEach((pill) => {
        const domain = pill.getAttribute('data-project-filter') || 'all';
        const baseLabel = pill.getAttribute('data-label') || pill.textContent.replace(/\s*\(\d+\)\s*$/, '').trim();
        pill.setAttribute('data-label', baseLabel);
        const count = domain === 'all'
            ? cards.length
            : cards.filter(c => (c.getAttribute('data-domains') || '').split(' ').includes(domain)).length;
        pill.textContent = `${baseLabel} (${count})`;
    });

    const mobileMedia = window.matchMedia('(max-width: 767px)');

    pills.forEach((pill) => {
        pill.addEventListener('click', () => {
            const domain = pill.getAttribute('data-project-filter') || 'all';
            window.ugSocSound?.play('click');

            pills.forEach((p) => p.classList.toggle('active', p === pill));

            // Reveal collapsible cards while filtered by discipline so every match appears
            if (domain !== 'all') {
                section?.classList.remove('projects-collapsed');
                if (toggleBtn) toggleBtn.style.display = 'none';
            } else if (mobileMedia.matches) {
                const isExpanded = toggleBtn?.getAttribute('aria-expanded') === 'true';
                section?.classList.toggle('projects-collapsed', !isExpanded);
                if (toggleBtn) toggleBtn.style.display = 'inline-flex';
            }

            cards.forEach((card) => {
                const cats = (card.getAttribute('data-domains') || '').split(' ').filter(Boolean);
                const visible = domain === 'all' || cats.includes(domain);
                card.style.display = visible ? '' : 'none';
            });
        });
    });
}

// ========== 30. ABOUT ME MATRIX PORTRAIT CAROUSEL ==========
function initAboutPortraitMatrix() {
    const card = document.getElementById('aboutPortraitCard');
    if (!card) return;

    const currentImg = card.querySelector('.about-portrait-img--current');
    const nextImg = card.querySelector('.about-portrait-img--next');
    const canvas = card.querySelector('.about-matrix-canvas');
    const quoteEl = document.getElementById('aboutPortraitQuote');
    const indexEl = document.getElementById('aboutPortraitIndex');
    const nextBtn = document.getElementById('aboutPortraitNext');
    if (!currentImg || !nextImg || !canvas) return;

    const portraits = [
        { src: 'assets/Gallery/41.png', pos: '50% 18%', quote: 'Design-first builder. Systems thinker.' },
        { src: 'assets/Gallery/4.png', pos: '50% 20%', quote: 'Shipping calm, resilient software.' },
        { src: 'assets/Gallery/38.png', pos: '50% 14%', quote: 'Crafted UX meets systems thinking.' },
        { src: 'assets/Gallery/8.png', pos: '50% 16%', quote: 'Zero-friction workflows by default.' },
        { src: 'assets/Gallery/63.png', pos: '46% 20%', quote: 'Security-minded from day one.' },
        { src: 'assets/Gallery/37.png', pos: '54% 22%', quote: 'Curious builder. Always iterating.' },
        { src: 'assets/Gallery/3.png', pos: '50% 16%', quote: 'Turning complexity into clarity.' }
    ];

    const ctx = canvas.getContext('2d');
    const chars = '01UGSOC5711#@$%&*+';
    const fontSize = 13;
    let activeIdx = 0;
    let isTransitioning = false;
    let cycleTimer = null;
    let animRaf = null;
    let isInView = false;
    let isPageVisible = !document.hidden && document.visibilityState === 'visible';
    const preloaded = new Map();

    const preload = (src) => {
        if (preloaded.has(src)) return preloaded.get(src);
        const promise = new Promise((resolve) => {
            const img = new Image();
            img.onload = () => resolve(src);
            img.onerror = () => resolve(src);
            img.src = src;
        });
        preloaded.set(src, promise);
        return promise;
    };

    const updateMeta = (idx) => {
        if (quoteEl) quoteEl.textContent = portraits[idx].quote;
        if (indexEl) indexEl.textContent = `${idx + 1} / ${portraits.length}`;
    };

    const applyImage = (el, item) => {
        el.src = item.src;
        el.style.objectPosition = item.pos;
    };

    const stopTimers = () => {
        if (cycleTimer) {
            clearTimeout(cycleTimer);
            cycleTimer = null;
        }
        if (animRaf) {
            cancelAnimationFrame(animRaf);
            animRaf = null;
        }
    };

    const finishTransitionImmediately = (targetIdx) => {
        stopTimers();
        isTransitioning = false;
        card.classList.remove('is-matrix-active');
        applyImage(currentImg, portraits[targetIdx]);
        nextImg.style.opacity = '0';
        nextImg.style.clipPath = 'inset(0 0 100% 0)';
        ctx?.clearRect(0, 0, canvas.width, canvas.height);
        activeIdx = targetIdx;
        updateMeta(activeIdx);
    };

    const scheduleNext = (delay = 4200) => {
        if (cycleTimer) clearTimeout(cycleTimer);
        if (prefersReducedMotion || !isInView || !isPageVisible) return;
        cycleTimer = setTimeout(() => {
            transitionTo((activeIdx + 1) % portraits.length);
        }, delay);
    };

    const transitionTo = async (targetIdx) => {
        if (isTransitioning || targetIdx === activeIdx) return;
        const item = portraits[targetIdx];
        isTransitioning = true;

        await preload(item.src);
        if (!isTransitioning) return;

        if (prefersReducedMotion || !ctx || !isPageVisible || !isInView) {
            finishTransitionImmediately(targetIdx);
            scheduleNext();
            return;
        }

        const w = (canvas.width = Math.max(1, card.clientWidth));
        const h = (canvas.height = Math.max(1, card.clientHeight));
        const cols = Math.max(1, Math.floor(w / fontSize));
        const colOffsets = Array.from({ length: cols }, () => Math.random() * 0.28);

        applyImage(nextImg, item);
        nextImg.style.opacity = '1';
        nextImg.style.clipPath = 'inset(0 0 100% 0)';
        card.classList.add('is-matrix-active');

        const duration = 900;
        const startTime = performance.now();

        const step = (now) => {
            if (!isPageVisible || !isInView) {
                finishTransitionImmediately(targetIdx);
                return;
            }
            const t = Math.min(1, (now - startTime) / duration);
            const revealPct = Math.min(1, Math.max(0, (t - 0.14) / 0.72));
            const bottomInset = (1 - revealPct) * 100;
            nextImg.style.clipPath = `inset(0 0 ${bottomInset.toFixed(2)}% 0)`;

            ctx.fillStyle = 'rgba(2, 6, 23, 0.22)';
            ctx.fillRect(0, 0, w, h);
            ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`;

            for (let c = 0; c < cols; c++) {
                const colProgress = Math.min(1.25, Math.max(0, (t * 1.25) - colOffsets[c]));
                const headY = colProgress * (h + fontSize * 3);
                const x = c * fontSize;

                for (let k = 0; k < 5; k++) {
                    const y = headY - k * fontSize;
                    if (y < 0 || y > h + fontSize) continue;
                    const ch = chars[Math.floor(Math.random() * chars.length)];
                    if (k === 0) {
                        ctx.fillStyle = '#F8FAFC';
                    } else if (k === 1) {
                        ctx.fillStyle = '#34D399';
                    } else {
                        ctx.fillStyle = c % 3 === 0 ? 'rgba(139, 92, 246, 0.85)' : 'rgba(16, 185, 129, 0.75)';
                    }
                    ctx.fillText(ch, x, y);
                }
            }

            if (t < 1) {
                animRaf = requestAnimationFrame(step);
            } else {
                finishTransitionImmediately(targetIdx);
                preload(portraits[(activeIdx + 1) % portraits.length].src);
                scheduleNext();
            }
        };

        animRaf = requestAnimationFrame(step);
    };

    const syncState = () => {
        if (prefersReducedMotion || !isInView || !isPageVisible) {
            stopTimers();
            if (isTransitioning) {
                finishTransitionImmediately((activeIdx + 1) % portraits.length);
            }
        } else {
            preload(portraits[(activeIdx + 1) % portraits.length].src);
            scheduleNext(2600);
        }
    };

    applyImage(currentImg, portraits[0]);
    updateMeta(0);

    nextBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        window.ugSocSound?.play('click');
        if (isTransitioning) return;
        stopTimers();
        const nextIdx = (activeIdx + 1) % portraits.length;
        if (prefersReducedMotion) {
            finishTransitionImmediately(nextIdx);
        } else {
            isInView = true;
            isPageVisible = !document.hidden && document.visibilityState === 'visible';
            transitionTo(nextIdx);
        }
    });

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                isInView = entry.isIntersecting;
                syncState();
            });
        }, { threshold: 0.15 });
        observer.observe(card);
    } else {
        isInView = true;
        syncState();
    }

    const onVis = () => {
        isPageVisible = !document.hidden && document.visibilityState === 'visible';
        syncState();
    };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pagehide', () => {
        isPageVisible = false;
        syncState();
    });
    window.addEventListener('pageshow', onVis);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSubpageInteractions);
} else {
    initSubpageInteractions();
}

console.log('🚀 Portfolio Enhancements Loaded Successfully');
console.log('⌨️  Keyboard Shortcuts: Ctrl+K (Search), Alt+T (Theme), Alt+H (Home), Alt+C (Contact)');
