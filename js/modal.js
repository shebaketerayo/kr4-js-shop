let productModalController = null;

function setupProductModal() {
  const dialog = document.querySelector('#product-modal');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  const titleEl = dialog.querySelector('#modal-title');
  const categoryEl = dialog.querySelector('#modal-category');
  const statusEl = dialog.querySelector('#modal-availability');
  const ratingEl = dialog.querySelector('#modal-rating');
  const imageEl = dialog.querySelector('#modal-image');
  const descEl = dialog.querySelector('#modal-description');
  const priceEl = dialog.querySelector('#modal-price');
  const specsListEl = dialog.querySelector('#modal-specs');
  const addBtn = dialog.querySelector('#modal-add-cart');
  const detailsLink = dialog.querySelector('#modal-details-link');
  const closeBtn = dialog.querySelector('#modal-close');

  let activeProductId = null;
  let triggerElement = null;

  function openProductModal(productId, trigger) {
    const product = findProductById(productId);
    if (!product) return;

    activeProductId = product.id;
    triggerElement = trigger || document.activeElement;

    titleEl.textContent = product.title;
    categoryEl.textContent = getCategoryLabel(product.category);
    statusEl.textContent = product.isAvailable ? 'В наличии' : 'Нет в наличии';
    statusEl.classList.toggle('status-badge--available', product.isAvailable);
    statusEl.classList.toggle('status-badge--unavailable', !product.isAvailable);
    ratingEl.textContent = `Рейтинг: ${product.rating.toFixed(1)} / 5`;

    imageEl.src = product.image;
    imageEl.alt = product.title;
    descEl.textContent = product.description;
    priceEl.textContent = formatPrice(product.price);
    detailsLink.href = `product.html?id=${product.id}`;

    specsListEl.replaceChildren();
    for (const spec of product.specs.slice(0, 4)) {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = `${spec.label}: `;
      const span = document.createElement('span');
      span.textContent = spec.value;
      li.append(strong, span);
      specsListEl.append(li);
    }

    addBtn.disabled = !product.isAvailable;
    addBtn.textContent = product.isAvailable ? 'В корзину' : 'Нет в наличии';

    dialog.showModal();
  }

  addBtn.addEventListener('click', () => {
    if (activeProductId === null) return;
    addToCart(activeProductId);
    dialog.close();
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => dialog.close());
  }

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });

  dialog.addEventListener('close', () => {
    if (triggerElement && typeof triggerElement.focus === 'function') {
      triggerElement.focus();
    }
  });

  productModalController = { open: openProductModal };
}

function openProductPreview(productId, trigger) {
  if (productModalController) {
    productModalController.open(productId, trigger);
  }
}
