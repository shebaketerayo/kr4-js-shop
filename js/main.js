function setupNavigation() {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('#site-nav');
  const header = document.querySelector('.site-header');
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
        link.focus();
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

function setupCatalog() {
  const filter = document.querySelector('#catalog-filter');
  if (!filter) return;

  const category = document.querySelector('#filter-category');
  const price = document.querySelector('#filter-price');
  const reset = document.querySelector('#filter-reset');
  const count = document.querySelector('#catalog-count');
  const empty = document.querySelector('#catalog-empty');
  const cards = [...document.querySelectorAll('#catalog-grid .product-card')];
  const wide = window.matchMedia('(min-width: 64rem)');

  function updateResults() {
    let visible = 0;
    for (const card of cards) {
      const sameCategory = !category.value || card.dataset.category === category.value;
      const withinPrice = !price.value || Number(card.dataset.price) <= Number(price.value);
      card.hidden = !sameCategory || !withinPrice;
      if (!card.hidden) visible += 1;
    }
    count.textContent = 'Показано ' + visible + ' из ' + cards.length;
    empty.hidden = visible > 0;
  }

  function syncFilterLayout() {
    filter.open = wide.matches || filter.contains(document.activeElement);
  }

  category.addEventListener('change', updateResults);
  price.addEventListener('change', updateResults);
  reset.addEventListener('click', () => {
    category.value = '';
    price.value = '';
    updateResults();
  });
  wide.addEventListener('change', syncFilterLayout);
  window.addEventListener('pageshow', updateResults);

  syncFilterLayout();
  filter.hidden = false;
  updateResults();
}

function setupQuickOrder() {
  const dialog = document.querySelector('#quick-order');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const orderLink = document.querySelector('#quick-order-link');
  const product = document.querySelector('#quick-product');
  let trigger;

  for (const button of document.querySelectorAll('[data-quick-order]')) {
    button.hidden = false;
    button.addEventListener('click', () => {
      trigger = button;
      product.textContent = button.dataset.productName;
      orderLink.href = button.dataset.orderUrl;
      dialog.showModal();
    });
  }

  dialog.addEventListener('close', () => trigger?.focus());
}

function selectOrderProduct() {
  const select = document.querySelector('#order-product');
  if (!select) return;

  const product = new URLSearchParams(location.search).get('product');
  if (!product) return;

  const option = [...select.options].find((item) => item.value === product || item.text === product);
  if (!option) return;

  option.selected = true;
  option.defaultSelected = true;
  const topic = document.querySelector('#order-topic');
  topic.value = 'product';
  topic.selectedOptions[0].defaultSelected = true;
}

function setupDemoForms() {
  for (const form of document.querySelectorAll('[data-demo-form]')) {
    const status = form.querySelector('.form-status');
    form.addEventListener('input', () => {
      status.textContent = '';
    });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      form.reset();
      status.textContent = form.dataset.success;
    });
    form.querySelector('[type="submit"]').disabled = false;
  }
}

setupNavigation();
setupCatalog();
setupQuickOrder();
selectOrderProduct();
setupDemoForms();
