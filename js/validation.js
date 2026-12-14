const ORDER_DRAFT_STORAGE_KEY = 'shopproject_order_draft';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_PATTERN = /^(?:\+7|8)[\s-]?(?:\(\d{3}\)|\d{3})[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}$/;
const NAME_PATTERN = /^[А-Яа-яЁёA-Za-z\s-]{2,60}$/;

function setFieldError(form, fieldName, message) {
  const input = form.querySelector(`[name="${fieldName}"]`);
  const errorEl = form.querySelector(`[data-error-for="${fieldName}"]`);

  if (input) {
    input.classList.toggle('is-invalid', Boolean(message));
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
  }
  if (errorEl) {
    errorEl.textContent = message || '';
  }
}

function clearAllFieldErrors(form) {
  for (const input of form.querySelectorAll('.is-invalid')) {
    input.classList.remove('is-invalid');
    input.setAttribute('aria-invalid', 'false');
  }
  for (const errorEl of form.querySelectorAll('[data-error-for]')) {
    errorEl.textContent = '';
  }
}

function validateOrderForm(form) {
  const errors = {};
  const name = form.elements.name.value.trim();
  const email = form.elements.email.value.trim();
  const phone = form.elements.phone.value.trim();
  const topic = form.elements.topic.value;
  const comment = form.elements.comment.value.trim();
  const agreement = form.elements.agreement.checked;

  if (!name) {
    errors.name = 'Введите имя.';
  } else if (name.length < 2) {
    errors.name = 'Имя должно содержать не менее 2 символов.';
  } else if (!NAME_PATTERN.test(name)) {
    errors.name = 'Имя должно содержать только буквы, пробел или дефис.';
  }

  if (!email) {
    errors.email = 'Введите e-mail.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Введите корректный e-mail, например student@example.ru.';
  }

  if (!phone) {
    errors.phone = 'Введите номер телефона.';
  } else if (!PHONE_PATTERN.test(phone)) {
    errors.phone = 'Введите телефон в формате +7 (900) 000-00-00 или 8 900 000-00-00.';
  }

  if (!topic) {
    errors.topic = 'Выберите тему заявки.';
  }

  if (comment.length > 500) {
    errors.comment = 'Комментарий не должен превышать 500 символов.';
  }

  if (!agreement) {
    errors.agreement = 'Подтвердите согласие на обработку тестовых данных.';
  }

  return errors;
}

function validateContactForm(form) {
  const errors = {};
  const name = form.elements.name.value.trim();
  const email = form.elements.email.value.trim();
  const message = form.elements.message.value.trim();

  if (!name) {
    errors.name = 'Введите имя.';
  } else if (name.length < 2) {
    errors.name = 'Имя должно содержать не менее 2 символов.';
  }

  if (!email) {
    errors.email = 'Введите e-mail.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.email = 'Введите корректный e-mail.';
  }

  if (!message) {
    errors.message = 'Введите текст сообщения.';
  } else if (message.length < 10) {
    errors.message = 'Сообщение должно быть не короче 10 символов.';
  }

  return errors;
}

function populateOrderProducts(select) {
  if (!select) return;

  select.replaceChildren();
  const placeholder = document.createElement('option');
  placeholder.value = '';
  placeholder.textContent = 'Выберите товар';
  select.append(placeholder);

  for (const item of products) {
    const option = document.createElement('option');
    option.value = String(item.id);
    option.textContent = `${item.title} (${formatPrice(item.price)})`;
    select.append(option);
  }
}

function saveOrderDraft(form) {
  const draft = {
    name: form.elements.name.value,
    email: form.elements.email.value,
    phone: form.elements.phone.value,
    date: form.elements.date ? form.elements.date.value : '',
    topic: form.elements.topic.value,
    product: form.elements.product.value,
    comment: form.elements.comment.value,
  };
  writeStorageJson(ORDER_DRAFT_STORAGE_KEY, draft);
}

function clearOrderDraft() {
  try {
    window.localStorage.removeItem(ORDER_DRAFT_STORAGE_KEY);
  } catch {
    // Хранилище может быть недоступно.
  }
}

function restoreOrderDraft(form) {
  const draft = readStorageJson(ORDER_DRAFT_STORAGE_KEY, null);
  if (!draft || typeof draft !== 'object') return;

  for (const fieldName of ['name', 'email', 'phone', 'date', 'topic', 'product', 'comment']) {
    if (form.elements[fieldName] && typeof draft[fieldName] === 'string') {
      form.elements[fieldName].value = draft[fieldName];
    }
  }
}

function applyOrderQueryParams(form) {
  const params = new URLSearchParams(window.location.search);
  const productParam = params.get('product');
  const fromCart = params.get('from') === 'cart';

  if (productParam) {
    const legacyMap = { keyboard: '1', mouse: '2', mat: '3' };
    const normalizedId = legacyMap[productParam] || productParam;
    const found = findProductById(normalizedId);
    if (found && form.elements.product) {
      form.elements.product.value = String(found.id);
      if (form.elements.topic) {
        form.elements.topic.value = 'product';
      }
    }
  }

  if (fromCart) {
    const summary = getCartSummary();
    if (summary.items.length > 0) {
      if (form.elements.topic) {
        form.elements.topic.value = 'product';
      }
      if (form.elements.product) {
        form.elements.product.value = String(summary.items[0].id);
      }
      if (form.elements.comment) {
        const lines = summary.items.map(
          (item) => `${item.title} × ${item.quantity} (${formatPrice(item.price * item.quantity)})`
        );
        const promoText =
          summary.discount > 0 ? ` Промокод ${summary.promoCode}: −${formatPrice(summary.discount)}.` : '';
        form.elements.comment.value = `Состав корзины: ${lines.join(', ')}. Итого: ${formatPrice(
          summary.finalTotal
        )}.${promoText}`;
      }
    }
  }
}

