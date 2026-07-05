import { categories, getCategory, getProductsByCategory, products } from "./products.js";
import {
  addToCart,
  clearCart,
  createOrderNumber,
  formatPrice,
  getCartCount,
  getCartLines,
  getCartSummary,
  removeFromCart,
  saveOrder,
  shippingOptions,
  updateQuantity
} from "./cart.js";

document.addEventListener("DOMContentLoaded", initApp);
window.addEventListener("cart:updated", () => {
  renderCart();
  renderCheckoutSummary();
});

function initApp() {
  renderLayout();
  renderCurrentPage();
  bindGlobalEvents();
  setupContactForm();
}

function renderLayout() {
  const header = document.getElementById("site-header");
  const footer = document.getElementById("site-footer");
  const cartRoot = document.getElementById("cart-root");

  if (header) header.innerHTML = createHeaderMarkup();
  if (footer) footer.innerHTML = createFooterMarkup();
  if (cartRoot) cartRoot.innerHTML = createCartMarkup();

  renderCart();
}

function createHeaderMarkup() {
  const navItems = categories
    .map(category => `<a href="${category.href}">${category.name}</a>`)
    .join("");

  return `
    <header class="site-header">
      <a class="brand" href="index.html" aria-label="Clothes Fresh inicio">
        <img src="img/logos/Logo.png" alt="Clothes Fresh">
        <span>Clothes Fresh</span>
      </a>
      <nav class="main-nav" aria-label="Navegacion principal">
        <a href="index.html">Inicio</a>
        ${navItems}
        <a href="contacto2.html">Contacto</a>
      </nav>
      <button class="cart-trigger" type="button" data-cart-open aria-label="Abrir carrito">
        <span aria-hidden="true">🛒</span>
        <span>Carrito</span>
        <strong data-cart-count>${getCartCount()}</strong>
      </button>
    </header>
  `;
}

function createFooterMarkup() {
  return `
    <footer class="site-footer">
      <section>
        <h2>Clothes Fresh</h2>
        <p>Indumentaria urbana con compra simple y atencion cercana.</p>
      </section>
      <section>
        <h2>Ayuda</h2>
        <a href="preguntas_frecuentes.html">Preguntas frecuentes</a>
        <a href="envios_devoluciones.html">Envios y devoluciones</a>
        <a href="politica_privacidad.html">Politica de privacidad</a>
        <a href="terminos_condiciones.html">Terminos y condiciones</a>
      </section>
      <section>
        <h2>Contacto</h2>
        <a href="mailto:info@clothesfresh.com">info@clothesfresh.com</a>
        <a href="tel:+1234567890">+1234567890</a>
        <a href="contacto2.html">Formulario de contacto</a>
      </section>
    </footer>
  `;
}

function createCartMarkup() {
  return `
    <div class="cart-backdrop" data-cart-close hidden></div>
    <aside class="cart-drawer" aria-label="Carrito de compras" aria-hidden="true">
      <div class="cart-header">
        <div>
          <p class="eyebrow">Tu seleccion</p>
          <h2>Carrito</h2>
        </div>
        <button class="icon-button" type="button" data-cart-close aria-label="Cerrar carrito">×</button>
      </div>
      <div class="cart-lines" data-cart-lines></div>
      <div class="cart-summary" data-cart-summary></div>
    </aside>
  `;
}

function renderCurrentPage() {
  const page = document.body.dataset.page;

  if (page === "home") renderHomePage();
  if (page === "category") renderCategoryPage();
  if (page === "checkout") renderCheckoutPage();
}

function renderHomePage() {
  const categoryGrid = document.getElementById("category-grid");
  const featuredGrid = document.getElementById("featured-grid");

  if (categoryGrid) {
    categoryGrid.innerHTML = categories.map(createCategoryCard).join("");
  }

  if (featuredGrid) {
    featuredGrid.innerHTML = products.slice(0, 6).map(createProductCard).join("");
    bindProductCards(featuredGrid);
  }
}

function renderCategoryPage() {
  const categoryId = document.body.dataset.category;
  const category = getCategory(categoryId);
  const title = document.getElementById("category-title");
  const description = document.getElementById("category-description");
  const grid = document.getElementById("product-grid");

  if (!category || !grid) return;

  if (title) title.textContent = category.name;
  if (description) description.textContent = category.description;

  grid.innerHTML = getProductsByCategory(categoryId).map(createProductCard).join("");
  bindProductCards(grid);
}

