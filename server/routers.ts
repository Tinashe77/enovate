import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import * as dbLanding from "./db-landing";
import * as email from "./email";
import { globalSearch } from "./search";
import * as dbNetworking from "./db-networking";
import { TRPCError } from "@trpc/server";
import { createMagicLink, verifyMagicLink } from "./magicLink";
import { sendVerificationEmail, verifyEmailToken } from "./emailVerification";
import jwt from "jsonwebtoken";
import { ENV } from "./_core/env";

export const appRouter = router({
  system: systemRouter,
  
  // Global search
  search: router({
    global: publicProcedure
      .input(z.object({ query: z.string() }))
      .query(async ({ input }) => {
        return await globalSearch(input.query);
      }),
  }),
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(async ({ ctx }) => {
      // Destroy Passport session
      return new Promise((resolve, reject) => {
        ctx.req.logout((err: any) => {
          if (err) {
            console.error("[Logout] Error during logout:", err);
            return reject(err);
          }

          // Destroy session
          (ctx.req as any).session?.destroy((err: any) => {
            if (err) {
              console.error("[Logout] Error destroying session:", err);
            }

            // Clear session cookie
            ctx.res.clearCookie("enovate.sid");

            // Also clear legacy JWT cookie if it exists
            const cookieOptions = getSessionCookieOptions(ctx.req);
            ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });

            resolve({ success: true } as const);
          });
        });
      });
    }),
    
    // Magic link authentication
    requestMagicLink: publicProcedure
      .input(z.object({ email: z.string().email() }))
      .mutation(async ({ input }) => {
        const result = await createMagicLink(input.email);
        if (!result.success) {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: result.error || "Failed to send magic link" });
        }
        return { success: true, message: "Magic link sent to your email" };
      }),
    
    verifyMagicLink: publicProcedure
      .input(z.object({ token: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const result = await verifyMagicLink(input.token);
        if (!result.valid || !result.email) {
          throw new TRPCError({ code: "UNAUTHORIZED", message: result.error || "Invalid token" });
        }
        
        // Get or create user
        let user = await db.getUserByEmail(result.email);
        if (!user) {
          // Create new user with magic link login
          const openId = `magic_${Date.now()}_${Math.random().toString(36).substring(7)}`;
          await db.upsertUser({
            openId,
            email: result.email,
            loginMethod: "magic-link",
            lastSignedIn: new Date(),
          });
          user = await db.getUserByEmail(result.email);
        } else {
          // Update last signed in
          await db.upsertUser({
            openId: user.openId,
            lastSignedIn: new Date(),
          });
        }
        
        if (!user) {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to create user" });
        }
        
        // Create session token
        const token = jwt.sign({ openId: user.openId }, ENV.cookieSecret, { expiresIn: "7d" });
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, token, cookieOptions);
        
        return { success: true, user };
      }),
    
    // Email verification
    sendVerificationEmail: publicProcedure
      .input(z.object({ email: z.string().email(), name: z.string() }))
      .mutation(async ({ input }) => {
        const success = await sendVerificationEmail(input.email, input.name);
        if (!success) {
          throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "Failed to send verification email" });
        }
        return { success: true, message: "Verification email sent" };
      }),
    
    verifyEmail: publicProcedure
      .input(z.object({ token: z.string() }))
      .mutation(async ({ input }) => {
        const result = await verifyEmailToken(input.token);
        if (!result.success) {
          throw new TRPCError({ code: "BAD_REQUEST", message: result.error || "Verification failed" });
        }
        return { success: true, email: result.email };
      }),
  }),

  // Attendee registration and management
  attendee: router({
    register: protectedProcedure
      .input(z.object({
        fullName: z.string().min(1),
        email: z.string().email(),
        phone: z.string().optional(),
        organization: z.string().optional(),
        jobTitle: z.string().optional(),
        attendanceType: z.enum(["in-person", "virtual", "hybrid"]),
      }))
      .mutation(async ({ ctx, input }) => {
        const existing = await db.getAttendeeByUserId(ctx.user.id);
        if (existing) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Already registered" });
        }
        await db.createAttendee({
          userId: ctx.user.id,
          ...input,
        });
        
        // Send email verification if email not verified
        if (!ctx.user.emailVerified) {
          await sendVerificationEmail(input.email, input.fullName);
        } else {
          // Send confirmation email if already verified
          await email.sendRegistrationConfirmation(
            input.email,
            input.fullName,
            input.attendanceType
          );
        }
        
        return { success: true, emailVerified: ctx.user.emailVerified };
      }),

    getMyRegistration: protectedProcedure.query(async ({ ctx }) => {
      return await db.getAttendeeByUserId(ctx.user.id);
    }),

    list: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      return await db.getAllAttendees();
    }),

    checkIn: protectedProcedure
      .input(z.object({ id: z.number(), checkedIn: z.boolean() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        await db.updateAttendeeCheckIn(input.id, input.checkedIn);
        return { success: true };
      }),
  }),

  // Exhibitor management
  exhibitor: router({
    register: protectedProcedure
      .input(z.object({
        companyName: z.string().min(1),
        description: z.string().optional(),
        website: z.string().optional(),
        logo: z.string().optional(),
        category: z.string().optional(),
        contactEmail: z.string().email(),
        contactPhone: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const existing = await db.getExhibitorByUserId(ctx.user.id);
        if (existing) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Already registered as exhibitor" });
        }
        await db.createExhibitor({
          userId: ctx.user.id,
          ...input,
        });
        return { success: true };
      }),

    getMyExhibitor: protectedProcedure.query(async ({ ctx }) => {
      return await db.getExhibitorByUserId(ctx.user.id);
    }),

    list: publicProcedure.query(async () => {
      return await db.getApprovedExhibitors();
    }),

    listAll: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      return await db.getAllExhibitors();
    }),

    createByAdmin: protectedProcedure
      .input(z.object({
        companyName: z.string().min(1),
        description: z.string().optional(),
        website: z.string().optional(),
        logo: z.string().optional(),
        category: z.string().optional(),
        contactEmail: z.string().email(),
        contactPhone: z.string().optional(),
        boothNumber: z.string().optional(),
        featured: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        // Create a dummy user for this exhibitor
        await db.createExhibitor({
          userId: ctx.user.id, // Admin creates it, but it's not tied to admin's account
          ...input,
          approved: true, // Auto-approve admin-created exhibitors
        });
        return { success: true };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        data: z.object({
          companyName: z.string().optional(),
          description: z.string().optional(),
          website: z.string().optional(),
          logo: z.string().optional(),
          category: z.string().optional(),
          contactEmail: z.string().email().optional(),
          contactPhone: z.string().optional(),
          approved: z.boolean().optional(),
          featured: z.boolean().optional(),
        }),
      }))
      .mutation(async ({ ctx, input }) => {
        const exhibitor = await db.getExhibitorByUserId(ctx.user.id);
        if (ctx.user.role !== "admin" && (!exhibitor || exhibitor.id !== input.id)) {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        
        // Get all exhibitors to find the one being updated
        const allExhibitors = await db.getAllExhibitors();
        const exhibitorDetails = allExhibitors.find(e => e.id === input.id);
        
        await db.updateExhibitor(input.id, input.data);
        
        // Send approval email if exhibitor was just approved
        if (input.data.approved && exhibitorDetails && !exhibitorDetails.approved) {
          await email.sendExhibitorApproval(
            exhibitorDetails.contactEmail,
            exhibitorDetails.companyName,
            exhibitorDetails.boothNumber || undefined
          );
        }
        
        return { success: true };
      }),
  }),

  // Speakers
  speaker: router({
    list: publicProcedure.query(async () => {
      return await db.getAllSpeakers();
    }),

    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getSpeakerById(input.id);
      }),

    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        title: z.string().optional(),
        organization: z.string().optional(),
        bio: z.string().optional(),
        photo: z.string().optional(),
        linkedin: z.string().optional(),
        twitter: z.string().optional(),
        featured: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        await db.createSpeaker(input);
        return { success: true };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        data: z.object({
          name: z.string().min(1).optional(),
          title: z.string().optional(),
          organization: z.string().optional(),
          bio: z.string().optional(),
          photo: z.string().optional(),
          linkedin: z.string().optional(),
          twitter: z.string().optional(),
          featured: z.boolean().optional(),
        }),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        await db.updateSpeaker(input.id, input.data);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        await db.deleteSpeaker(input.id);
        return { success: true };
      }),
  }),

  // Sessions and Schedule
  session: router({
    list: publicProcedure.query(async () => {
      return await db.getAllSessions();
    }),

    getByDateRange: publicProcedure
      .input(z.object({
        startDate: z.date(),
        endDate: z.date(),
      }))
      .query(async ({ input }) => {
        return await db.getSessionsByDateRange(input.startDate, input.endDate);
      }),

    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        sessionType: z.enum(["keynote", "workshop", "panel", "networking", "exhibition"]),
        startTime: z.date(),
        endTime: z.date(),
        location: z.string().optional(),
        virtualLink: z.string().optional(),
        capacity: z.number().optional(),
        speakerId: z.number().optional(),
        exhibitorId: z.number().optional(),
        featured: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        await db.createSession(input);
        return { success: true };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        data: z.object({
          title: z.string().min(1).optional(),
          description: z.string().optional(),
          sessionType: z.enum(["keynote", "workshop", "panel", "networking", "exhibition"]).optional(),
          startTime: z.date().optional(),
          endTime: z.date().optional(),
          location: z.string().optional(),
          virtualLink: z.string().optional(),
          capacity: z.number().optional(),
          speakerId: z.number().optional(),
          exhibitorId: z.number().optional(),
          featured: z.boolean().optional(),
        }),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        await db.updateSession(input.id, input.data);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        await db.deleteSession(input.id);
        return { success: true };
      }),

    saveSession: protectedProcedure
      .input(z.object({
        sessionId: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        const attendee = await db.getAttendeeByUserId(ctx.user.id);
        if (!attendee) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Must be registered as attendee" });
        }
        await db.saveSession(attendee.id, input.sessionId);
        return { success: true };
      }),

    removeSavedSession: protectedProcedure
      .input(z.object({
        sessionId: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        const attendee = await db.getAttendeeByUserId(ctx.user.id);
        if (!attendee) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Must be registered as attendee" });
        }
        await db.removeSavedSession(attendee.id, input.sessionId);
        return { success: true };
      }),

    unsaveSession: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await db.deleteSavedSession(input.id);
        return { success: true };
      }),

    getMySavedSessions: protectedProcedure.query(async ({ ctx }) => {
      const attendee = await db.getAttendeeByUserId(ctx.user.id);
      if (!attendee) return [];
      return await db.getSavedSessionsByAttendee(attendee.id);
    }),
  }),

  // Announcements
  announcement: router({
    list: publicProcedure.query(async () => {
      return await db.getActiveAnnouncements();
    }),

    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1),
        content: z.string().min(1),
        priority: z.enum(["low", "normal", "high"]).optional(),
        expiresAt: z.date().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        await db.createAnnouncement({
          ...input,
          createdBy: ctx.user.id,
        });
        return { success: true };
      }),
  }),

  // Lead management for exhibitors
  lead: router({
    create: protectedProcedure
      .input(z.object({
        attendeeId: z.number(),
        notes: z.string().optional(),
        rating: z.number().min(1).max(5).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const exhibitor = await db.getExhibitorByUserId(ctx.user.id);
        if (!exhibitor) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Must be registered as exhibitor" });
        }
        await db.createLead({
          exhibitorId: exhibitor.id,
          ...input,
        });
        return { success: true };
      }),

    getMyLeads: protectedProcedure.query(async ({ ctx }) => {
      const exhibitor = await db.getExhibitorByUserId(ctx.user.id);
      if (!exhibitor) return [];
      return await db.getLeadsByExhibitor(exhibitor.id);
    }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        notes: z.string().optional(),
        rating: z.number().min(1).max(5).optional(),
        followUpStatus: z.enum(["new", "contacted", "qualified", "converted"]).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await db.updateLead(id, data);
        return { success: true };
      }),
  }),

  // Landing Pages
  landingPage: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      return await dbLanding.getAllLandingPages();
    }),

    listPublished: publicProcedure.query(async () => {
      return await dbLanding.getPublishedLandingPages();
    }),

    getBySlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return await dbLanding.getLandingPageBySlug(input.slug);
      }),

    create: protectedProcedure
      .input(z.object({
        slug: z.string().min(1),
        title: z.string().min(1),
        template: z.enum(["sponsor-showcase", "event-highlights", "speaker-spotlight", "product-demo", "networking-lounge", "faq-help"]),
        content: z.string(),
        published: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        await dbLanding.createLandingPage({
          ...input,
          createdBy: ctx.user.id,
        });
        return { success: true };
      }),

    update: protectedProcedure
      .input(z.object({
        id: z.number(),
        data: z.object({
          slug: z.string().min(1).optional(),
          title: z.string().min(1).optional(),
          template: z.enum(["sponsor-showcase", "event-highlights", "speaker-spotlight", "product-demo", "networking-lounge", "faq-help"]).optional(),
          content: z.string().optional(),
          published: z.boolean().optional(),
        }),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        await dbLanding.updateLandingPage(input.id, input.data);
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        await dbLanding.deleteLandingPage(input.id);
        return { success: true };
      }),
  }),

  // Networking profiles and directory
  networking: router({
    getMyProfile: protectedProcedure.query(async ({ ctx }) => {
      const attendee = await db.getAttendeeByUserId(ctx.user.id);
      if (!attendee) return null;
      return await dbNetworking.getProfileByAttendeeId(attendee.id);
    }),

    updateProfile: protectedProcedure
      .input(z.object({
        bio: z.string().optional(),
        interests: z.string().optional(),
        linkedIn: z.string().optional(),
        twitter: z.string().optional(),
        profileVisible: z.boolean(),
        openToNetworking: z.boolean(),
      }))
      .mutation(async ({ ctx, input }) => {
        const attendee = await db.getAttendeeByUserId(ctx.user.id);
        if (!attendee) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Must be registered as attendee" });
        }
        await dbNetworking.createOrUpdateProfile({
          attendeeId: attendee.id,
          ...input,
        });
        return { success: true };
      }),

    getDirectory: publicProcedure.query(async () => {
      return await dbNetworking.getVisibleProfiles();
    }),

    searchDirectory: publicProcedure
      .input(z.object({ query: z.string() }))
      .query(async ({ input }) => {
        return await dbNetworking.searchProfiles(input.query);
      }),

    requestMeeting: protectedProcedure
      .input(z.object({
        recipientId: z.number(),
        meetingTime: z.date().optional(),
        location: z.string().optional(),
        notes: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const myAttendee = await db.getAttendeeByUserId(ctx.user.id);
        if (!myAttendee) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Must be registered as attendee" });
        }
        await dbNetworking.createMeeting({
          requesterId: myAttendee.id,
          recipientId: input.recipientId,
          meetingTime: input.meetingTime,
          location: input.location,
          notes: input.notes,
        });
        return { success: true };
      }),

    getMyMeetings: protectedProcedure.query(async ({ ctx }) => {
      const attendee = await db.getAttendeeByUserId(ctx.user.id);
      if (!attendee) return [];
      return await dbNetworking.getMeetingsByAttendeeId(attendee.id);
    }),

    updateMeetingStatus: protectedProcedure
      .input(z.object({
        meetingId: z.number(),
        status: z.enum(["pending", "accepted", "declined", "cancelled"]),
      }))
      .mutation(async ({ input }) => {
        await dbNetworking.updateMeetingStatus(input.meetingId, input.status);
        return { success: true };
      }),

    deleteMeeting: protectedProcedure
      .input(z.object({ meetingId: z.number() }))
      .mutation(async ({ input }) => {
        await dbNetworking.deleteMeeting(input.meetingId);
        return { success: true };
      }),
  }),

  // Networking connections
  connection: router({
    create: protectedProcedure
      .input(z.object({
        attendeeId: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        const myAttendee = await db.getAttendeeByUserId(ctx.user.id);
        if (!myAttendee) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Must be registered as attendee" });
        }
        await db.createConnection(myAttendee.id, input.attendeeId);
        return { success: true };
      }),

    updateStatus: protectedProcedure
      .input(z.object({
        id: z.number(),
        status: z.enum(["pending", "accepted", "declined"]),
      }))
      .mutation(async ({ input }) => {
        await db.updateConnectionStatus(input.id, input.status);
        return { success: true };
      }),

    getMyConnections: protectedProcedure.query(async ({ ctx }) => {
      const attendee = await db.getAttendeeByUserId(ctx.user.id);
      if (!attendee) return [];
      return await db.getConnectionsByAttendee(attendee.id);
    }),
  }),

  // Photo Gallery for post-event content
  gallery: router({
    list: publicProcedure.query(async () => {
      return await db.getAllPhotos();
    }),

    listByCategory: publicProcedure
      .input(z.object({ category: z.enum(["keynote", "workshop", "networking", "exhibition", "general"]) }))
      .query(async ({ input }) => {
        return await db.getPhotosByCategory(input.category);
      }),

    upload: protectedProcedure
      .input(z.object({
        title: z.string().min(1),
        description: z.string().optional(),
        imageUrl: z.string().min(1),
        thumbnailUrl: z.string().optional(),
        category: z.enum(["keynote", "workshop", "networking", "exhibition", "general"]),
        photographer: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        await db.createPhotoGallery({
          ...input,
          uploadedBy: ctx.user.id,
        });
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        await db.deletePhoto(input.id);
        return { success: true };
      }),
  }),

  // Content Hub - Session recordings and slides
  content: router({
    updateSessionContent: protectedProcedure
      .input(z.object({
        id: z.number(),
        recordingUrl: z.string().optional(),
        slidesUrl: z.string().optional(),
        recordingDuration: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        const { id, ...data } = input;
        await db.updateSessionContent(id, data);
        return { success: true };
      }),

    incrementViewCount: publicProcedure
      .input(z.object({ sessionId: z.number() }))
      .mutation(async ({ input }) => {
        await db.incrementSessionViewCount(input.sessionId);
        return { success: true };
      }),
  }),

  // Email preferences and logs
  email: router({
    getMyPreferences: protectedProcedure.query(async ({ ctx }) => {
      const attendee = await db.getAttendeeByUserId(ctx.user.id);
      if (!attendee) return null;
      return await db.getEmailPreferences(attendee.id);
    }),

    updatePreferences: protectedProcedure
      .input(z.object({
        registrationEmails: z.boolean().optional(),
        sessionReminders: z.boolean().optional(),
        scheduleChanges: z.boolean().optional(),
        announcements: z.boolean().optional(),
        marketingEmails: z.boolean().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const attendee = await db.getAttendeeByUserId(ctx.user.id);
        if (!attendee) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Must be registered as attendee" });
        }
        await db.upsertEmailPreferences({
          attendeeId: attendee.id,
          ...input,
        });
        return { success: true };
      }),

    getLogs: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      return await db.getAllEmailLogs();
    }),
  }),
});

export type AppRouter = typeof appRouter;
