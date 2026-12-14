const ITEMS_PER_PAGE = 6;

function createProductCard(product) {
  const card = document.createElement('article');
  card.classList.add('product-card');
  if (!product.isAvailable) {
    card.classList.add('product-card--unavailable');
  }
  card.dataset.id = String(product.id);
  card.dataset.category = product.category;
  card.dataset.price = String(product.price);

  const media = document.createElement('div');
  media.classList.add('product-card__media');

  const img = document.createElement('img');
  img.classList.add('product-card__image');
  img.src = product.image;
  img.alt = product.title;
  img.width = 800;
  img.height = 500;
  img.loading = 'lazy';
  media.append(img);

  if (product.badge) {
    const badge = document.createElement('span');
    badge.classList.add('product-card__badge');
    badge.textContent = product.badge;
    media.append(badge);
  }

  const favBtn = document.createElement('button');
  favBtn.type = 'button';
  favBtn.classList.add('favorite-toggle');
  const favActive = isFavorite(product.id);
  favBtn.classList.toggle('is-active', favActive);
  favBtn.setAttribute('aria-pressed', String(favActive));
  favBtn.setAttribute(
    'aria-label',
    favActive ? `Убрать из избранного: ${product.title}` : `Добавить в избранное: ${product.title}`
  );
  favBtn.textContent = favActive ? '★' : '☆';
  favBtn.addEventListener('click', () => {
    const active = toggleFavorite(product.id);
    favBtn.classList.toggle('is-active', active);
    favBtn.setAttribute('aria-pressed', String(active));
    favBtn.textContent = active ? '★' : '☆';
    favBtn.setAttribute(
      'aria-label',
      active ? `Убрать из избранного: ${product.title}` : `Добавить в избранное: ${product.title}`
    );
  });
  media.append(favBtn);

  const content = document.createElement('div');
  content.classList.add('product-card__content');

  const meta = document.createElement('div');
  meta.classList.add('product-card__meta');

  const category = document.createElement('p');
  category.classList.add('product-card__category');
  category.textContent = getCategoryLabel(product.category);

  const rating = document.createElement('span');
  rating.classList.add('product-card__rating');
  rating.textContent = `★ ${product.rating.toFixed(1)}`;
  meta.append(category, rating);

  const title = document.createElement('h3');
  title.classList.add('product-card__title');
  const titleLink = document.createElement('a');
  titleLink.classList.add('product-card__title-link');
  titleLink.href = `product.html?id=${product.id}`;
  titleLink.textContent = product.title;
  title.append(titleLink);

  const text = document.createElement('p');
  text.classList.add('product-card__text');
  text.textContent = product.shortDescription;

  const availability = document.createElement('p');
  availability.classList.add(
    'status-badge',
    product.isAvailable ? 'status-badge--available' : 'status-badge--unavailable'
  );
  availability.textContent = product.isAvailable ? 'В наличии' : 'Нет в наличии';

  const price = document.createElement('p');
  price.classList.add('product-card__price');
  price.textContent = formatPrice(product.price);

  const actions = document.createElement('div');
  actions.classList.add('product-card__actions');

  const addCartBtn = document.createElement('button');
  addCartBtn.type = 'button';
  addCartBtn.classList.add('button');
  addCartBtn.disabled = !product.isAvailable;
  addCartBtn.textContent = product.isAvailable ? 'В корзину' : 'Нет в наличии';
  addCartBtn.addEventListener('click', () => addToCart(product.id));

  const previewBtn = document.createElement('button');
  previewBtn.type = 'button';
  previewBtn.classList.add('button', 'button--secondary');
  previewBtn.textContent = 'Быстрый просмотр';
  previewBtn.setAttribute('aria-haspopup', 'dialog');
  previewBtn.addEventListener('click', () => openProductPreview(product.id, previewBtn));

  const detailsLink = document.createElement('a');
  detailsLink.classList.add('button', 'button--ghost');
  detailsLink.href = `product.html?id=${product.id}`;
  detailsLink.textContent = 'Подробнее';
  detailsLink.setAttribute('aria-label', `Подробнее: ${product.title}`);

  actions.append(addCartBtn, previewBtn, detailsLink);
  content.append(meta, title, text, availability, price, actions);
  card.append(media, content);

  return card;
}

