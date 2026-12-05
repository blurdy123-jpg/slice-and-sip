const products = [
  { id: 1, name: "Smoky Pepperoni", category: "pizza", detail: "Tomato, mozzarella, pepperoni", price: 14.50, art: "pizza", accent: "" },
  { id: 2, name: "Garden Pesto", category: "pizza", detail: "Basil, pesto, fresh vegetables", price: 13.50, art: "pizza green", accent: "" },
  { id: 3, name: "Chocolate Cloud", category: "shake", detail: "Chocolate, cream, brownie", price: 8.50, art: "shake", accent: "" },
  { id: 4, name: "Berry Bliss", category: "shake", detail: "Strawberry, vanilla, berries", price: 8.50, art: "shake strawberry", accent: "" },
  { id: 5, name: "Citrus Splash", category: "drink", detail: "Orange, lime, sparkling soda", price: 5.50, art: "drink", accent: "" },
  { id: 6, name: "Green Zest", category: "drink", detail: "Kiwi, apple, fresh mint", price: 5.50, art: "drink green", accent: "" },
  { id: 7, name: "Matcha Dream", category: "shake", detail: "Matcha, milk, vanilla foam", price: 9.00, art: "shake matcha", accent: "" },
  { id: 8, name: "Hot Honey Pie", category: "pizza", detail: "Honey, chili, mozzarella", price: 15.50, art: "pizza", accent: "" }
];

const cart = [];
const grid = document.getElementById("productGrid");
const cartDrawer = document.getElementById("cartDrawer");
const overlay = document.getElementById("overlay");

function renderProducts(items = products) {
  grid.innerHTML = items.map(product => `
    <article class="product-card" data-category="${product.category}">
      <div class="product-art">
        <div class="mini-${product.art}"></div>
      </div>
      <div class="product-info">
        <h3>${product.name}</h3>
        <p>${product.detail}</p>
        <div class="product-bottom">
          <strong>$${product.price.toFixed(2)}</strong>
          <button class="add-btn" data-id="${product.id}" aria-label="Add ${product.name} to cart">+</button>
        </div>
      </div>
    </article>
  `).join("");
}

function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById("cartCount").textContent = count;
  const items = document.getElementById("cartItems");
  if (!cart.length) {
    items.innerHTML = '<div class="empty-cart">Your cart is waiting for something delicious.</div>';
  } else {
    items.innerHTML = cart.map(item => `
      <div class="cart-row">
        <div class="cart-thumb">${item.category === "pizza" ? "🍕" : item.category === "shake" ? "🥤" : "🍹"}</div>
        <div><h4>${item.name}</h4><small>$${item.price.toFixed(2)}</small></div>
        <div class="qty">
          <button data-action="minus" data-id="${item.id}">−</button>
          <b>${item.qty}</b>
          <button data-action="plus" data-id="${item.id}">+</button>
        </div>
      </div>
    `).join("");
  }
  const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  document.getElementById("subtotal").textContent = `$${total.toFixed(2)}`;
}

function openCart() {
  cartDrawer.classList.add("open");
  overlay.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
}
function closeCart() {
  cartDrawer.classList.remove("open");
  overlay.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
}

grid.addEventListener("click", event => {
  const button = event.target.closest(".add-btn");
  if (!button) return;
  const product = products.find(item => item.id === Number(button.dataset.id));
  const existing = cart.find(item => item.id === product.id);
  if (existing) existing.qty++;
  else cart.push({ ...product, qty: 1 });
  renderCart();
  const toast = document.getElementById("toast");
  toast.textContent = `${product.name} added`;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 1600);
});

document.getElementById("cartItems").addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const item = cart.find(row => row.id === Number(button.dataset.id));
  if (!item) return;
  if (button.dataset.action === "plus") item.qty++;
  else item.qty--;
  if (item.qty <= 0) cart.splice(cart.indexOf(item), 1);
  renderCart();
});

document.getElementById("filters").addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  document.querySelectorAll(".filters button").forEach(btn => btn.classList.remove("active"));
  button.classList.add("active");
  const filter = button.dataset.filter;
  renderProducts(filter === "all" ? products : products.filter(item => item.category === filter));
});

document.getElementById("cartBtn").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);
document.getElementById("orderBtn").addEventListener("click", () => document.getElementById("builder").scrollIntoView({ behavior: "smooth" }));

