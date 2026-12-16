// STYLEAURA WEBSITE INTERACTIONS
// Search, filters, inventory, cart, product details, reviews and budget builder.

let cart = JSON.parse(localStorage.getItem("styleAuraCart") || "{}");
let cartVariants = JSON.parse(localStorage.getItem("styleAuraCartVariants") || "{}");
let orderHistory = JSON.parse(localStorage.getItem("styleAuraOrders") || "[]");
let customProductImages = JSON.parse(localStorage.getItem("styleAuraProductImages") || "{}");
function productImage(product) { return customProductImages[product.id] || product.image || "images/image-placeholder.svg"; }
function saveProductImages() { localStorage.setItem("styleAuraProductImages", JSON.stringify(customProductImages)); }
function saveCart() {
  localStorage.setItem("styleAuraCart", JSON.stringify(cart));
  localStorage.setItem("styleAuraCartVariants", JSON.stringify(cartVariants));
}
function saveOrders() { localStorage.setItem("styleAuraOrders", JSON.stringify(orderHistory)); }
let activeProductId = null;
let activeSize = "";
let activeColor = "";
const $ = id => document.getElementById(id);
const peso = amount => "₱" + Number(amount).toLocaleString("en-PH");
const escapeHTML = value => String(value).replace(/[&<>"']/g, ch => ({
  "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
}[ch]));

function stockStatus(stock) {
  if (stock <= 0) return { label: "Out of Stock", css: "out-of-stock" };
  if (stock <= 3) return { label: `Low Stock · ${stock} left`, css: "low-stock" };
  return { label: `In Stock · ${stock} available`, css: "in-stock" };
}

function getVisibleProducts() {
  const query = $("searchInput").value.trim().toLowerCase();
  const gender = $("genderFilter").value;
  const category = $("categoryFilter").value;
  let list = products.filter(p =>
    (p.name + " " + p.category + " " + p.gender).toLowerCase().includes(query) &&
    (gender === "All" || p.gender === gender) &&
    (category === "All" || p.category === category)
  );
  const sort = $("sortFilter").value;
  if (sort === "low") list.sort((a,b) => a.price - b.price);
  if (sort === "high") list.sort((a,b) => b.price - a.price);
  return list;
}

function renderProducts() {
  if (!$("productList")) return;
  const list = getVisibleProducts();
  $("itemCount").textContent = `${list.length} ${list.length === 1 ? "style" : "styles"}`;
  $("productList").innerHTML = list.length ? list.map(p => {
    const status = stockStatus(p.stock);
    return `<article class="product-card" tabindex="0" role="button" aria-label="View details for ${escapeHTML(p.name)}" onclick="openProductDetails(${p.id})" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();openProductDetails(${p.id})}">
      <div class="product-photo">
        <img src="${escapeHTML(productImage(p))}" alt="${escapeHTML(p.name)}" loading="lazy" onerror="this.onerror=null;this.src='images/image-placeholder.svg'">
        <span class="gender-label">${escapeHTML(p.gender)}</span>
      </div>
      <div class="product-info">
        <h3>${escapeHTML(p.name)}</h3>
        <p class="category-text">${escapeHTML(p.category)} · Click for details</p>
        <p class="product-price">${peso(p.price)}</p>
        <span class="stock ${status.css}">${status.label}</span>
        <button class="add-button" onclick="event.stopPropagation();addToCart(${p.id})" ${p.stock === 0 ? "disabled" : ""}>
          ${p.stock === 0 ? "Out of Stock" : "Quick Add"}
        </button>
        <span class="view-details">View sizes, colors & reviews</span>
      </div>
    </article>`;
  }).join("") : `<p class="empty-state">No matching styles found. Try another filter.</p>`;
}

