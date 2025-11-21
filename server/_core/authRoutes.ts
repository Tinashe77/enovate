import type { Express } from "express";
import passport from "passport";

/**
 * Register Passport OAuth routes
 */
export function registerPassportRoutes(app: Express) {
  // Google OAuth - Initiate
  app.get(
    "/auth/google",
    passport.authenticate("google", {
      scope: ["profile", "email"],
    })
  );

  // Google OAuth - Callback
  app.get(
    "/auth/google/callback",
    (req, res, next) => {
      console.log("\n[Auth Route] ======== GOOGLE CALLBACK ROUTE HIT ========");
      console.log("[Auth Route] Session ID:", req.sessionID);
      console.log("[Auth Route] Session data:", req.session);
      next();
    },
    passport.authenticate("google", {
      failureRedirect: "/login?error=google_auth_failed",
    }),
    (req, res) => {
      console.log("[Auth Route] ======== AFTER PASSPORT AUTHENTICATE ========");
      console.log("[Auth Route] req.user:", req.user);
      console.log("[Auth Route] req.isAuthenticated():", req.isAuthenticated());
      console.log("[Auth Route] Session ID:", req.sessionID);
      console.log("[Auth Route] Session:", req.session);

      if (req.user) {
        console.log("[Auth Route] ✅ User authenticated successfully:", {
          email: (req.user as any).email,
          openId: (req.user as any).openId,
        });
      } else {
        console.log("[Auth Route] ❌ No user object after authentication!");
      }

      console.log("[Auth Route] Redirecting to homepage...");
      res.redirect("/");
      console.log("[Auth Route] ======== REDIRECT SENT ========\n");
    }
  );

  // GitHub OAuth - Initiate
  app.get(
    "/auth/github",
    passport.authenticate("github", {
      scope: ["user:email"],
    })
  );

  // GitHub OAuth - Callback
  app.get(
    "/auth/github/callback",
    passport.authenticate("github", {
      failureRedirect: "/login?error=github_auth_failed",
    }),
    (req, res) => {
      // Successful authentication
      console.log("[Auth] ✅ GitHub OAuth successful for user:", req.user);
      res.redirect("/");
    }
  );

  // Logout
  app.post("/auth/logout", (req, res) => {
    req.logout((err) => {
      if (err) {
        console.error("[Auth] Logout error:", err);
        return res.status(500).json({ error: "Logout failed" });
      }
      req.session.destroy((err) => {
        if (err) {
          console.error("[Auth] Session destroy error:", err);
        }
        res.clearCookie("enovate.sid");
        res.json({ success: true });
      });
    });
  });

  // Get current user
  app.get("/auth/user", (req, res) => {
    if (req.isAuthenticated()) {
      res.json({ user: req.user });
    } else {
      res.status(401).json({ error: "Not authenticated" });
    }
  });

  console.log("[Auth] ✅ Passport OAuth routes registered");
}