function createCategoryCard(category) {
  return `
    <article class="category-card">
      <img src="${category.image}" alt="${category.name}" loading="lazy">
      <div>
        <h2>${category.name}</h2>
        <p>${category.description}</p>
        <a class="button button-secondary" href="${category.href}">Ver productos</a>
      </div>
    </article>
  `;
}

function createProductCard(product) {
  const sizeOptions = product.sizes.map(size => `<option value="${size}">${size}</option>`).join("");
  const colorOptions = product.colors.map(color => `<option value="${color}">${color}</option>`).join("");

  return `
    <article class="product-card">
      <img src="${product.image}" alt="${product.name}" loading="lazy">
      <div class="product-card-body">
        <div>
          <p class="eyebrow">${getCategory(product.category).name}</p>
          <h2>${product.name}</h2>
          <p>${product.description}</p>
        </div>
        <div class="price-row">
          <span class="old-price">${formatPrice(product.previousPrice)}</span>
          <strong>${formatPrice(product.price)}</strong>
        </div>
        <div class="variant-grid">
          <label>
            Talle
            <select data-size>
              ${sizeOptions}
            </select>
          </label>
          <label>
            Color
            <select data-color>
              ${colorOptions}
            </select>
          </label>
        </div>
        <p class="stock-note">${product.stock} unidades disponibles</p>
        <button class="button button-primary" type="button" data-add-to-cart="${product.id}">
          Añadir al carrito
        </button>
      </div>
    </article>
  `;
}

function bindProductCards(container) {
  container.addEventListener("click", event => {
    const button = event.target.closest("[data-add-to-cart]");
    if (!button) return;

    const card = button.closest(".product-card");
    addToCart(button.dataset.addToCart, {
      size: card.querySelector("[data-size]").value,
      color: card.querySelector("[data-color]").value
    });
    showToast("Producto agregado al carrito.");
    openCart();
  });
}

function renderCart() {
  const count = getCartCount();
  const countNode = document.querySelector("[data-cart-count]");
  const linesNode = document.querySelector("[data-cart-lines]");
  const summaryNode = document.querySelector("[data-cart-summary]");

  if (countNode) countNode.textContent = count;
  if (!linesNode || !summaryNode) return;

  const cartLines = getCartLines();

  if (cartLines.length === 0) {
    linesNode.innerHTML = `
      <div class="empty-state">
        <h3>Tu carrito esta vacio</h3>
        <p>Explora las categorias y agrega tus prendas favoritas.</p>
        <a class="button button-primary" href="index.html">Ir al catalogo</a>
      </div>
    `;
    summaryNode.innerHTML = "";
    return;
  }

  linesNode.innerHTML = cartLines.map(createCartLineMarkup).join("");
  const summary = getCartSummary("pickup");
  summaryNode.innerHTML = `
    <dl>
      <div>
        <dt>Subtotal</dt>
        <dd>${formatPrice(summary.subtotal)}</dd>
      </div>
    </dl>
    <a class="button button-primary button-full" href="checkout.html">Iniciar checkout</a>
    <button class="button button-ghost button-full" type="button" data-clear-cart>Vaciar carrito</button>
  `;
}

function createCartLineMarkup(line) {
  return `
    <article class="cart-line">
      <img src="${line.product.image}" alt="${line.product.name}">
      <div>
        <h3>${line.product.name}</h3>
        <p>${line.size} · ${line.color}</p>
        <strong>${formatPrice(line.lineTotal)}</strong>
      </div>
      <div class="quantity-control" aria-label="Cantidad de ${line.product.name}">
        <button type="button" data-quantity="${line.key}" data-value="${line.quantity - 1}">−</button>
        <span>${line.quantity}</span>
        <button type="button" data-quantity="${line.key}" data-value="${line.quantity + 1}">+</button>
      </div>
      <button class="remove-button" type="button" data-remove="${line.key}">Eliminar</button>
    </article>
  `;
}

