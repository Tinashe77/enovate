import { randomBytes } from "crypto";
import { eq, and, gt, lt } from "drizzle-orm";
import { getDb } from "./db";
import { magicLinkTokens, InsertMagicLinkToken } from "../drizzle/schema";
import { sendEmail } from "./email";

/**
 * Generate a secure random token for magic link
 */
function generateToken(): string {
  return randomBytes(32).toString("hex");
}

/**
 * Create a magic link token and send email
 */
export async function createMagicLink(email: string): Promise<{ success: boolean; error?: string }> {
  const db = await getDb();
  if (!db) {
    return { success: false, error: "Database not available" };
  }

  try {
    // Generate token
    const token = generateToken();
    
    // Set expiry to 15 minutes from now
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

    // Store token in database
    const tokenData: InsertMagicLinkToken = {
      email,
      token,
      expiresAt,
      used: false,
    };

    await db.insert(magicLinkTokens).values(tokenData);

    // Create magic link URL
    const baseUrl = process.env.VITE_FRONTEND_URL || "https://enovate-expo.manus.space";
    const magicLinkUrl = `${baseUrl}/auth/verify?token=${token}`;

    // Send email with magic link
    const emailSent = await sendEmail({
      to: email,
      subject: "Your E-novate Expo Login Link",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2B3E50;">Welcome to E-novate Expo 2025!</h2>
          <p>Click the button below to securely log in to your account. This link will expire in 15 minutes.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${magicLinkUrl}" 
               style="background-color: #D64545; color: white; padding: 14px 28px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
              Log In to E-novate Expo
            </a>
          </div>
          <p style="color: #666; font-size: 14px;">
            Or copy and paste this link into your browser:<br/>
            <a href="${magicLinkUrl}" style="color: #2B3E50;">${magicLinkUrl}</a>
          </p>
          <p style="color: #999; font-size: 12px; margin-top: 30px;">
            If you didn't request this login link, you can safely ignore this email.
          </p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;"/>
          <p style="color: #999; font-size: 12px;">
            E-novate Expo 2025 | December 8-10, 2025 | Harare, Zimbabwe
          </p>
        </div>
      `,
      text: `Welcome to E-novate Expo 2025!\n\nClick this link to log in: ${magicLinkUrl}\n\nThis link will expire in 15 minutes.\n\nIf you didn't request this login link, you can safely ignore this email.`,
    });

    if (!emailSent) {
      return { success: false, error: "Failed to send email" };
    }

    return { success: true };
  } catch (error) {
    console.error("[MagicLink] Error creating magic link:", error);
    return { success: false, error: "Failed to create magic link" };
  }
}

/**
 * Verify and consume a magic link token
 */
export async function verifyMagicLink(token: string): Promise<{ valid: boolean; email?: string; error?: string }> {
  const db = await getDb();
  if (!db) {
    return { valid: false, error: "Database not available" };
  }

  try {
    // Find the token
    const result = await db
      .select()
      .from(magicLinkTokens)
      .where(
        and(
          eq(magicLinkTokens.token, token),
          eq(magicLinkTokens.used, false),
          gt(magicLinkTokens.expiresAt, new Date())
        )
      )
      .limit(1);

    if (result.length === 0) {
      return { valid: false, error: "Invalid or expired token" };
    }

    const tokenRecord = result[0];

    // Mark token as used
    await db
      .update(magicLinkTokens)
      .set({
        used: true,
        usedAt: new Date(),
      })
      .where(eq(magicLinkTokens.id, tokenRecord.id));

    return { valid: true, email: tokenRecord.email };
  } catch (error) {
    console.error("[MagicLink] Error verifying magic link:", error);
    return { valid: false, error: "Failed to verify token" };
  }
}

/**
 * Clean up expired tokens (can be run periodically)
 */
export async function cleanupExpiredTokens(): Promise<void> {
  const db = await getDb();
  if (!db) return;

  try {
    await db
      .delete(magicLinkTokens)
      .where(lt(magicLinkTokens.expiresAt, new Date()));
  } catch (error) {
    console.error("[MagicLink] Error cleaning up expired tokens:", error);
  }
}
