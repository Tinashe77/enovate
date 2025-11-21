import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  emailVerified: boolean("emailVerified").default(false).notNull(),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "exhibitor"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Email verification tokens
 */
export const emailVerificationTokens = mysqlTable("emailVerificationTokens", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull(),
  token: varchar("token", { length: 255 }).notNull().unique(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type EmailVerificationToken = typeof emailVerificationTokens.$inferSelect;
export type InsertEmailVerificationToken = typeof emailVerificationTokens.$inferInsert;

/**
 * Attendee registrations for the expo
 */
export const attendees = mysqlTable("attendees", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  fullName: varchar("fullName", { length: 255 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  organization: varchar("organization", { length: 255 }),
  jobTitle: varchar("jobTitle", { length: 255 }),
  attendanceType: mysqlEnum("attendanceType", ["in-person", "virtual", "hybrid"]).notNull(),
  registrationDate: timestamp("registrationDate").defaultNow().notNull(),
  checkedIn: boolean("checkedIn").default(false).notNull(),
  checkedInAt: timestamp("checkedInAt"),
});

export type Attendee = typeof attendees.$inferSelect;
export type InsertAttendee = typeof attendees.$inferInsert;

/**
 * Exhibitor companies and booth information
 */
export const exhibitors = mysqlTable("exhibitors", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  companyName: varchar("companyName", { length: 255 }).notNull(),
  description: text("description"),
  website: varchar("website", { length: 500 }),
  logo: varchar("logo", { length: 500 }),
  boothNumber: varchar("boothNumber", { length: 50 }),
  category: varchar("category", { length: 100 }),
  contactEmail: varchar("contactEmail", { length: 320 }).notNull(),
  contactPhone: varchar("contactPhone", { length: 50 }),
  approved: boolean("approved").default(false).notNull(),
  featured: boolean("featured").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Exhibitor = typeof exhibitors.$inferSelect;
export type InsertExhibitor = typeof exhibitors.$inferInsert;

/**
 * Speakers and presenters at the expo
 */
export const speakers = mysqlTable("speakers", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  title: varchar("title", { length: 255 }),
  organization: varchar("organization", { length: 255 }),
  bio: text("bio"),
  photo: varchar("photo", { length: 500 }),
  linkedin: varchar("linkedin", { length: 500 }),
  twitter: varchar("twitter", { length: 500 }),
  featured: boolean("featured").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Speaker = typeof speakers.$inferSelect;
export type InsertSpeaker = typeof speakers.$inferInsert;

/**
 * Event schedule and sessions
 */
export const sessions = mysqlTable("sessions", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  sessionType: mysqlEnum("sessionType", ["keynote", "workshop", "panel", "networking", "exhibition"]).notNull(),
  startTime: timestamp("startTime").notNull(),
  endTime: timestamp("endTime").notNull(),
  location: varchar("location", { length: 255 }),
  virtualLink: varchar("virtualLink", { length: 500 }),
  capacity: int("capacity"),
  speakerId: int("speakerId"),
  exhibitorId: int("exhibitorId"),
  featured: boolean("featured").default(false).notNull(),
  recordingUrl: varchar("recordingUrl", { length: 500 }),
  slidesUrl: varchar("slidesUrl", { length: 500 }),
  recordingDuration: int("recordingDuration"), // in seconds
  viewCount: int("viewCount").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Session = typeof sessions.$inferSelect;
export type InsertSession = typeof sessions.$inferInsert;

/**
 * Attendee saved sessions for personalized agenda
 */
export const savedSessions = mysqlTable("savedSessions", {
  id: int("id").autoincrement().primaryKey(),
  attendeeId: int("attendeeId").notNull(),
  sessionId: int("sessionId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SavedSession = typeof savedSessions.$inferSelect;
export type InsertSavedSession = typeof savedSessions.$inferInsert;

/**
 * Networking connections between attendees
 */
export const connections = mysqlTable("connections", {
  id: int("id").autoincrement().primaryKey(),
  attendeeId1: int("attendeeId1").notNull(),
  attendeeId2: int("attendeeId2").notNull(),
  status: mysqlEnum("status", ["pending", "accepted", "declined"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Connection = typeof connections.$inferSelect;
export type InsertConnection = typeof connections.$inferInsert;

/**
 * Event announcements
 */
export const announcements = mysqlTable("announcements", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content").notNull(),
  priority: mysqlEnum("priority", ["low", "normal", "high"]).default("normal").notNull(),
  publishedAt: timestamp("publishedAt").defaultNow().notNull(),
  expiresAt: timestamp("expiresAt"),
  createdBy: int("createdBy").notNull(),
});

export type Announcement = typeof announcements.$inferSelect;
export type InsertAnnouncement = typeof announcements.$inferInsert;

/**
 * Lead captures by exhibitors
 */
export const leads = mysqlTable("leads", {
  id: int("id").autoincrement().primaryKey(),
  exhibitorId: int("exhibitorId").notNull(),
  attendeeId: int("attendeeId").notNull(),
  notes: text("notes"),
  rating: int("rating"),
  followUpStatus: mysqlEnum("followUpStatus", ["new", "contacted", "qualified", "converted"]).default("new").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Lead = typeof leads.$inferSelect;
export type InsertLead = typeof leads.$inferInsert;

/**
 * Custom landing pages created by admins
 */
export const landingPages = mysqlTable("landingPages", {
  id: int("id").autoincrement().primaryKey(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  title: varchar("title", { length: 255 }).notNull(),
  template: mysqlEnum("template", [
    "sponsor-showcase",
    "event-highlights",
    "speaker-spotlight", 
    "product-demo",
    "networking-lounge",
    "faq-help"
  ]).notNull(),
  content: text("content").notNull(), // JSON stringified content
  published: boolean("published").default(false).notNull(),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type LandingPage = typeof landingPages.$inferSelect;
export type InsertLandingPage = typeof landingPages.$inferInsert;

/**
 * Attendee profiles for networking
 */
export const attendeeProfiles = mysqlTable("attendeeProfiles", {
  id: int("id").autoincrement().primaryKey(),
  attendeeId: int("attendeeId").notNull().unique(),
  bio: text("bio"),
  interests: text("interests"), // Comma-separated or JSON
  linkedIn: varchar("linkedIn", { length: 500 }),
  twitter: varchar("twitter", { length: 500 }),
  profileVisible: boolean("profileVisible").default(false).notNull(),
  openToNetworking: boolean("openToNetworking").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AttendeeProfile = typeof attendeeProfiles.$inferSelect;
export type InsertAttendeeProfile = typeof attendeeProfiles.$inferInsert;

/**
 * One-on-one meeting requests between attendees
 */
export const meetings = mysqlTable("meetings", {
  id: int("id").autoincrement().primaryKey(),
  requesterId: int("requesterId").notNull(), // attendee ID who requested
  recipientId: int("recipientId").notNull(), // attendee ID who receives request
  status: mysqlEnum("status", ["pending", "accepted", "declined", "cancelled"]).default("pending").notNull(),
  meetingTime: timestamp("meetingTime"),
  location: varchar("location", { length: 255 }),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Meeting = typeof meetings.$inferSelect;
export type InsertMeeting = typeof meetings.$inferInsert;

/**
 * Photo galleries for event photos
 */
export const photoGalleries = mysqlTable("photoGalleries", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  imageUrl: varchar("imageUrl", { length: 500 }).notNull(),
  thumbnailUrl: varchar("thumbnailUrl", { length: 500 }),
  category: mysqlEnum("category", ["keynote", "workshop", "networking", "exhibition", "general"]).notNull(),
  photographer: varchar("photographer", { length: 255 }),
  uploadedBy: int("uploadedBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PhotoGallery = typeof photoGalleries.$inferSelect;
export type InsertPhotoGallery = typeof photoGalleries.$inferInsert;

/**
 * Email templates for automated notifications
 */
export const emailTemplates = mysqlTable("emailTemplates", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull().unique(),
  subject: varchar("subject", { length: 500 }).notNull(),
  htmlContent: text("htmlContent").notNull(),
  textContent: text("textContent"),
  templateType: mysqlEnum("templateType", [
    "registration-confirmation",
    "session-reminder",
    "schedule-change",
    "announcement",
    "welcome",
    "post-event",
    "certificate"
  ]).notNull(),
  active: boolean("active").default(true).notNull(),
  createdBy: int("createdBy").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type EmailTemplate = typeof emailTemplates.$inferSelect;
export type InsertEmailTemplate = typeof emailTemplates.$inferInsert;

/**
 * Email logs for tracking sent emails
 */
export const emailLogs = mysqlTable("emailLogs", {
  id: int("id").autoincrement().primaryKey(),
  recipientEmail: varchar("recipientEmail", { length: 320 }).notNull(),
  recipientName: varchar("recipientName", { length: 255 }),
  subject: varchar("subject", { length: 500 }).notNull(),
  templateType: varchar("templateType", { length: 100 }),
  status: mysqlEnum("status", ["pending", "sent", "failed", "bounced"]).default("pending").notNull(),
  errorMessage: text("errorMessage"),
  sentAt: timestamp("sentAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type EmailLog = typeof emailLogs.$inferSelect;
export type InsertEmailLog = typeof emailLogs.$inferInsert;

/**
 * Email preferences for attendees
 */
export const emailPreferences = mysqlTable("emailPreferences", {
  id: int("id").autoincrement().primaryKey(),
  attendeeId: int("attendeeId").notNull().unique(),
  registrationEmails: boolean("registrationEmails").default(true).notNull(),
  sessionReminders: boolean("sessionReminders").default(true).notNull(),
  scheduleChanges: boolean("scheduleChanges").default(true).notNull(),
  announcements: boolean("announcements").default(true).notNull(),
  marketingEmails: boolean("marketingEmails").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type EmailPreference = typeof emailPreferences.$inferSelect;
export type InsertEmailPreference = typeof emailPreferences.$inferInsert;

/**
 * Magic link tokens for passwordless authentication
 */
export const magicLinkTokens = mysqlTable("magicLinkTokens", {
  id: int("id").autoincrement().primaryKey(),
  email: varchar("email", { length: 320 }).notNull(),
  token: varchar("token", { length: 255 }).notNull().unique(),
  expiresAt: timestamp("expiresAt").notNull(),
  used: boolean("used").default(false).notNull(),
  usedAt: timestamp("usedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type MagicLinkToken = typeof magicLinkTokens.$inferSelect;
export type InsertMagicLinkToken = typeof magicLinkTokens.$inferInsert;