function bindGlobalEvents() {
  document.addEventListener("click", event => {
    if (event.target.closest("[data-cart-open]")) openCart();
    if (event.target.closest("[data-cart-close]")) closeCart();

    const removeButton = event.target.closest("[data-remove]");
    if (removeButton) removeFromCart(removeButton.dataset.remove);

    const quantityButton = event.target.closest("[data-quantity]");
    if (quantityButton) updateQuantity(quantityButton.dataset.quantity, Number(quantityButton.dataset.value));

    if (event.target.closest("[data-clear-cart]")) {
      clearCart();
      showToast("Carrito vaciado.");
    }
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeCart();
  });
}

function openCart() {
  const drawer = document.querySelector(".cart-drawer");
  const backdrop = document.querySelector(".cart-backdrop");
  if (!drawer || !backdrop) return;

  drawer.setAttribute("aria-hidden", "false");
  drawer.classList.add("is-open");
  backdrop.hidden = false;
}

function closeCart() {
  const drawer = document.querySelector(".cart-drawer");
  const backdrop = document.querySelector(".cart-backdrop");
  if (!drawer || !backdrop) return;

  drawer.setAttribute("aria-hidden", "true");
  drawer.classList.remove("is-open");
  backdrop.hidden = true;
}

function renderCheckoutPage() {
  const checkoutRoot = document.getElementById("checkout-root");
  if (!checkoutRoot) return;

  checkoutRoot.innerHTML = `
    <section class="checkout-layout">
      <form class="checkout-form" id="checkoutForm" novalidate>
        <div class="section-heading compact">
          <p class="eyebrow">Pedido simulado</p>
          <h2>Datos para iniciar checkout</h2>
          <p>No se procesa ningun pago. El pedido queda guardado en este navegador.</p>
        </div>
        <div class="form-grid">
          <label>
            Nombre completo
            <input id="customerName" name="customerName" type="text" autocomplete="name" required>
            <span class="field-error" data-error-for="customerName"></span>
          </label>
          <label>
            Email
            <input id="customerEmail" name="customerEmail" type="email" autocomplete="email" required>
            <span class="field-error" data-error-for="customerEmail"></span>
          </label>
          <label>
            Telefono
            <input id="customerPhone" name="customerPhone" type="tel" autocomplete="tel" required>
            <span class="field-error" data-error-for="customerPhone"></span>
          </label>
          <label>
            Entrega
            <select id="shippingMethod" name="shippingMethod" required>
              <option value="pickup">${shippingOptions.pickup.label}</option>
              <option value="standard">${shippingOptions.standard.label}</option>
            </select>
          </label>
          <label class="full-span">
            Direccion o comentario
            <textarea id="customerNotes" name="customerNotes" rows="4" placeholder="Direccion para envio o comentario del pedido"></textarea>
          </label>
        </div>
        <button class="button button-primary" type="submit">Confirmar pedido simulado</button>
        <div class="form-status" id="checkoutStatus" aria-live="polite"></div>
      </form>
      <aside class="checkout-summary" id="checkoutSummary"></aside>
    </section>
  `;

  renderCheckoutSummary();
  setupCheckoutForm();
}

function setupCheckoutForm() {
  const form = document.getElementById("checkoutForm");
  const shippingSelect = document.getElementById("shippingMethod");
  if (!form || !shippingSelect) return;

  shippingSelect.addEventListener("change", renderCheckoutSummary);

  form.addEventListener("submit", event => {
    event.preventDefault();
    clearFieldErrors(form);

    const cartLines = getCartLines();
    if (cartLines.length === 0) {
      setCheckoutStatus("Agrega al menos un producto antes de confirmar el pedido.", "error");
      return;
    }

    if (!validateRequiredFields(form)) return;

    const shippingId = shippingSelect.value;
    const fields = form.elements;
    const order = {
      id: createOrderNumber(),
      createdAt: new Date().toISOString(),
      customer: {
        name: fields.customerName.value.trim(),
        email: fields.customerEmail.value.trim(),
        phone: fields.customerPhone.value.trim(),
        notes: fields.customerNotes.value.trim()
      },
      shipping: shippingOptions[shippingId],
      lines: cartLines,
      summary: getCartSummary(shippingId)
    };

    saveOrder(order);
    clearCart();
    form.reset();
    setCheckoutStatus(`Pedido ${order.id} confirmado en este navegador.`, "success");
  });
}

