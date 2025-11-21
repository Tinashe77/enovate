import { like, or, and, sql } from "drizzle-orm";
import { getDb } from "./db";
import { sessions, speakers, exhibitors } from "../drizzle/schema";

export async function globalSearch(query: string) {
  if (!query || query.trim().length < 2) {
    return { sessions: [], speakers: [], exhibitors: [] };
  }

  const db = await getDb();
  if (!db) {
    return { sessions: [], speakers: [], exhibitors: [] };
  }

  const searchTerm = `%${query}%`;

  // Search sessions
  const sessionResults = await db
    .select()
    .from(sessions)
    .where(
      or(
        like(sessions.title, searchTerm),
        like(sessions.description, searchTerm),
        like(sessions.location, searchTerm)
      )
    )
    .limit(10);

  // Search speakers
  const speakerResults = await db
    .select()
    .from(speakers)
    .where(
      or(
        like(speakers.name, searchTerm),
        like(speakers.title, searchTerm),
        like(speakers.organization, searchTerm),
        like(speakers.bio, searchTerm)
      )
    )
    .limit(10);

  // Search exhibitors
  const exhibitorResults = await db
    .select()
    .from(exhibitors)
    .where(
      and(
        sql`${exhibitors.approved} = true`,
        or(
          like(exhibitors.companyName, searchTerm),
          like(exhibitors.description, searchTerm),
          like(exhibitors.category, searchTerm)
        )
      )
    )
    .limit(10);

  return {
    sessions: sessionResults,
    speakers: speakerResults,
    exhibitors: exhibitorResults,
  };
}
