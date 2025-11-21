import { eq } from "drizzle-orm";
import { getDb } from "./db";
import { landingPages, InsertLandingPage } from "../drizzle/schema";

export async function createLandingPage(data: InsertLandingPage) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(landingPages).values(data);
}

export async function getAllLandingPages() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(landingPages);
}

export async function getPublishedLandingPages() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(landingPages).where(eq(landingPages.published, true));
}

export async function getLandingPageBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(landingPages).where(eq(landingPages.slug, slug)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateLandingPage(id: number, data: Partial<InsertLandingPage>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(landingPages).set(data).where(eq(landingPages.id, id));
}

export async function deleteLandingPage(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(landingPages).where(eq(landingPages.id, id));
}
