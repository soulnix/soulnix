# Soulnix Solution
Marketing site for **Soulnix Solution**, a studio founded by Pawan Kumar (S0ULNIX). It presents websites, Meta advertising, reel production, data collection, campaign automation, and cybersecurity essentials.
Live site: [https://im-soulnix.netlify.app/](https://im-soulnix.netlify.app/)
## Pages
| Page | File | Purpose |
|------|------|---------|
| Home | `index.html` | Particle hero, scroll-driven process story, footer |
| About | `about.html` | Founder story, services, values |
| Work | `work.html` | Filterable service grid |
| Contact | `contact.html` | Inquiry form and direct email |
## Features
- **Particle hero** — `hero.webp` is sampled into an interactive particle field with a Perlin-noise fluid background (`js/script.js`).
- **Scroll story** — Three-chapter “inkwell” comic sequence on the home page.
- **Shared overlay menu** — Full-screen navigation with character-split hover (`js/shared-menu.js`).
- **Halftone footer** — Canvas dots that form the word “soulnix”, with pointer interaction (`js/halftone-footer.js`).
- **Work filters** — All / Web / Growth / Media cards (`js/work.js`).
- **Contact form** — Builds a `mailto:` message to `hello@soulnix.com` (`js/contact.js`).
- **SEO** — Canonical URLs, Open Graph, Twitter cards, JSON-LD, `sitemap.xml`, and `robots.txt`.
- **HTTPS redirect** — Non-local `http:` visits are sent to `https:`.
- **Reduced motion** — Canvas effects respect `prefers-reduced-motion`.
## Stack
Vanilla HTML, CSS, and JavaScript. No build step, bundler, or backend.
Fonts: [Inter](https://fonts.google.com/specimen/Inter), [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk), and [Courier Prime](https://fonts.google.com/specimen/Courier+Prime) (inner pages).
Palette: ink `#0b0a09`, cream `#f6ecd6`, paper `#efe8da`, ochre `#a07b41`, red `#711a11`.
## Project structure
```
soulnix/
├── index.html
├── about.html
├── work.html
├── contact.html
├── sitemap.xml
├── robots.txt
├── assets/          # WebP artwork and social icons
├── js/
│   ├── script.js           # Home hero + comic scroll
│   ├── about.js            # Scroll reveal
│   ├── work.js             # Filters, reveal, cursor
│   ├── contact.js          # mailto inquiry
│   ├── shared-menu.js
│   └── halftone-footer.js
└── style/
    ├── style.css
    ├── about.css
    ├── work.css
    ├── contact.css
    ├── shared-menu.css
    └── halftone-footer.css
```
## Local development
Serve the folder over HTTP so assets and scripts load correctly (opening files as `file://` can fail).
```bash
# Python
python -m http.server 8080
# Node
npx serve .
```
Then open [http://localhost:8080](http://localhost:8080).
## Contact
- Email: [hello@soulnix.com](mailto:hello@soulnix.com)
- Instagram: [s0ulnix](https://www.instagram.com/s0ulnix/)
- LinkedIn: [soulnix](https://www.linkedin.com/in/soulnix)
- GitHub: [soulnix](https://github.com/soulnix)
