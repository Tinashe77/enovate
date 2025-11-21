export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";

export const APP_TITLE = import.meta.env.VITE_APP_TITLE || "E-novate Expo 2025";

export const APP_LOGO = "/enovate-logo.png";

// Generate login URL - now points to our login page with Passport.js OAuth
export const getLoginUrl = () => {
  return "/login";
};

// Event details
export const EVENT_NAME = "E-novate Expo 2025";
export const EVENT_TAGLINE = "Where Technology Meets Opportunity";
export const EVENT_DATES = "December 8-10, 2025";
export const EVENT_LOCATION = "Harare, Zimbabwe";
export const EVENT_DESCRIPTION = "Join Econet Wireless for the premier innovation and technology expo showcasing the future of digital lifestyle, connectivity, and technological advancement in Zimbabwe.";

// E-novate brand colors
export const BRAND_COLORS = {
  primary: "#2B3E50", // E-novate navy blue
  secondary: "#D64545", // E-novate red
  accent: "#D64545", // E-novate red accent
  dark: "#1A1A1A",
  light: "#F5F5F5",
};
