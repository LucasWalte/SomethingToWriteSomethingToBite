const products = [
  { id: "journal", group: "lettering", name: "Custom Lettered Journal", description: "A hand-lettered journal cover with a name, phrase, verse, or meaningful date.", price: 28, image: "assets/images/custom-journal.svg" },
  { id: "cup", group: "lettering", name: "Personalized Cup", description: "Reusable cup or mug with custom lettering for daily coffee, tea, or gifts.", price: 24, image: "assets/images/lettered-cup.svg" },
  { id: "bundle", group: "lettering", name: "Write + Bite Gift Bundle", description: "A sweet bundle with a lettered good and a small seasonal bake.", price: 38, image: "assets/images/market-bundle.svg" },
  { id: "sourdough", group: "bakes", name: "Classic Sourdough Loaf", description: "A small-batch loaf with a crisp crust and soft, tangy crumb.", price: 12, image: "assets/images/sourdough-loaf.svg" },
  { id: "cookies", group: "bakes", name: "Cookie Box", description: "A rotating box of cozy cookies for pickup, parties, and porch visits.", price: 16, image: "assets/images/cookie-box.svg" }
];

const integrationConfig = { checkoutProvider: "placeholder", formProvider: "placeholder", inventoryProvider: "static", pickupMode: "local" };

window.StorefrontIntegrations = {
  config: integrationConfig,
  async checkout(items) {
    console.info("Connect Stripe, Shopify, Square, or Etsy here.", items);
    return { ok: false, message: "Checkout is ready for a payment integration when you choose one." };
  },
  async submitCustomOrder(order) {
    console.info("Connect Formspree, Airtable, Google Forms, or email here.", order);
    return { ok: true, message: "Request saved in this demo. Connect a form provider to send it for real." };
  }
};

const cart = [];
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

document.querySelectorAll("[data-product-grid]").forEach(function (grid) {
  const group = grid.dataset.productGrid;
  const groupProducts = products.filter(function (product) { return product.group === group; });
  grid.innerHTML = groupProducts.map(productCard).join("");
});

document.addEventListener("click", function (event) {
  const addButton = event.target.closest("[data-add-product]");
  const removeButton = event.target.closest("[data-remove-product]");
  const cartOpen = event.target.closest("[data-cart-open]");
  const cartClose = event.target.closest("[data-cart-close]");
  const checkout = event.target.closest("[data-checkout]");
  const navToggle = event.target.closest(".nav-toggle");

  if (addButton) addToCart(addButton.dataset.addProduct);
  if (removeButton) removeFromCart(removeButton.dataset.removeProduct);
  if (cartOpen) setCartOpen(true);
  if (cartClose || event.target.matches(".cart-drawer")) setCartOpen(false);
  if (checkout) handleCheckout();

  if (navToggle) {
    const nav = document.querySelector("#site-nav");
    const isOpen = nav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  }
});

document.querySelector("[data-custom-form]").addEventListener("submit", async function (event) {
  event.preventDefault();
  const form = event.currentTarget;
  const status = document.querySelector("[data-form-status]");
  const order = Object.fromEntries(new FormData(form).entries());
  const result = await window.StorefrontIntegrations.submitCustomOrder(order);
  status.textContent = result.message;
  form.reset();
});

function productCard(product) {
  return '<article class="product-card" data-commerce-id="' + product.id + '">' +
    '<img src="' + product.image + '" alt="' + product.name + '" />' +
    '<div class="product-content"><h3>' + product.name + '</h3><p>' + product.description + '</p>' +
    '<div class="price-row"><strong>' + money.format(product.price) + '</strong>' +
    '<button class="add-button" type="button" data-add-product="' + product.id + '">Add</button>' +
    '</div></div></article>';
}

function addToCart(productId) {
  const product = products.find(function (item) { return item.id === productId; });
  if (!product) return;
  cart.push(product);
  renderCart();
  setCartOpen(true);
}

function removeFromCart(index) {
  cart.splice(Number(index), 1);
  renderCart();
}

function renderCart() {
  const count = document.querySelector("[data-cart-count]");
  const items = document.querySelector("[data-cart-items]");
  const total = document.querySelector("[data-cart-total]");
  const checkoutStatus = document.querySelector("[data-checkout-status]");
  count.textContent = cart.length;
  checkoutStatus.textContent = "";
  if (!cart.length) {
    items.innerHTML = "<p>Your basket is empty, but it is very ready for something cozy.</p>";
  } else {
    items.innerHTML = cart.map(function (item, index) {
      return '<div class="cart-item"><div><p><strong>' + item.name + '</strong></p><small>' + money.format(item.price) + '</small></div>' +
        '<button class="remove-button" type="button" data-remove-product="' + index + '">Remove</button></div>';
    }).join("");
  }
  total.textContent = money.format(cart.reduce(function (sum, item) { return sum + item.price; }, 0));
}

function setCartOpen(isOpen) {
  const drawer = document.querySelector("[data-cart-drawer]");
  drawer.classList.toggle("is-open", isOpen);
  drawer.setAttribute("aria-hidden", String(!isOpen));
}

async function handleCheckout() {
  const status = document.querySelector("[data-checkout-status]");
  if (!cart.length) {
    status.textContent = "Add an item first, then checkout will have something to send.";
    return;
  }
  const result = await window.StorefrontIntegrations.checkout(cart);
  status.textContent = result.message;
}

renderCart();
