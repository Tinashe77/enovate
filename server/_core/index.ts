import "dotenv/config";
import express from "express";
import { createServer } from "http";
import net from "net";
import session from "express-session";
import passport from "passport";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import { registerOAuthRoutes } from "./oauth";
import { configurePassport } from "./passport";
import { registerPassportRoutes } from "./authRoutes";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));

  // Request logging for OAuth routes
  app.use((req, res, next) => {
    const isOAuthRoute = req.path.startsWith('/auth/');
    if (isOAuthRoute) {
      console.log(`\n[Request] ${req.method} ${req.path}`);
    }
    next();
  });

  // Session middleware (required by Passport)
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "your-secret-key-change-this",
      resave: false,
      saveUninitialized: true, // Changed to true for development
      name: "enovate.sid", // Custom session cookie name
      cookie: {
        secure: false, // Set to false for HTTP in development
        httpOnly: true,
        sameSite: 'lax', // Allow cross-site cookies
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
      },
    })
  );

  // Log session creation for OAuth routes
  app.use((req, res, next) => {
    const isOAuthRoute = req.path.startsWith('/auth/');
    if (isOAuthRoute) {
      console.log("[Session] Session ID:", req.sessionID);
      console.log("[Session] Session exists:", !!req.session);
      console.log("[Session] Cookies:", req.headers.cookie);
    }
    next();
  });

  // Initialize Passport
  configurePassport();
  app.use(passport.initialize());
  app.use(passport.session());

  // Passport OAuth routes (/auth/google, /auth/github, etc.)
  registerPassportRoutes(app);

  // Legacy OAuth callback under /api/oauth/callback (keep for backward compatibility)
  registerOAuthRoutes(app);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}

startServer().catch(console.error);
