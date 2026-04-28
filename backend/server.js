const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const rateLimit = require("express-rate-limit");
const connectDB = require("./config/db");
const { connectCloudinary } = require("./config/cloudinary");
const errorHandler = require("./middleware/errorHandler");

dotenv.config();

// Connect to MongoDB and Cloudinary
connectDB();
connectCloudinary();

const app = express();

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  message: { success: false, message: "Too many requests, please try again later" },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { success: false, message: "Too many auth attempts, please try again later" },
});

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
  credentials: true,
}));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/api", limiter);

// Routes
app.use("/api/auth", authLimiter, require("./routes/auth"));
app.use("/api/files", require("./routes/files"));
app.use("/api/share", require("./routes/share"));

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "CloudShare API is running 🚀",
    storage: "Cloudinary (Free 25GB)",
    timestamp: new Date(),
  });
});

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

// Error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 CloudShare server running on port ${PORT}`);
  console.log(`☁️  Storage: Cloudinary (Free 25GB)`);
});

module.exports = app;