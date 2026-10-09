import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import compression from "compression";
import rateLimit from "express-rate-limit";
import { config } from "dotenv";

// Import routes
import routes from "./routes/index.ts";
import { errorHandler } from "./utils/error-handler.ts";

// Load environment variables
config();

// Initialize Express app
const app = express();

// Global variables
const PORT = process.env.PORT || 4000;
const NODE_ENV = process.env.NODE_ENV || "development";
const API_VERSION = process.env.API_VERSION || "v1";

app.set("trust proxy", 1);

// Rate limiting configuration
//
// Was a single global limiter at 100 req/15min in production, applied
// to EVERY request with no path scoping — genuinely tight for a real
// multi-user storefront (one product page load alone can fire 10+
// requests: product data, images, wishlist, cart, category tree,
// related products), and especially punishing for users sharing a
// carrier-grade NAT IP (common on mobile data), whose combined traffic
// gets lumped into one bucket. That's the likely cause of the
// "occasional" 429s — not one abusive client, but ordinary multi-user
// traffic exceeding a limit sized for a single user.
//
// Split into two tiers instead: a generous general limit (protects
// against real abuse/scraping without throttling normal browsing), and
// a separate, stricter limiter applied ONLY to auth routes below (where
// brute-force protection genuinely matters — login/register attempts,
// not product browsing).
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === "production" ? 600 : 2000,
  message: {
    success: false,
    error: "Too many requests from this IP, please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Scoped narrowly — /auth (customer or admin login/register/password
// endpoints, wherever those live under the API version prefix), not
// applied globally. Tighter window/count since this is specifically
// about slowing down credential-guessing, not general traffic.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === "production" ? 20 : 200,
  message: {
    success: false,
    error: "Too many attempts, please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Order lookups are matched on order number + phone. Order numbers are small
// sequential integers, so throttle hard to stop anyone cycling through them.
const trackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: process.env.NODE_ENV === "production" ? 10 : 200,
  message: {
    success: false,
    message: "Too many lookups. Please try again in a few minutes.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});


// Global middleware
app.use(helmet()); // Security headers

console.log(
  `Allowed origins: ${process.env.ALLOWED_ORIGINS || "http://localhost:5173"}`,
);
console.log(`Allowed origins: ${process.env.ALLOWED_ORIGINS}`);
console.log(`Application Name: ${process.env.APP_NAME}`);
app.use(
  cors({
    origin: [
      "https://whizzkitchen.com",
      "https://admin.whizzkitchen.com",
      "http://localhost:5173",
      "http://localhost:5174",
      "http://localhost:3000",
      "http://localhost:3001",
      "https://whizzkitchen.vercel.app",
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
   allowedHeaders: ["Content-Type", "Authorization", "X-Guest-Token"],
    exposedHeaders: ["X-Guest-Token"],
  }),
);
// app.use(
//   cors({
//     origin: process.env.ALLOWED_ORIGINS?.split(",") || [
//       "http://localhost:5174",
//     ],
//     credentials: true,
//   }),
// );

// app.use(
//   cors({
//     origin: "*", // allow all origins
//     credentials: true, // still allows Authorization header
//   }),
// );

// Handle preflight requests
// app.options("*", cors());
app.use(compression()); // Compress responses
app.use(morgan(NODE_ENV === "production" ? "combined" : "dev")); // Logging
// FIXED — was app.use(limiter) applied to literally every request
// (including /health, /api/status, static uploads). Now only the
// versioned API surface goes through the general limiter, and /auth
// specifically gets the stricter one on top — applied further down,
// right where routes mount, not here globally.
app.use(express.json({ limit: "10mb" })); // Parse JSON bodies
app.use(express.urlencoded({ extended: true, limit: "10mb" })); // Parse URL-encoded bodies

// Health check endpoint — no rate limit; monitoring/uptime checks
// shouldn't compete with real traffic for the same bucket.
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Server is running healthy!",
    timestamp: new Date().toISOString(),
    environment: NODE_ENV,
    version: process.env.npm_package_version || "1.0.0",
  });
});

// API status endpoint
app.get("/api/status", (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      status: "operational",
      message: "Car Dealer CRM API is running",
      version: API_VERSION,
      environment: NODE_ENV,
      timestamp: new Date().toISOString(),
    },
  });
});

// API routes — general limiter applied here, scoped to just the real
// API surface (not health checks/root/static files above).
// authLimiter is layered on top for /auth specifically; express-
// rate-limit runs both middlewares per matching request, so an auth
// route counts against both buckets, general routes only against the
// general one.
app.use(
  [
    `/api/${API_VERSION}/customers/auth/login`,
    `/api/${API_VERSION}/customers/auth/register`,
    `/api/${API_VERSION}/customers/auth/request-password-reset`,
    `/api/${API_VERSION}/customers/auth/reset-password`,
    `/api/${API_VERSION}/admin/auth/login`,
    `/api/${API_VERSION}/admin/auth/request-password-reset`,
    `/api/${API_VERSION}/admin/auth/reset-password`,
  ],
  authLimiter,
);

const reviewLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: process.env.NODE_ENV === "production" ? 5 : 200,
  message: {
    success: false,
    message: "You've posted several reviews recently. Please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(`/api/${API_VERSION}/orders/track`, trackLimiter);
app.post(`/api/${API_VERSION}/reviews`, reviewLimiter);
app.use(`/api/${API_VERSION}`, generalLimiter, routes);

// Serve uploaded files in development
if (NODE_ENV === "development") {
  app.use("/uploads", express.static("uploads"));
}

// Root endpoint
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to Whizz Kitchen API",
    version: API_VERSION,
    endpoints: {
      auth: `/api/${API_VERSION}/auth`,
      users: `/api/${API_VERSION}/users`,
    },
  });
});

// Error handling middleware (should be last)
// app.use(notFoundHandler);
// ─── 404 Handler ──────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

app.use(errorHandler);

// Graceful shutdown function
async function gracefulShutdown(signal: string) {
  console.log(`\nReceived ${signal}. Starting graceful shutdown...`);

  try {
    // Close Prisma connection

    console.log("Database connections closed.");

    // Close server
    server.close(() => {
      console.log("HTTP server closed.");
      process.exit(0);
    });

    // Force close after 10 seconds
    setTimeout(() => {
      console.error("Forced shutdown after timeout.");
      process.exit(1);
    }, 10000);
  } catch (error) {
    console.error("Error during shutdown:", error);
    process.exit(1);
  }
}

// Start server
const server = app.listen(PORT, () => {
  console.log(`
    🧑🏾‍🍳 Whizz Kitchen API Server Started!
    
    Environment: ${NODE_ENV}
    Server URL: http://localhost:${PORT}
    API Version: ${API_VERSION}
    Health Check: http://localhost:${PORT}/health
    API Status: http://localhost:${PORT}/api/status
    
    Available Endpoints:
    - Auth: http://localhost:${PORT}/api/${API_VERSION}/auth
    - Properties: http://localhost:${PORT}/api/${API_VERSION}/properties
    - Leads: http://localhost:${PORT}/api/${API_VERSION}/leads
    - Users: http://localhost:${PORT}/api/${API_VERSION}/users
    
    Press Ctrl+C to stop the server.
  `);
});

// Handle graceful shutdown
process.on("SIGINT", () => gracefulShutdown("SIGINT"));
process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));

// Handle uncaught exceptions
process.on("uncaughtException", (error) => {
  console.error("Uncaught Exception:", error);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
  process.exit(1);
});

export default app;
