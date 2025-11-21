import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl, APP_LOGO } from "@/const";
import { 
  LayoutDashboard, 
  Users, 
  Building2, 
  Calendar,
  UserCircle,
  Bell,
  BarChart3,
  Settings,
  Zap,
  TrendingUp,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  Video,
  LogOut
} from "lucide-react";
import { toast } from "sonner";
import { Link, useLocation } from "wouter";
import AttendeeManagement from "@/components/AttendeeManagement";
import ExhibitorManagement from "@/components/ExhibitorManagement";
import AnnouncementManagement from "@/components/AnnouncementManagement";
import SessionManagement from "@/components/SessionManagement";
import SpeakerManagement from "@/components/SpeakerManagement";
import LandingPageManagement from "@/components/LandingPageManagement";
import AnalyticsDashboard from "@/components/AnalyticsDashboard";
import ContentManagement from "@/components/ContentManagement";

type AdminTab = "overview" | "analytics" | "attendees" | "exhibitors" | "sessions" | "speakers" | "announcements" | "pages" | "content";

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
      size="sm"
      onClick={() => logout.mutate()}
      disabled={logout.isPending}
    >
      <LogOut className="mr-2 h-4 w-4" />
      {logout.isPending ? "Logging out..." : "Logout"}
    </Button>
  );
}

