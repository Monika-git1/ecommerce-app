const port = 4000;
const express = require("express");
const app = express();
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const multer = require("multer");
const path = require("path");
const cors = require("cors");

app.use(express.json());
app.use(cors());

const JWT_SECRET = process.env.JWT_SECRET || "secret_ecom";

// ─── Database Connection ───────────────────────────────────────────────────────
mongoose
  .connect(
    "mongodb+srv://monika_10_03:Rajesh%23%40123@cluster0.dzjyjxe.mongodb.net/ecommerce-app?retryWrites=true&w=majority"
  )
  .then(() => console.log("✅ MongoDB connected successfully"))
  .catch((err) => console.error("❌ MongoDB connection error:", err.message));

// ─── Root ──────────────────────────────────────────────────────────────────────
app.get("/", (req, res) => {
  res.send("Express App is Running");
});

// ─── Image Upload ──────────────────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: "./upload/images",
  filename: (req, file, cb) => {
    cb(null, `${file.fieldname}_${Date.now()}${path.extname(file.originalname)}`);
  },
});

const upload = multer({ storage });

app.use("/images", express.static("upload/images"));

app.post("/upload", upload.single("product"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: "No file uploaded" });
  }
  res.json({
    success: true,
    image_url: `http://localhost:${port}/images/${req.file.filename}`,
  });
});

// ─── Product Schema ────────────────────────────────────────────────────────────
const productSchema = new mongoose.Schema({
  id:        { type: Number, required: true, unique: true },
  name:      { type: String, required: true },
  image:     { type: String, required: true },
  category:  { type: String, required: true },
  new_price: { type: Number, required: true },
  old_price: { type: Number, required: true },
  date:      { type: Date, default: Date.now },
  available: { type: Boolean, default: true },
});

const Product = mongoose.model("Product", productSchema);

// ─── Add Product ───────────────────────────────────────────────────────────────
app.post("/addproduct", async (req, res) => {
  const { name, image, category, new_price, old_price } = req.body;

  if (!name || !image || !category || new_price == null || old_price == null) {
    return res.status(400).json({ success: false, message: "All fields are required" });
  }

  try {
    const lastProduct = await Product.findOne().sort({ id: -1 });
    const id = lastProduct ? lastProduct.id + 1 : 1;

    const product = new Product({ id, name, image, category, new_price, old_price });
    await product.save();
    console.log("Saved:", product.name);

    res.json({ success: true, name: product.name });
  } catch (error) {
    console.error("Error saving product:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── Remove Product ────────────────────────────────────────────────────────────
app.post("/removeproduct", async (req, res) => {
  const { id } = req.body;

  if (!id) {
    return res.status(400).json({ success: false, message: "Product ID is required" });
  }

  try {
    const deleted = await Product.findOneAndDelete({ id });
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }
    console.log("Product removed:", deleted.name);
    res.json({ success: true, name: deleted.name });
  } catch (error) {
    console.error("Error removing product:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── Get All Products ──────────────────────────────────────────────────────────
app.get("/allproducts", async (req, res) => {
  try {
    const products = await Product.find({});
    console.log("All products fetched");
    res.json(products);
  } catch (error) {
    console.error("Error fetching products:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── New Collections ───────────────────────────────────────────────────────────
app.get('/newcollections', async (req, res) => {
  try {
    const products = await Product.find({}).sort({ date: -1 }).limit(8);
    console.log('NewCollection Fetched');
    res.json(products);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

//creating Endpoint for popular in women

app.get('/popularinwomen',async (req,res)=>{
  let products = await Product.find({category:"women"})
  let popular_in_women = products.slice(0,4);
  console.log("Popular in Women Fetched");
  res.send(popular_in_women);
})

// ─── User Schema ───────────────────────────────────────────────────────────────
const userSchema = new mongoose.Schema({
  name:     { type: String },
  email:    { type: String, unique: true },
  password: { type: String },
  cartData: { type: Object },
  date:     { type: Date, default: Date.now },
});

const Users = mongoose.model("Users", userSchema);

// ─── Signup ────────────────────────────────────────────────────────────────────
app.post("/signup", async (req, res) => {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({ success: false, errors: "All fields are required" });
  }

  try {
    const existing = await Users.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, errors: "User already exists with this email" });
    }

    const cart = {};
    for (let i = 0; i < 300; i++) cart[i] = 0;

    const user = new Users({ name: username, email, password, cartData: cart });
    await user.save();

    const token = jwt.sign({ id: user._id }, JWT_SECRET);
    res.json({ success: true, token });
  } catch (error) {
    console.error("Signup error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── Login ─────────────────────────────────────────────────────────────────────
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, errors: "Email and password are required" });
  }

  try {
    const user = await Users.findOne({ email });
    if (!user) {
      return res.status(400).json({ success: false, errors: "Wrong email address" });
    }

    if (password !== user.password) {
      return res.status(400).json({ success: false, errors: "Wrong password" });
    }

    const token = jwt.sign({ id: user._id }, JWT_SECRET);
    res.json({ success: true, token });
  } catch (error) {
    console.error("Login error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── Auth Middleware ───────────────────────────────────────────────────────────
const fetchUser = (req, res, next) => {
  const token = req.header("auth-token");
  if (!token) {
    return res.status(401).json({ errors: "Please authenticate using a valid token" });
  }
  try {
    const data = jwt.verify(token, JWT_SECRET);
    req.user = data;
    next();
  } catch {
    res.status(401).json({ errors: "Please authenticate using a valid token" });
  }
};

// ─── Add to Cart ───────────────────────────────────────────────────────────────
app.post("/addtocart", fetchUser, async (req, res) => {
  const { itemId } = req.body;

  if (itemId == null) {
    return res.status(400).json({ success: false, message: "itemId is required" });
  }

  try {
    const userData = await Users.findById(req.user.id);
    userData.cartData[itemId] = (userData.cartData[itemId] || 0) + 1;
    userData.markModified("cartData");
    await userData.save();

    res.json({ success: true, message: "Added to cart" });
  } catch (error) {
    console.error("Add to cart error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── Remove from Cart ──────────────────────────────────────────────────────────
app.post("/removefromcart", fetchUser, async (req, res) => {
  const { itemId } = req.body;

  if (itemId == null) {
    return res.status(400).json({ success: false, message: "itemId is required" });
  }

  try {
    const userData = await Users.findById(req.user.id);
    if (userData.cartData[itemId] > 0) {
      userData.cartData[itemId] -= 1;
    }
    userData.markModified("cartData");
    await userData.save();

    res.json({ success: true, message: "Removed from cart" });
  } catch (error) {
    console.error("Remove from cart error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── Get Cart ──────────────────────────────────────────────────────────────────
app.post("/getcart", fetchUser, async (req, res) => {
  try {
    const userData = await Users.findById(req.user.id);
    res.json(userData.cartData);
  } catch (error) {
    console.error("Get cart error:", error.message);
    res.status(500).json({ success: false, message: error.message });
  }
});

// ─── Start Server ──────────────────────────────────────────────────────────────
app.listen(port, (error) => {
  if (!error) {
    console.log("Server running on port " + port);
  } else {
    console.log("Error: " + error);
  }
});