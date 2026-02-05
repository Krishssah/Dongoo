const productsDiv = document.getElementById("products");
const loader = document.getElementById("loader");
const searchInput = document.getElementById("search");
const categorySelect = document.getElementById("category");
const sortSelect = document.getElementById("sort");
const modal = document.getElementById("modal");
const cartCount = document.getElementById("cartCount");

let allProducts = [];
let cart = JSON.parse(localStorage.getItem("cart")) || [];

cartCount.innerText = cart.length;

/* =========================
   FETCH PRODUCTS
========================= */
async function loadProducts() {
  try {
    const res = await fetch("https://fakestoreapi.com/products");
    const data = await res.json();

    allProducts = data;
    loader.style.display = "none";

    loadCategories(allProducts);
    displayProducts(allProducts);
  } catch (err) {
    loader.innerText = "Failed to load products 😢";
    console.error(err);
  }
}

/* =========================
   LOAD CATEGORIES
========================= */
function loadCategories(products) {
  const categories = [...new Set(products.map(p => p.category))];

  categories.forEach(cat => {
    const option = document.createElement("option");
    option.value = cat;
    option.innerText = cat;
    categorySelect.appendChild(option);
  });
}

/* =========================
   DISPLAY PRODUCTS
========================= */
function displayProducts(products) {
  productsDiv.innerHTML = "";

  if (products.length === 0) {
    productsDiv.innerHTML = "<h3>No products found 😕</h3>";
    return;
  }

  products.forEach(product => {
    const card = document.createElement("div");
    card.className = "card";

    card.innerHTML = `
      <img src="${product.image}">
      <h3>${product.title}</h3>
      <p class="price">₹ ${product.price}</p>
    `;

    card.addEventListener("click", () => openModal(product));
    productsDiv.appendChild(card);
  });
}

/* =========================
   FILTER + SEARCH + SORT
========================= */
function applyFilters() {
  let filtered = [...allProducts];
  const query = searchInput.value.toLowerCase();

  // CATEGORY FILTER
  if (categorySelect.value !== "all") {
    filtered = filtered.filter(
      p => p.category === categorySelect.value
    );
  }

  // SEARCH (TITLE + DESCRIPTION + CATEGORY)
  if (query) {
    filtered = filtered.filter(p =>
      p.title.toLowerCase().includes(query) ||
      p.description.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query)
    );
  }

  // SORT
  if (sortSelect.value === "low") {
    filtered.sort((a, b) => a.price - b.price);
  }
  if (sortSelect.value === "high") {
    filtered.sort((a, b) => b.price - a.price);
  }

  displayProducts(filtered);
}

/* =========================
   EVENT LISTENERS
========================= */
searchInput.addEventListener("input", applyFilters);
categorySelect.addEventListener("change", applyFilters);
sortSelect.addEventListener("change", applyFilters);

/* =========================
   MODAL LOGIC
========================= */
function openModal(product) {
  modal.style.display = "block";

  document.getElementById("modalImg").src = product.image;
  document.getElementById("modalTitle").innerText = product.title;
  document.getElementById("modalDesc").innerText = product.description;
  document.getElementById("modalPrice").innerText = "₹ " + product.price;

  document.getElementById("addCartBtn").onclick = () => addToCart(product);
}

document.getElementById("close").onclick = () => {
  modal.style.display = "none";
};

window.onclick = (e) => {
  if (e.target === modal) {
    modal.style.display = "none";
  }
};

/* =========================
   CART LOGIC
========================= */
function addToCart(product) {
  cart.push(product);
  localStorage.setItem("cart", JSON.stringify(cart));
  cartCount.innerText = cart.length;
  modal.style.display = "none";
}

/* =========================
   INIT
========================= */
loadProducts();
