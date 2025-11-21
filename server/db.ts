import { eq, and, desc, asc, gte, lte } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, users, 
  attendees, InsertAttendee,
  exhibitors, InsertExhibitor,
  speakers, InsertSpeaker,
  sessions, InsertSession,
  savedSessions, InsertSavedSession,
  connections, InsertConnection,
  announcements, InsertAnnouncement,
  leads, InsertLead,
  photoGalleries, InsertPhotoGallery,
  emailTemplates, InsertEmailTemplate,
  emailLogs, InsertEmailLog,
  emailPreferences, InsertEmailPreference
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Attendee functions
export async function createAttendee(data: InsertAttendee) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(attendees).values(data);
  return result;
}

export async function getAttendeeByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(attendees).where(eq(attendees.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllAttendees() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(attendees).orderBy(desc(attendees.registrationDate));
}

export async function updateAttendeeCheckIn(id: number, checkedIn: boolean) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(attendees).set({ 
    checkedIn, 
    checkedInAt: checkedIn ? new Date() : null 
  }).where(eq(attendees.id, id));
}

// Exhibitor functions
export async function createExhibitor(data: InsertExhibitor) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(exhibitors).values(data);
  return result;
}

export async function getExhibitorByUserId(userId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(exhibitors).where(eq(exhibitors.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllExhibitors() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(exhibitors).orderBy(desc(exhibitors.featured), asc(exhibitors.companyName));
}

export async function getApprovedExhibitors() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(exhibitors)
    .where(eq(exhibitors.approved, true))
    .orderBy(desc(exhibitors.featured), asc(exhibitors.companyName));
}

export async function updateExhibitor(id: number, data: Partial<InsertExhibitor>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(exhibitors).set(data).where(eq(exhibitors.id, id));
}

// Speaker functions
export async function createSpeaker(data: InsertSpeaker) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(speakers).values(data);
  return result;
}

export async function getAllSpeakers() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(speakers).orderBy(desc(speakers.featured), asc(speakers.name));
}

export async function updateSpeaker(id: number, data: Partial<InsertSpeaker>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(speakers).set(data).where(eq(speakers.id, id));
}

export async function deleteSpeaker(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(speakers).where(eq(speakers.id, id));
}

export async function getSpeakerById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(speakers).where(eq(speakers.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Session functions
export async function createSession(data: InsertSession) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(sessions).values(data);
  return result;
}

export async function getAllSessions() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(sessions).orderBy(asc(sessions.startTime));
}

export async function updateSession(id: number, data: Partial<InsertSession>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(sessions).set(data).where(eq(sessions.id, id));
}

export async function deleteSession(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(sessions).where(eq(sessions.id, id));
}

export async function getSessionsByDateRange(startDate: Date, endDate: Date) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(sessions)
    .where(and(
      gte(sessions.startTime, startDate),
      lte(sessions.startTime, endDate)
    ))
    .orderBy(asc(sessions.startTime));
}

// Saved sessions functions
export async function saveSession(attendeeId: number, sessionId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(savedSessions).values({ attendeeId, sessionId });
}

export async function deleteSavedSession(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(savedSessions).where(eq(savedSessions.id, id));
}

export async function removeSavedSession(attendeeId: number, sessionId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(savedSessions).where(
    and(
      eq(savedSessions.attendeeId, attendeeId),
      eq(savedSessions.sessionId, sessionId)
    )
  );
}

export async function getSavedSessionsByAttendee(attendeeId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(savedSessions).where(eq(savedSessions.attendeeId, attendeeId));
}

// Announcement functions
export async function createAnnouncement(data: InsertAnnouncement) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(announcements).values(data);
  return result;
}

export async function getActiveAnnouncements() {
  const db = await getDb();
  if (!db) return [];
  const now = new Date();
  return await db.select().from(announcements)
    .where(
      and(
        lte(announcements.publishedAt, now),
        // expiresAt is null or in the future
      )
    )
    .orderBy(desc(announcements.priority), desc(announcements.publishedAt));
}

