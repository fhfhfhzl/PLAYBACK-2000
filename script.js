document.addEventListener('DOMContentLoaded', function () {
    const menuButton = document.querySelector('.menu-btn');
    const menu = document.querySelector('.gnb');
    const menuLinks = document.querySelectorAll('.gnb a');

    function setMenu(open) {
        if (!menuButton || !menu) return;
        menu.classList.toggle('active', open);
        menuButton.classList.toggle('active', open);
        menuButton.setAttribute('aria-expanded', String(open));
        menuButton.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    }

    if (menuButton && menu) {
        menuButton.addEventListener('click', function () {
            setMenu(!menu.classList.contains('active'));
        });
        menuLinks.forEach(function (link) {
            link.addEventListener('click', function () { setMenu(false); });
        });
        document.addEventListener('keydown', function (event) {
            if (event.key === 'Escape' && menu.classList.contains('active')) {
                setMenu(false);
                menuButton.focus();
            }
        });
        window.addEventListener('resize', function () {
            if (window.innerWidth > 768) setMenu(false);
        });
    }

    const buttons = document.querySelectorAll('#collection .category button');
    const products = document.querySelectorAll('#collection .product-list .product');

    function filterProducts(category) {
        buttons.forEach(function (button) {
            const selected = button.dataset.category === category;
            button.classList.toggle('active', selected);
            button.setAttribute('aria-pressed', String(selected));
        });
        products.forEach(function (product) {
            product.hidden = category !== 'all' && product.dataset.category !== category;
        });
    }

    buttons.forEach(function (button) {
        button.addEventListener('click', function () {
            filterProducts(button.dataset.category);
        });
    });
    filterProducts('all');

    const sections = document.querySelectorAll('main section[id]');
    function updateMenu() {
        const header = document.querySelector('#header');
        const offset = (header ? header.offsetHeight : 0) + 20;
        let current = sections.length ? sections[0].id : '';
        sections.forEach(function (section) {
            if (section.getBoundingClientRect().top <= offset) current = section.id;
        });
        menuLinks.forEach(function (link) {
            const selected = link.getAttribute('href') === '#' + current;
            link.classList.toggle('active', selected);
            if (selected) link.setAttribute('aria-current', 'location');
            else link.removeAttribute('aria-current');
        });
    }
    window.addEventListener('scroll', updateMenu, { passive: true });
    window.addEventListener('resize', updateMenu);
    updateMenu();

    const visual = document.getElementById('mainVisualImage');
    const slides = [
        { src: 'img/main-visual-sakura.png', alt: '카드캡터 체리' },
        { src: 'img/main-visual-fullmoon.png', alt: '달빛천사' }
    ];
    if (visual) {
        const nextImage = new Image();
        nextImage.src = slides[1].src;
        let index = 0;
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            setInterval(function () {
                index = (index + 1) % slides.length;
                visual.src = slides[index].src;
                visual.alt = slides[index].alt;
            }, 5000);
        }
    }
});

