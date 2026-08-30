(() => {
  const body = document.body;
  const root = document.documentElement;
  const intro = document.getElementById('intro');
  const header = document.getElementById('header');
  const nav = document.getElementById('nav');
  const menu = document.getElementById('menu');
  const theme = document.getElementById('theme');
  const progress = document.getElementById('progress');
  const year = document.getElementById('year');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function finishIntro() {
    body.classList.remove('loading');
    body.classList.add('ready');
  }

  if (intro && !reducedMotion) {
    window.setTimeout(() => intro.classList.add('is-leaving'), 2050);
    window.setTimeout(() => {
      finishIntro();
      intro.remove();
    }, 2520);
  } else {
    intro?.remove();
    requestAnimationFrame(finishIntro);
  }

  function getSavedTheme() {
    try { return localStorage.getItem('ian-theme'); } catch (_) { return null; }
  }

  function saveTheme(value) {
    try { localStorage.setItem('ian-theme', value); } catch (_) {}
  }

  function syncThemeButton() {
    if (!theme) return;
    const light = root.dataset.theme === 'light';
    theme.setAttribute('aria-label', light ? 'Ativar tema escuro' : 'Ativar tema claro');
  }

  const savedTheme = getSavedTheme();
  if (savedTheme === 'light') root.dataset.theme = 'light';
  syncThemeButton();

  theme?.addEventListener('click', () => {
    const nextLight = root.dataset.theme !== 'light';
    if (nextLight) root.dataset.theme = 'light';
    else root.removeAttribute('data-theme');
    saveTheme(nextLight ? 'light' : 'dark');
    syncThemeButton();

    if (!reducedMotion) {
      theme.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(.88)' }, { transform: 'scale(1)' }],
        { duration: 330, easing: 'cubic-bezier(.22,1,.36,1)' }
      );
    }
  });

  function closeMenu() {
    nav?.classList.remove('open');
    menu?.classList.remove('open');
    menu?.setAttribute('aria-expanded', 'false');
  }

  menu?.addEventListener('click', () => {
    const open = nav?.classList.toggle('open');
    menu.classList.toggle('open', Boolean(open));
    menu.setAttribute('aria-expanded', String(Boolean(open)));
  });

  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));

  document.addEventListener('click', event => {
    if (!nav?.classList.contains('open')) return;
    if (!nav.contains(event.target) && !menu?.contains(event.target)) closeMenu();
  });

  let lastY = window.scrollY;
  let rafPending = false;

  function updateScroll() {
    const y = window.scrollY;
    const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    if (progress) progress.style.width = `${Math.min(100, (y / max) * 100)}%`;
    header?.classList.toggle('scrolled', y > 18);

    if (y > 360 && y > lastY + 8 && !nav?.classList.contains('open')) header?.classList.add('hidden');
    else if (y < lastY - 5 || y < 140) header?.classList.remove('hidden');

    lastY = y;
    rafPending = false;
  }

  window.addEventListener('scroll', () => {
    if (!rafPending) {
      requestAnimationFrame(updateScroll);
      rafPending = true;
    }
  }, { passive: true });
  updateScroll();

  const revealItems = [...document.querySelectorAll('.reveal')];
  revealItems.forEach(item => item.style.setProperty('--reveal-delay', '0ms'));

  const staggerGroups = [
    { selector: '.about__intro .reveal', step: 90, columns: 2 },
    { selector: '.projects__grid .reveal', step: 85, columns: 3 },
    { selector: '.skills__grid .reveal', step: 60, columns: 4 },
    { selector: '.education__grid > .reveal', step: 100, columns: 2 },
    { selector: '.contact__grid > .reveal', step: 100, columns: 2 }
  ];

  staggerGroups.forEach(group => {
    document.querySelectorAll(group.selector).forEach((item, index) => {
      item.style.setProperty('--reveal-delay', `${(index % group.columns) * group.step}ms`);
    });
  });

  if ('IntersectionObserver' in window && !reducedMotion) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      });
    }, { threshold: .12, rootMargin: '0px 0px -55px' });

    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add('visible'));
  }

  const sections = [...document.querySelectorAll('[data-section]')];
  const links = [...document.querySelectorAll('.nav__link')];

  if ('IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      const current = entries.filter(entry => entry.isIntersecting).sort((a,b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!current) return;
      const id = current.target.dataset.section;
      links.forEach(link => link.classList.toggle('active', link.getAttribute('href') === `#${id}`));
    }, { rootMargin: '-28% 0px -62%', threshold: [0,.2,.4] });
    sections.forEach(section => sectionObserver.observe(section));
  }

  if (year) year.textContent = String(new Date().getFullYear());
})();