function openProductDetails(id) {
  const p = products.find(item => item.id === id);
  if (!p) return;
  const info = productDetails[id];
  activeProductId = id;
  activeSize = info.sizes[0];
  activeColor = info.colors[0];
  const status = stockStatus(p.stock);
  $("productModalContent").innerHTML = `
    <div class="detail-layout">
      <img class="detail-image" src="${escapeHTML(productImage(p))}" alt="${escapeHTML(p.name)}" onerror="this.onerror=null;this.src='images/image-placeholder.svg'">
      <div class="detail-copy">
        <span class="detail-kicker">${escapeHTML(p.category)} · ${escapeHTML(p.gender)}</span>
        <h2 id="modalProductName">${escapeHTML(p.name)}</h2>
        <p class="detail-price">${peso(p.price)}</p>
        <p class="detail-description">${escapeHTML(info.description)}</p>
        <p class="detail-stock ${status.css}">${status.label}</p>
        <div class="detail-field"><label>Choose size</label><div class="option-list" id="sizeOptions">
          ${info.sizes.map((s,i) => `<button type="button" class="option-button ${i===0?"selected":""}" data-option-type="size" data-option-value="${escapeHTML(s)}" aria-pressed="${i===0}">${escapeHTML(s)}</button>`).join("")}
        </div></div>
        <div class="detail-field"><label>Choose color</label><div class="option-list" id="colorOptions">
          ${info.colors.map((c,i) => `<button type="button" class="option-button ${i===0?"selected":""}" data-option-type="color" data-option-value="${escapeHTML(c)}" aria-pressed="${i===0}">${escapeHTML(c)}</button>`).join("")}
        </div></div>
        <button class="detail-add" type="button" id="addSelectedProductButton" ${p.stock===0?"disabled":""}>${p.stock===0?"Out of Stock":"Add selected option to Bag"}</button>
        <div class="image-upload-box"><label for="productImageUpload">Change product image</label><input id="productImageUpload" type="file" accept="image/*"><small>Choose a photo from your device. It is saved in this browser on this device.</small></div>
      </div>
    </div>
    <section class="detail-extra">
      <h3>Customer feedback</h3>
      <p class="review-summary" id="reviewSummary"></p>
      <div id="reviewList"></div>
      <form class="review-form" id="reviewForm">
        <strong style="font-size:12px">Leave feedback</strong>
        <p class="review-note">Demo feedback is saved only while this page stays open. Please leave honest feedback if this is a real class demo.</p>
        <label for="reviewRating">Your rating</label>
        <select id="reviewRating" required><option value="5">★★★★★ — Excellent</option><option value="4">★★★★ — Good</option><option value="3">★★★ — Okay</option><option value="2">★★ — Could be better</option><option value="1">★ — Poor</option></select>
        <label for="reviewComment">Your comment</label>
        <textarea id="reviewComment" maxlength="300" placeholder="Share your thoughts about this item..." required></textarea>
        <button type="submit">Submit feedback</button>
      </form>
    </section>`;
  renderReviews(id);
  updateColorPreview(activeColor);
  $("productModal").classList.add("open");
  $("productModal").setAttribute("aria-hidden","false");
  document.body.style.overflow = "hidden";
  $("reviewForm").addEventListener("submit", submitReview);
  $("addSelectedProductButton").addEventListener("click", addSelectedProductToCart);
  $("productModalContent").querySelectorAll("[data-option-type]").forEach(button => button.addEventListener("click", () => selectProductOption(button.dataset.optionType, button.dataset.optionValue)));
  $("productImageUpload").addEventListener("change", handleProductImageUpload);
}
function colorPreviewFilter(color) {
  const key = String(color || "").toLowerCase();
  // Visual preview presets. These filters update the product preview when a
  // shopper selects a color; exact color photography can be added per SKU later.
  const presets = {
    black: "grayscale(1) brightness(.38) contrast(1.25)",
    white: "grayscale(1) brightness(1.65) contrast(.72)",
    navy: "grayscale(.35) sepia(.35) hue-rotate(175deg) saturate(1.45)",
    stone: "grayscale(.45) sepia(.55) saturate(.55) brightness(1.12)",
    beige: "grayscale(.4) sepia(.65) saturate(.65) brightness(1.12)",
    ivory: "grayscale(.25) sepia(.22) brightness(1.28)",
    cream: "grayscale(.25) sepia(.3) brightness(1.22)",
    red: "grayscale(.3) sepia(.8) hue-rotate(315deg) saturate(1.8)",
    burgundy: "grayscale(.25) sepia(.8) hue-rotate(300deg) saturate(1.5) brightness(.78)",
    pink: "grayscale(.2) sepia(.5) hue-rotate(285deg) saturate(1.35) brightness(1.12)",
    "baby pink": "grayscale(.2) sepia(.5) hue-rotate(285deg) saturate(1.35) brightness(1.12)",
    sage: "grayscale(.35) sepia(.5) hue-rotate(55deg) saturate(.8)",
    "sage green": "grayscale(.35) sepia(.5) hue-rotate(55deg) saturate(.8)",
    green: "grayscale(.25) sepia(.6) hue-rotate(55deg) saturate(1.25)",
    olive: "grayscale(.3) sepia(.65) hue-rotate(35deg) saturate(.9)",
    blue: "grayscale(.3) sepia(.25) hue-rotate(165deg) saturate(1.45)",
    "light blue": "grayscale(.3) sepia(.2) hue-rotate(165deg) saturate(1.25) brightness(1.12)",
    "sky blue": "grayscale(.3) sepia(.2) hue-rotate(165deg) saturate(1.25) brightness(1.12)",
    gray: "grayscale(1) brightness(.85)",
    grey: "grayscale(1) brightness(.85)",
    mocha: "grayscale(.35) sepia(.65) saturate(.8) brightness(.85)",
    brown: "grayscale(.3) sepia(.8) saturate(.9)",
    navy: "grayscale(.35) sepia(.35) hue-rotate(175deg) saturate(1.45)"
  };
  return presets[key] || "saturate(1.15) hue-rotate(8deg)";
}