const searchPanel = document.getElementById("searchPanel");
document.getElementById("searchBtn").addEventListener("click", () => {
  searchPanel.classList.add("open");
  document.getElementById("searchInput").focus();
});
document.getElementById("closeSearch").addEventListener("click", () => searchPanel.classList.remove("open"));
document.getElementById("searchInput").addEventListener("input", event => {
  const term = event.target.value.toLowerCase();
  renderProducts(products.filter(item => `${item.name} ${item.detail} ${item.category}`.toLowerCase().includes(term)));
});

document.getElementById("checkoutBtn").addEventListener("click", () => {
  if (!cart.length) return;
  document.getElementById("toast").textContent = "Order ready — thanks!";
  document.getElementById("toast").classList.add("show");
  setTimeout(() => document.getElementById("toast").classList.remove("show"), 2200);
});

const hero = document.getElementById("heroVisual");
const pizza = document.getElementById("heroPizza");
hero.addEventListener("mousemove", event => {
  const rect = hero.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - .5;
  const y = (event.clientY - rect.top) / rect.height - .5;
  pizza.style.transform = `rotateX(${58 - y * 8}deg) rotateZ(${-11 + x * 10}deg) translateY(-5px)`;
});
hero.addEventListener("mouseleave", () => {
  pizza.style.transform = "rotateX(58deg) rotateZ(-11deg) translateY(-5px)";
});

const builderState = { size: "medium", sizePrice: 0, sauce: "tomato", toppings: new Set(["pepperoni"]) };

function updateBuilderPrice() {
  const toppingPrice = builderState.toppings.size * 1.25;
  const total = 12 + builderState.sizePrice + toppingPrice;
  document.getElementById("builderPrice").textContent = `$${total.toFixed(2)}`;
}

document.getElementById("sizeOptions").addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  document.querySelectorAll("#sizeOptions button").forEach(item => item.classList.remove("active"));
  button.classList.add("active");
  builderState.size = button.dataset.size;
  builderState.sizePrice = Number(button.dataset.price);
  const builderPizza = document.getElementById("builderPizza");
  const scale = builderState.size === "small" ? ".86" : builderState.size === "large" ? "1.08" : "1";
  builderPizza.style.transform = `rotateX(58deg) rotateZ(-10deg) scale(${scale})`;
  updateBuilderPrice();
});

document.getElementById("sauceOptions").addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  document.querySelectorAll("#sauceOptions button").forEach(item => item.classList.remove("active"));
  button.classList.add("active");
  builderState.sauce = button.dataset.sauce;
  const cheese = document.getElementById("builderCheese");
  cheese.classList.remove("pesto", "white");
  if (builderState.sauce !== "tomato") cheese.classList.add(builderState.sauce);
});

document.getElementById("toppingOptions").addEventListener("click", event => {
  const button = event.target.closest("button");
  if (!button) return;
  const topping = button.dataset.topping;
  button.classList.toggle("active");
  if (builderState.toppings.has(topping)) builderState.toppings.delete(topping);
  else builderState.toppings.add(topping);
  document.querySelectorAll(`#builderCheese [data-topping="${topping}"]`).forEach(item => {
    item.style.opacity = builderState.toppings.has(topping) ? "1" : "0";
  });
  updateBuilderPrice();
});

document.querySelectorAll("#builderCheese [data-topping]").forEach(item => {
  if (!builderState.toppings.has(item.dataset.topping)) item.style.opacity = "0";
});

document.getElementById("builder").addEventListener("mousemove", event => {
  const rect = event.currentTarget.getBoundingClientRect();
  const x = (event.clientX - rect.left) / rect.width - .5;
  const y = (event.clientY - rect.top) / rect.height - .5;
  if (window.innerWidth > 700) {
    document.getElementById("builderPizza").style.transform =
      `rotateX(${58 - y * 8}deg) rotateZ(${-10 + x * 8}deg)`;
  }
});

document.getElementById("addCustomPizza").addEventListener("click", () => {
  const toppings = [...builderState.toppings];
  const totalText = document.getElementById("builderPrice").textContent;
  cart.push({
    id: Date.now(),
    name: `Custom ${builderState.size} pizza`,
    category: "pizza",
    detail: `${builderState.sauce} sauce${toppings.length ? ` · ${toppings.join(", ")}` : ""}`,
    price: Number(totalText.replace("$", "")),
    qty: 1
  });
  renderCart();
  openCart();
});

renderProducts();
renderCart();
