const CART_STORAGE_KEY = 'shopproject_cart';
const PROMO_STORAGE_KEY = 'shopproject_promo';
const FAVORITES_STORAGE_KEY = 'shopproject_favorites';

let noticeTimerId = null;

function readStorageJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStorageJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Игнорируем ошибку, если хранилище недоступно в приватном режиме.
  }
}

function showPageNotice(message) {
  const notice = document.querySelector('#page-notice');
  if (!notice) return;

  notice.textContent = message;
  notice.hidden = false;
  notice.classList.add('is-visible');

  if (noticeTimerId) {
    window.clearTimeout(noticeTimerId);
  }
  noticeTimerId = window.setTimeout(() => {
    notice.classList.remove('is-visible');
    notice.hidden = true;
  }, 3200);
}

function getRawCart() {
  const saved = readStorageJson(CART_STORAGE_KEY, []);
  if (!Array.isArray(saved)) return [];
  return saved.filter(
    (entry) =>
      entry &&
      typeof entry.id === 'number' &&
      typeof entry.quantity === 'number' &&
      entry.quantity > 0
  );
}

function saveRawCart(items) {
  writeStorageJson(CART_STORAGE_KEY, items);
}

function getCartItems() {
  return getRawCart()
    .map((entry) => {
      const product = findProductById(entry.id);
      if (!product) return null;
      return {
        ...product,
        quantity: entry.quantity,
      };
    })
    .filter(Boolean);
}

function getCartCount() {
  return getCartItems().reduce((total, item) => total + item.quantity, 0);
}

