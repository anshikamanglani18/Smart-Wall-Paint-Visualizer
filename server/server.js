
const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const dns = require("dns");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

// DNS CONFIGURATION
dns.setServers(["8.8.8.8", "1.1.1.1"]);

// LOAD ENVIRONMENT VARIABLES
dotenv.config();

// IMPORT ROUTES
const authRoutes = require("./routes/authRoutes");
const projectRoutes = require("./routes/projectRoutes");
const adminRoutes = require("./routes/adminRoutes");
const patternRoutes = require("./routes/patternRoutes");

// INITIALIZE EXPRESS
const app = express();
const PORT = process.env.PORT || 5000;

// TRUST RENDER PROXY
app.set("trust proxy", 1);

// SECURITY HEADERS
app.use(helmet());

// CORS CONFIGURATION
const allowedOrigins = [
  "http://localhost:4200",
  "https://smart-wall-paint-visualizer-hazel.vercel.app",
  process.env.CLIENT_URL
].filter(Boolean);

console.log("Allowed CORS origins:", allowedOrigins);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.error("Blocked CORS origin:", origin);
      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true
  })
);

// REQUEST SIZE LIMIT
app.use(express.json({ limit: "15mb" }));

// GENERAL API RATE LIMIT
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later."
  }
});

app.use("/api/", apiLimiter);

// HOME ROUTE
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "ColorNest API is running"
  });
});

// HEALTH CHECK
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Server is working"
  });
});

// API ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/patterns", patternRoutes);

// 404 ROUTE
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  });
});

// ERROR HANDLER
app.use((error, req, res, next) => {
  console.error("Server error:", error.message);

  if (res.headersSent) {
    return next(error);
  }

  res.status(error.status || 500).json({
    success: false,
    message:
      error.message === "Not allowed by CORS"
        ? "Origin not allowed"
        : "Internal server error"
  });
});

// CONNECT DATABASE AND START SERVER
async function startServer() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing");
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing");
    }

    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 15000
    });

    console.log("MongoDB connected successfully");

    app.listen(PORT, () => {
      console.log(`ColorNest server running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
}

startServer();