function setupPopularProducts() {
  const container = document.querySelector('#popular-grid');
  if (!container) return;

  function renderPopular() {
    container.replaceChildren();
    const popularItems = products.filter((item) => item.badge === 'Хит').slice(0, 3);
    for (const item of popularItems) {
      container.append(createProductCard(item));
    }
  }

  document.addEventListener('shop:favorites-updated', renderPopular);
  renderPopular();
}

function setupCatalog() {
  const grid = document.querySelector('#catalog-grid');
  if (!grid) return;

  const filterPanel = document.querySelector('#catalog-filter');
  const searchInput = document.querySelector('#catalog-search');
  const categorySelect = document.querySelector('#filter-category');
  const priceSelect = document.querySelector('#filter-price');
  const sortSelect = document.querySelector('#catalog-sort');
  const availableCheck = document.querySelector('#filter-available');
  const favoritesCheck = document.querySelector('#filter-favorites');
  const resetBtn = document.querySelector('#filter-reset');
  const emptyResetBtn = document.querySelector('#empty-reset');
  const countEl = document.querySelector('#catalog-count');
  const emptyBlock = document.querySelector('#catalog-empty');
  const emptyDetails = document.querySelector('#catalog-empty-details');
  const paginationEl = document.querySelector('#catalog-pagination');
  const wide = window.matchMedia('(min-width: 64rem)');

  let currentPage = 1;

  const initialCategory = new URLSearchParams(window.location.search).get('category');
  if (initialCategory && categorySelect && PRODUCT_CATEGORIES[initialCategory]) {
    categorySelect.value = initialCategory;
  }

  function getFilteredProducts() {
    const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
    const category = categorySelect ? categorySelect.value : '';
    const maxPrice = priceSelect && priceSelect.value ? Number(priceSelect.value) : null;
    const onlyAvailable = availableCheck ? availableCheck.checked : false;
    const onlyFavorites = favoritesCheck ? favoritesCheck.checked : false;
    const favoriteIds = onlyFavorites ? getFavoriteIds() : [];

    return products.filter((item) => {
      const matchesQuery = !query || item.title.toLowerCase().includes(query);
      const matchesCategory = !category || item.category === category;
      const matchesPrice = maxPrice === null || item.price <= maxPrice;
      const matchesAvailable = !onlyAvailable || item.isAvailable;
      const matchesFavorites = !onlyFavorites || favoriteIds.includes(item.id);
      return (
        matchesQuery &&
        matchesCategory &&
        matchesPrice &&
        matchesAvailable &&
        matchesFavorites
      );
    });
  }

  function sortProducts(list) {
    const sortBy = sortSelect ? sortSelect.value : 'default';
    const copy = [...list];

    if (sortBy === 'price-asc') {
      return copy.sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return copy.sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'title-asc') {
      return copy.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
    }
    if (sortBy === 'title-desc') {
      return copy.sort((a, b) => b.title.localeCompare(a.title, 'ru'));
    }
    return copy;
  }

  function renderPagination(totalItems) {
    if (!paginationEl) return;
    paginationEl.replaceChildren();

    const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);
    if (totalPages <= 1) {
      paginationEl.hidden = true;
      return;
    }

    paginationEl.hidden = false;

    const prevBtn = document.createElement('button');
    prevBtn.type = 'button';
    prevBtn.classList.add('button', 'button--secondary', 'button--small');
    prevBtn.textContent = 'Назад';
    prevBtn.disabled = currentPage <= 1;
    prevBtn.addEventListener('click', () => {
      currentPage -= 1;
      renderCatalog();
    });
    paginationEl.append(prevBtn);

    for (let page = 1; page <= totalPages; page += 1) {
      const pageBtn = document.createElement('button');
      pageBtn.type = 'button';
      pageBtn.classList.add('button', 'button--small');
      if (page !== currentPage) {
        pageBtn.classList.add('button--secondary');
      } else {
        pageBtn.setAttribute('aria-current', 'page');
      }
      pageBtn.textContent = String(page);
      pageBtn.addEventListener('click', () => {
        currentPage = page;
        renderCatalog();
      });
      paginationEl.append(pageBtn);
    }

    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.classList.add('button', 'button--secondary', 'button--small');
    nextBtn.textContent = 'Вперёд';
    nextBtn.disabled = currentPage >= totalPages;
    nextBtn.addEventListener('click', () => {
      currentPage += 1;
      renderCatalog();
    });
    paginationEl.append(nextBtn);
  }

  function renderCatalog() {
    const filtered = sortProducts(getFilteredProducts());
    const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
    if (currentPage > totalPages) {
      currentPage = 1;
    }

    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const pageItems = filtered.slice(startIndex, startIndex + ITEMS_PER_PAGE);

    grid.replaceChildren();
    for (const item of pageItems) {
      grid.append(createProductCard(item));
    }

    if (countEl) {
      countEl.textContent = `Найдено ${filtered.length} из ${products.length}`;
    }

    if (emptyBlock) {
      const isEmpty = filtered.length === 0;
      emptyBlock.hidden = !isEmpty;
      if (isEmpty && emptyDetails) {
        const query = searchInput ? searchInput.value.trim() : '';
        emptyDetails.textContent = query
          ? `По запросу «${query}» и выбранным фильтрам товары не найдены.`
          : 'По выбранным фильтрам подходящих товаров не найдено.';
      }
    }

    renderPagination(filtered.length);
  }

  function resetAllFilters() {
    if (searchInput) searchInput.value = '';
    if (categorySelect) categorySelect.value = '';
    if (priceSelect) priceSelect.value = '';
    if (sortSelect) sortSelect.value = 'default';
    if (availableCheck) availableCheck.checked = false;
    if (favoritesCheck) favoritesCheck.checked = false;
    currentPage = 1;
    renderCatalog();
  }

  function handleFilterChange() {
    currentPage = 1;
    renderCatalog();
  }

  if (searchInput) searchInput.addEventListener('input', handleFilterChange);
  if (categorySelect) categorySelect.addEventListener('change', handleFilterChange);
  if (priceSelect) priceSelect.addEventListener('change', handleFilterChange);
  if (sortSelect) sortSelect.addEventListener('change', handleFilterChange);
  if (availableCheck) availableCheck.addEventListener('change', handleFilterChange);
  if (favoritesCheck) favoritesCheck.addEventListener('change', handleFilterChange);
  if (resetBtn) resetBtn.addEventListener('click', resetAllFilters);
  if (emptyResetBtn) emptyResetBtn.addEventListener('click', resetAllFilters);

  if (filterPanel) {
    function syncFilterLayout() {
      filterPanel.open = wide.matches || filterPanel.contains(document.activeElement);
    }
    wide.addEventListener('change', syncFilterLayout);
    syncFilterLayout();
  }

  document.addEventListener('shop:favorites-updated', () => {
    if (favoritesCheck && favoritesCheck.checked) {
      renderCatalog();
    }
  });

  renderCatalog();
}

