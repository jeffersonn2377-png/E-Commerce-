const API_BASE = ["https://", "e-commerce-rjy7", "about:sanitized"].join("");
let products = [];
let cart = JSON.parse(localStorage.getItem("tk_cart")) || [];
let currentUser = JSON.parse(localStorage.getItem("tk_user")) || null;

function showToast(msg) {
  const existing = document.querySelector(".toast");
  if (existing) existing.remove();

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerText = msg;
  document.body.appendChild(toast);

  setTimeout(() => toast.remove(), 2800);
}

window.onload = async function () {
  if (currentUser) {
    enterApp();
  }
};

function switchAuthTab(mode) {
  document.getElementById("tabLogin").classList.toggle("active", mode === "login");
  document.getElementById("tabRegister").classList.toggle("active", mode === "register");
  document.getElementById("loginForm").classList.toggle("hidden", mode !== "login");
  document.getElementById("registerForm").classList.toggle("hidden", mode !== "register");
}

async function handleRegister(e) {
  e.preventDefault();
  const payload = {
    name: document.getElementById("regName").value.trim(),
    email: document.getElementById("regEmail").value.trim(),
    password: document.getElementById("regPassword").value,
    address: document.getElementById("regAddress").value.trim()
  };

  try {
    const res = await fetch(API_BASE + "/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) return showToast("⚠️ " + data.message);

    showToast("✓ Account created! Please sign in.");
    switchAuthTab("login");
  } catch (err) {
    showToast("⚠️ Backend offline! Start node server.js first.");
  }
}

async function handleLogin(e) {
  e.preventDefault();
  const payload = {
    email: document.getElementById("loginEmail").value.trim(),
    password: document.getElementById("loginPassword").value
  };

  try {
    const res = await fetch(API_BASE + "/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) return showToast("⚠️ " + data.message);

    currentUser = data.user;
    localStorage.setItem("tk_user", JSON.stringify(currentUser));
    enterApp();
  } catch (err) {
    showToast("⚠️ Backend offline! Start node server.js first.");
  }
}

async function enterApp() {
  document.getElementById("authSection").classList.add("hidden");
  document.getElementById("appShell").classList.remove("hidden");

  document.getElementById("dashWelcome").innerText = "Welcome back, " + currentUser.name + "!";
  document.getElementById("profName").value = currentUser.name;
  document.getElementById("profEmail").value = currentUser.email;
  document.getElementById("profAddress").value = currentUser.address || "";

  await loadProducts();
  updateCartUI();
  await loadOrders();
}

function logout() {
  localStorage.removeItem("tk_user");
  currentUser = null;
  location.reload();
}

function showView(viewId) {
  document.querySelectorAll(".view-section").forEach((sec) => sec.classList.add("hidden"));
  document.getElementById(viewId).classList.remove("hidden");

  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.view === viewId);
  });
}

async function loadProducts() {
  try {
    const res = await fetch(API_BASE + "/products");
    products = await res.json();
    renderProducts();
  } catch (err) {
    showToast("⚠️ Could not load products. Check if node server.js is running.");
  }
}

function renderProducts() {
  const query = document.getElementById("searchInput").value.toLowerCase();
  const cat = document.getElementById("categoryFilter").value;
  const grid = document.getElementById("productGrid");

  const cardThemes = [
    "linear-gradient(135deg, #312e81, #4f46e5)",
    "linear-gradient(135deg, #1e1b4b, #0891b2)",
    "linear-gradient(135deg, #064e3b, #059669)",
    "linear-gradient(135deg, #1e293b, #475569)",
    "linear-gradient(135deg, #7c2d12, #ea580c)",
    "linear-gradient(135deg, #4c1d95, #7c3aed)",
    "linear-gradient(135deg, #0f172a, #0284c7)",
    "linear-gradient(135deg, #14532d, #16a34a)"
  ];
  const icons = ["🎧", "⌨️", "⌚", "💻", "🔌", "🔊", "🖱️", "🔋"];

  const filtered = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(query);
    const matchesCat = cat === "All" || p.category === cat;
    return matchesSearch && matchesCat;
  });

  grid.innerHTML = filtered
    .map((p) => {
      const oldPrice = p.oldPrice || Math.round(p.price * 1.4);
      const discount = Math.round(((oldPrice - p.price) / oldPrice) * 100);
      const bg = cardThemes[(p.id - 1) % cardThemes.length];
      const icon = icons[(p.id - 1) % icons.length];

      return `
      <div class="product-card">
        <div>
          <div class="img-wrapper" style="background:${bg}; height:175px; border-radius:12px; display:flex; align-items:center; justify-content:center;">
            <span style="font-size:68px; filter: drop-shadow(0 8px 16px rgba(0,0,0,0.35));">${icon}</span>
            <span class="discount-tag">SAVE ${discount}%</span>
          </div>
          <span class="badge">${p.category}</span>
          <h3>${p.name}</h3>
          <p style="color:var(--muted); font-size:13px; margin-top:4px;">⭐ ${p.rating} / 5.0</p>
        </div>
        <div>
          <div class="price-row">
            <span>₹${p.price}</span>
            <span class="old-price">₹${oldPrice}</span>
          </div>
          <button class="primary-btn" onclick="addToCart(${p.id})">Add to Cart</button>
        </div>
      </div>
    `;
    })
    .join("");
}

