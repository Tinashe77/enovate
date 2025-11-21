import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { 
  Calendar, 
  Users, 
  Building2, 
  Bell, 
  Bookmark, 
  CheckCircle2,
  Clock,
  MapPin,
  Zap,
  ArrowRight,
  LogOut
} from "lucide-react";
import { toast } from "sonner";
import { Link, useLocation } from "wouter";
import AttendeeQRCode from "@/components/AttendeeQRCode";
import MyProgram from "@/components/MyProgram";
import NetworkingProfile from "@/components/NetworkingProfile";
import MyMeetings from "@/components/MyMeetings";
import SocialShare from "@/components/SocialShare";

function LogoutButton() {
  const [, setLocation] = useLocation();
  const logout = trpc.auth.logout.useMutation({
    onSuccess: () => {
      toast.success("Logged out successfully");
      setLocation("/");
      window.location.reload();
    },
    onError: () => {
      toast.error("Failed to logout");
    },
  });

  return (
    <Button
      variant="outline"
      onClick={() => logout.mutate()}
      disabled={logout.isPending}
    >
      <LogOut className="mr-2 h-4 w-4" />
      {logout.isPending ? "Logging out..." : "Logout"}
    </Button>
  );
}

export default function Dashboard() {
  const { user, isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();
  
  const { data: attendee } = trpc.attendee.getMyRegistration.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );
  
  const { data: savedSessions = [] } = trpc.session.getMySavedSessions.useQuery(
    undefined,
    { enabled: isAuthenticated && !!attendee }
  );
  
  const { data: allSessions = [] } = trpc.session.list.useQuery();
  const { data: announcements = [] } = trpc.announcement.list.useQuery();

  const mySessions = allSessions.filter(session => 
    savedSessions.some(saved => saved.sessionId === session.id)
  );

  const upcomingSessions = mySessions
    .filter(s => new Date(s.startTime) > new Date())
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
    .slice(0, 3);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Zap className="h-8 w-8 animate-pulse text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <Zap className="h-12 w-12 text-primary mx-auto mb-4" />
            <CardTitle>Sign In Required</CardTitle>
            <CardDescription>
              Please sign in to access your dashboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" onClick={() => window.location.href = getLoginUrl()}>
              Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!attendee) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <Calendar className="h-12 w-12 text-primary mx-auto mb-4" />
            <CardTitle>Complete Your Registration</CardTitle>
            <CardDescription>
              Register as an attendee to access your personalized dashboard
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button className="w-full" onClick={() => setLocation("/register")}>
              Register Now
            </Button>
            <div className="text-center">
              <Link href="/" className="text-sm text-muted-foreground hover:text-primary">
                ← Back to Home
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-muted/30">
        <div className="container py-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold">Welcome back, {user?.name || attendee.fullName}!</h1>
              <p className="text-muted-foreground mt-1">
                Your E-novate Expo 2025 Dashboard
              </p>
            </div>
            <div className="flex gap-2">
              <Link href="/">
                <Button variant="outline">← Home</Button>
              </Link>
              <LogoutButton />
            </div>
          </div>
          
          {/* Registration Status */}
          <Card className="bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20">
            <CardContent className="py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
                    <CheckCircle2 className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <p className="font-semibold">Registration Confirmed</p>
                    <p className="text-sm text-muted-foreground">
                      {attendee.attendanceType === "in-person" && "In-Person Attendance"}
                      {attendee.attendanceType === "virtual" && "Virtual Attendance"}
                      {attendee.attendanceType === "hybrid" && "Hybrid Attendance"}
                    </p>
                  </div>
                </div>
                {attendee.checkedIn && (
                  <Badge className="bg-green-600 text-white">
                    Checked In
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* My Program */}
            <MyProgram />

            {/* Quick Actions */}
            <div>
              <h2 className="text-2xl font-bold mb-6">Quick Actions</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <Card className="cursor-pointer hover:border-primary transition-colors" onClick={() => setLocation("/schedule")}>
                  <CardHeader>
                    <Calendar className="h-8 w-8 text-primary mb-2" />
                    <CardTitle className="text-lg">View Schedule</CardTitle>
                    <CardDescription>
                      Browse all sessions and build your agenda
                    </CardDescription>
                  </CardHeader>
                </Card>
                
                <Card className="cursor-pointer hover:border-primary transition-colors" onClick={() => setLocation("/exhibitors")}>
                  <CardHeader>
                    <Building2 className="h-8 w-8 text-secondary mb-2" />
                    <CardTitle className="text-lg">Explore Exhibitors</CardTitle>
                    <CardDescription>
                      Discover companies and solutions
                    </CardDescription>
                  </CardHeader>
                </Card>
                
                <Card className="cursor-pointer hover:border-primary transition-colors" onClick={() => setLocation("/speakers")}>
                  <CardHeader>
                    <Users className="h-8 w-8 text-accent mb-2" />
                    <CardTitle className="text-lg">Meet Speakers</CardTitle>
                    <CardDescription>
                      Learn about our featured speakers
                    </CardDescription>
                  </CardHeader>
                </Card>
                
                <Card className="bg-gradient-to-br from-primary/10 to-secondary/10 border-primary/20">
                  <CardHeader>
                    <Zap className="h-8 w-8 text-primary mb-2" />
                    <CardTitle className="text-lg">Event Info</CardTitle>
                    <CardDescription>
                      December 8-10, 2025 • Harare, Zimbabwe
                    </CardDescription>
                  </CardHeader>
                </Card>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* QR Code */}
            <AttendeeQRCode
              attendeeId={attendee.id}
              fullName={attendee.fullName}
              email={attendee.email}
              checkedIn={attendee.checkedIn}
            />

            {/* Social Share */}
            <SocialShare attendeeName={attendee.fullName} />

            {/* Announcements */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Bell className="h-5 w-5 text-primary" />
                  <CardTitle>Announcements</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {announcements.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No announcements yet</p>
                ) : (
                  announcements.slice(0, 3).map(announcement => (
                    <div key={announcement.id} className="space-y-1">
                      <div className="flex items-start gap-2">
                        {announcement.priority === "high" && (
                          <Badge variant="destructive" className="text-xs">Important</Badge>
                        )}
                        <p className="font-medium text-sm flex-1">{announcement.title}</p>
                      </div>
                      <p className="text-sm text-muted-foreground">{announcement.content}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(announcement.publishedAt).toLocaleDateString()}
                      </p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Your Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Saved Sessions</span>
                  <span className="text-2xl font-bold text-primary">{savedSessions.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Days to Event</span>
                  <span className="text-2xl font-bold text-secondary">
                    {Math.max(0, Math.ceil((new Date("2025-12-08").getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
        
        {/* Networking Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          <NetworkingProfile />
          <MyMeetings />
        </div>
        
        {/* Directory CTA */}
        <Card className="mt-8 border-primary/20 bg-primary/5">
          <CardContent className="py-8 text-center">
            <Users className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">Connect with Other Attendees</h3>
            <p className="text-muted-foreground mb-4">
              Browse the attendee directory and schedule meetings with fellow participants
            </p>
            <Link href="/directory">
              <Button size="lg">
                <Users className="mr-2 h-5 w-5" />
                View Directory
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