// Modal de detalhes dos projetos
(() => {
  const projects = [...document.querySelectorAll('.project')];
  const modal = document.getElementById('project-modal');
  const closeButton = modal?.querySelector('.project-modal__close');
  const title = document.getElementById('project-modal-title');
  const description = document.getElementById('project-modal-description');
  const preview = document.getElementById('project-modal-preview');
  const tags = document.getElementById('project-modal-tags');
  const siteLink = document.getElementById('project-modal-site');
  const githubLink = document.getElementById('project-modal-github');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!modal || !projects.length || !title || !description || !preview || !tags || !siteLink || !githubLink) return;

  let lastTrigger = null;
  let closeTimer = null;

  function syncLink(link, url) {
    const active = Boolean(url?.trim());
    link.href = active ? url.trim() : '#';
    link.classList.toggle('is-disabled', !active);
    link.setAttribute('aria-disabled', String(!active));
    link.tabIndex = active ? 0 : -1;
  }

  function openProject(project) {
    const projectTitle = project.querySelector('.project__top h3')?.textContent.trim() || 'Nome do projeto';
    const projectDescription = project.querySelector('.project__body > p')?.textContent.trim() || '';
    const sourcePreview = project.querySelector('.project__image, .project__mockup');
    const projectStyle = getComputedStyle(project);

    title.textContent = projectTitle;
    description.textContent = projectDescription;
    tags.replaceChildren(...[...project.querySelectorAll('.tags span')].map(tag => {
      const item = document.createElement('span');
      item.textContent = tag.textContent;
      return item;
    }));

    preview.replaceChildren();
    preview.style.setProperty('--project-a', projectStyle.getPropertyValue('--project-a'));
    preview.style.setProperty('--project-b', projectStyle.getPropertyValue('--project-b'));
    if (sourcePreview) preview.append(sourcePreview.cloneNode(true));

    syncLink(siteLink, project.dataset.projectUrl);
    syncLink(githubLink, project.dataset.githubUrl);

    lastTrigger = project;
    modal.classList.remove('is-closing');
    modal.showModal();
    modal.scrollTop = 0;
    document.body.classList.add('modal-open');
    closeButton?.focus({ preventScroll: true });
  }

  function finishClose() {
    window.clearTimeout(closeTimer);
    modal.classList.remove('is-closing');
    if (modal.open) modal.close();
    document.body.classList.remove('modal-open');
    lastTrigger?.focus({ preventScroll: true });
  }

  function closeProject() {
    if (!modal.open || modal.classList.contains('is-closing')) return;
    if (reducedMotion) {
      finishClose();
      return;
    }
    modal.classList.add('is-closing');
    closeTimer = window.setTimeout(finishClose, 240);
  }

  projects.forEach(project => {
    project.addEventListener('click', event => {
      if (event.target.closest('a')) event.preventDefault();
      openProject(project);
    });

    project.addEventListener('keydown', event => {
      if (event.target !== project || (event.key !== 'Enter' && event.key !== ' ')) return;
      event.preventDefault();
      openProject(project);
    });
  });

  closeButton?.addEventListener('click', closeProject);
  modal.addEventListener('click', event => {
    if (event.target === modal) closeProject();
  });
  modal.addEventListener('cancel', event => {
    event.preventDefault();
    closeProject();
  });
  modal.addEventListener('close', () => document.body.classList.remove('modal-open'));
  [siteLink, githubLink].forEach(link => link.addEventListener('click', event => {
    if (link.classList.contains('is-disabled')) event.preventDefault();
  }));
})();

// V9: microinteracoes discretas para cards e retrato
(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cards = [...document.querySelectorAll('.interactive-card')];

  cards.forEach(card => {
    card.addEventListener('pointermove', event => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mouse-x', `${event.clientX - rect.left}px`);
      card.style.setProperty('--mouse-y', `${event.clientY - rect.top}px`);
    });
  });

  if (reducedMotion) return;

  const portrait = document.querySelector('[data-parallax]');
  const portraitCard = portrait?.querySelector('.portrait__card');
  if (!portrait || !portraitCard || !window.matchMedia('(pointer:fine)').matches) return;

  portrait.addEventListener('pointermove', event => {
    const rect = portrait.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    portraitCard.style.setProperty('--parallax-x', `${x * 9}px`);
    portraitCard.style.setProperty('--parallax-y', `${y * 7}px`);
  });

  portrait.addEventListener('pointerleave', () => {
    portraitCard.style.setProperty('--parallax-x', '0px');
    portraitCard.style.setProperty('--parallax-y', '0px');
  });
})();

// Formulario de contato: prepara a mensagem no aplicativo de email do visitante.
(() => {
  const form = document.querySelector('#contact-form');
  if (!form) return;

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const name = String(data.get('name') || '').trim();
    const email = String(data.get('email') || '').trim();
    const message = String(data.get('message') || '').trim();
    const subject = encodeURIComponent(`Contato pelo portfólio — ${name}`);
    const body = encodeURIComponent(`Olá Ian,\n\n${message}\n\nNome: ${name}\nEmail: ${email}`);

    window.location.href = `mailto:ianerfurt@gmail.com?subject=${subject}&body=${body}`;
  });
})();
