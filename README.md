# E-novate Expo 2024 - Event Website

Official event portal for E-novate Expo by Econet Wireless, featuring comprehensive event management, attendee registration, exhibitor portal, and hybrid event capabilities.

## 🎯 Overview

E-novate Expo 2024 is a complete event management platform designed for Econet Wireless's premier technology and innovation expo taking place December 8-10, 2024 in Harare, Zimbabwe. The platform supports both in-person and virtual attendance with a modern, responsive design featuring Econet's brand colors.

## ✨ Key Features

### For Attendees
- **Registration System**: Complete attendee registration with attendance type selection (in-person, virtual, hybrid)
- **Personalized Dashboard**: View saved sessions, announcements, and event statistics
- **Interactive Schedule**: Browse all sessions with filtering by day, save sessions to personal agenda
- **Speaker Profiles**: Explore featured speakers and session leaders with detailed bios
- **Exhibitor Directory**: Search and discover exhibiting companies with filtering capabilities
- **Real-time Announcements**: Stay updated with event notifications and important information

### For Exhibitors
- **Exhibitor Registration**: Apply to become an exhibitor with company profile and booth information
- **Exhibitor Portal**: Manage booth details, capture leads, and track engagement (ready for implementation)
- **Lead Management**: Capture and manage attendee leads with ratings and follow-up status
- **Company Showcase**: Display company logo, description, website, and contact information

### For Administrators
- **Attendee Management**: View all registrations, check-in attendees, manage attendance
- **Exhibitor Approval**: Review and approve exhibitor applications, assign booth numbers
- **Content Management**: Create and manage speakers, sessions, and announcements
- **Session Management**: Schedule keynotes, workshops, panels, networking events, and exhibitions

### Technical Features
- **Hybrid Event Support**: Virtual links for remote attendance, flexible attendance types
- **Mobile Responsive**: Fully responsive design optimized for all devices
- **Authentication**: Secure Manus OAuth integration for user management
- **Database**: MySQL/TiDB with Drizzle ORM for type-safe database operations
- **API**: Type-safe tRPC API with end-to-end TypeScript types
- **Real-time Updates**: Optimistic UI updates for seamless user experience

## 🎨 Design

