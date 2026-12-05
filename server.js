const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Helper: Generates crisp, guaranteed-to-load custom tech product artwork
function makeProductArt(emoji, color1, color2) {
  const svg = `<svg xmlns="http://w3.org" width="400" height="260" viewBox="0 0 400 260">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${color1}"/>
        <stop offset="100%" stop-color="${color2}"/>
      </linearGradient>
    </defs>
    <rect width="400" height="260" fill="url(#g)"/>
    <circle cx="200" cy="130" r="72" fill="rgba(255,255,255,0.12)"/>
    <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-size="78">${emoji}</text>
  </svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

// Scalable Product Catalog
const products = [
  {
    id: 1,
    name: "Wireless ANC Earbuds",
    category: "Audio",
    price: 1499,
    oldPrice: 2499,
    rating: 4.6,
    image: makeProductArt("🎧", "#312e81", "#4f46e5")
  },
  {
    id: 2,
    name: "Mechanical Gaming Keyboard",
    category: "Accessories",
    price: 2899,
    oldPrice: 3999,
    rating: 4.8,
    image: makeProductArt("⌨️", "#1e1b4b", "#0891b2")
  },
  {
    id: 3,
    name: "Smart Fitness Watch",
    category: "Wearables",
    price: 2199,
    oldPrice: 3499,
    rating: 4.5,
    image: makeProductArt("⌚", "#064e3b", "#059669")
  },
  {
    id: 4,
    name: "Ergonomic Laptop Stand",
    category: "Accessories",
    price: 799,
    oldPrice: 1299,
    rating: 4.4,
    image: makeProductArt("💻", "#1e293b", "#475569")
  },
  {
    id: 5,
    name: "USB-C Fast Charger 65W",
    category: "Power",
    price: 1299,
    oldPrice: 1999,
    rating: 4.7,
    image: makeProductArt("🔌", "#7c2d12", "#ea580c")
  },
  {
    id: 6,
    name: "Portable Bluetooth Speaker",
    category: "Audio",
    price: 1899,
    oldPrice: 2799,
    rating: 4.5,
    image: makeProductArt("🔊", "#4c1d95", "#7c3aed")
  },
  {
    id: 7,
    name: "Wireless Ergonomic Mouse",
    category: "Accessories",
    price: 899,
    oldPrice: 1499,
    rating: 4.4,
    image: makeProductArt("🖱️", "#0f172a", "#0284c7")
  },
  {
    id: 8,
    name: "10000mAh Slim Power Bank",
    category: "Power",
    price: 1199,
    oldPrice: 1899,
    rating: 4.6,
    image: makeProductArt("🔋", "#14532d", "#16a34a")
  }
];

const users = [];
const orders = [];

// 1. Get all products
app.get("/api/products", (req, res) => {
  res.json(products);
});

// 2. Register user
app.post("/api/register", (req, res) => {
  const { name, email, password, address } = req.body;
  if (users.find((u) => u.email === email)) {
    return res.status(400).json({ message: "Email already registered!" });
  }
  const newUser = { name, email, password, address: address || "Coimbatore, Tamil Nadu" };
  users.push(newUser);
  res.json({ message: "Registration successful!", user: newUser });
});

// 3. Login user
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;
  const user = users.find((u) => u.email === email && u.password === password);
  if (!user) {
    return res.status(401).json({ message: "Invalid email or password!" });
  }
  res.json({ message: "Login successful!", user });
});

// 4. Update user profile
app.put("/api/profile", (req, res) => {
  const { email, name, address } = req.body;
  const user = users.find((u) => u.email === email);
  if (user) {
    user.name = name;
    user.address = address;
    return res.json({ message: "Profile updated!", user });
  }
  res.json({ message: "Profile saved!", user: { email, name, address } });
});

// 5. Place new order
app.post("/api/orders", (req, res) => {
  const { email, items, total } = req.body;
  const newOrder = {
    orderId: "ORD-" + Math.floor(100000 + Math.random() * 900000),
    email,
    items,
    total,
    date: new Date().toLocaleDateString("en-IN"),
    status: "Confirmed & Packed"
  };
  orders.unshift(newOrder);
  res.json({ message: "Order placed successfully!", order: newOrder });
});

// 6. Get user orders
app.get("/api/orders/:email", (req, res) => {
  const userOrders = orders.filter((o) => o.email === req.params.email);
  res.json(userOrders);
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log("E-Commerce Backend API running on port " + PORT);
});