function addToCart(productId) {
  const item = products.find((p) => p.id === productId);
  if (!item) return;
  const existing = cart.find((c) => c.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...item, qty: 1 });
  }
  saveCart();
  showToast("🛒 " + item.name + " added to cart");
}

function changeQty(productId, delta) {
  const idx = cart.findIndex((c) => c.id === productId);
  if (idx === -1) return;
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  saveCart();
}

function saveCart() {
  localStorage.setItem("tk_cart", JSON.stringify(cart));
  updateCartUI();
}

function updateCartUI() {
  const totalCount = cart.reduce((sum, i) => sum + i.qty, 0);
  const totalPrice = cart.reduce((sum, i) => sum + i.price * i.qty, 0);

  document.getElementById("cartCount").innerText = totalCount;
  document.getElementById("kpiCart").innerText = totalCount;

  const container = document.getElementById("cartContainer");
  if (cart.length === 0) {
    container.innerHTML = "<p style='margin-top:16px; color:var(--muted);'>Your cart is empty. Go to Products to add items!</p>";
    return;
  }

  container.innerHTML =
    cart
      .map(
        (item) => `
      <div class="cart-item">
        <div style="display:flex; align-items:center; gap:14px;">
          <div style="width:52px; height:52px; border-radius:10px; background:rgba(99,102,241,0.2); display:flex; align-items:center; justify-content:center; font-size:26px;">🛍️</div>
          <div>
            <h4>${item.name}</h4>
            <p style="color:var(--muted); font-size:13px;">₹${item.price} each</p>
          </div>
        </div>
        <div class="qty-controls">
          <button onclick="changeQty(${item.id}, -1)">-</button>
          <strong>${item.qty}</strong>
          <button onclick="changeQty(${item.id}, 1)">+</button>
        </div>
      </div>
    `
      )
      .join("") +
    `
    <div class="cart-item" style="border-color: rgba(99, 102, 241, 0.45);">
      <div>
        <h3>Total Payable: ₹${totalPrice}</h3>
        <p style="font-size:13px; color:var(--muted);">Delivering to: ${currentUser.address}</p>
      </div>
      <button class="primary-btn" style="width:auto;" onclick="placeOrder(${totalPrice})">Place Order →</button>
    </div>
  `;
}

async function placeOrder(total) {
  const res = await fetch(API_BASE + "/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: currentUser.email, items: cart, total })
  });
  const data = await res.json();

  cart = [];
  saveCart();
  await loadOrders();
  showToast("🎉 Order Placed! ID: " + data.order.orderId);
  showView("ordersView");
}

async function loadOrders() {
  try {
    const res = await fetch(API_BASE + "/orders/" + encodeURIComponent(currentUser.email));
    const userOrders = await res.json();

    document.getElementById("kpiOrders").innerText = userOrders.length;
    const spent = userOrders.reduce((sum, o) => sum + o.total, 0);
    document.getElementById("kpiSpent").innerText = "₹" + spent;

    const list = document.getElementById("ordersList");
    if (userOrders.length === 0) {
      list.innerHTML = "<p style='margin-top:16px; color:var(--muted);'>No orders placed yet.</p>";
      return;
    }

    list.innerHTML = userOrders
      .map(
        (o) => `
        <div class="order-card">
          <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px;">
            <strong>Order #${o.orderId}</strong>
            <span class="badge">${o.status}</span>
          </div>
          <p style="color:var(--muted); font-size:13px; margin:6px 0;">Date: ${o.date} | Total: <strong style="color:var(--text);">₹${o.total}</strong></p>
          <p style="font-size:14px;">Items: ${o.items.map((i) => i.name + " (x" + i.qty + ")").join(", ")}</p>
          <div class="order-tracker">
            <span class="track-step done">✓ Order Confirmed</span>
            <span class="track-step done">✓ Packed at Hub</span>
            <span class="track-step">🚚 Out for Delivery</span>
          </div>
        </div>
      `
      )
      .join("");
  } catch (err) {
    showToast("⚠️ Could not load orders. Check if node server.js is running.");
  }
}