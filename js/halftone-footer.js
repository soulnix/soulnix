(() => {
    const footer = document.querySelector('.halftone-footer');
    const canvas = footer?.querySelector('.halftone-footer__canvas');
    const topButton = footer?.querySelector('.halftone-footer__top-button');
    if (!footer || !canvas || !topButton) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const ink = [246, 236, 214];
    const warm = [160, 123, 65];
    const background = [11, 10, 9];
    let width = 0;
    let height = 0;
    let dpr = 1;
    let dots = [];
    let pointerX = -10000;
    let pointerY = -10000;
    let ring = null;
    let raf = 0;
    const gap = window.innerWidth < 720 ? 5 : 7;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const layout = () => {
        const rect = footer.getBoundingClientRect();
        width = Math.max(1, Math.round(rect.width));
        height = Math.max(1, Math.round(rect.height));
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);

        const mask = document.createElement('canvas');
        mask.width = width;
        mask.height = height;
        const maskCtx = mask.getContext('2d', { willReadFrequently: true });
        if (!maskCtx) return;

        maskCtx.font = '800 100px "Space Grotesk", sans-serif';
        const measured = maskCtx.measureText('soulnix').width;
        const fontSize = measured > 0 ? (width * 1.08 / measured) * 100 : 0;
        maskCtx.font = `800 ${fontSize}px "Space Grotesk", sans-serif`;
        const metrics = maskCtx.measureText('soulnix');
        const ascent = metrics.actualBoundingBoxAscent || fontSize * 0.72;
        maskCtx.fillStyle = '#000';
        maskCtx.textBaseline = 'alphabetic';
        maskCtx.fillText('soulnix', (width - metrics.width) / 2, height + ascent * 0.2);

        const pixels = maskCtx.getImageData(0, 0, width, height).data;
        dots = [];
        for (let gy = 0; gy < Math.ceil(height / gap); gy++) {
            for (let gx = 0; gx < Math.ceil(width / gap); gx++) {
                let sum = 0;
                for (let sy = 0; sy < 3; sy++) {
                    for (let sx = 0; sx < 3; sx++) {
                        const px = Math.min(width - 1, Math.floor(gx * gap + ((sx + 0.5) * gap) / 3));
                        const py = Math.min(height - 1, Math.floor(gy * gap + ((sy + 0.5) * gap) / 3));
                        sum += pixels[(py * width + px) * 4 + 3];
                    }
                }
                const coverage = sum / (9 * 255);
                if (coverage < 0.06) continue;
                dots.push({
                    x: gx * gap + gap / 2,
                    y: gy * gap + gap / 2,
                    vx: 0,
                    vy: 0,
                    homeX: gx * gap + gap / 2,
                    homeY: gy * gap + gap / 2,
                    radius: Math.sqrt(coverage) * gap * 0.56
                });
            }
        }
    };

    const draw = (now) => {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.fillStyle = `rgb(${background.join(',')})`;
        ctx.fillRect(0, 0, width, height);
        let moving = false;

        dots.forEach((dot) => {
            if (!reducedMotion) {
                if (ring) {
                    const age = now - ring.started;
                    if (age < 900) {
                        const dx = dot.homeX - ring.x;
                        const dy = dot.homeY - ring.y;
                        const distance = Math.sqrt(dx * dx + dy * dy) + 0.001;
                        const ringRadius = age * 0.9;
                        const band = 1 - Math.min(1, Math.abs(distance - ringRadius) / 26);
                        if (band > 0) {
                            const force = band * 3.2 * (1 - age / 900);
                            dot.vx += (dx / distance) * force;
                            dot.vy += (dy / distance) * force;
                        }
                    }
                }
                const dx = dot.x - pointerX;
                const dy = dot.y - pointerY;
                const distanceSquared = dx * dx + dy * dy;
                if (pointerX > -1000 && distanceSquared < 80 * 80) {
                    const distance = Math.sqrt(distanceSquared) + 0.001;
                    const force = (1 - distance / 80) * 2.6;
                    dot.vx += (dx / distance) * force;
                    dot.vy += (dy / distance) * force;
                }
                dot.vx = (dot.vx + (dot.homeX - dot.x) * 0.05) * 0.84;
                dot.vy = (dot.vy + (dot.homeY - dot.y) * 0.05) * 0.84;
                dot.x += dot.vx;
                dot.y += dot.vy;
                if (Math.abs(dot.vx) + Math.abs(dot.vy) > 0.02 || Math.abs(dot.x - dot.homeX) + Math.abs(dot.y - dot.homeY) > 0.05) {
                    moving = true;
                } else {
                    dot.x = dot.homeX;
                    dot.y = dot.homeY;
                    dot.vx = 0;
                    dot.vy = 0;
                }
            }
            const warmth = Math.min(1, Math.hypot(dot.x - dot.homeX, dot.y - dot.homeY) / 28);
            ctx.fillStyle = warmth > 0.02
                ? `rgb(${Math.round(ink[0] + (warm[0] - ink[0]) * warmth)},${Math.round(ink[1] + (warm[1] - ink[1]) * warmth)},${Math.round(ink[2] + (warm[2] - ink[2]) * warmth)})`
                : '#f6ecd6';
            ctx.beginPath();
            ctx.arc(dot.x, dot.y, dot.radius, 0, Math.PI * 2);
            ctx.fill();
        });
        if (moving || pointerX > -1000 || ring) raf = requestAnimationFrame(draw);
        else raf = 0;
    };

    const wake = () => { if (!raf) raf = requestAnimationFrame(draw); };
    footer.addEventListener('pointermove', (event) => {
        const rect = canvas.getBoundingClientRect();
        pointerX = event.clientX - rect.left;
        pointerY = event.clientY - rect.top;
        wake();
    });
    footer.addEventListener('pointerleave', () => {
        pointerX = -10000;
        pointerY = -10000;
        wake();
    });
    footer.addEventListener('pointerdown', (event) => {
        if (reducedMotion || event.target.closest('a,button')) return;
        const rect = canvas.getBoundingClientRect();
        ring = {
            x: event.clientX - rect.left,
            y: event.clientY - rect.top,
            started: performance.now()
        };
        wake();
    });
    topButton.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    layout();
    wake();
    new ResizeObserver(() => {
        layout();
        wake();
    }).observe(footer);
})();
