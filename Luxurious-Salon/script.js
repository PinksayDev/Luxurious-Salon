/* =========================================================
   Luxrious Look Salon — site interactions
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
    document.body.classList.add('has-js');

    const header = document.querySelector('.site-header');
    const menuToggle = document.querySelector('.menu-toggle');
    const mainNav = document.querySelector('#main-nav');
    const mobileQuery = window.matchMedia('(max-width: 960px)');

    /* ---------- Header shadow on scroll ---------- */
    const updateHeader = () => header && header.classList.toggle('is-scrolled', window.scrollY > 8);
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });

    /* ---------- Mobile menu ---------- */
    function setMenu(open) {
        if (!menuToggle || !mainNav) return;
        menuToggle.setAttribute('aria-expanded', String(open));
        menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        mainNav.classList.toggle('is-open', open);
        document.body.classList.toggle('menu-open', open);
    }

    if (menuToggle && mainNav) {
        menuToggle.addEventListener('click', () => {
            setMenu(menuToggle.getAttribute('aria-expanded') !== 'true');
        });
        mainNav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape' && mainNav.classList.contains('is-open')) {
                setMenu(false);
                menuToggle.focus();
            }
        });
        mobileQuery.addEventListener('change', event => { if (!event.matches) setMenu(false); });
    }

    /* ---------- Active nav link while scrolling ---------- */
    const navLinks = [...document.querySelectorAll('.nav-link')];
    const sections = navLinks
        .map(link => document.querySelector(link.getAttribute('href')))
        .filter(Boolean);

    if ('IntersectionObserver' in window && sections.length) {
        const sectionObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                const id = `#${entry.target.id}`;
                navLinks.forEach(link => {
                    const active = link.getAttribute('href') === id;
                    link.classList.toggle('is-active', active);
                    if (active) link.setAttribute('aria-current', 'location');
                    else link.removeAttribute('aria-current');
                });
            });
        }, { rootMargin: '-45% 0px -50% 0px' });
        sections.forEach(section => sectionObserver.observe(section));
    }

    /* ---------- Footer year ---------- */
    const year = document.querySelector('#year');
    if (year) year.textContent = new Date().getFullYear();

    /* ---------- Booking: earliest date is today (local time) ---------- */
    const todayISO = (() => {
        const d = new Date();
        const pad = n => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    })();
    const dateInput = document.querySelector('#guest-date');
    if (dateInput) dateInput.min = todayISO;

    /* ---------- "Book this service" links prefill the form ---------- */
    const serviceSelect = document.querySelector('#guest-service');
    document.querySelectorAll('[data-book-service]').forEach(link => {
        link.addEventListener('click', () => {
            if (!serviceSelect) return;
            serviceSelect.value = link.dataset.bookService || '';
            clearError(serviceSelect);
        });
    });

    /* ---------- Appointment form validation ---------- */
    const form = document.querySelector('#appointment-form');

    function showError(field, message) {
        field.setAttribute('aria-invalid', 'true');
        const error = document.getElementById(`${field.id}-error`);
        if (error) error.textContent = message;
    }

    function clearError(field) {
        field.removeAttribute('aria-invalid');
        const error = document.getElementById(`${field.id}-error`);
        if (error) error.textContent = '';
    }

    const validators = {
        name: value => {
            if (!value) return 'Please enter your name.';
            if (value.length < 2) return 'Please enter your full name.';
            return '';
        },
        phone: value => {
            if (!value) return 'Please enter a phone number so we can confirm your visit.';
            const digits = value.replace(/\D/g, '');
            if (!/^[+\d\s()-]+$/.test(value) || digits.length < 7 || digits.length > 15) {
                return 'Please enter a valid phone number.';
            }
            return '';
        },
        email: value => {
            if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return 'Please enter a valid email address.';
            return '';
        },
        service: value => (value ? '' : 'Please choose a service.'),
        date: value => {
            if (!value) return 'Please choose a preferred date.';
            if (value < todayISO) return 'Please choose today or a future date.';
            return '';
        },
        time: value => (value ? '' : 'Please choose a preferred time.'),
    };

    function validateField(field) {
        const rule = validators[field.name];
        if (!rule) return true;
        const message = rule(field.value.trim());
        if (message) showError(field, message);
        else clearError(field);
        return !message;
    }

    if (form) {
        const fields = [...form.querySelectorAll('input, select, textarea')];
        const status = form.querySelector('.form-status');

        fields.forEach(field => {
            field.addEventListener('blur', () => { if (field.value.trim()) validateField(field); });
            field.addEventListener('input', () => {
                if (field.getAttribute('aria-invalid') === 'true') validateField(field);
            });
            field.addEventListener('change', () => {
                if (field.getAttribute('aria-invalid') === 'true') validateField(field);
            });
        });

        form.addEventListener('submit', event => {
            event.preventDefault();
            const invalid = fields.filter(field => !validateField(field));

            if (invalid.length) {
                status.classList.add('is-error');
                status.textContent = 'Please check the highlighted fields and try again.';
                invalid[0].focus();
                return;
            }

            const data = new FormData(form);
            const name = String(data.get('name')).trim().split(' ')[0];
            const prettyDate = new Date(`${data.get('date')}T00:00:00`).toLocaleDateString(undefined, {
                weekday: 'long', day: 'numeric', month: 'long',
            });

            status.classList.remove('is-error');
            status.textContent = `Thank you, ${name}. Your request for ${data.get('service')} on ${prettyDate} (${data.get('time')}) is ready — but this website isn't connected to a booking system yet, so it hasn't been sent. Please call us to confirm your appointment.`;
            form.reset();
            fields.forEach(clearError);
        });
    }

    /* ---------- Featured treatments: swap image on hover/focus ---------- */
    const featuredImage = document.querySelector('#featured-image');
    const treatments = document.querySelectorAll('.treatment[data-image]');
    let swapTimer;

    function activateTreatment(item) {
        treatments.forEach(t => t.classList.toggle('is-active', t === item));
        if (!featuredImage || featuredImage.getAttribute('src') === item.dataset.image) return;
        clearTimeout(swapTimer);
        featuredImage.classList.add('is-swapping');
        swapTimer = setTimeout(() => {
            featuredImage.src = item.dataset.image;
            featuredImage.alt = item.dataset.alt || '';
            featuredImage.classList.remove('is-swapping');
        }, 250);
    }

    treatments.forEach(item => {
        item.addEventListener('mouseenter', () => activateTreatment(item));
        item.addEventListener('focusin', () => activateTreatment(item));
        // Preload so the swap is instant
        const preload = new Image();
        preload.src = item.dataset.image;
    });
    if (treatments[0]) treatments[0].classList.add('is-active');

    /* ---------- Gallery lightbox ---------- */
    const lightbox = document.querySelector('#lightbox');
    const galleryItems = [...document.querySelectorAll('.gallery-item')];
    let current = 0;

    if (lightbox && typeof lightbox.showModal === 'function' && galleryItems.length) {
        const lbImg = lightbox.querySelector('img');
        const lbCaption = lightbox.querySelector('figcaption');

        const show = index => {
            current = (index + galleryItems.length) % galleryItems.length;
            const img = galleryItems[current].querySelector('img');
            const caption = galleryItems[current].querySelector('.gallery-caption');
            lbImg.src = img.currentSrc || img.src;
            lbImg.alt = img.alt;
            lbCaption.textContent = caption ? caption.textContent : '';
        };

        galleryItems.forEach((item, index) => {
            item.setAttribute('aria-label', `View larger: ${item.querySelector('img').alt}`);
            item.addEventListener('click', () => {
                show(index);
                lightbox.showModal();
                document.body.classList.add('menu-open');
            });
        });

        lightbox.querySelector('.lightbox-close').addEventListener('click', () => lightbox.close());
        lightbox.querySelector('.lightbox-prev').addEventListener('click', () => show(current - 1));
        lightbox.querySelector('.lightbox-next').addEventListener('click', () => show(current + 1));
        lightbox.addEventListener('click', event => { if (event.target === lightbox) lightbox.close(); });
        lightbox.addEventListener('keydown', event => {
            if (event.key === 'ArrowLeft') show(current - 1);
            if (event.key === 'ArrowRight') show(current + 1);
        });
        lightbox.addEventListener('close', () => {
            document.body.classList.remove('menu-open');
            galleryItems[current].focus();
        });
    } else {
        galleryItems.forEach(item => { item.style.cursor = 'default'; });
    }

    /* ---------- Scroll reveal ---------- */
    const revealItems = document.querySelectorAll('[data-reveal]');

    // Stagger items that sit in the same grid
    document.querySelectorAll('.service-grid, .gallery-grid, .testimonial-grid').forEach(grid => {
        [...grid.querySelectorAll('[data-reveal]')].forEach((item, i) => {
            item.style.setProperty('--reveal-delay', `${(i % 3) * 0.12}s`);
        });
    });

    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        revealItems.forEach(item => revealObserver.observe(item));
    } else {
        revealItems.forEach(item => item.classList.add('is-visible'));
    }
});
