import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import LandingPage from "@/pages/LandingPage";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Register from "./pages/Register";
import Schedule from "./pages/Schedule";
import Speakers from "./pages/Speakers";
import Exhibitors from "./pages/Exhibitors";
import ExhibitorRegister from "./pages/ExhibitorRegister";
import Dashboard from "./pages/Dashboard";
import Admin from "./pages/Admin";
import SessionReminders from "./components/SessionReminders";
import AttendeeDirectory from "./pages/AttendeeDirectory";
import Contact from "./pages/Contact";
import Resources from "./pages/Resources";
import CookiesPolicy from "./pages/CookiesPolicy";
import MobileBottomNav from "./components/MobileBottomNav";
import CookieConsent from "./components/CookieConsent";
import Login from "./pages/Login";
import VerifyMagicLink from "./pages/VerifyMagicLink";
import VerifyEmail from "./pages/VerifyEmail";

function Router() {
  return (
    <>
      <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/login"} component={Login} />
      <Route path={"/auth/verify"} component={VerifyMagicLink} />
      <Route path={"/verify-email"} component={VerifyEmail} />
      <Route path={"/register"} component={Register} />
      <Route path={"/schedule"} component={Schedule} />
      <Route path={"/speakers"} component={Speakers} />
      <Route path={"/exhibitors"} component={Exhibitors} />
      <Route path={"/exhibitor-register"} component={ExhibitorRegister} />
      <Route path={"/dashboard"} component={Dashboard} />
      <Route path={"/admin"} component={Admin} />
      <Route path="/pages/:slug" component={LandingPage} />
      <Route path="/directory" component={AttendeeDirectory} />
      <Route path="/contact" component={Contact} />
      <Route path="/resources" component={Resources} />
      <Route path="/cookies-policy" component={CookiesPolicy} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
      </Switch>
      <MobileBottomNav />
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <SessionReminders />
          <CookieConsent />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
