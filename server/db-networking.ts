import { eq, and, or, like } from "drizzle-orm";
import { getDb } from "./db";
import { attendeeProfiles, meetings, attendees } from "../drizzle/schema";
import type { InsertAttendeeProfile, InsertMeeting } from "../drizzle/schema";

// Attendee Profiles
export async function getProfileByAttendeeId(attendeeId: number) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db
    .select()
    .from(attendeeProfiles)
    .where(eq(attendeeProfiles.attendeeId, attendeeId))
    .limit(1);
  
  return result[0];
}

export async function createOrUpdateProfile(data: InsertAttendeeProfile) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const existing = await getProfileByAttendeeId(data.attendeeId);
  
  if (existing) {
    await db
      .update(attendeeProfiles)
      .set({
        ...data,
        updatedAt: new Date(),
      })
      .where(eq(attendeeProfiles.attendeeId, data.attendeeId));
  } else {
    await db.insert(attendeeProfiles).values(data);
  }
}

export async function getVisibleProfiles() {
  const db = await getDb();
  if (!db) return [];
  
  const profiles = await db
    .select({
      profile: attendeeProfiles,
      attendee: attendees,
    })
    .from(attendeeProfiles)
    .innerJoin(attendees, eq(attendeeProfiles.attendeeId, attendees.id))
    .where(eq(attendeeProfiles.profileVisible, true));
  
  return profiles;
}

export async function searchProfiles(query: string) {
  const db = await getDb();
  if (!db) return [];
  
  const searchTerm = `%${query}%`;
  
  const profiles = await db
    .select({
      profile: attendeeProfiles,
      attendee: attendees,
    })
    .from(attendeeProfiles)
    .innerJoin(attendees, eq(attendeeProfiles.attendeeId, attendees.id))
    .where(
      and(
        eq(attendeeProfiles.profileVisible, true),
        or(
          like(attendees.fullName, searchTerm),
          like(attendees.organization, searchTerm),
          like(attendees.jobTitle, searchTerm),
          like(attendeeProfiles.bio, searchTerm),
          like(attendeeProfiles.interests, searchTerm)
        )
      )
    );
  
  return profiles;
}

// Meetings
export async function createMeeting(data: InsertMeeting) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(meetings).values(data);
}

export async function getMeetingsByAttendeeId(attendeeId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db
    .select()
    .from(meetings)
    .where(
      or(
        eq(meetings.requesterId, attendeeId),
        eq(meetings.recipientId, attendeeId)
      )
    );
  
  return result;
}

export async function updateMeetingStatus(
  meetingId: number,
  status: "pending" | "accepted" | "declined" | "cancelled"
) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .update(meetings)
    .set({ status, updatedAt: new Date() })
    .where(eq(meetings.id, meetingId));
}

export async function deleteMeeting(meetingId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.delete(meetings).where(eq(meetings.id, meetingId));
}