function renderCheckoutSummary() {
  const summaryNode = document.getElementById("checkoutSummary");
  if (!summaryNode) return;

  const shippingId = document.getElementById("shippingMethod")?.value || "pickup";
  const summary = getCartSummary(shippingId);
  const lines = getCartLines();

  if (lines.length === 0) {
    summaryNode.innerHTML = `
      <div class="empty-state">
        <h2>No hay productos</h2>
        <p>El checkout necesita al menos una prenda en el carrito.</p>
        <a class="button button-primary" href="index.html">Volver al catalogo</a>
      </div>
    `;
    return;
  }

  summaryNode.innerHTML = `
    <h2>Resumen</h2>
    <div class="summary-lines">
      ${lines.map(line => `
        <div>
          <span>${line.product.name} x ${line.quantity}</span>
          <strong>${formatPrice(line.lineTotal)}</strong>
        </div>
      `).join("")}
    </div>
    <dl class="totals">
      <div>
        <dt>Subtotal</dt>
        <dd>${formatPrice(summary.subtotal)}</dd>
      </div>
      <div>
        <dt>Entrega</dt>
        <dd>${formatPrice(summary.shipping)}</dd>
      </div>
      <div class="grand-total">
        <dt>Total estimado</dt>
        <dd>${formatPrice(summary.total)}</dd>
      </div>
    </dl>
  `;
}

function setupContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;

  const serviceField = form.querySelector("#servicio");
  const imageField = form.querySelector("#imagen");
  const imageHint = document.getElementById("imageHint");

  updateImageRequirement();
  serviceField.addEventListener("change", updateImageRequirement);

  form.addEventListener("submit", event => {
    clearFieldErrors(form);

    if (!validateRequiredFields(form) || !validateContactRules(form)) {
      event.preventDefault();
      return;
    }

    setContactStatus("Enviando mensaje...", "success");
  });

  function updateImageRequirement() {
    const needsImage = serviceField.value === "reclamo" || serviceField.value === "devolucion";
    imageField.required = needsImage;
    imageHint.textContent = needsImage
      ? "Adjunta una imagen para reclamos o devoluciones."
      : "Opcional. Solo hace falta para reclamos o devoluciones.";
  }
}

function validateRequiredFields(form) {
  let isValid = true;

  [...form.elements].forEach(field => {
    if (!field.required) return;
    if (field.type === "radio" && form.querySelector(`[name="${field.name}"]:checked`)) return;
    if (field.type === "file" && field.files.length > 0) return;
    if (field.type !== "radio" && field.type !== "file" && field.value.trim()) return;

    isValid = false;
    setFieldError(field, "Completa este campo.");
  });

  return isValid;
}

function validateContactRules(form) {
  const fields = form.elements;
  const email = fields.correo?.value.trim();
  const service = fields.servicio?.value;
  const image = fields.imagen;

  if (email && !email.includes("@")) {
    setFieldError(fields.correo, "Ingresa un correo valido.");
    return false;
  }

  if ((service === "reclamo" || service === "devolucion") && image.files.length === 0) {
    setFieldError(image, "Adjunta una imagen para este tipo de consulta.");
    return false;
  }

  return true;
}

function setFieldError(field, message) {
  const errorNode = document.querySelector(`[data-error-for="${field.id}"]`);
  if (!errorNode) return;

  field.setAttribute("aria-invalid", "true");
  errorNode.textContent = message;
}

function clearFieldErrors(form) {
  [...form.querySelectorAll("[aria-invalid='true']")].forEach(field => {
    field.removeAttribute("aria-invalid");
  });

  [...form.querySelectorAll(".field-error")].forEach(error => {
    error.textContent = "";
  });
}

function setCheckoutStatus(message, tone) {
  const status = document.getElementById("checkoutStatus");
  if (!status) return;

  status.textContent = message;
  status.dataset.tone = tone;
}

function setContactStatus(message, tone) {
  const status = document.getElementById("contactStatus");
  if (!status) return;

  status.textContent = message;
  status.dataset.tone = tone;
}

function showToast(message) {
  const region = document.getElementById("toast-region");
  if (!region) return;

  region.textContent = message;
  region.classList.add("is-visible");

  window.setTimeout(() => {
    region.classList.remove("is-visible");
  }, 2400);
}