export default function Admin() {
  const { user, isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [activeTab, setActiveTab] = useState<AdminTab>("overview");

  const { data: attendees = [] } = trpc.attendee.list.useQuery(
    undefined,
    { enabled: isAuthenticated && user?.role === "admin" }
  );
  
  const { data: exhibitors = [] } = trpc.exhibitor.listAll.useQuery(
    undefined,
    { enabled: isAuthenticated && user?.role === "admin" }
  );
  
  const { data: sessions = [] } = trpc.session.list.useQuery();
  const { data: speakers = [] } = trpc.speaker.list.useQuery();
  const { data: announcements = [] } = trpc.announcement.list.useQuery();

  // Calculate statistics
  const stats = {
    totalAttendees: attendees.length,
    checkedInAttendees: attendees.filter(a => a.checkedIn).length,
    totalExhibitors: exhibitors.length,
    approvedExhibitors: exhibitors.filter(e => e.approved).length,
    pendingExhibitors: exhibitors.filter(e => !e.approved).length,
    totalSessions: sessions.length,
    totalSpeakers: speakers.length,
    inPersonAttendees: attendees.filter(a => a.attendanceType === "in-person").length,
    virtualAttendees: attendees.filter(a => a.attendanceType === "virtual").length,
    hybridAttendees: attendees.filter(a => a.attendanceType === "hybrid").length,
  };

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
            <Settings className="h-12 w-12 text-primary mx-auto mb-4" />
            <CardTitle>Admin Access Required</CardTitle>
            <CardDescription>
              Please sign in with an admin account to access the dashboard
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

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <CardTitle>Access Denied</CardTitle>
            <CardDescription>
              You don't have permission to access the admin dashboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" onClick={() => setLocation("/")}>
              Go to Homepage
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const navItems = [
    { id: "overview" as AdminTab, label: "Overview", icon: LayoutDashboard },
    { id: "analytics" as AdminTab, label: "Analytics", icon: BarChart3 },
    { id: "attendees" as AdminTab, label: "Attendees", icon: Users },
    { id: "exhibitors" as AdminTab, label: "Exhibitors", icon: Building2 },
    { id: "sessions" as AdminTab, label: "Sessions", icon: Calendar },
    { id: "speakers" as AdminTab, label: "Speakers", icon: UserCircle },
    { id: "announcements" as AdminTab, label: "Announcements", icon: Bell },
    { id: "pages" as AdminTab, label: "Landing Pages", icon: FileText },
    { id: "content" as AdminTab, label: "Content Hub", icon: Video },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-background sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <div className="flex items-center gap-3 cursor-pointer">
                <img src={APP_LOGO} alt="E-novate" className="h-8 w-auto" />
              </div>
            </Link>
            <Badge className="bg-primary">Admin Dashboard</Badge>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">
              Welcome, {user?.name}
            </span>
            <Link href="/">
              <Button variant="outline" size="sm">Exit Admin</Button>
            </Link>
            <LogoutButton />
          </div>
        </div>
      </div>

      <div className="container py-8">
        <div className="grid lg:grid-cols-5 gap-8">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Navigation</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <nav className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                          isActive
                            ? "bg-primary text-primary-foreground"
                            : "hover:bg-muted"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-4">
            {activeTab === "overview" && (
              <div className="space-y-8">
                <div>
                  <h1 className="text-3xl font-bold mb-2">Dashboard Overview</h1>
                  <p className="text-muted-foreground">
                    Monitor event metrics and manage all aspects of E-novate Expo 2025
                  </p>
                </div>

                {/* Key Metrics */}
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardDescription>Total Attendees</CardDescription>
                        <Users className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-primary">{stats.totalAttendees}</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {stats.checkedInAttendees} checked in
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardDescription>Exhibitors</CardDescription>
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-secondary">{stats.approvedExhibitors}</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {stats.pendingExhibitors} pending approval
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardDescription>Sessions</CardDescription>
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold text-accent">{stats.totalSessions}</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Across 3 days
                      </p>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardDescription>Speakers</CardDescription>
                        <UserCircle className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold">{stats.totalSpeakers}</div>
                      <p className="text-xs text-muted-foreground mt-1">
                        Industry experts
                      </p>
                    </CardContent>
                  </Card>
                </div>

                {/* Charts and Analytics */}
                <div className="grid md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <div className="flex items-center gap-2">
                        <BarChart3 className="h-5 w-5 text-primary" />
                        <CardTitle>Attendance Breakdown</CardTitle>
                      </div>
                      <CardDescription>Registration by attendance type</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">In-Person</span>
                          <span className="font-medium">{stats.inPersonAttendees}</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className="bg-primary h-2 rounded-full transition-all"
                            style={{ width: `${(stats.inPersonAttendees / stats.totalAttendees) * 100}%` }}
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Virtual</span>
                          <span className="font-medium">{stats.virtualAttendees}</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className="bg-secondary h-2 rounded-full transition-all"
                            style={{ width: `${(stats.virtualAttendees / stats.totalAttendees) * 100}%` }}
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">Hybrid</span>
                          <span className="font-medium">{stats.hybridAttendees}</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div 
                            className="bg-accent h-2 rounded-full transition-all"
                            style={{ width: `${(stats.hybridAttendees / stats.totalAttendees) * 100}%` }}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5 text-primary" />
                        <CardTitle>Quick Stats</CardTitle>
                      </div>
                      <CardDescription>Event performance metrics</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                            <CheckCircle2 className="h-5 w-5 text-green-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium">Check-in Rate</p>
                            <p className="text-xs text-muted-foreground">Attendees checked in</p>
                          </div>
                        </div>
                        <div className="text-2xl font-bold">
                          {stats.totalAttendees > 0 
                            ? Math.round((stats.checkedInAttendees / stats.totalAttendees) * 100)
                            : 0}%
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <Building2 className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium">Exhibitor Approval</p>
                            <p className="text-xs text-muted-foreground">Applications approved</p>
                          </div>
                        </div>
                        <div className="text-2xl font-bold">
                          {stats.totalExhibitors > 0
                            ? Math.round((stats.approvedExhibitors / stats.totalExhibitors) * 100)
                            : 0}%
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-full bg-orange-100 flex items-center justify-center">
                            <Clock className="h-5 w-5 text-orange-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium">Days Until Event</p>
                            <p className="text-xs text-muted-foreground">December 8, 2025</p>
                          </div>
                        </div>
                        <div className="text-2xl font-bold">
                          {Math.max(0, Math.ceil((new Date("2025-12-08").getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Recent Activity */}
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Registrations</CardTitle>
                    <CardDescription>Latest attendee sign-ups</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {attendees.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-8">
                        No registrations yet
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {attendees.slice(0, 5).map((attendee) => (
                          <div key={attendee.id} className="flex items-center justify-between p-3 border rounded-lg">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                                <Users className="h-5 w-5 text-primary" />
                              </div>
                              <div>
                                <p className="font-medium">{attendee.fullName}</p>
                                <p className="text-sm text-muted-foreground">{attendee.email}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <Badge variant={attendee.checkedIn ? "default" : "outline"}>
                                {attendee.checkedIn ? "Checked In" : attendee.attendanceType}
                              </Badge>
                              <p className="text-xs text-muted-foreground mt-1">
                                {new Date(attendee.registrationDate).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            )}

            {activeTab === "analytics" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">Analytics & Insights</h2>
                    <p className="text-muted-foreground">Comprehensive event metrics and trends</p>
                  </div>
                  <Button onClick={() => setActiveTab("overview")}>
                    Back to Overview
                  </Button>
                </div>
                
                <AnalyticsDashboard />
              </div>
            )}

            {activeTab === "attendees" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">Attendee Management</h2>
                    <p className="text-muted-foreground">Manage registrations and check-ins</p>
                  </div>
                  <Button onClick={() => setActiveTab("overview")}>
                    Back to Overview
                  </Button>
                </div>
                
                <AttendeeManagement />
              </div>
            )}

            {activeTab === "exhibitors" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">Exhibitor Management</h2>
                    <p className="text-muted-foreground">Review and approve exhibitor applications</p>
                  </div>
                  <Button onClick={() => setActiveTab("overview")}>
                    Back to Overview
                  </Button>
                </div>

                <ExhibitorManagement />
              </div>
            )}

            {activeTab === "announcements" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">Announcements</h2>
                    <p className="text-muted-foreground">Communicate with attendees in real-time</p>
                  </div>
                  <Button onClick={() => setActiveTab("overview")}>
                    Back to Overview
                  </Button>
                </div>

                <AnnouncementManagement />
              </div>
            )}

            {activeTab === "sessions" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">Session Management</h2>
                    <p className="text-muted-foreground">Manage event sessions and schedules</p>
                  </div>
                  <Button onClick={() => setActiveTab("overview")}>
                    Back to Overview
                  </Button>
                </div>

                <SessionManagement />
              </div>
            )}

            {activeTab === "speakers" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-bold">Speaker Management</h2>
                    <p className="text-muted-foreground">Manage event speakers and their profiles</p>
                  </div>
                  <Button onClick={() => setActiveTab("overview")}>
                    Back to Overview
                  </Button>
                </div>

                <SpeakerManagement />
              </div>
            )}

            {activeTab === "pages" && (
              <div>
                <LandingPageManagement />
              </div>
            )}

            {activeTab === "content" && (
              <div>
                <ContentManagement />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
