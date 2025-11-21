import { randomBytes } from "crypto";
import { eq, and, gt, lt } from "drizzle-orm";
import { getDb } from "./db";
import { emailVerificationTokens, users } from "../drizzle/schema";
import { sendEmail } from "./email";

/**
 * Generate a verification token for an email address
 */
export async function generateVerificationToken(email: string): Promise<string> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  // Generate random token
  const token = randomBytes(32).toString("hex");
  
  // Token expires in 24 hours
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + 24);

  // Delete any existing tokens for this email
  await db.delete(emailVerificationTokens).where(eq(emailVerificationTokens.email, email));

  // Insert new token
  await db.insert(emailVerificationTokens).values({
    email,
    token,
    expiresAt,
  });

  return token;
}

/**
 * Verify an email using a token
 */
export async function verifyEmailToken(token: string): Promise<{ success: boolean; email?: string; error?: string }> {
  const db = await getDb();
  if (!db) return { success: false, error: "Database not available" };

  // Find the token
  const result = await db
    .select()
    .from(emailVerificationTokens)
    .where(
      and(
        eq(emailVerificationTokens.token, token),
        gt(emailVerificationTokens.expiresAt, new Date())
      )
    )
    .limit(1);

  if (result.length === 0) {
    return { success: false, error: "Invalid or expired verification token" };
  }

  const verificationToken = result[0];

  // Mark email as verified in users table
  await db
    .update(users)
    .set({ emailVerified: true })
    .where(eq(users.email, verificationToken.email));

  // Delete the used token
  await db.delete(emailVerificationTokens).where(eq(emailVerificationTokens.id, verificationToken.id));

  return { success: true, email: verificationToken.email };
}

/**
 * Send verification email
 */
export async function sendVerificationEmail(email: string, name: string): Promise<boolean> {
  const token = await generateVerificationToken(email);
  
  // In production, use actual domain
  const verificationUrl = `${process.env.FRONTEND_URL || "http://localhost:3000"}/verify-email?token=${token}`;

  const emailContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #2B3E50;">Welcome to E-novate Expo 2025!</h2>
      <p>Hi ${name},</p>
      <p>Thank you for registering for E-novate Expo 2025. Please verify your email address to complete your registration.</p>
      <div style="margin: 30px 0;">
        <a href="${verificationUrl}" style="background-color: #D64545; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
          Verify Email Address
        </a>
      </div>
      <p style="color: #666; font-size: 14px;">
        Or copy and paste this link into your browser:<br>
        <a href="${verificationUrl}">${verificationUrl}</a>
      </p>
      <p style="color: #666; font-size: 14px;">
        This link will expire in 24 hours.
      </p>
      <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
      <p style="color: #999; font-size: 12px;">
        If you didn't register for E-novate Expo, please ignore this email.
      </p>
    </div>
  `;

  return await sendEmail({
    to: email,
    subject: "Verify your email for E-novate Expo 2025",
    html: emailContent,
  });
}

/**
 * Clean up expired verification tokens
 */
export async function cleanupExpiredTokens(): Promise<void> {
  const db = await getDb();
  if (!db) return;

  await db
    .delete(emailVerificationTokens)
    .where(lt(emailVerificationTokens.expiresAt, new Date()));
}
