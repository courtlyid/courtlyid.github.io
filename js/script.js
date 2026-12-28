// COURTLY WEBSITE SCRIPTS

document.documentElement.classList.add('js-ready');

document.addEventListener('DOMContentLoaded', () => {
    initIntroPreloader();
    initStickyHeader();
    initMobileNav();
    initSmoothScroll();
    initActiveNavLinks();
    initHeroParallax();
    initAmbientParallax();
    initEcosystemSync();
    initVideoControls();
    initScrollReveal();
    initActionModal();
});

let introHasPlayed = false;

function initIntroPreloader() {
    const preloader = document.getElementById('intro-preloader');
    const root = document.documentElement;
    if (introHasPlayed || !preloader) {
        root.classList.remove('intro-pending');
        return;
    }
    introHasPlayed = true;

    const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !root.classList.contains('intro-pending')) {
        root.classList.remove('intro-pending');
        preloader.remove();
        return;
    }

    const holdDurationMs = 1650;
    const fadeDurationMs = 650;

    window.setTimeout(() => {
        preloader.classList.add('is-leaving');
        root.classList.remove('intro-pending');

        const cleanup = () => {
            if (preloader.parentNode) preloader.remove();
        };

        preloader.addEventListener('transitionend', cleanup, { once: true });
        window.setTimeout(cleanup, fadeDurationMs + 100);
    }, holdDurationMs);
}

function initStickyHeader() {
    const header = document.querySelector('.site-header');
    if (!header) return;

    const update = () => {
        header.classList.toggle('is-scrolled', window.scrollY > 12);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
}

function initMobileNav() {
    const toggle = document.querySelector('.nav-toggle');
    const nav = document.getElementById('primary-nav');
    if (!toggle || !nav) return;

    const closeMenu = () => {
        toggle.classList.remove('is-open');
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
    };

    toggle.addEventListener('click', () => {
        const isOpen = nav.classList.toggle('is-open');
        toggle.classList.toggle('is-open', isOpen);
        toggle.setAttribute('aria-expanded', String(isOpen));
    });

    nav.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            closeMenu();
        }
    });

    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) {
            closeMenu();
        }
    });
}

function initSmoothScroll() {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
        if (link.hasAttribute('data-modal-trigger')) return;
        const href = link.getAttribute('href');
        if (!href || href === '#') return;

        link.addEventListener('click', (event) => {
            const target = document.querySelector(href);
            if (!target) return;
            event.preventDefault();
            target.scrollIntoView({
                behavior: prefersReduced ? 'auto' : 'smooth',
                block: 'start',
            });
            if (history.replaceState) {
                history.replaceState(null, '', href);
            }
        });
    });
}

function initHeroParallax() {
    const heroCard = document.querySelector('.hero-card');
    const heroBg = document.querySelector('.hero-bg');
    const heroLogoWrap = document.querySelector('.hero-logo-wrap');
    if (!heroCard || !heroBg) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return;

    let ticking = false;

    const applyParallax = () => {
        ticking = false;
        if (motionQuery.matches) {
            heroBg.style.removeProperty('--hero-parallax');
            if (heroLogoWrap) heroLogoWrap.style.removeProperty('--hero-logo-parallax');
            return;
        }

        const rect = heroCard.getBoundingClientRect();
        const viewportH = window.innerHeight || document.documentElement.clientHeight;
        if (rect.bottom < 0 || rect.top > viewportH) return;

        const progress = Math.max(-1, Math.min(1, -rect.top / (rect.height || 1)));
        const bgShift = (progress * 26).toFixed(2);
        heroBg.style.setProperty('--hero-parallax', `${bgShift}px`);

        if (heroLogoWrap) {
            const logoShift = (progress * -12).toFixed(2);
            heroLogoWrap.style.setProperty('--hero-logo-parallax', `${logoShift}px`);
        }
    };

    const onScroll = () => {
        if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(applyParallax);
        }
    };

    applyParallax();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
}

