import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { Users, UserCheck, Building2, Calendar, TrendingUp, TrendingDown } from "lucide-react";
import { useMemo } from "react";

export default function AnalyticsDashboard() {
  const { data: attendees = [] } = trpc.attendee.list.useQuery();
  const { data: exhibitors = [] } = trpc.exhibitor.list.useQuery();
  const { data: sessions = [] } = trpc.session.list.useQuery();

  // Calculate analytics
  const analytics = useMemo(() => {
    const totalAttendees = attendees.length;
    const checkedInCount = attendees.filter((a: any) => a.checkedIn).length;
    const checkInRate = totalAttendees > 0 ? (checkedInCount / totalAttendees * 100).toFixed(1) : "0";
    
    const attendanceByType = {
      inPerson: attendees.filter((a: any) => a.attendanceType === "in-person").length,
      virtual: attendees.filter((a: any) => a.attendanceType === "virtual").length,
      hybrid: attendees.filter((a: any) => a.attendanceType === "hybrid").length,
    };

    const approvedExhibitors = exhibitors.filter((e: any) => e.approved).length;
    const pendingExhibitors = exhibitors.filter((e: any) => !e.approved).length;

    // Registration trend (last 7 days)
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      return date.toISOString().split('T')[0];
    });

    const registrationTrend = last7Days.map(date => {
      const count = attendees.filter((a: any) => {
        const regDate = new Date(a.registrationDate).toISOString().split('T')[0];
        return regDate === date;
      }).length;
      return { date, count };
    });

    // Session popularity (top 5)
    const sessionPopularity = sessions
      .map((session: any) => ({
        title: session.title,
        registrations: session.registrations || 0,
        capacity: session.capacity || 0,
        fillRate: session.capacity ? ((session.registrations || 0) / session.capacity * 100).toFixed(1) : "0"
      }))
      .sort((a: any, b: any) => b.registrations - a.registrations)
      .slice(0, 5);

    return {
      totalAttendees,
      checkedInCount,
      checkInRate,
      attendanceByType,
      approvedExhibitors,
      pendingExhibitors,
      totalSessions: sessions.length,
      registrationTrend,
      sessionPopularity
    };
  }, [attendees, exhibitors, sessions]);

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Attendees</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{analytics.totalAttendees}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Registered participants
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Check-In Rate</CardTitle>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{analytics.checkInRate}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              {analytics.checkedInCount} of {analytics.totalAttendees} checked in
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Exhibitors</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{analytics.approvedExhibitors}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {analytics.pendingExhibitors} pending approval
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">Sessions</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{analytics.totalSessions}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Scheduled events
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Registration Trend */}
        <Card>
          <CardHeader>
            <CardTitle>Registration Trend (Last 7 Days)</CardTitle>
            <CardDescription>Daily new registrations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {analytics.registrationTrend.map((day, index) => {
                const maxCount = Math.max(...analytics.registrationTrend.map(d => d.count), 1);
                const percentage = (day.count / maxCount) * 100;
                const dateObj = new Date(day.date);
                const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
                
                return (
                  <div key={index} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">{dayName}</span>
                      <span className="font-medium">{day.count}</span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Attendance Type Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Attendance Type Distribution</CardTitle>
            <CardDescription>How attendees plan to participate</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-primary"></div>
                    <span>In-Person</span>
                  </div>
                  <span className="font-medium">{analytics.attendanceByType.inPerson}</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-primary rounded-full"
                    style={{ width: `${analytics.totalAttendees > 0 ? (analytics.attendanceByType.inPerson / analytics.totalAttendees * 100) : 0}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-secondary"></div>
                    <span>Virtual</span>
                  </div>
                  <span className="font-medium">{analytics.attendanceByType.virtual}</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-secondary rounded-full"
                    style={{ width: `${analytics.totalAttendees > 0 ? (analytics.attendanceByType.virtual / analytics.totalAttendees * 100) : 0}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-accent"></div>
                    <span>Hybrid</span>
                  </div>
                  <span className="font-medium">{analytics.attendanceByType.hybrid}</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-accent rounded-full"
                    style={{ width: `${analytics.totalAttendees > 0 ? (analytics.attendanceByType.hybrid / analytics.totalAttendees * 100) : 0}%` }}
                  />
                </div>
              </div>

              {/* Pie Chart Visualization */}
              <div className="pt-4 flex justify-center">
                <div className="relative w-48 h-48">
                  <svg viewBox="0 0 100 100" className="transform -rotate-90">
                    {(() => {
                      const total = analytics.totalAttendees || 1;
                      const inPersonPercent = (analytics.attendanceByType.inPerson / total) * 100;
                      const virtualPercent = (analytics.attendanceByType.virtual / total) * 100;
                      const hybridPercent = (analytics.attendanceByType.hybrid / total) * 100;
                      
                      let currentAngle = 0;
                      const createSlice = (percent: number, color: string) => {
                        const angle = (percent / 100) * 360;
                        const startAngle = currentAngle;
                        currentAngle += angle;
                        
                        if (percent === 0) return null;
                        
                        const x1 = 50 + 40 * Math.cos((startAngle - 90) * Math.PI / 180);
                        const y1 = 50 + 40 * Math.sin((startAngle - 90) * Math.PI / 180);
                        const x2 = 50 + 40 * Math.cos((startAngle + angle - 90) * Math.PI / 180);
                        const y2 = 50 + 40 * Math.sin((startAngle + angle - 90) * Math.PI / 180);
                        const largeArc = angle > 180 ? 1 : 0;
                        
                        return (
                          <path
                            d={`M 50 50 L ${x1} ${y1} A 40 40 0 ${largeArc} 1 ${x2} ${y2} Z`}
                            fill={color}
                          />
                        );
                      };
                      
                      return (
                        <>
                          {createSlice(inPersonPercent, "oklch(var(--primary))")}
                          {createSlice(virtualPercent, "oklch(var(--secondary))")}
                          {createSlice(hybridPercent, "oklch(var(--accent))")}
                        </>
                      );
                    })()}
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-2xl font-bold">{analytics.totalAttendees}</div>
                      <div className="text-xs text-muted-foreground">Total</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Session Popularity */}
      <Card>
        <CardHeader>
          <CardTitle>Top 5 Popular Sessions</CardTitle>
          <CardDescription>Sessions with highest registration rates</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analytics.sessionPopularity.length > 0 ? (
              analytics.sessionPopularity.map((session: any, index: number) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="flex-shrink-0 h-6 w-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">
                          {index + 1}
                        </span>
                        <h4 className="font-medium text-sm truncate">{session.title}</h4>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="text-sm text-muted-foreground">
                        {session.registrations}/{session.capacity}
                      </span>
                      <span className="text-sm font-medium">{session.fillRate}%</span>
                      {parseFloat(session.fillRate) >= 80 ? (
                        <TrendingUp className="h-4 w-4 text-green-600" />
                      ) : (
                        <TrendingDown className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden ml-8">
                    <div 
                      className={`h-full rounded-full ${parseFloat(session.fillRate) >= 80 ? 'bg-green-600' : 'bg-primary'}`}
                      style={{ width: `${session.fillRate}%` }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-muted-foreground text-center py-8">
                No session data available yet
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
