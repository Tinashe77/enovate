import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { Strategy as GitHubStrategy } from "passport-github2";
import * as db from "../db";
import { ENV } from "./env";

/**
 * Configure Passport with OAuth strategies
 */
export function configurePassport() {
  // Serialize user to session
  passport.serializeUser((user: any, done) => {
    console.log("[Passport] Serializing user:", user?.openId);
    done(null, user.openId);
  });

  // Deserialize user from session
  passport.deserializeUser(async (openId: string, done) => {
    console.log("[Passport] Deserializing user:", openId);
    try {
      const user = await db.getUserByOpenId(openId);
      if (user) {
        console.log("[Passport] ✅ User found:", user.email);
        done(null, user);
      } else {
        console.log("[Passport] ❌ User not found for openId:", openId);
        done(null, false);
      }
    } catch (error) {
      console.error("[Passport] ❌ Deserialization error:", error);
      done(error, null);
    }
  });

  // Google OAuth Strategy
  if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
    passport.use(
      new GoogleStrategy(
        {
          clientID: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          callbackURL: process.env.GOOGLE_CALLBACK_URL || "http://localhost:3000/auth/google/callback",
        },
        async (accessToken, refreshToken, profile, done) => {
          console.log("\n[Google OAuth] ======== CALLBACK START ========");
          console.log("[Google OAuth] Profile received:", {
            id: profile.id,
            displayName: profile.displayName,
            emails: profile.emails,
          });

          try {
            // Get or create user
            const email = profile.emails?.[0]?.value || null;
            const name = profile.displayName || profile.username || null;

            // Use Google ID as openId
            const openId = `google_${profile.id}`;

            console.log("[Google OAuth] Creating/updating user:", {
              openId,
              name,
              email,
            });

            await db.upsertUser({
              openId,
              name,
              email,
              loginMethod: "google",
              lastSignedIn: new Date(),
            });

            console.log("[Google OAuth] ✅ User upserted successfully");

            const user = await db.getUserByOpenId(openId);

            if (user) {
              console.log("[Google OAuth] ✅ User retrieved from DB:", {
                id: user.id,
                email: user.email,
                openId: user.openId,
              });
            } else {
              console.log("[Google OAuth] ❌ User not found after upsert!");
            }

            console.log("[Google OAuth] ======== CALLBACK END ========\n");
            done(null, user);
          } catch (error) {
            console.error("[Google OAuth] ❌ ERROR in callback:", error);
            console.log("[Google OAuth] ======== CALLBACK END (ERROR) ========\n");
            done(error as Error, undefined);
          }
        }
      )
    );
    console.log("[Passport] ✅ Google OAuth strategy configured");
  } else {
    console.log("[Passport] ⚠️  Google OAuth not configured (missing credentials)");
  }

  // GitHub OAuth Strategy
  if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
    passport.use(
      new GitHubStrategy(
        {
          clientID: process.env.GITHUB_CLIENT_ID,
          clientSecret: process.env.GITHUB_CLIENT_SECRET,
          callbackURL: process.env.GITHUB_CALLBACK_URL || "http://localhost:3000/auth/github/callback",
        },
        async (accessToken: string, refreshToken: string, profile: any, done: any) => {
          try {
            // Get or create user
            const email = profile.emails?.[0]?.value || `${profile.username}@github.users.noreply.com`;
            const name = profile.displayName || profile.username || null;

            // Use GitHub ID as openId
            const openId = `github_${profile.id}`;

            await db.upsertUser({
              openId,
              name,
              email,
              loginMethod: "github",
              lastSignedIn: new Date(),
            });

            const user = await db.getUserByOpenId(openId);
            done(null, user);
          } catch (error) {
            done(error as Error, undefined);
          }
        }
      )
    );
    console.log("[Passport] ✅ GitHub OAuth strategy configured");
  } else {
    console.log("[Passport] ⚠️  GitHub OAuth not configured (missing credentials)");
  }

  return passport;
}
