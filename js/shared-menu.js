(() => {
    const menuToggle = document.getElementById('menu-toggle');
    const siteMenu = document.getElementById('site-menu');
    if (!menuToggle || !siteMenu) return;

    const menuGallery = siteMenu.querySelector('.site-menu__gallery');
    if (menuGallery) {
        menuGallery.hidden = window.innerWidth <= 800;
        window.addEventListener('resize', () => {
            menuGallery.hidden = window.innerWidth <= 800;
        });
    }

    const menuLinks = Array.from(siteMenu.querySelectorAll('a[href]'));
    const animatedLinks = Array.from(siteMenu.querySelectorAll('.site-menu__links a'));
    Array.from(siteMenu.querySelectorAll('.site-menu__links li')).forEach((item, index) => {
        if (!item.style.getPropertyValue('--menu-delay')) {
            item.style.setProperty('--menu-delay', `${500 + index * 80}ms`);
        }
    });

    // Character-split hover (mirrors React NavLinkHover)
    animatedLinks.forEach((a) => {
        const text = a.querySelector('.site-menu__link-text');
        if (!text) return;
        const label = text.textContent;

        a.classList.add('link-hover');
        a.setAttribute('aria-label', label);

        const sr = document.createElement('span');
        sr.className = 'sr-only';
        sr.textContent = label;

        const charsWrap = document.createElement('span');
        charsWrap.className = 'chars';
        charsWrap.setAttribute('aria-hidden', 'true');

        [...label].forEach((ch, i) => {
            const span = document.createElement('span');
            span.className = 'char';
            span.textContent = ch === ' ' ? ' ' : ch;
            span.style.textShadow = '0 1.2em currentColor';
            span.style.transitionDelay = (i * 0.015) + 's';
            charsWrap.appendChild(span);
        });

        text.replaceWith(sr, charsWrap);
    });

    menuLinks.forEach((link) => {
        link.tabIndex = -1;
        link.addEventListener('click', () => setMenuOpen(false));
    });

    function setMenuOpen(open) {
        menuToggle.setAttribute('aria-expanded', String(open));
        menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        siteMenu.setAttribute('aria-hidden', String(!open));
        siteMenu.classList.toggle('is-open', open);
        document.querySelector('.work-header')?.classList.toggle('is-menu-open', open);
        document.querySelector('.site-header')?.classList.toggle('is-menu-open', open);
        menuLinks.forEach((link) => link.tabIndex = open ? 0 : -1);
        document.body.style.overflow = open ? 'hidden' : '';

        if (open) {
            requestAnimationFrame(() => menuLinks[0]?.focus());
        } else {
            menuToggle.focus();
        }
    }

    menuToggle.addEventListener('click', () => {
        setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
    });

    document.addEventListener('keydown', (event) => {
        if (menuToggle.getAttribute('aria-expanded') !== 'true') return;
        if (event.key === 'Escape') {
            setMenuOpen(false);
            return;
        }
        if (event.key === 'Tab' && menuLinks.length) {
            const first = menuLinks[0];
            const last = menuLinks[menuLinks.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });
})();