function initAmbientParallax() {
    const orbs = document.querySelectorAll('.section-ambient-glow[data-parallax-speed]');
    if (!orbs.length) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return;

    let ticking = false;

    const updateOrbs = () => {
        ticking = false;
        if (motionQuery.matches) {
            orbs.forEach((orb) => orb.style.removeProperty('--ambient-parallax'));
            return;
        }

        const vh = window.innerHeight || document.documentElement.clientHeight;
        orbs.forEach((orb) => {
            const parent = orb.parentElement;
            if (!parent) return;
            const rect = parent.getBoundingClientRect();
            if (rect.bottom < -120 || rect.top > vh + 120) return;

            const speed = parseFloat(orb.getAttribute('data-parallax-speed')) || 0.05;
            const centerOffset = rect.top + rect.height / 2 - vh / 2;
            const shift = Math.max(-36, Math.min(36, -centerOffset * speed)).toFixed(2);
            orb.style.setProperty('--ambient-parallax', `${shift}px`);
        });
    };

    const onScroll = () => {
        if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(updateOrbs);
        }
    };

    updateOrbs();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
}

function initEcosystemSync() {
    const items = document.querySelectorAll('.beyond-item[data-eco-key]');
    const nodes = document.querySelectorAll('.eco-node[data-eco-target]');
    const lines = document.querySelectorAll('.eco-line[data-eco-line]');
    if (!items.length || !nodes.length) return;

    const setActive = (key) => {
        items.forEach((el) => el.classList.toggle('is-active', el.dataset.ecoKey === key));
        nodes.forEach((el) => el.classList.toggle('is-active', el.dataset.ecoTarget === key));
        lines.forEach((el) => el.classList.toggle('is-active', el.dataset.ecoLine === key));
    };

    const clearActive = () => setActive('');

    items.forEach((item) => {
        const key = item.dataset.ecoKey;
        item.addEventListener('mouseenter', () => setActive(key));
        item.addEventListener('focus', () => setActive(key));
        item.addEventListener('mouseleave', clearActive);
        item.addEventListener('blur', clearActive);
    });

    nodes.forEach((node) => {
        const key = node.dataset.ecoTarget;
        node.addEventListener('mouseenter', () => setActive(key));
        node.addEventListener('focus', () => setActive(key));
        node.addEventListener('mouseleave', clearActive);
        node.addEventListener('blur', clearActive);
        node.addEventListener('click', () => setActive(key));
    });
}

function initActiveNavLinks() {
    const sections = document.querySelectorAll('main section[id]');
    const links = document.querySelectorAll('.nav-link');
    if (!sections.length || !links.length || !('IntersectionObserver' in window)) return;

    const sectionMap = {
        experience: 'home',
        'who-is-it-for': 'about',
        'why-courtly': 'services',
        'beyond-booking': 'services',
        'how-it-works': 'services',
        'business-model': 'partners',
    };

    const setActive = (id) => {
        links.forEach((link) => {
            const href = link.getAttribute('href');
            link.classList.toggle('is-active', href === `#${id}`);
        });
    };

    const observer = new IntersectionObserver(
        (entries) => {
            const visible = entries
                .filter((entry) => entry.isIntersecting)
                .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

            if (!visible.length) return;
            const id = visible[0].target.id;
            const matched = sectionMap[id] || id;
            setActive(matched);
        },
        {
            rootMargin: '-25% 0px -45% 0px',
            threshold: [0.15, 0.4, 0.65],
        }
    );

    sections.forEach((section) => observer.observe(section));
}

function initVideoControls() {
    const video = document.getElementById('courtly-video');
    const frame = document.querySelector('.experience-frame');
    const playBtn = document.getElementById('video-play-btn');
    const muteBtn = document.getElementById('video-mute-btn');
    if (!video || !frame || !playBtn || !muteBtn) return;

    const syncPlayUI = () => {
        const paused = video.paused;
        playBtn.classList.toggle('is-paused', paused);
        frame.classList.toggle('is-paused', paused);
        playBtn.setAttribute('aria-label', paused ? 'Play video' : 'Pause video');
    };

    const syncMuteUI = () => {
        const unmuted = !video.muted;
        muteBtn.classList.toggle('is-unmuted', unmuted);
        muteBtn.setAttribute('aria-label', unmuted ? 'Mute video' : 'Unmute video');
    };

    playBtn.addEventListener('click', () => {
        if (video.paused) {
            video.play().catch(() => {});
        } else {
            video.pause();
        }
    });

    muteBtn.addEventListener('click', () => {
        video.muted = !video.muted;
        syncMuteUI();
    });

    video.addEventListener('play', syncPlayUI);
    video.addEventListener('pause', syncPlayUI);
    syncPlayUI();
    syncMuteUI();
}