// Text reveal and cursor particles are independent of the existing site controls.
document.addEventListener('DOMContentLoaded', function () {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    // Fade in the main headline one character at a time (65ms apart).
    const headline = document.querySelector('.visual-text h2');
    if (headline && !reducedMotion.matches) {
        const originalNodes = Array.from(headline.childNodes);
        const label = originalNodes.map(function (node) {
            return node.nodeName === 'BR' ? ' ' : node.textContent;
        }).join('').replace(/\s+/g, ' ').trim();
        const lettering = document.createElement('span');
        lettering.setAttribute('aria-hidden', 'true');
        let letterIndex = 0;
        originalNodes.forEach(function (node) {
            if (node.nodeName === 'BR') {
                lettering.appendChild(node.cloneNode(true));
            } else if (node.nodeType === Node.TEXT_NODE) {
                Array.from(node.textContent).forEach(function (character) {
                    if (/\s/.test(character)) {
                        lettering.appendChild(document.createTextNode(character));
                        return;
                    }
                    const letter = document.createElement('span');
                    letter.className = 'visual-letter';
                    letter.textContent = character;
                    letter.style.setProperty('--letter-delay', (letterIndex++ * 65) + 'ms');
                    lettering.appendChild(letter);
                });
            } else {
                lettering.appendChild(node.cloneNode(true));
            }
        });
        headline.setAttribute('aria-label', label);
        headline.replaceChildren(lettering);
    }

    // Reveal headings, supporting text and the archive cards on their first appearance.
    if ('IntersectionObserver' in window && !reducedMotion.matches) {
        const groups = [
            ['.section-title', ':scope > *', 85],
            ['.about-text', ':scope > *', 80],
            ['.product-list', ':scope > .product', 45],
            ['.archive-list', ':scope > .archive-item', 80],
            ['.new-list', ':scope > li', 65],
            ['.new-text', ':scope > *', 80],
            ['.footer-top', ':scope > *', 85]
        ];
        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                const target = entry.target;
                target.classList.add('is-visible');
                observer.unobserve(target);
                // Remove the temporary animation classes so later hover effects work normally.
                target.addEventListener('animationend', function finish(event) {
                    if (event.target !== target || event.animationName !== 'reveal-in') return;
                    target.classList.remove('scroll-reveal', 'is-visible');
                    target.style.removeProperty('--reveal-delay');
                    target.removeEventListener('animationend', finish);
                });
            });
        }, { threshold: 0.06, rootMargin: '0px 0px -4% 0px' });

        groups.forEach(function (group) {
            document.querySelectorAll(group[0]).forEach(function (parent) {
                Array.from(parent.querySelectorAll(group[1])).forEach(function (element, index) {
                    element.style.setProperty('--reveal-delay', (Math.min(index, 4) * group[2]) + 'ms');
                    element.classList.add('scroll-reveal');
                    observer.observe(element);
                });
            });
        });

        // A switch to reduced motion reveals all content, including off-screen content.
        const revealAll = function () {
            if (!reducedMotion.matches) return;
            observer.disconnect();
            document.querySelectorAll('.scroll-reveal').forEach(function (element) {
                element.classList.remove('scroll-reveal', 'is-visible');
                element.style.removeProperty('--reveal-delay');
            });
        };
        if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', revealAll);
    }

    // Only real mouse movement creates brief white sparkles; no fixed decorations.
    if (!('PointerEvent' in window)) return;
    const canvas = document.createElement('canvas');
    canvas.className = 'cursor-sparkle';
    canvas.setAttribute('aria-hidden', 'true');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    document.body.appendChild(canvas);

    const particles = [];
    let frame = 0;
    let lastTime = -Infinity;
    let lastX = -100;
    let lastY = -100;
    let width = 0;
    let height = 0;

    function resizeCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = canvas.clientWidth || window.innerWidth;
        height = canvas.clientHeight || window.innerHeight;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        particles.length = 0;
    }

    function makeParticle(x, y, time) {
        const angle = Math.random() * Math.PI * 2;
        const distance = 3 + Math.random() * 9;
        particles.push({
            x: x + Math.cos(angle) * distance,
            y: y + Math.sin(angle) * distance,
            dx: Math.cos(angle) * (9 + Math.random() * 16),
            dy: Math.sin(angle) * (8 + Math.random() * 10) - 5,
            radius: 2.5 + Math.random() * 3.7,
            rotation: (Math.random() - 0.5) * 0.6,
            birth: time,
            duration: 440 + Math.random() * 250
        });
    }

    function draw(time) {
        frame = 0;
        ctx.clearRect(0, 0, width, height);
        if (reducedMotion.matches) {
            particles.length = 0;
            return;
        }
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            const progress = Math.max(0, (time - p.birth) / p.duration);
            if (progress >= 1) {
                particles.splice(i, 1);
                continue;
            }
            const glow = Math.sin(Math.PI * Math.min(1, progress * 1.1));
            const size = p.radius * (0.35 + glow * 0.75);
            ctx.save();
            ctx.translate(p.x + p.dx * progress, p.y + p.dy * progress);
            ctx.rotate(p.rotation + progress * 0.3);
            ctx.globalAlpha = glow * 0.88;
            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = 'rgba(0, 0, 0, 0.20)';
            ctx.shadowBlur = 3;
            ctx.beginPath();
            // White four-point sparkle; no coloured particles or dots.
            for (let point = 0; point < 8; point++) {
                const angle = point * Math.PI / 4 - Math.PI / 2;
                const radius = point % 2 === 0 ? size : size * 0.22;
                const x = Math.cos(angle) * radius;
                const y = Math.sin(angle) * radius;
                if (point === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
        if (particles.length) frame = requestAnimationFrame(draw);
    }

    window.addEventListener('pointermove', function (event) {
        if (event.pointerType !== 'mouse' || reducedMotion.matches) return;
        const time = performance.now();
        if (time - lastTime < 24 || Math.hypot(event.clientX - lastX, event.clientY - lastY) < 7) return;
        lastTime = time;
        lastX = event.clientX;
        lastY = event.clientY;
        makeParticle(lastX, lastY, time);
        if (Math.random() < 0.36) makeParticle(lastX, lastY, time);
        if (particles.length > 64) particles.splice(0, particles.length - 64);
        if (!frame) frame = requestAnimationFrame(draw);
    }, { passive: true });

    window.addEventListener('resize', resizeCanvas, { passive: true });
    resizeCanvas();
});