function renderOrderSuccess(container, payload) {
  container.replaceChildren();
  container.hidden = false;
  container.classList.remove('form-status--error');
  container.classList.add('form-status--success');

  const title = document.createElement('strong');
  title.textContent = `Заявка №${payload.orderNumber} подготовлена.`;

  const details = document.createElement('p');
  details.textContent = `${payload.name}, подтверждение направлено на ${payload.email} (учебная имитация без отправки на сервер).`;

  container.append(title, details);

  if (payload.productTitle) {
    const productLine = document.createElement('p');
    productLine.textContent = `Выбранный товар: ${payload.productTitle}.`;
    container.append(productLine);
  }
}

function setupOrderFormValidation() {
  const form = document.querySelector('#order-form');
  if (!form) return;

  const statusBox = form.querySelector('#order-status');
  const submitBtn = form.querySelector('[type="submit"]');
  const clearDraftBtn = document.querySelector('#clear-draft-btn');
  const productSelect = form.querySelector('#order-product');

  populateOrderProducts(productSelect);
  restoreOrderDraft(form);
  applyOrderQueryParams(form);

  if (submitBtn) {
    submitBtn.disabled = false;
  }

  function clearStatus() {
    if (!statusBox) return;
    statusBox.replaceChildren();
    statusBox.hidden = true;
    statusBox.classList.remove('form-status--error', 'form-status--success');
  }

  form.addEventListener('input', (event) => {
    const target = event.target;
    if (target && target.name) {
      setFieldError(form, target.name, '');
    }
    clearStatus();
    saveOrderDraft(form);
  });

  form.addEventListener('change', (event) => {
    const target = event.target;
    if (target && target.name) {
      setFieldError(form, target.name, '');
    }
    saveOrderDraft(form);
  });

  if (clearDraftBtn) {
    clearDraftBtn.addEventListener('click', () => {
      form.reset();
      clearAllFieldErrors(form);
      clearStatus();
      clearOrderDraft();
      showPageNotice('Форма и сохранённый черновик очищены.');
    });
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearAllFieldErrors(form);
    clearStatus();

    const errors = validateOrderForm(form);
    const errorEntries = Object.entries(errors);

    if (errorEntries.length > 0) {
      for (const [fieldName, message] of errorEntries) {
        setFieldError(form, fieldName, message);
      }

      if (statusBox) {
        statusBox.hidden = false;
        statusBox.classList.add('form-status--error');
        const msg = document.createElement('p');
        msg.textContent = `Проверьте заполнение формы: найдено ошибок — ${errorEntries.length}.`;
        statusBox.append(msg);
      }

      const firstInvalid = form.querySelector('.is-invalid');
      if (firstInvalid) {
        firstInvalid.focus();
      }
      return;
    }

    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const selectedProduct = findProductById(form.elements.product.value);
    const orderNumber = String(Math.floor(1000 + Math.random() * 9000));

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Подготовка заявки...';
    }

    window.setTimeout(() => {
      form.reset();
      clearOrderDraft();
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Отправить заявку';
      }
      if (statusBox) {
        renderOrderSuccess(statusBox, {
          orderNumber,
          name,
          email,
          productTitle: selectedProduct ? selectedProduct.title : '',
        });
      }
    }, 350);
  });
}

function setupContactFormValidation() {
  const form = document.querySelector('#contact-form');
  if (!form) return;

  const statusBox = form.querySelector('#contact-status');
  const submitBtn = form.querySelector('[type="submit"]');

  if (submitBtn) {
    submitBtn.disabled = false;
  }

  form.addEventListener('input', (event) => {
    if (event.target && event.target.name) {
      setFieldError(form, event.target.name, '');
    }
    if (statusBox) {
      statusBox.textContent = '';
      statusBox.hidden = true;
      statusBox.classList.remove('form-status--error', 'form-status--success');
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    clearAllFieldErrors(form);

    const errors = validateContactForm(form);
    const errorEntries = Object.entries(errors);

    if (errorEntries.length > 0) {
      for (const [fieldName, message] of errorEntries) {
        setFieldError(form, fieldName, message);
      }
      if (statusBox) {
        statusBox.hidden = false;
        statusBox.classList.add('form-status--error');
        statusBox.textContent = 'Исправьте выделенные поля и повторите отправку.';
      }
      const firstInvalid = form.querySelector('.is-invalid');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const senderName = form.elements.name.value.trim();
    form.reset();

    if (statusBox) {
      statusBox.hidden = false;
      statusBox.classList.remove('form-status--error');
      statusBox.classList.add('form-status--success');
      statusBox.textContent = `Спасибо, ${senderName}! Сообщение проверено (учебная имитация без отправки на сервер).`;
    }
  });
}

function setupValidation() {
  setupOrderFormValidation();
  setupContactFormValidation();
}
