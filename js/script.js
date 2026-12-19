const canvas = document.getElementById('particle-canvas');
        const ctx = canvas.getContext('2d', { alpha: true });
        const loadingText = document.getElementById('loading');
        const heroContent = document.getElementById('hero-content');
        const gradientOverlay = document.getElementById('gradient');
        const fluidCanvas = document.getElementById('fluid-canvas');
        const fluidCtx = fluidCanvas?.getContext('2d', { alpha: true });

        function createNoise() {
            const permutation = [
                151,160,137,91,90,15,131,13,201,95,96,53,194,233,7,225,140,
                36,103,30,69,142,8,99,37,240,21,10,23,190,6,148,247,120,
                234,75,0,26,197,62,94,252,219,203,117,35,11,32,57,177,33,
                88,237,149,56,87,174,20,125,136,171,168,68,175,74,165,71,
                134,139,48,27,166,77,146,158,231,83,111,229,122,60,211,133,
                230,220,105,92,41,55,46,245,40,244,102,143,54,65,25,63,161,
                1,216,80,73,209,76,132,187,208,89,18,169,200,196,135,130,
                116,188,159,86,164,100,109,198,173,186,3,64,52,217,226,250,
                124,123,5,202,38,147,118,126,255,82,85,212,207,206,59,227,
                47,16,58,17,182,189,28,42,223,183,170,213,119,248,152,2,44,
                154,163,70,221,153,101,155,167,43,172,9,129,22,39,253,19,98,
                108,110,79,113,224,232,178,185,112,104,218,246,97,228,251,34,
                242,193,238,210,144,12,191,179,162,241,81,51,145,235,249,14,
                239,107,49,192,214,31,181,199,106,157,184,84,204,176,115,121,
                50,45,127,4,150,254,138,236,205,93,222,114,67,29,24,72,243,
                141,128,195,78,66,215,61,156,180
            ];
            const p = new Array(512);
            for (let i = 0; i < 256; i++) p[256 + i] = p[i] = permutation[i];

            const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
            const lerp = (t, a, b) => a + t * (b - a);
            const grad = (hash, x, y, z) => {
                const h = hash & 15;
                const u = h < 8 ? x : y;
                const v = h < 4 ? y : h === 12 || h === 14 ? x : z;
                return ((h & 1) === 0 ? u : -u) + ((h & 2) === 0 ? v : -v);
            };

            return (x, y, z) => {
                const X = Math.floor(x) & 255;
                const Y = Math.floor(y) & 255;
                const Z = Math.floor(z) & 255;
                x -= Math.floor(x);
                y -= Math.floor(y);
                z -= Math.floor(z);
                const u = fade(x);
                const v = fade(y);
                const w = fade(z);
                const A = p[X] + Y;
                const AA = p[A] + Z;
                const AB = p[A + 1] + Z;
                const B = p[X + 1] + Y;
                const BA = p[B] + Z;
                const BB = p[B + 1] + Z;

                return lerp(w,
                    lerp(v,
                        lerp(u, grad(p[AA], x, y, z), grad(p[BA], x - 1, y, z)),
                        lerp(u, grad(p[AB], x, y - 1, z), grad(p[BB], x - 1, y - 1, z))),
                    lerp(v,
                        lerp(u, grad(p[AA + 1], x, y, z - 1), grad(p[BA + 1], x - 1, y, z - 1)),
                        lerp(u, grad(p[AB + 1], x, y - 1, z - 1), grad(p[BB + 1], x - 1, y - 1, z - 1))));
            };
        }

        function createFluidParticles() {
            if (!fluidCtx) return;

            const noise = createNoise();
            const palette = [
                '246, 236, 214',
                '160, 123, 65',
                '113, 26, 17'
            ];
            let fluidWidth = 0;
            let fluidHeight = 0;
            let fluidParticles = [];
            const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            const particleCount = window.innerWidth < 700 ? 700 : 2000;

            const resizeFluid = () => {
                const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
                fluidWidth = fluidCanvas.clientWidth;
                fluidHeight = fluidCanvas.clientHeight;
                fluidCanvas.width = Math.round(fluidWidth * ratio);
                fluidCanvas.height = Math.round(fluidHeight * ratio);
                fluidCtx.setTransform(ratio, 0, 0, ratio, 0, 0);
                fluidCtx.fillStyle = '#0b0a09';
                fluidCtx.fillRect(0, 0, fluidWidth, fluidHeight);

                fluidParticles = Array.from({ length: particleCount }, () => ({
                    x: Math.random() * fluidWidth,
                    y: Math.random() * fluidHeight,
                    size: 0.5 + Math.random() * 1.25,
                    life: Math.random() * 100,
                    maxLife: 120 + Math.random() * 100,
                    color: palette[Math.floor(Math.random() * palette.length)]
                }));
            };

            const field = (x, y, time) => noise(
                x * 0.003,
                y * 0.003,
                time * 0.0001
            ) * Math.PI * 4;

            let lastFrame = 0;
            const animateFluid = (time) => {
                if (time - lastFrame < (reducedMotion ? 50 : 24)) {
                    requestAnimationFrame(animateFluid);
                    return;
                }
                lastFrame = time;

                fluidCtx.fillStyle = 'rgba(11, 10, 9, 0.08)';
                fluidCtx.fillRect(0, 0, fluidWidth, fluidHeight);

                for (const particle of fluidParticles) {
                    particle.life += 1;
                    if (particle.life > particle.maxLife) {
                        particle.life = 0;
                        particle.x = Math.random() * fluidWidth;
                        particle.y = Math.random() * fluidHeight;
                    }

                    const angle = field(particle.x, particle.y, time);
                    particle.x += Math.cos(angle) * 1.2;
                    particle.y += Math.sin(angle) * 1.2;

                    if (particle.x < 0) particle.x = fluidWidth;
                    if (particle.x > fluidWidth) particle.x = 0;
                    if (particle.y < 0) particle.y = fluidHeight;
                    if (particle.y > fluidHeight) particle.y = 0;

                    const cycle = Math.sin((particle.life / particle.maxLife) * Math.PI);
                    fluidCtx.fillStyle = `rgba(${particle.color}, ${0.05 + cycle * 0.16})`;
                    fluidCtx.fillRect(particle.x | 0, particle.y | 0, particle.size, particle.size);
                }

                requestAnimationFrame(animateFluid);
            };

            resizeFluid();
            window.addEventListener('resize', resizeFluid);
            requestAnimationFrame(animateFluid);
        }

        createFluidParticles();

        function initInkwellComic() {
            const comic = document.querySelector('.inkwell-comic');
            const stage = document.querySelector('.inkwell-comic__stage');
            if (!comic || !stage) return;

            const panelA = comic.querySelector('[data-comic-panel="a"]');
            const panelB = comic.querySelector('[data-comic-panel="b"]');
            const panelC = comic.querySelector('[data-comic-panel="c"]');
            const hand = comic.querySelector('[data-comic-hand]');
            const foot = comic.querySelector('[data-comic-foot]');
            const moon = comic.querySelector('[data-comic-moon]');
            const disc = comic.querySelector('[data-comic-disc]');
            const outro = comic.querySelector('[data-comic-outro]');
            const hint = comic.querySelector('[data-comic-hint]');
            const chapter = comic.querySelector('[data-comic-chapter]');
            const titleLetters = Array.from(comic.querySelectorAll('[data-comic-title] span'));
            const captions = Array.from(comic.querySelectorAll('[data-comic-caption]'));

            const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
            const span = (value, start, end) => clamp((value - start) / (end - start));
            const easeOut = (value) => 1 - Math.pow(1 - value, 3);
            const easeInOut = (value) => value < 0.5
                ? 4 * value * value * value
                : 1 - Math.pow(-2 * value + 2, 3) / 2;
            const lerp = (start, end, value) => start + (end - start) * value;

            let targetProgress = 0;
            let smoothProgress = 0;
            const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

            const updateProgress = () => {
                const distance = Math.max(comic.offsetHeight - window.innerHeight, 1);
                const scrolled = window.scrollY - comic.offsetTop;
                targetProgress = clamp(scrolled / distance);
            };

            const captionTexts = captions.map((caption) => {
                const textElement = caption.querySelector('span');
                const fullText = textElement.textContent;
                textElement.dataset.fullText = fullText;
                textElement.textContent = fullText;
                return fullText;
            });

            const setTypedCaption = (caption, progress, start, end) => {
                if (!caption) return;
                const textElement = caption.querySelector('span');
                const fullText = textElement.dataset.fullText || captionTexts[0] || '';
                const typedProgress = span(progress, start, end);
                const length = Math.floor(fullText.length * typedProgress);
                textElement.textContent = typedProgress > 0
                    ? fullText.slice(0, length)
                    : '\u00a0';
                caption.style.opacity = typedProgress > 0 ? '1' : '0';
            };

            const render = () => {
                smoothProgress += (targetProgress - smoothProgress) * (reducedMotion ? 1 : 0.12);
                const p = smoothProgress;

                titleLetters.forEach((letter, index) => {
                    const reveal = easeOut(span(p, 0.01 + index * 0.012, 0.12 + index * 0.012));
                    letter.style.opacity = String(reveal);
                    letter.style.transform = `translateY(${((1 - reveal) * 0.25).toFixed(3)}em)`;
                });

                const handIn = easeOut(span(p, 0.06, 0.16));
                hand.style.visibility = handIn > 0 ? 'visible' : 'hidden';
                hand.style.transform = `translateX(${lerp(-220, 0, handIn).toFixed(1)}px) rotate(${lerp(-12, -2, handIn).toFixed(1)}deg)`;

                const faceIn = easeOut(span(p, 0.16, 0.24));
                const faceGrow = easeInOut(span(p, 0.25, 0.42));
                panelB.style.visibility = faceIn > 0 && p < 0.58 ? 'visible' : 'hidden';
                panelB.style.left = `${lerp(82, 50, faceGrow).toFixed(2)}%`;
                panelB.style.top = `${lerp(58, 50, faceGrow).toFixed(2)}%`;
                panelB.style.transform = `translate(-50%, -50%) scale(${lerp(0.34, 1, faceGrow).toFixed(3)}) rotate(${lerp(3, 0, faceGrow).toFixed(2)}deg)`;
                panelB.style.opacity = String(clamp(faceIn * 1.3));

                const panelCIn = easeOut(span(p, 0.48, 0.58));
                panelC.style.visibility = panelCIn > 0 ? 'visible' : 'hidden';
                panelC.style.transform = `translate(-50%, ${lerp(18, -50, panelCIn).toFixed(2)}%) rotateX(${lerp(-18, 0, panelCIn).toFixed(2)}deg)`;

                const moonRise = easeOut(span(p, 0.56, 0.68));
                moon.style.opacity = String(moonRise);
                moon.style.transform = `translateY(${lerp(120, 0, moonRise).toFixed(1)}px)`;

                const footIn = easeOut(span(p, 0.68, 0.76));
                foot.style.visibility = footIn > 0 ? 'visible' : 'hidden';
                foot.style.transform = `translateX(${lerp(160, 0, footIn).toFixed(1)}px) rotate(${lerp(12, 2, footIn).toFixed(1)}deg)`;

                const aExit = easeInOut(span(p, 0.30, 0.40));
                panelA.style.opacity = String(clamp(1 - aExit * 1.1));
                panelA.style.transform = `translate(-50%, -50%) translateY(${(-aExit * 120).toFixed(1)}px) rotateX(${(aExit * 32).toFixed(1)}deg)`;

                setTypedCaption(captions[0], p, 0.01, 0.10);
                setTypedCaption(captions[1], p, 0.18, 0.26);
                if (captions[2]) setTypedCaption(captions[2], p, 0.42, 0.50);

                const push = span(p, 0.70, 0.88);
                const pushEase = push * push;
                panelC.querySelector('.inkwell-panel__frame').style.transform = `scale(${lerp(1, 1.18, pushEase).toFixed(3)})`;

                const flood = easeInOut(span(p, 0.82, 0.94));
                if (flood > 0) {
                    const stageRect = stage.getBoundingClientRect();
                    const farRadius = Math.max(stageRect.width, stageRect.height) * 0.82;
                    const radius = lerp(56, farRadius, flood);
                    disc.style.opacity = '1';
                    disc.style.left = `${stageRect.width * 0.68 - radius}px`;
                    disc.style.top = `${stageRect.height * 0.58 - radius}px`;
                    disc.style.width = `${radius * 2}px`;
                    disc.style.height = `${radius * 2}px`;
                    disc.style.transform = 'scale(1)';
                } else {
                    disc.style.opacity = '0';
                    disc.style.transform = 'scale(0)';
                }

                const outroProgress = easeOut(span(p, 0.92, 0.995));
                outro.style.opacity = String(outroProgress);
                outro.style.transform = `translateY(${lerp(24, 0, outroProgress).toFixed(1)}px)`;
                outro.style.visibility = outroProgress > 0 ? 'visible' : 'hidden';

                chapter.textContent = p < 0.32
                    ? 'Chapter I / III'
                    : p < 0.58
                        ? 'Chapter II / III'
                        : 'Chapter III / III';
                hint.style.opacity = String(0.6 * (1 - span(p, 0.01, 0.06)));

                requestAnimationFrame(render);
            };

            updateProgress();
            window.addEventListener('scroll', updateProgress, { passive: true });
            window.addEventListener('resize', updateProgress);
            requestAnimationFrame(render);
        }

        initInkwellComic();

        let width, height;
        let particles = [];
        let isLoaded = false;
        const PARTICLE_RATIO = 1;
        
        // Sequence State Machine
        let currentPhase = 'loading'; // 'bottom', 'ball', 'image'
        
        const mouse = {
            x: null,
            y: null,
            radius: 150 
        };

        // --------------------------------------------------------
        // Hero image from the local assets directory.
        // --------------------------------------------------------
        const imageSrc = './assets/hero.webp';
        
        const image = new Image();
        image.crossOrigin = 'Anonymous';
        image.src = imageSrc;

        function initCanvas() {
            const rect = canvas.getBoundingClientRect();
            width = canvas.width = Math.round(rect.width);
            height = canvas.height = Math.round(rect.height);
            
            // Recalculate targets if resized
            if (isLoaded && currentPhase === 'image') {
                initParticles(); 
            }
        }

        class Particle {
            constructor(x, y, color) {
                // 1. Image Target
                this.tx = x;
                this.ty = y;
                
                // 2. Ball Target (Center of screen with random spherical offset)
                const angle = Math.random() * Math.PI * 2;
                const radius = Math.random() * Math.min(width, height) * 0.25; // Size of the ball
                this.bx = (width / 2) + Math.cos(angle) * radius;
                this.by = (height / 2) + Math.sin(angle) * radius;
                
                // 3. Start Position (Bottom of screen)
                this.x = Math.random() * width;
                this.y = height + Math.random() * 200;
                
                this.vx = (Math.random() - 0.5) * 2; // Slight upward wander
                this.vy = (Math.random() - 1) * 5; 
                
                this.color = color;
                this.size = 1; 
                this.density = (Math.random() * 30) + 1;
            }

            update() {
                let targetX = this.x;
                let targetY = this.y;
                let spring = 0.05;

                // Determine Target based on State
                if (currentPhase === 'ball') {
                    targetX = this.bx;
                    targetY = this.by;
                    spring = 0.08; // Faster snap to the ball
                } else if (currentPhase === 'image') {
                    targetX = this.tx;
                    targetY = this.ty;
                    spring = 0.05;
                } else if (currentPhase === 'bottom') {
                    // Just float upwards slowly
                    this.y -= 2; 
                    targetY = this.y; // No spring yet
                }

                if (currentPhase !== 'bottom') {
                    let dx = targetX - this.x;
                    let dy = targetY - this.y;
                    
                    this.vx += dx * spring;
                    this.vy += dy * spring;
                    
                    // Friction
                    this.vx *= 0.85;
                    this.vy *= 0.85;
                }

                // Mouse Repel
                if (mouse.x !== null && mouse.y !== null) {
                    let mdx = mouse.x - this.x;
                    let mdy = mouse.y - this.y;
                    let distance = Math.sqrt(mdx * mdx + mdy * mdy);
                    
                    if (distance < mouse.radius) {
                        let forceDirectionX = mdx / distance;
                        let forceDirectionY = mdy / distance;
                        let force = (mouse.radius - distance) / mouse.radius;
                        
                        this.vx -= forceDirectionX * force * this.density;
                        this.vy -= forceDirectionY * force * this.density;
                    }
                }

                this.x += this.vx;
                this.y += this.vy;
            }
        }

        function initParticles() {
            particles = [];
            const offCanvas = document.createElement('canvas');
            const offCtx = offCanvas.getContext('2d', { willReadFrequently: true });
            
            const imageScale = Math.min(width / image.width, height / image.height) * 0.8;
            const drawWidth = image.width * imageScale;
            const drawHeight = image.height * imageScale;
            const offsetX = (width - drawWidth) / 2;
            const offsetY = (height - drawHeight) / 2;

            // High Density
            const scale = 0.8; 
            const step = 1; 
            
            offCanvas.width = drawWidth * scale;
            offCanvas.height = drawHeight * scale;
            
            offCtx.drawImage(image, 0, 0, offCanvas.width, offCanvas.height);
            
            const imageData = offCtx.getImageData(0, 0, offCanvas.width, offCanvas.height);
            const data = imageData.data;
            
            for (let y = 0; y < offCanvas.height; y += step) {
                for (let x = 0; x < offCanvas.width; x += step) {
                    const index = (y * offCanvas.width + x) * 4;
                    
                    const r = data[index];
                    const g = data[index + 1];
                    const b = data[index + 2];
                    const alpha = data[index + 3];
                    
                    if (alpha > 128 && (r > 30 || g > 30 || b > 30) &&
                        Math.random() < PARTICLE_RATIO) {
                        const screenX = (x / scale) + offsetX;
                        const screenY = (y / scale) + offsetY;
                        
                        const color = `rgb(${r},${g},${b})`;
                        particles.push(new Particle(screenX, screenY, color));
                    }
                }
            }

            // Sort for rendering performance
            particles.sort((a, b) => a.color.localeCompare(b.color));

            console.log(`Generated ${particles.length} particles.`);
            
            // Start Sequence
            startSequence();
        }

        function startSequence() {
            loadingText.style.opacity = '0';
            currentPhase = 'bottom';

            // 1. Float up from bottom
            setTimeout(() => {
                currentPhase = 'ball';
            }, 1000);

            // 2. Transform into the image
            setTimeout(() => {
                currentPhase = 'image';
                
                // Reveal the UI elements
                heroContent.classList.add('show');
                gradientOverlay.classList.add('show');
            }, 4500); // 3.5 seconds of forming the ball
        }

        function animate() {
            // Keep the particle canvas transparent so the fluid canvas remains visible.
            ctx.clearRect(0, 0, width, height);
            
            // Draw particles
            let currentColor = '';
            
            for (let i = 0; i < particles.length; i++) {
                const p = particles[i];
                p.update();
                
                // Optimization: Only change color when it actually changes
                if (p.color !== currentColor) {
                    currentColor = p.color;
                    ctx.fillStyle = currentColor;
                }
                
                // Add a subtle glow effect during the ball phase
                if (currentPhase === 'ball') {
                    ctx.fillStyle = '#f6ecd6';
                    ctx.fillRect(p.x | 0, p.y | 0, 1.5, 1.5);
                } else {
                    ctx.fillRect(p.x | 0, p.y | 0, p.size, p.size);
                }
            }
            
            requestAnimationFrame(animate);
        }

        window.addEventListener('resize', initCanvas);
        
        window.addEventListener('mousemove', (e) => {
            const rect = canvas.getBoundingClientRect();
            mouse.x = e.clientX - rect.left;
            mouse.y = e.clientY - rect.top;
        });
        
        window.addEventListener('mouseleave', () => {
            mouse.x = null;
            mouse.y = null;
        });

        window.addEventListener('mousedown', (e) => {
            const rect = canvas.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const clickY = e.clientY - rect.top;
            particles.forEach(p => {
                let dx = p.x - clickX;
                let dy = p.y - clickY;
                let dist = Math.sqrt(dx*dx + dy*dy);
                
                if (dist < 400) {
                    let force = (400 - dist) / 400;
                    p.vx += (dx / dist) * force * 150; 
                    p.vy += (dy / dist) * force * 150;
                }
            });
        });

        window.addEventListener('touchmove', (e) => {
            if(e.touches.length > 0) {
                const rect = canvas.getBoundingClientRect();
                mouse.x = e.touches[0].clientX - rect.left;
                mouse.y = e.touches[0].clientY - rect.top;
            }
        });
        window.addEventListener('touchend', () => {
            mouse.x = null;
            mouse.y = null;
        });

        initCanvas();
        
        image.onload = () => {
            isLoaded = true;
            loadingText.innerText = "Processing...";
            setTimeout(() => {
                initParticles();
                animate();
            }, 100);
        };
