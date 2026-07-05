import { getProduct } from "./products.js";

const CART_KEY = "clothesfresh.cart.v1";
const ORDER_KEY = "clothesfresh.orders.v1";

export const shippingOptions = {
  pickup: {
    id: "pickup",
    label: "Retiro",
    price: 0
  },
  standard: {
    id: "standard",
    label: "Envio estandar",
    price: 2500
  }
};

export function getCart() {
  try {
    const storedCart = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(storedCart) ? storedCart : [];
  } catch (error) {
    return [];
  }
}

export function saveCart(cartItems) {
  localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
  window.dispatchEvent(new CustomEvent("cart:updated"));
}

export function addToCart(productId, variant) {
  const product = getProduct(productId);
  if (!product) return;

  const normalizedVariant = {
    size: variant.size || product.sizes[0],
    color: variant.color || product.colors[0]
  };
  const key = buildCartKey(productId, normalizedVariant);
  const cartItems = getCart();
  const existingItem = cartItems.find(item => item.key === key);

  if (existingItem) {
    existingItem.quantity += 1;
    saveCart(cartItems);
    return;
  }

  saveCart([
    ...cartItems,
    {
      key,
      productId,
      size: normalizedVariant.size,
      color: normalizedVariant.color,
      quantity: 1
    }
  ]);
}

export function updateQuantity(key, quantity) {
  const safeQuantity = Number(quantity);

  if (!Number.isInteger(safeQuantity) || safeQuantity < 1) {
    removeFromCart(key);
    return;
  }

  const cartItems = getCart().map(item => {
    if (item.key !== key) return item;
    return { ...item, quantity: safeQuantity };
  });

  saveCart(cartItems);
}

export function removeFromCart(key) {
  saveCart(getCart().filter(item => item.key !== key));
}

export function clearCart() {
  saveCart([]);
}

export function getCartLines() {
  return getCart()
    .map(item => {
      const product = getProduct(item.productId);
      if (!product) return null;

      return {
        ...item,
        product,
        lineTotal: product.price * item.quantity
      };
    })
    .filter(Boolean);
}

export function getCartCount() {
  return getCart().reduce((total, item) => total + item.quantity, 0);
}

export function getCartSummary(shippingId = "pickup") {
  const subtotal = getCartLines().reduce((total, line) => total + line.lineTotal, 0);
  const shipping = shippingOptions[shippingId] || shippingOptions.pickup;
  const shippingCost = subtotal > 0 ? shipping.price : 0;

  return {
    subtotal,
    shipping: shippingCost,
    total: subtotal + shippingCost
  };
}

export function saveOrder(order) {
  const orders = getOrders();
  localStorage.setItem(ORDER_KEY, JSON.stringify([order, ...orders]));
}

export function getOrders() {
  try {
    const storedOrders = JSON.parse(localStorage.getItem(ORDER_KEY));
    return Array.isArray(storedOrders) ? storedOrders : [];
  } catch (error) {
    return [];
  }
}

export function createOrderNumber() {
  return `CF-${Date.now().toString().slice(-6)}`;
}

export function formatPrice(value) {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0
  }).format(value);
}

function buildCartKey(productId, variant) {
  return `${productId}::${variant.size}::${variant.color}`;
}