The website features Econet Wireless's brand identity:
- **Primary Color**: Econet Blue (#0066CC)
- **Secondary Color**: Econet Green (#00A651)
- **Accent Color**: Orange (#FF6B00)
- **Typography**: Inter font family for modern, clean readability
- **Layout**: Modern card-based design with gradient accents

## 📊 Database Schema

### Core Tables
- **users**: Authentication and user management (with admin, user, exhibitor roles)
- **attendees**: Event registrations with attendance type and check-in status
- **exhibitors**: Company profiles with approval workflow and booth assignments
- **speakers**: Speaker profiles with social links and featured status
- **sessions**: Event schedule with session types, capacity, and virtual links
- **savedSessions**: User's personalized agenda
- **announcements**: Event notifications with priority levels
- **leads**: Exhibitor lead capture and management
- **connections**: Attendee networking connections

## 🚀 Getting Started

### Prerequisites
- Node.js 22.x
- MySQL/TiDB database
- Manus account for OAuth

### Installation

1. The project is already initialized and running
2. Database schema is already migrated
3. Demo data has been seeded

### Seeding Demo Data

To add sample speakers, sessions, and announcements:

```bash
npx tsx seed-data.mjs
```

This adds:
- 5 speakers (3 featured keynote speakers, 2 workshop leaders)
- 8 sessions across 3 days (keynotes, panels, workshops, networking, exhibitions)
- 2 announcements

### Environment Variables

All required environment variables are automatically configured:
- `DATABASE_URL`: Database connection
- `JWT_SECRET`: Session management
- `VITE_APP_TITLE`: "E-novate Expo 2024"
- OAuth configuration for Manus authentication
- Analytics integration

## 📱 Pages

### Public Pages
- **/** - Homepage with event information and CTAs
- **/schedule** - Interactive event schedule with session filtering
- **/speakers** - Speaker directory with featured speakers
- **/exhibitors** - Exhibitor showcase with search functionality
- **/register** - Attendee registration form
- **/exhibitor-register** - Exhibitor application form

### Protected Pages
- **/dashboard** - Personalized attendee dashboard with saved sessions and announcements

## 🔐 User Roles

### Admin
- Full access to all management features
- Approve exhibitors and assign booth numbers
- Create speakers, sessions, and announcements
- Manage attendee check-ins

### Exhibitor
- Register company and manage booth profile
- Capture and manage leads
- View exhibitor analytics (ready for implementation)

### User/Attendee
- Register for the event
- Save sessions to personal agenda
- View schedule and speakers
- Access personalized dashboard

## 🎯 API Routes (tRPC)

### Attendee Routes
- `attendee.register` - Register as attendee
- `attendee.getMyRegistration` - Get current user's registration
- `attendee.list` - List all attendees (admin only)
- `attendee.checkIn` - Check in attendee (admin only)

### Exhibitor Routes
- `exhibitor.register` - Apply as exhibitor
- `exhibitor.getMyExhibitor` - Get current user's exhibitor profile
- `exhibitor.list` - List approved exhibitors (public)
- `exhibitor.listAll` - List all exhibitors (admin only)
- `exhibitor.update` - Update exhibitor profile

### Speaker Routes
- `speaker.list` - List all speakers (public)
- `speaker.getById` - Get speaker details (public)
- `speaker.create` - Create speaker (admin only)

### Session Routes
- `session.list` - List all sessions (public)
- `session.getByDateRange` - Filter sessions by date (public)
- `session.create` - Create session (admin only)
- `session.saveSession` - Save session to agenda
- `session.removeSavedSession` - Remove from agenda
- `session.getMySavedSessions` - Get user's saved sessions

### Announcement Routes
- `announcement.list` - List active announcements (public)
- `announcement.create` - Create announcement (admin only)

### Lead Routes
- `lead.create` - Capture lead (exhibitor only)
- `lead.getMyLeads` - Get exhibitor's leads
- `lead.update` - Update lead status

### Connection Routes
- `connection.create` - Send connection request
- `connection.updateStatus` - Accept/decline connection
- `connection.getMyConnections` - Get user's connections

## 🎨 UI Components

Built with shadcn/ui components:
- Cards, Buttons, Badges
- Forms (Input, Label, Textarea, RadioGroup)
- Navigation and Layout components
- Toast notifications for user feedback
- Loading states and skeletons

## 📈 Future Enhancements

Ready for implementation:
- Exhibitor portal dashboard with analytics
- Live streaming integration for virtual sessions
- Real-time chat and Q&A
- Mobile event app
- QR code check-in system
- Gamification and networking features
- Post-event surveys and feedback
- Certificate generation

## 🛠️ Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS 4, Wouter (routing)
- **Backend**: Express 4, tRPC 11, Node.js
- **Database**: MySQL/TiDB with Drizzle ORM
- **Authentication**: Manus OAuth
- **UI Library**: shadcn/ui components
- **Deployment**: Manus platform with automatic scaling

## 📝 Notes

- The website is fully functional with all core features implemented
- Demo data has been seeded for testing and demonstration
- All routes are protected appropriately based on user roles
- The design follows Econet Wireless brand guidelines
- Mobile-responsive design works across all screen sizes
- Ready for production deployment

## 🎉 Event Details

- **Event Name**: E-novate Expo 2024
- **Tagline**: Where Technology Meets Opportunity
- **Dates**: December 8-10, 2024
- **Location**: Harare, Zimbabwe
- **Host**: Econet Wireless Zimbabwe
- **Format**: Hybrid (In-person + Virtual)

## 📞 Support

For questions or issues, please contact the Econet Wireless team or refer to the FAQ section on the website.

---

© 2024 E-novate Expo. Powered by Econet Wireless Zimbabwe. All rights reserved.