function setupProductPage() {
  const root = document.querySelector('#product-detail-root');
  if (!root) return;

  const breadcrumbCurrent = document.querySelector('#product-breadcrumb-current');
  const params = new URLSearchParams(window.location.search);
  const rawId = params.get('id');
  const product = rawId ? findProductById(rawId) : products[0];

  root.replaceChildren();

  if (!product) {
    if (breadcrumbCurrent) breadcrumbCurrent.textContent = 'Товар не найден';
    document.title = 'Товар не найден | ShopProject';

    const box = document.createElement('section');
    box.classList.add('info-block', 'empty-state');

    const heading = document.createElement('h1');
    heading.textContent = 'Товар не найден';

    const text = document.createElement('p');
    text.textContent = `Товар с идентификатором «${rawId}» отсутствует в каталоге.`;

    const backLink = document.createElement('a');
    backLink.classList.add('button');
    backLink.href = 'catalog.html';
    backLink.textContent = 'Вернуться в каталог';

    box.append(heading, text, backLink);
    root.append(box);
    return;
  }

  document.title = `${product.title} | ShopProject`;
  if (breadcrumbCurrent) breadcrumbCurrent.textContent = product.title;

  const article = document.createElement('article');
  article.classList.add('product-details');

  const intro = document.createElement('div');
  intro.classList.add('product-details__intro');

  const category = document.createElement('p');
  category.classList.add('product-card__category');
  category.textContent = getCategoryLabel(product.category);

  const heading = document.createElement('h1');
  heading.textContent = product.title;

  const metaRow = document.createElement('div');
  metaRow.classList.add('product-details__meta');

  const status = document.createElement('span');
  status.classList.add(
    'status-badge',
    product.isAvailable ? 'status-badge--available' : 'status-badge--unavailable'
  );
  status.textContent = product.isAvailable ? 'В наличии' : 'Нет в наличии';

  const rating = document.createElement('span');
  rating.classList.add('product-card__rating');
  rating.textContent = `★ ${product.rating.toFixed(1)} / 5`;
  metaRow.append(status, rating);

  const desc = document.createElement('p');
  desc.classList.add('product-details__text');
  desc.textContent = product.description;

  const price = document.createElement('p');
  price.classList.add('product-details__price');
  price.textContent = formatPrice(product.price);

  const actions = document.createElement('div');
  actions.classList.add('form-actions');

  const addBtn = document.createElement('button');
  addBtn.type = 'button';
  addBtn.classList.add('button');
  addBtn.disabled = !product.isAvailable;
  addBtn.textContent = product.isAvailable ? 'Добавить в корзину' : 'Нет в наличии';
  addBtn.addEventListener('click', () => addToCart(product.id));

  const favBtn = document.createElement('button');
  favBtn.type = 'button';
  favBtn.classList.add('button', 'button--secondary');
  function syncFavButton() {
    const active = isFavorite(product.id);
    favBtn.textContent = active ? 'В избранном ★' : 'В избранное ☆';
    favBtn.setAttribute('aria-pressed', String(active));
  }
  syncFavButton();
  favBtn.addEventListener('click', () => {
    toggleFavorite(product.id);
    syncFavButton();
  });

  const orderLink = document.createElement('a');
  orderLink.classList.add('button', 'button--ghost');
  orderLink.href = `order.html?product=${product.id}`;
  orderLink.textContent = 'Оформить заявку';

  actions.append(addBtn, favBtn, orderLink);
  intro.append(category, heading, metaRow, desc, price, actions);

  const image = document.createElement('img');
  image.classList.add('product-details__image');
  image.src = product.image;
  image.alt = product.title;
  image.width = 800;
  image.height = 500;

  const specsSection = document.createElement('section');
  specsSection.classList.add('product-specs');
  specsSection.setAttribute('aria-labelledby', 'specs-title');

  const specsHeading = document.createElement('h2');
  specsHeading.id = 'specs-title';
  specsHeading.textContent = 'Характеристики';

  const tableWrapper = document.createElement('div');
  tableWrapper.classList.add('table-wrapper');

  const table = document.createElement('table');
  table.classList.add('product-table');

  const caption = document.createElement('caption');
  caption.classList.add('visually-hidden');
  caption.textContent = `Характеристики ${product.title}`;

  const tbody = document.createElement('tbody');
  for (const spec of product.specs) {
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = spec.label;
    const td = document.createElement('td');
    td.textContent = spec.value;
    tr.append(th, td);
    tbody.append(tr);
  }

  table.append(caption, tbody);
  tableWrapper.append(table);
  specsSection.append(specsHeading, tableWrapper);

  article.append(intro, image, specsSection);
  root.append(article);
}