function getCartSubtotal(items) {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function getSavedPromoCode() {
  try {
    return window.localStorage.getItem(PROMO_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

function savePromoCode(code) {
  try {
    if (code) {
      window.localStorage.setItem(PROMO_STORAGE_KEY, code);
    } else {
      window.localStorage.removeItem(PROMO_STORAGE_KEY);
    }
  } catch {
    // Хранилище может быть недоступно.
  }
}

function calculateDiscount(subtotal, promoCode) {
  const promo = PROMO_CODES[promoCode];
  if (!promo || subtotal === 0) {
    return { discount: 0, valid: false, reason: '' };
  }
  if (subtotal < promo.minTotal) {
    return {
      discount: 0,
      valid: false,
      reason: `Промокод ${promoCode} действует при заказе от ${formatPrice(promo.minTotal)}.`,
    };
  }
  if (promo.type === 'percent') {
    return {
      discount: Math.round((subtotal * promo.value) / 100),
      valid: true,
      reason: promo.description,
    };
  }
  return {
    discount: Math.min(promo.value, subtotal),
    valid: true,
    reason: promo.description,
  };
}

function getCartSummary() {
  const items = getCartItems();
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = getCartSubtotal(items);
  const promoCode = getSavedPromoCode();
  const promoResult = calculateDiscount(subtotal, promoCode);
  const finalTotal = Math.max(0, subtotal - promoResult.discount);

  return {
    items,
    totalCount,
    subtotal,
    promoCode,
    discount: promoResult.discount,
    promoValid: promoResult.valid,
    promoReason: promoResult.reason,
    finalTotal,
  };
}

function addToCart(productId) {
  const product = findProductById(productId);
  if (!product || !product.isAvailable) return false;

  const rawCart = getRawCart();
  const existing = rawCart.find((entry) => entry.id === product.id);
  if (existing) {
    existing.quantity += 1;
  } else {
    rawCart.push({ id: product.id, quantity: 1 });
  }

  saveRawCart(rawCart);
  updateHeaderCounters();
  showPageNotice(`Товар «${product.title}» добавлен в корзину.`);
  document.dispatchEvent(new CustomEvent('shop:cart-updated'));
  return true;
}

function updateCartQuantity(productId, delta) {
  const rawCart = getRawCart();
  const nextCart = [];

  for (const entry of rawCart) {
    if (entry.id !== Number(productId)) {
      nextCart.push(entry);
      continue;
    }
    const nextQty = entry.quantity + delta;
    if (nextQty > 0) {
      nextCart.push({ id: entry.id, quantity: nextQty });
    }
  }

  saveRawCart(nextCart);
  updateHeaderCounters();
  document.dispatchEvent(new CustomEvent('shop:cart-updated'));
}

function removeFromCart(productId) {
  const nextCart = getRawCart().filter((entry) => entry.id !== Number(productId));
  saveRawCart(nextCart);
  updateHeaderCounters();
  document.dispatchEvent(new CustomEvent('shop:cart-updated'));
}

function clearCart() {
  saveRawCart([]);
  savePromoCode('');
  updateHeaderCounters();
  document.dispatchEvent(new CustomEvent('shop:cart-updated'));
}

function applyPromoCode(rawInput) {
  const normalized = String(rawInput || '').trim().toUpperCase();
  if (!normalized) {
    savePromoCode('');
    return { ok: false, message: 'Введите промокод, например STUDY10 или DESK500.' };
  }
  const promo = PROMO_CODES[normalized];
  if (!promo) {
    return { ok: false, message: `Промокод «${normalized}» не найден. Доступны: STUDY10, DESK500.` };
  }
  const subtotal = getCartSubtotal(getCartItems());
  if (subtotal < promo.minTotal) {
    return {
      ok: false,
      message: `Для промокода ${normalized} нужна сумма заказа от ${formatPrice(promo.minTotal)}.`,
    };
  }

  savePromoCode(normalized);
  return { ok: true, message: `Применён промокод ${normalized}: ${promo.description}.` };
}

function getFavoriteIds() {
  const saved = readStorageJson(FAVORITES_STORAGE_KEY, []);
  if (!Array.isArray(saved)) return [];
  return saved.map(Number).filter((id) => Boolean(findProductById(id)));
}

function isFavorite(productId) {
  return getFavoriteIds().includes(Number(productId));
}

function toggleFavorite(productId) {
  const numericId = Number(productId);
  const product = findProductById(numericId);
  if (!product) return false;

  const current = getFavoriteIds();
  const exists = current.includes(numericId);
  const next = exists ? current.filter((id) => id !== numericId) : [...current, numericId];

  writeStorageJson(FAVORITES_STORAGE_KEY, next);
  updateHeaderCounters();
  showPageNotice(
    exists
      ? `Товар «${product.title}» убран из избранного.`
      : `Товар «${product.title}» добавлен в избранное.`
  );
  document.dispatchEvent(new CustomEvent('shop:favorites-updated'));
  return !exists;
}

function updateHeaderCounters() {
  const cartCount = getCartCount();
  for (const badge of document.querySelectorAll('[data-cart-count]')) {
    badge.textContent = String(cartCount);
    badge.hidden = cartCount === 0;
  }

  const favCount = getFavoriteIds().length;
  for (const badge of document.querySelectorAll('[data-favorites-count]')) {
    badge.textContent = String(favCount);
    badge.hidden = favCount === 0;
  }
}

function setupCartPage() {
  const listEl = document.querySelector('#cart-list');
  const emptyEl = document.querySelector('#cart-empty');
  const contentEl = document.querySelector('#cart-content');
  const countEl = document.querySelector('#cart-total-count');
  const subtotalEl = document.querySelector('#cart-subtotal');
  const discountRowEl = document.querySelector('#cart-discount-row');
  const discountEl = document.querySelector('#cart-discount');
  const finalEl = document.querySelector('#cart-final-total');
  const clearBtn = document.querySelector('#cart-clear');
  const promoForm = document.querySelector('#promo-form');
  const promoInput = document.querySelector('#promo-input');
  const promoResetBtn = document.querySelector('#promo-reset');
  const promoStatus = document.querySelector('#promo-status');

  if (!listEl || !emptyEl || !contentEl) return;

  function renderCart() {
    const summary = getCartSummary();
    listEl.replaceChildren();

    if (summary.items.length === 0) {
      emptyEl.hidden = false;
      contentEl.hidden = true;
      return;
    }

    emptyEl.hidden = true;
    contentEl.hidden = false;

    for (const item of summary.items) {
      const row = document.createElement('article');
      row.classList.add('cart-item');

      const img = document.createElement('img');
      img.classList.add('cart-item__image');
      img.src = item.image;
      img.alt = item.title;
      img.width = 160;
      img.height = 100;

      const info = document.createElement('div');
      info.classList.add('cart-item__info');

      const category = document.createElement('p');
      category.classList.add('product-card__category');
      category.textContent = getCategoryLabel(item.category);

      const titleLink = document.createElement('a');
      titleLink.classList.add('cart-item__title');
      titleLink.href = `product.html?id=${item.id}`;
      titleLink.textContent = item.title;

      const unitPrice = document.createElement('p');
      unitPrice.classList.add('cart-item__unit');
      unitPrice.textContent = `${formatPrice(item.price)} за шт.`;

      info.append(category, titleLink, unitPrice);

      const controls = document.createElement('div');
      controls.classList.add('cart-item__controls');

      const qtyGroup = document.createElement('div');
      qtyGroup.classList.add('qty-control');

      const minusBtn = document.createElement('button');
      minusBtn.type = 'button';
      minusBtn.classList.add('qty-control__btn');
      minusBtn.setAttribute('aria-label', `Уменьшить количество: ${item.title}`);
      minusBtn.textContent = '−';
      minusBtn.addEventListener('click', () => updateCartQuantity(item.id, -1));

      const qtyValue = document.createElement('span');
      qtyValue.classList.add('qty-control__value');
      qtyValue.textContent = String(item.quantity);

      const plusBtn = document.createElement('button');
      plusBtn.type = 'button';
      plusBtn.classList.add('qty-control__btn');
      plusBtn.setAttribute('aria-label', `Увеличить количество: ${item.title}`);
      plusBtn.textContent = '+';
      plusBtn.addEventListener('click', () => updateCartQuantity(item.id, 1));

      qtyGroup.append(minusBtn, qtyValue, plusBtn);

      const lineTotal = document.createElement('p');
      lineTotal.classList.add('cart-item__total');
      lineTotal.textContent = formatPrice(item.price * item.quantity);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.classList.add('button', 'button--secondary', 'button--small');
      removeBtn.textContent = 'Удалить';
      removeBtn.addEventListener('click', () => {
        removeFromCart(item.id);
        showPageNotice(`Товар «${item.title}» удалён из корзины.`);
      });

      controls.append(qtyGroup, lineTotal, removeBtn);
      row.append(img, info, controls);
      listEl.append(row);
    }

    countEl.textContent = `${summary.totalCount} шт.`;
    subtotalEl.textContent = formatPrice(summary.subtotal);
    finalEl.textContent = formatPrice(summary.finalTotal);

    if (summary.discount > 0) {
      discountRowEl.hidden = false;
      discountEl.textContent = `−${formatPrice(summary.discount)} (${summary.promoCode})`;
    } else {
      discountRowEl.hidden = true;
      discountEl.textContent = '';
    }

    if (promoInput && summary.promoCode && !promoInput.value) {
      promoInput.value = summary.promoCode;
    }
    if (promoResetBtn) {
      promoResetBtn.hidden = !summary.promoCode;
    }
    if (promoStatus && summary.promoCode && !summary.promoValid && summary.promoReason) {
      promoStatus.textContent = summary.promoReason;
      promoStatus.classList.add('is-error');
      promoStatus.classList.remove('is-success');
    }
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      clearCart();
      if (promoInput) promoInput.value = '';
      if (promoStatus) {
        promoStatus.textContent = '';
        promoStatus.classList.remove('is-error', 'is-success');
      }
      showPageNotice('Корзина очищена.');
    });
  }

  if (promoForm && promoInput && promoStatus) {
    promoForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const result = applyPromoCode(promoInput.value);
      promoStatus.textContent = result.message;
      promoStatus.classList.toggle('is-success', result.ok);
      promoStatus.classList.toggle('is-error', !result.ok);
      renderCart();
    });
  }

  if (promoResetBtn && promoInput && promoStatus) {
    promoResetBtn.addEventListener('click', () => {
      savePromoCode('');
      promoInput.value = '';
      promoStatus.textContent = 'Промокод снят.';
      promoStatus.classList.remove('is-error', 'is-success');
      renderCart();
    });
  }

  document.addEventListener('shop:cart-updated', renderCart);
  renderCart();
}
