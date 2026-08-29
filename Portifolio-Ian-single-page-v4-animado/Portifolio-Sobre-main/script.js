const check = document.getElementById('check');

function saveMode(mode) {
    try { localStorage.setItem('modo', mode); } catch (_) { /* armazenamento indisponível */ }
}

function loadMode() {
    try { return localStorage.getItem('modo'); } catch (_) { return null; }
}

function dark() {
    if (!check) return;

    if (check.checked) {
        document.body.classList.add('darkmode');
        saveMode('escuro');
    } else {
        document.body.classList.remove('darkmode');
        saveMode('claro');
    }
}

window.dark = dark;

document.addEventListener('DOMContentLoaded', () => {
    // Entrada suave da pagina, inspirada na animacao da versao antiga.
    requestAnimationFrame(() => {
        document.body.classList.remove('intro-pending');
        document.body.classList.add('intro-ready');
    });

    // Recria a troca Front-End / Full Stack / Web da versao antiga com texto real.
    const rotatingRole = document.querySelector('.rotating-role');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (rotatingRole && !prefersReducedMotion) {
        const roles = [
            { label: 'Front-End', color: '#b00000' },
            { label: 'Full Stack', color: '#BA55D3' },
            { label: 'Web', color: 'burlywood' }
        ];
        let roleIndex = 0;

        window.setInterval(() => {
            rotatingRole.classList.add('is-changing');

            window.setTimeout(() => {
                roleIndex = (roleIndex + 1) % roles.length;
                rotatingRole.textContent = roles[roleIndex].label;
                rotatingRole.style.setProperty('--role-color', roles[roleIndex].color);
                rotatingRole.classList.remove('is-changing');
            }, 220);
        }, 2000);
    }

    const savedMode = loadMode();
    if (check) {
        check.checked = savedMode === 'escuro';
        dark();
    }

    const revealElements = document.querySelectorAll('.reveal');

    // Pequenos atrasos criam uma cascata leve nos grupos de cards.
    if (!prefersReducedMotion) {
        [
            '.project-grid-modern .reveal',
            '.skills-modern-grid .reveal',
            '.contact-layout > .reveal'
        ].forEach((selector) => {
            document.querySelectorAll(selector).forEach((element, index) => {
                element.style.setProperty('--reveal-delay', `${Math.min(index, 4) * 80}ms`);
            });
        });
    }

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries, instance) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    const finishReveal = (event) => {
                        if (event.propertyName !== 'transform') return;
                        entry.target.classList.add('reveal-complete');
                        entry.target.removeEventListener('transitionend', finishReveal);
                    };
                    entry.target.addEventListener('transitionend', finishReveal);
                    instance.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -45px 0px' });

        revealElements.forEach((element) => observer.observe(element));
    } else {
        revealElements.forEach((element) => element.classList.add('is-visible', 'reveal-complete'));
    }

    const menu = document.getElementById('main-menu');
    const menuButton = document.getElementById('mobile-menu-button');

    if (menu && menuButton) {
        menuButton.addEventListener('click', () => {
            const isOpen = menu.classList.toggle('open');
            menuButton.classList.toggle('active', isOpen);
            menuButton.setAttribute('aria-expanded', String(isOpen));
        });

        menu.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', () => {
                menu.classList.remove('open');
                menuButton.classList.remove('active');
                menuButton.setAttribute('aria-expanded', 'false');
            });
        });
    }

    document.querySelectorAll('[data-tilt]').forEach((card) => {
        card.addEventListener('pointermove', (event) => {
            if (window.matchMedia('(pointer: coarse)').matches) return;

            const rect = card.getBoundingClientRect();
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;
            const rotateY = ((x / rect.width) - 0.5) * 3.2;
            const rotateX = ((y / rect.height) - 0.5) * -3.2;

            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
        });

        card.addEventListener('pointerleave', () => {
            card.style.transform = '';
        });
    });

    document.querySelectorAll('[data-glow-card]').forEach((card) => {
        card.addEventListener('pointermove', (event) => {
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--glow-x', `${event.clientX - rect.left}px`);
            card.style.setProperty('--glow-y', `${event.clientY - rect.top}px`);
        });
    });

    const form = document.getElementById('contactForm');
    const errorMessage = document.getElementById('errorMessage');

    if (form && errorMessage) {
        form.addEventListener('submit', (event) => {
            event.preventDefault();

            const name = document.getElementById('name').value.trim();
            const email = document.getElementById('email').value.trim();
            const subject = document.getElementById('subject').value.trim();
            const message = document.getElementById('message').value.trim();

            errorMessage.classList.remove('visible');
            errorMessage.textContent = '';

            if (!name || !email || !subject || !message) {
                errorMessage.textContent = 'Por favor, preencha todos os campos antes de enviar.';
                errorMessage.classList.add('visible');
                return;
            }

            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailPattern.test(email)) {
                errorMessage.textContent = 'Informe um endereço de email válido.';
                errorMessage.classList.add('visible');
                return;
            }

            const body = [
                `Nome: ${name}`,
                `Email: ${email}`,
                '',
                message
            ].join('\n');

            const mailto = `mailto:ianerfurt@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
            window.location.href = mailto;
        });
    }
});