function initScrollReveal() {
    const items = document.querySelectorAll('.reveal');
    if (!items.length) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !('IntersectionObserver' in window)) {
        items.forEach((item) => item.classList.add('is-visible'));
        return;
    }

    const observer = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target);
                }
            });
        },
        {
            threshold: 0.1,
            rootMargin: '0px 0px -36px 0px',
        }
    );

    items.forEach((item) => observer.observe(item));

    // Safety fallback: ensure elements already above/in viewport on load reveal promptly
    const revealVisible = () => {
        const vh = window.innerHeight || document.documentElement.clientHeight;
        items.forEach((item) => {
            if (item.classList.contains('is-visible')) return;
            const rect = item.getBoundingClientRect();
            if (rect.top < vh * 0.96 && rect.bottom > 0) {
                item.classList.add('is-visible');
                observer.unobserve(item);
            }
        });
    };

    window.requestAnimationFrame(revealVisible);
}

function initActionModal() {
    const backdrop = document.getElementById('courtly-modal');
    const closeBtn = document.getElementById('modal-close-btn');
    const form = document.getElementById('modal-form');
    const titleEl = document.getElementById('modal-title');
    const descEl = document.getElementById('modal-desc');
    const typeInput = document.getElementById('modal-inquiry-type');
    const msgLabel = document.getElementById('field-message-label');
    const msgInput = document.getElementById('field-message');
    const feedback = document.getElementById('modal-feedback');
    if (!backdrop || !closeBtn || !form) return;

    const contentMap = {
        book: {
            title: 'Book a Court',
            desc: 'Share your preferred sport, venue, and date so we can help build your sporting event.',
            label: 'Booking Details',
            placeholder: 'Venue preference, date, time, and event type...',
            success: 'Thank you! Your booking request has been recorded. Our Courtly team will reach out shortly.',
        },
        member: {
            title: 'Become a Member',
            desc: 'Join the Courtly community for easier bookings, exclusive perks, and memorable matches.',
            label: 'About You',
            placeholder: 'Favorite sports and how often you play...',
            success: 'Welcome to Courtly! Your membership interest has been received.',
        },
        'venue-partner': {
            title: 'Become a Venue Partner',
            desc: 'List your sports venue on Courtly and connect with players and event organizers.',
            label: 'Venue Information',
            placeholder: 'Venue name, city, and number of courts...',
            success: 'Thanks for reaching out! Our partnership team will contact you soon.',
        },
        'vendor-partner': {
            title: 'Become a Vendor Partner',
            desc: 'Offer photography, videography, catering, or event organizing services to Courtly events.',
            label: 'Service Details',
            placeholder: 'Your service category, coverage area, and portfolio link...',
            success: 'Thanks for your interest in partnering with Courtly! We will be in touch soon.',
        },
        contact: {
            title: 'Contact Us',
            desc: 'Have questions or feedback? Send us a message and we will get back to you.',
            label: 'Message',
            placeholder: 'Write your question or feedback here...',
            success: 'Message received! Thank you for contacting Courtly.',
        },
    };

    let lastTrigger = null;

    const openModal = (type, trigger) => {
        const config = contentMap[type] || contentMap.contact;
        lastTrigger = trigger || null;
        typeInput.value = type || 'contact';
        titleEl.textContent = config.title;
        descEl.textContent = config.desc;
        msgLabel.textContent = config.label;
        msgInput.placeholder = config.placeholder;
        feedback.hidden = true;
        feedback.textContent = '';
        form.reset();
        typeInput.value = type || 'contact';

        backdrop.hidden = false;
        document.body.style.overflow = 'hidden';
        const nameField = document.getElementById('field-name');
        if (nameField) nameField.focus();
    };

    const closeModal = () => {
        backdrop.hidden = true;
        document.body.style.overflow = '';
        if (lastTrigger) {
            lastTrigger.focus();
            lastTrigger = null;
        }
    };

    document.querySelectorAll('[data-modal-trigger]').forEach((trigger) => {
        trigger.addEventListener('click', (event) => {
            event.preventDefault();
            openModal(trigger.getAttribute('data-modal-trigger'), trigger);
        });
    });

    closeBtn.addEventListener('click', closeModal);

    backdrop.addEventListener('click', (event) => {
        if (event.target === backdrop) {
            closeModal();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !backdrop.hidden) {
            closeModal();
        }
    });

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const config = contentMap[typeInput.value] || contentMap.contact;
        feedback.textContent = config.success;
        feedback.hidden = false;
        form.reset();
        typeInput.value = typeInput.value || 'contact';
    });
}
