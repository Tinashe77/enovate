import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Calendar, Clock, MapPin, User, AlertCircle, Filter } from "lucide-react";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function MyProgram() {
  const [selectedDate, setSelectedDate] = useState<string>("all");
  const [selectedVenue, setSelectedVenue] = useState<string>("all");

  const { data: savedSessions = [], refetch } = trpc.session.getMySavedSessions.useQuery();
  const { data: allSessions = [] } = trpc.session.list.useQuery();
  const { data: speakers = [] } = trpc.speaker.list.useQuery();

  const unsaveMutation = trpc.session.unsaveSession.useMutation({
    onSuccess: () => {
      toast.success("Session removed from your program");
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to remove session");
    },
  });

  // Get my saved sessions with full details
  const mySessions = allSessions.filter(session =>
    savedSessions.some(saved => saved.sessionId === session.id)
  );

  // Extract unique dates and venues
  const dates = Array.from(new Set(mySessions.map(s => 
    new Date(s.startTime).toLocaleDateString()
  ))).sort();

  const venues = Array.from(new Set(mySessions.map(s => s.location).filter(Boolean)));

  // Filter sessions
  const filteredSessions = mySessions.filter(session => {
    const matchesDate = selectedDate === "all" || 
      new Date(session.startTime).toLocaleDateString() === selectedDate;
    const matchesVenue = selectedVenue === "all" || session.location === selectedVenue;
    return matchesDate && matchesVenue;
  });

  // Group by date and time to detect conflicts
  const sessionsByDateTime = filteredSessions.reduce((acc, session) => {
    const date = new Date(session.startTime).toLocaleDateString();
    const timeKey = `${date}-${new Date(session.startTime).getTime()}`;
    
    if (!acc[timeKey]) {
      acc[timeKey] = [];
    }
    acc[timeKey].push(session);
    return acc;
  }, {} as Record<string, typeof filteredSessions>);

  // Check for time conflicts
  const hasConflicts = (session: typeof mySessions[0]) => {
    const sessionStart = new Date(session.startTime).getTime();
    const sessionEnd = new Date(session.endTime).getTime();
    
    return mySessions.some(other => {
      if (other.id === session.id) return false;
      const otherStart = new Date(other.startTime).getTime();
      const otherEnd = new Date(other.endTime).getTime();
      
      return (sessionStart < otherEnd && sessionEnd > otherStart);
    });
  };

  // Sort sessions by date and time
  const sortedSessions = [...filteredSessions].sort((a, b) => 
    new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );

  // Group sessions by date for timeline view
  const sessionsByDate = sortedSessions.reduce((acc, session) => {
    const date = new Date(session.startTime).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    
    if (!acc[date]) {
      acc[date] = [];
    }
    acc[date].push(session);
    return acc;
  }, {} as Record<string, typeof sortedSessions>);

  return (
    <div className="space-y-6">
      {/* Header with Filters */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">My Program</h2>
          <p className="text-muted-foreground">
            {mySessions.length} session{mySessions.length !== 1 ? 's' : ''} in your personalized schedule
          </p>
        </div>
        
        <div className="flex gap-2">
          <Select value={selectedDate} onValueChange={setSelectedDate}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by date" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Dates</SelectItem>
              {dates.map(date => (
                <SelectItem key={date} value={date}>{date}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedVenue} onValueChange={setSelectedVenue}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by venue" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Venues</SelectItem>
              {venues.map(venue => (
                <SelectItem key={venue} value={venue!}>{venue}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Conflict Warning */}
      {mySessions.some(s => hasConflicts(s)) && (
        <Card className="border-orange-200 bg-orange-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-orange-600 mt-0.5" />
              <div>
                <p className="font-medium text-orange-900">Schedule Conflicts Detected</p>
                <p className="text-sm text-orange-700 mt-1">
                  Some sessions in your program overlap. Sessions with conflicts are marked below.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sessions Timeline */}
      {mySessions.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">
              You haven't added any sessions to your program yet
            </p>
            <Button onClick={() => window.location.href = "/schedule"}>
              Browse Schedule
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {Object.entries(sessionsByDate).map(([date, sessions]) => (
            <div key={date}>
              <div className="flex items-center gap-3 mb-4">
                <div className="h-px flex-1 bg-border" />
                <h3 className="text-lg font-semibold text-muted-foreground">{date}</h3>
                <div className="h-px flex-1 bg-border" />
              </div>

              <div className="space-y-4">
                {sessions.map(session => {
                  const speaker = speakers.find(s => s.id === session.speakerId);
                  const conflict = hasConflicts(session);

                  return (
                    <Card key={session.id} className={conflict ? "border-orange-300" : ""}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <h4 className="text-lg font-semibold">{session.title}</h4>
                              <Badge variant="outline">{session.sessionType}</Badge>
                              {conflict && (
                                <Badge variant="destructive" className="gap-1">
                                  <AlertCircle className="h-3 w-3" />
                                  Conflict
                                </Badge>
                              )}
                            </div>

                            <p className="text-sm text-muted-foreground mb-4">
                              {session.description}
                            </p>

                            <div className="grid sm:grid-cols-2 gap-3 text-sm">
                              <div className="flex items-center gap-2 text-muted-foreground">
                                <Clock className="h-4 w-4" />
                                {new Date(session.startTime).toLocaleTimeString([], { 
                                  hour: '2-digit', 
                                  minute: '2-digit' 
                                })} - {new Date(session.endTime).toLocaleTimeString([], { 
                                  hour: '2-digit', 
                                  minute: '2-digit' 
                                })}
                              </div>

                              {session.location && (
                                <div className="flex items-center gap-2 text-muted-foreground">
                                  <MapPin className="h-4 w-4" />
                                  {session.location}
                                </div>
                              )}

                              {speaker && (
                                <div className="flex items-center gap-2 text-muted-foreground">
                                  <User className="h-4 w-4" />
                                  {speaker.name}
                                </div>
                              )}
                            </div>
                          </div>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const saved = savedSessions.find(s => s.sessionId === session.id);
                              if (saved) {
                                unsaveMutation.mutate({ id: saved.id });
                              }
                            }}
                            disabled={unsaveMutation.isPending}
                          >
                            Remove
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