// Lead functions
export async function createLead(data: InsertLead) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(leads).values(data);
  return result;
}

export async function getLeadsByExhibitor(exhibitorId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(leads)
    .where(eq(leads.exhibitorId, exhibitorId))
    .orderBy(desc(leads.createdAt));
}

export async function updateLead(id: number, data: Partial<InsertLead>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(leads).set(data).where(eq(leads.id, id));
}

// Connection functions
export async function createConnection(attendeeId1: number, attendeeId2: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(connections).values({ attendeeId1, attendeeId2 });
}

export async function updateConnectionStatus(id: number, status: "pending" | "accepted" | "declined") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(connections).set({ status }).where(eq(connections.id, id));
}

export async function getConnectionsByAttendee(attendeeId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(connections)
    .where(
      and(
        eq(connections.attendeeId1, attendeeId),
        eq(connections.status, "accepted")
      )
    );
}

// Photo Gallery functions
export async function createPhotoGallery(data: InsertPhotoGallery) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(photoGalleries).values(data);
  return result;
}

export async function getAllPhotos() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(photoGalleries).orderBy(desc(photoGalleries.createdAt));
}

export async function getPhotosByCategory(category: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(photoGalleries)
    .where(eq(photoGalleries.category, category as any))
    .orderBy(desc(photoGalleries.createdAt));
}

export async function deletePhoto(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(photoGalleries).where(eq(photoGalleries.id, id));
}

// Email Template functions
export async function createEmailTemplate(data: InsertEmailTemplate) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(emailTemplates).values(data);
  return result;
}

export async function getAllEmailTemplates() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(emailTemplates).orderBy(desc(emailTemplates.createdAt));
}

export async function getEmailTemplateByType(templateType: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(emailTemplates)
    .where(and(
      eq(emailTemplates.templateType, templateType as any),
      eq(emailTemplates.active, true)
    ))
    .limit(1);
  return result[0];
}

export async function updateEmailTemplate(id: number, data: Partial<InsertEmailTemplate>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(emailTemplates).set(data).where(eq(emailTemplates.id, id));
}

// Email Log functions
export async function createEmailLog(data: InsertEmailLog) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(emailLogs).values(data);
  return result;
}

export async function getAllEmailLogs() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(emailLogs).orderBy(desc(emailLogs.createdAt)).limit(100);
}

export async function updateEmailLogStatus(id: number, status: "pending" | "sent" | "failed" | "bounced", errorMessage?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(emailLogs).set({ 
    status, 
    errorMessage,
    sentAt: status === "sent" ? new Date() : undefined 
  }).where(eq(emailLogs.id, id));
}

// Email Preferences functions
export async function getEmailPreferences(attendeeId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(emailPreferences)
    .where(eq(emailPreferences.attendeeId, attendeeId))
    .limit(1);
  return result[0];
}

export async function upsertEmailPreferences(data: InsertEmailPreference) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getEmailPreferences(data.attendeeId);
  if (existing) {
    await db.update(emailPreferences)
      .set(data)
      .where(eq(emailPreferences.attendeeId, data.attendeeId));
  } else {
    await db.insert(emailPreferences).values(data);
  }
}

// Session recordings and slides
export async function updateSessionContent(id: number, data: { recordingUrl?: string; slidesUrl?: string; recordingDuration?: number }) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.update(sessions).set(data).where(eq(sessions.id, id));
}

export async function getSessionsWithContent() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(sessions)
    .where(
      and(
        eq(sessions.recordingUrl, null as any),
        eq(sessions.slidesUrl, null as any)
      )
    )
    .orderBy(desc(sessions.startTime));
}

export async function incrementSessionViewCount(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const session = await db.select().from(sessions).where(eq(sessions.id, id)).limit(1);
  if (session[0]) {
    await db.update(sessions)
      .set({ viewCount: (session[0].viewCount || 0) + 1 })
      .where(eq(sessions.id, id));
  }
}
