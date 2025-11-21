import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import { speakers, sessions, exhibitors, announcements } from "./drizzle/schema.js";
import dotenv from "dotenv";

dotenv.config();

const connection = await mysql.createConnection(process.env.DATABASE_URL);
const db = drizzle(connection);

async function seedData() {
  console.log("🌱 Seeding database with demo data...");

  try {
    // Seed Speakers
    console.log("Adding speakers...");
    const speakerData = [
      {
        name: "Dr. Sarah Mahoka",
        title: "Chief Innovation Officer",
        organization: "Econet Wireless Zimbabwe",
        bio: "Leading digital transformation initiatives across Zimbabwe with over 15 years of experience in telecommunications and technology innovation.",
        photo: "https://placehold.co/400x400/0066CC/FFFFFF?text=SM",
        linkedin: "https://linkedin.com",
        featured: true,
      },
      {
        name: "James Chikwanha",
        title: "CEO",
        organization: "TechZim",
        bio: "Technology entrepreneur and thought leader driving Zimbabwe's tech ecosystem forward through innovation and investment.",
        photo: "https://placehold.co/400x400/00A651/FFFFFF?text=JC",
        linkedin: "https://linkedin.com",
        featured: true,
      },
      {
        name: "Rutendo Matinyarare",
        title: "Head of Digital Banking",
        organization: "Steward Bank",
        bio: "Pioneering mobile banking solutions and financial inclusion through technology innovation in Zimbabwe.",
        photo: "https://placehold.co/400x400/FF6B00/FFFFFF?text=RM",
        featured: true,
      },
      {
        name: "Tendai Tomu",
        title: "AI Research Lead",
        organization: "NUST",
        bio: "Leading artificial intelligence research and development initiatives at the National University of Science and Technology.",
        photo: "https://placehold.co/400x400/0066CC/FFFFFF?text=TT",
        featured: false,
      },
      {
        name: "Chipo Mtasa",
        title: "Founder & CEO",
        organization: "AgriTech Solutions",
        bio: "Revolutionizing agriculture through IoT and data analytics to improve crop yields and farmer livelihoods.",
        photo: "https://placehold.co/400x400/00A651/FFFFFF?text=CM",
        featured: false,
      },
    ];

    for (const speaker of speakerData) {
      await db.insert(speakers).values(speaker);
    }

    // Seed Sessions
    console.log("Adding sessions...");
    const baseDate = new Date("2025-12-08T09:00:00Z");
    
    const sessionData = [
      {
        title: "Opening Keynote: The Future of Digital Zimbabwe",
        description: "Join us for an inspiring opening keynote exploring how technology is transforming Zimbabwe's economy, society, and future opportunities.",
        sessionType: "keynote",
        startTime: new Date(baseDate),
        endTime: new Date(baseDate.getTime() + 90 * 60000),
        location: "Main Hall",
        virtualLink: "https://zoom.us/j/example",
        capacity: 500,
        speakerId: 1,
        featured: true,
      },
      {
        title: "Panel: Mobile Money & Financial Inclusion",
        description: "Industry leaders discuss the impact of mobile money on financial inclusion and economic empowerment in Zimbabwe.",
        sessionType: "panel",
        startTime: new Date(baseDate.getTime() + 120 * 60000),
        endTime: new Date(baseDate.getTime() + 180 * 60000),
        location: "Conference Room A",
        virtualLink: "https://zoom.us/j/example",
        capacity: 200,
        speakerId: 3,
        featured: true,
      },
      {
        title: "Workshop: Building AI Solutions for Local Challenges",
        description: "Hands-on workshop on developing AI applications tailored to Zimbabwe's unique challenges and opportunities.",
        sessionType: "workshop",
        startTime: new Date(baseDate.getTime() + 210 * 60000),
        endTime: new Date(baseDate.getTime() + 300 * 60000),
        location: "Workshop Room 1",
        capacity: 50,
        speakerId: 4,
        featured: false,
      },
      {
        title: "Networking Lunch",
        description: "Connect with fellow attendees, speakers, and exhibitors over lunch.",
        sessionType: "networking",
        startTime: new Date(baseDate.getTime() + 240 * 60000),
        endTime: new Date(baseDate.getTime() + 300 * 60000),
        location: "Exhibition Hall",
        capacity: 500,
        featured: false,
      },
      {
        title: "IoT in Agriculture: Transforming Farming",
        description: "Discover how Internet of Things technology is revolutionizing agriculture and improving food security.",
        sessionType: "workshop",
        startTime: new Date(baseDate.getTime() + 330 * 60000),
        endTime: new Date(baseDate.getTime() + 420 * 60000),
        location: "Workshop Room 2",
        capacity: 75,
        speakerId: 5,
        featured: false,
      },
      {
        title: "Day 2 Keynote: 5G and the Connected Future",
        description: "Exploring the transformative potential of 5G technology for Zimbabwe's digital infrastructure.",
        sessionType: "keynote",
        startTime: new Date(baseDate.getTime() + 1440 * 60000),
        endTime: new Date(baseDate.getTime() + 1530 * 60000),
        location: "Main Hall",
        virtualLink: "https://zoom.us/j/example",
        capacity: 500,
        speakerId: 1,
        featured: true,
      },
      {
        title: "Exhibition Showcase & Demo Day",
        description: "Visit exhibitor booths and experience live product demonstrations from leading tech companies.",
        sessionType: "exhibition",
        startTime: new Date(baseDate.getTime() + 1560 * 60000),
        endTime: new Date(baseDate.getTime() + 1800 * 60000),
        location: "Exhibition Hall",
        capacity: 1000,
        featured: true,
      },
      {
        title: "Closing Ceremony & Awards",
        description: "Celebrate innovation with our closing ceremony and awards for outstanding contributions to Zimbabwe's tech ecosystem.",
        sessionType: "keynote",
        startTime: new Date(baseDate.getTime() + 2880 * 60000),
        endTime: new Date(baseDate.getTime() + 2970 * 60000),
        location: "Main Hall",
        virtualLink: "https://zoom.us/j/example",
        capacity: 500,
        featured: true,
      },
    ];

    for (const session of sessionData) {
      await db.insert(sessions).values(session);
    }

    // Seed Announcements
    console.log("Adding announcements...");
    const announcementData = [
      {
        title: "Welcome to E-novate Expo 2024!",
        content: "We're excited to have you join us for Zimbabwe's premier technology and innovation expo. Check out the schedule and start planning your experience!",
        priority: "high",
        publishedAt: new Date(),
        createdBy: 1,
      },
      {
        title: "Free WiFi Available",
        content: "High-speed WiFi is available throughout the venue. Connect to 'EnovateExpo2024' network.",
        priority: "normal",
        publishedAt: new Date(),
        createdBy: 1,
      },
    ];

    for (const announcement of announcementData) {
      await db.insert(announcements).values(announcement);
    }

    console.log("✅ Database seeded successfully!");
    console.log("📊 Added:");
    console.log(`   - ${speakerData.length} speakers`);
    console.log(`   - ${sessionData.length} sessions`);
    console.log(`   - ${announcementData.length} announcements`);
    
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    throw error;
  }
}

seedData()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
