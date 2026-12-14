const THEME_STORAGE_KEY = 'shopproject_theme';

function setupTheme() {
  const toggleBtn = document.querySelector('#theme-toggle');
  let savedTheme = 'light';

  try {
    savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY) || 'light';
  } catch {
    savedTheme = 'light';
  }

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('theme-dark', isDark);

    if (toggleBtn) {
      toggleBtn.setAttribute('aria-pressed', String(isDark));
      toggleBtn.textContent = isDark ? 'Светлая тема' : 'Тёмная тема';
    }
  }

  applyTheme(savedTheme);

  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    const nextTheme = document.documentElement.classList.contains('theme-dark') ? 'light' : 'dark';
    applyTheme(nextTheme);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Хранилище может быть недоступно.
    }
  });
}

function setupNavigation() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('#site-nav');
  const header = document.querySelector('.site-header');
  if (!toggle || !nav || !header) return;

  const wide = window.matchMedia('(min-width: 48rem)');

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.hidden = !wide.matches && !open;
  }

  function syncLayout() {
    if (wide.matches) {
      setOpen(false);
      if (document.activeElement === toggle) {
        const link = nav.querySelector('[aria-current="page"]') || nav.querySelector('a');
        if (link) link.focus();
      }
      toggle.hidden = true;
    } else {
      toggle.hidden = false;
      if (nav.contains(document.activeElement)) toggle.focus();
      setOpen(false);
    }
  }

  function isOpen() {
    return toggle.getAttribute('aria-expanded') === 'true';
  }

  toggle.addEventListener('click', () => setOpen(!isOpen()));
  header.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && isOpen()) {
      event.preventDefault();
      toggle.focus();
      setOpen(false);
    }
  });
  document.addEventListener('click', (event) => {
    if (isOpen() && !header.contains(event.target)) {
      if (nav.contains(document.activeElement)) toggle.focus();
      setOpen(false);
    }
  });

  wide.addEventListener('change', syncLayout);
  syncLayout();
}

function initApp() {
  setupTheme();
  setupNavigation();
  updateHeaderCounters();
  setupProductModal();
  setupPopularProducts();
  setupCatalog();
  setupProductPage();
  setupCartPage();
  setupValidation();
}

initApp();