function updateColorPreview(color) {
  const image = $("productModalContent")?.querySelector(".detail-image");
  if (!image) return;
  image.style.filter = colorPreviewFilter(color);
  image.setAttribute("data-selected-color", color);
  image.setAttribute("title", "Color preview: " + color);
}

function selectProductOption(type, value) {
  if (type === "size") activeSize = value;
  if (type === "color") {
    activeColor = value;
    updateColorPreview(value);
  }
  const container = $(type === "size" ? "sizeOptions" : "colorOptions");
  [...container.querySelectorAll("button")].forEach(button => {
    const selected = button.dataset.optionValue === value;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}
function handleProductImageUpload(event) {
  const file = event.target.files && event.target.files[0];
  if (!file || !activeProductId) return;
  if (!file.type.startsWith("image/")) { alert("Please choose an image file."); return; }
  if (file.size > 4 * 1024 * 1024) { alert("Please choose an image smaller than 4 MB."); event.target.value = ""; return; }
  const reader = new FileReader();
  reader.onload = () => {
    customProductImages[activeProductId] = reader.result;
    try { saveProductImages(); }
    catch (error) { delete customProductImages[activeProductId]; alert("This image is too large for browser storage. Please choose a smaller image."); return; }
    const product = products.find(item => item.id === activeProductId);
    const preview = $("productModalContent").querySelector(".detail-image");
    if (preview) preview.src = reader.result;
    renderProducts();
    renderCart();
    alert("Product image updated in this browser.");
  };
  reader.readAsDataURL(file);
}
function closeProductDetails() {
  $("productModal").classList.remove("open");
  $("productModal").setAttribute("aria-hidden","true");
  document.body.style.overflow = "";
  activeProductId = null;
}
function addSelectedProductToCart() {
  if (!activeProductId) return;
  addToCart(activeProductId, {size:activeSize, color:activeColor});
  closeProductDetails();
}
function renderReviews(id) {
  const reviews = productDetails[id].reviews;
  const average = reviews.reduce((sum,r)=>sum+r.rating,0) / (reviews.length || 1);
  $("reviewSummary").textContent = `${average.toFixed(1)} out of 5 · ${reviews.length} sample/demo review${reviews.length===1?"":"s"}`;
  $("reviewList").innerHTML = reviews.map(r => `<article class="review-card">
    <strong>${escapeHTML(r.name)}</strong>
    <div class="review-stars" aria-label="${r.rating} out of 5 stars">${"★".repeat(r.rating)}${"☆".repeat(5-r.rating)}</div>
    <p>${escapeHTML(r.comment)}</p>
  </article>`).join("");
}
function submitReview(event) {
  event.preventDefault();
  if (!activeProductId) return;
  const comment = $("reviewComment").value.trim();
  if (!comment) return;
  productDetails[activeProductId].reviews.unshift({
    name:"Website Visitor", rating:Number($("reviewRating").value), comment
  });
  $("reviewComment").value = "";
  renderReviews(activeProductId);
}

function addToCart(id, variant = null) {
  const p = products.find(item => item.id === id);
  const inBag = cart[id] || 0;
  if (!p || p.stock <= inBag) {
    alert("You have reached the available stock for this item.");
    return;
  }
  cart[id] = inBag + 1;
  if (variant) cartVariants[id] = variant;
  else if (!cartVariants[id]) {
    const info = productDetails[id];
    cartVariants[id] = {size:info.sizes[0], color:info.colors[0]};
  }
  saveCart();
  renderCart();
}
function changeQuantity(id, amount) {
  const p = products.find(item => item.id === id);
  const next = (cart[id] || 0) + amount;
  if (!p || next > p.stock) {
    alert("There are not enough pieces left in stock.");
    return;
  }
  if (next <= 0) { delete cart[id]; delete cartVariants[id]; }
  else cart[id] = next;
  saveCart();
  renderCart();
}
function removeItem(id) {
  delete cart[id]; delete cartVariants[id];
  saveCart();
  renderCart();
}
function renderCart() {
  const entries = Object.entries(cart);
  const count = entries.reduce((sum, [,qty]) => sum + qty, 0);
  const total = entries.reduce((sum, [id,qty]) => sum + products.find(p => p.id === Number(id)).price * qty, 0);
  if ($("cartCount")) $("cartCount").textContent = count;
  if ($("bottomCartCount")) $("bottomCartCount").textContent = count;
  if ($("cartTotal")) $("cartTotal").textContent = peso(total);
  if ($("checkoutButton")) $("checkoutButton").disabled = entries.length === 0;
  if (!$("cartItems")) return;
  $("cartItems").innerHTML = entries.length ? entries.map(([id,qty]) => {
    const p = products.find(item => item.id === Number(id));
    const variant = cartVariants[id] || {};
    return `<div class="cart-row">
      <img src="${escapeHTML(productImage(p))}" alt="${escapeHTML(p.name)}" onerror="this.onerror=null;this.src='images/image-placeholder.svg'">
      <div><strong>${escapeHTML(p.name)}</strong><p>${peso(p.price)} each</p>
      <p>Size: ${escapeHTML(variant.size || "—")} · Color: ${escapeHTML(variant.color || "—")}</p>
      <button onclick="changeQuantity(${p.id},-1)">−</button> ${qty}
      <button onclick="changeQuantity(${p.id},1)">+</button>
      <button onclick="removeItem(${p.id})">Remove</button></div>
    </div>`;
  }).join("") : "<p class='empty-state'>Your bag is empty. Find a new favorite in the collection!</p>";
}
function openCart() { window.location.href = "cart.html"; }
function closeCart() {}

function checkout() {
  if (!Object.keys(cart).length) return;
  for (const [id, qty] of Object.entries(cart)) {
    const p = products.find(item => item.id === Number(id));
    if (!p || qty > p.stock) { alert(`Stock changed for ${p ? p.name : "an item"}. Please update your bag.`); return; }
  }
  const orderItems = Object.entries(cart).map(([id, qty]) => {
    const p = products.find(item => item.id === Number(id));
    return { productId:p.id, name:p.name, image:productImage(p), price:p.price, quantity:qty,
      size:(cartVariants[id] || {}).size || "—", color:(cartVariants[id] || {}).color || "—", rating:0, feedback:"" };
  });
  const orderTotal = orderItems.reduce((sum,item) => sum + item.price * item.quantity, 0);
  orderHistory.unshift({ id:"SA-" + Date.now().toString().slice(-8), date:new Date().toISOString(), total:orderTotal, status:"Completed (Demo)", items:orderItems });
  saveOrders();
  for (const [id, qty] of Object.entries(cart)) products.find(item => item.id === Number(id)).stock -= qty;
  cart = {}; cartVariants = {};
  saveCart();
  renderProducts(); renderCart(); closeCart(); renderBudget();
  alert("Demo order placed! You can view it and leave a rating in Order History.");
  window.location.href = "orders.html";
}

function renderOrderHistory() {
  const container = $("orderHistoryList");
  if (!container) return;
  if (!orderHistory.length) {
    container.innerHTML = '<div class="order-empty"><h3>No orders yet</h3><p>Your completed demo orders will appear here.</p><a class="main-button order-shop-link" href="shop.html">Explore the shop</a></div>';
    return;
  }
  container.innerHTML = orderHistory.map(order => `
    <article class="order-card">
      <header class="order-card-head"><div><span class="order-label">ORDER</span><h3>${escapeHTML(order.id)}</h3><small>${new Date(order.date).toLocaleString("en-PH", {dateStyle:"medium",timeStyle:"short"})}</small></div><span class="order-status">${escapeHTML(order.status)}</span></header>
      <div class="order-lines">${order.items.map((item,index) => `
        <section class="order-line">
          <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" onerror="this.onerror=null;this.src='images/image-placeholder.svg'">
          <div class="order-line-info"><strong>${escapeHTML(item.name)}</strong><p>${peso(item.price)} × ${item.quantity} · Size: ${escapeHTML(item.size)} · Color: ${escapeHTML(item.color)}</p><b>${peso(item.price*item.quantity)}</b>
          ${item.rating ? `<div class="saved-feedback"><span class="review-stars">${"★".repeat(item.rating)}${"☆".repeat(5-item.rating)}</span><p>${escapeHTML(item.feedback)}</p></div>` : `<form class="order-feedback-form" onsubmit="submitOrderFeedback(event,'${escapeHTML(order.id)}',${index})"><label>Rate this item</label><select name="rating" required><option value="5">★★★★★ — Excellent</option><option value="4">★★★★ — Good</option><option value="3">★★★ — Okay</option><option value="2">★★ — Could be better</option><option value="1">★ — Poor</option></select><label>Feedback</label><textarea name="feedback" maxlength="300" placeholder="What did you think of this item?" required></textarea><button type="submit">Save rating & feedback</button></form>`}</div>
        </section>`).join("")}</div>
      <div class="order-card-total"><span>Order total</span><strong>${peso(order.total)}</strong></div>
    </article>`).join("");
}
function submitOrderFeedback(event, orderId, itemIndex) {
  event.preventDefault();
  const form = event.currentTarget;
  const order = orderHistory.find(o => o.id === orderId);
  if (!order || !order.items[itemIndex]) return;
  const feedback = form.elements.feedback.value.trim();
  if (!feedback) return;
  order.items[itemIndex].rating = Number(form.elements.rating.value);
  order.items[itemIndex].feedback = feedback;
  saveOrders();
  renderOrderHistory();
}

function renderBudget() {
  if (!$("budgetInput")) return;
  const budget = Number($("budgetInput").value);
  if (!budget || budget <= 0) {
    $("budgetMessage").textContent = "Enter a budget greater than ₱0.";
    $("budgetList").innerHTML = "";
    return;
  }
  const available = products.filter(p => p.stock > 0 && p.price <= budget).sort((a,b) => a.price - b.price);
  const chosen = []; let total = 0; const usedCategories = new Set();
  for (const p of available) {
    if (chosen.length >= 4) break;
    if (!usedCategories.has(p.category) && total + p.price <= budget) {
      chosen.push(p); total += p.price; usedCategories.add(p.category);
    }
  }
  for (const p of available) {
    if (chosen.length >= 4) break;
    if (!chosen.includes(p) && total + p.price <= budget) { chosen.push(p); total += p.price; }
  }
  $("budgetMessage").textContent = chosen.length
    ? `${chosen.length} picks · ${peso(total)} total · ${peso(budget-total)} left in your budget.`
    : "No available items fit that budget yet. Try increasing it a little.";
  $("budgetList").innerHTML = chosen.map(p => `<div class="budget-item">
    <img src="${escapeHTML(productImage(p))}" alt="${escapeHTML(p.name)}" onerror="this.onerror=null;this.src='images/image-placeholder.svg'">
    <div><strong>${escapeHTML(p.name)}</strong><small>${peso(p.price)} · ${p.stock} left</small></div>
    <button onclick="openProductDetails(${p.id})">DETAILS</button>
  </div>`).join("");
}

// Page-aware event bindings. Each navigation destination is its own HTML page.
if ($("searchInput")) $("searchInput").addEventListener("input", renderProducts);
if ($("genderFilter")) $("genderFilter").addEventListener("change", () => {
  document.querySelectorAll(".gender-chip").forEach(b => b.classList.toggle("active", b.dataset.gender === $("genderFilter").value));
  renderProducts();
});
if ($("categoryFilter")) $("categoryFilter").addEventListener("change", renderProducts);
if ($("sortFilter")) $("sortFilter").addEventListener("change", renderProducts);
document.querySelectorAll(".gender-chip").forEach(button => button.addEventListener("click", () => {
  $("genderFilter").value = button.dataset.gender;
  document.querySelectorAll(".gender-chip").forEach(b => b.classList.toggle("active", b === button));
  renderProducts();
}));
if ($("cartButton")) $("cartButton").addEventListener("click", openCart);
if ($("bottomCartButton")) $("bottomCartButton").addEventListener("click", openCart);
if ($("closeCart")) $("closeCart").addEventListener("click", closeCart);
if ($("pageShade")) $("pageShade").addEventListener("click", closeCart);
if ($("checkoutButton")) $("checkoutButton").addEventListener("click", checkout);
if ($("budgetButton")) $("budgetButton").addEventListener("click", renderBudget);
if ($("closeProductModal")) $("closeProductModal").addEventListener("click", closeProductDetails);
if ($("productModal")) $("productModal").addEventListener("click", event => {
  if (event.target === $("productModal")) closeProductDetails();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") { closeProductDetails(); closeCart(); }
});

// Highlight the current destination in the bottom navigation.
const currentFile = location.pathname.split("/").pop() || "index.html";
const currentPage = currentFile === "shop.html" ? "shop" :
  currentFile === "budget.html" ? "budget" :
  currentFile === "cart.html" ? "cart" : currentFile === "orders.html" ? "orders" : "home";
document.querySelectorAll(".bottom-nav a").forEach(link => {
  if (link.dataset.page === currentPage) link.classList.add("active");
});

renderProducts();
renderCart();
renderBudget();
renderOrderHistory();
