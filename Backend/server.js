import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";

// IMPORT ALL YOUR ROUTES...
import userRoutes  from "./routes/userRoutes.js";
import messageRoutes  from "./routes/messageRouter.js";
import productRoutes from "./routes/productsRouter.js";
import  orderRoutes from "./routes/orderRouter.js";
import  cartRoutes from "./routes/cartRouter.js";
import registerRoutes from "./routes/loginRouter.js";
import dashboardRoutes from "./routes/dashBoardRouter.js";
import testimonialRoutes from "./routes/testimonialRouter.js";
import paymentRoutes from "./routes/paymentRouter.js";
import pdfRoutes from "./routes/pdfRouter.js";

// ✅ FIX 1: Load environment variables FIRST
dotenv.config();

const app = express();

// ✅ FIX 2: CORRECT CORS SETUP
const allowedOrigins = [
  'http://localhost:5173',      // Vite frontend (development)
  'http://127.0.0.1:5173',      // Alternative localhost
  'https://nimra-ecommerce-website-frontend.netlify.app', // ✅ REMOVED trailing slash
  // Add any other frontend URLs you use
];

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like Postman, mobile apps)
    if (!origin) return callback(null, true);
    
    // Check if origin is allowed
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    } else {
      console.log(`❌ CORS blocked: ${origin}`);
      return callback(new Error('Not allowed by CORS'), false);
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'x-auth-token'],
  exposedHeaders: ['x-auth-token']
}));

// ✅ FIX 3: Handle preflight requests properly
app.options('*', (req, res) => {
  res.header('Access-Control-Allow-Origin', req.headers.origin || '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, Accept');
  res.header('Access-Control-Allow-Credentials', 'true');
  res.sendStatus(200);
});

// Parse incoming JSON
app.use(express.json());
// Parse form data (application/x-www-form-urlencoded)
app.use(express.urlencoded({ extended: true }));
// Serve uploads folder as static
app.use("/uploads", express.static("uploads"));

// Routes
app.get("/", (req, res) => {
  res.json({ 
    message: "Backend is running!",
    allowedOrigins: allowedOrigins,
    environment: process.env.NODE_ENV || 'development'
  });
});

// Your API routes
app.use("/api/signup", userRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/login", registerRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/testimonials", testimonialRoutes);
app.use("/create-payment-intent", paymentRoutes);
app.use("/api/pdf", pdfRoutes);

// MongoDB connection with better error handling
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
})
.then(() => console.log("✅ MongoDB Connected Successfully"))
.catch(err => {
  console.error("❌ MongoDB Connection Error:", err.message);
  process.exit(1); // Exit if DB connection fails
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🌐 Allowed CORS origins:`);
  allowedOrigins.forEach(origin => console.log(`   - ${origin}`));
  console.log(`📦 Environment: ${process.env.NODE_ENV || 'development'}`);
});