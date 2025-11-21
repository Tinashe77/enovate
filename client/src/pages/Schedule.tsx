import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Calendar, Clock, MapPin, Video, Bookmark, BookmarkCheck, Zap } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";
import AddToCalendar from "@/components/AddToCalendar";
import Navigation from "@/components/Navigation";

const SESSION_TYPE_COLORS = {
  keynote: "bg-primary text-primary-foreground",
  workshop: "bg-secondary text-secondary-foreground",
  panel: "bg-accent text-accent-foreground",
  networking: "bg-purple-500 text-white",
  exhibition: "bg-blue-500 text-white",
};

const SESSION_TYPE_LABELS = {
  keynote: "Keynote",
  workshop: "Workshop",
  panel: "Panel Discussion",
  networking: "Networking",
  exhibition: "Exhibition",
};

export default function Schedule() {
  const { isAuthenticated } = useAuth();
  const [selectedDay, setSelectedDay] = useState<string>("all");
  
  const { data: sessions = [], isLoading } = trpc.session.list.useQuery();
  const { data: savedSessions = [] } = trpc.session.getMySavedSessions.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const utils = trpc.useUtils();

  const saveSessionMutation = trpc.session.saveSession.useMutation({
    onSuccess: () => {
      utils.session.getMySavedSessions.invalidate();
      toast.success("Session added to your agenda");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to save session");
    },
  });

  const removeSavedSessionMutation = trpc.session.removeSavedSession.useMutation({
    onSuccess: () => {
      utils.session.getMySavedSessions.invalidate();
      toast.success("Session removed from your agenda");
    },
  });

  const savedSessionIds = useMemo(() => {
    return new Set(savedSessions.map(s => s.sessionId));
  }, [savedSessions]);

  const sessionsByDay = useMemo(() => {
    const grouped: Record<string, typeof sessions> = {};
    sessions.forEach(session => {
      const date = new Date(session.startTime).toLocaleDateString('en-US', { 
        weekday: 'long', 
        month: 'long', 
        day: 'numeric' 
      });
      if (!grouped[date]) grouped[date] = [];
      grouped[date].push(session);
    });
    return grouped;
  }, [sessions]);

  const days = Object.keys(sessionsByDay);
  const displaySessions = selectedDay === "all" ? sessions : sessionsByDay[selectedDay] || [];

  const toggleSaveSession = (sessionId: number) => {
    if (!isAuthenticated) {
      toast.error("Please sign in to save sessions");
      return;
    }
    if (savedSessionIds.has(sessionId)) {
      removeSavedSessionMutation.mutate({ sessionId });
    } else {
      saveSessionMutation.mutate({ sessionId });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Zap className="h-12 w-12 animate-pulse text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading schedule...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      {/* Header */}
      <div className="border-b bg-muted/30">
        <div className="container py-12">
          <div className="mb-4">
            <Link href="/" className="text-sm text-muted-foreground hover:text-primary inline-flex items-center gap-2">
              ← Back to Home
            </Link>
          </div>
          <h1 className="text-4xl font-bold mb-4">Event Schedule</h1>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Explore our comprehensive 3-day program featuring keynotes, workshops, and networking sessions.
          </p>
        </div>
      </div>

      {/* Day Filter */}
      <div className="border-b bg-background sticky top-0 z-10">
        <div className="container py-4">
          <div className="flex gap-2 overflow-x-auto">
            <Button
              variant={selectedDay === "all" ? "default" : "outline"}
              onClick={() => setSelectedDay("all")}
            >
              All Days
            </Button>
            {days.map(day => (
              <Button
                key={day}
                variant={selectedDay === day ? "default" : "outline"}
                onClick={() => setSelectedDay(day)}
              >
                {day}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Sessions */}
      <div className="container py-8">
        {displaySessions.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg text-muted-foreground">
                Schedule coming soon! Check back later for updates.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {displaySessions.map(session => {
              const isSaved = savedSessionIds.has(session.id);
              const startTime = new Date(session.startTime);
              const endTime = new Date(session.endTime);

              return (
                <Card key={session.id} className="overflow-hidden">
                  <CardHeader className="pb-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge className={SESSION_TYPE_COLORS[session.sessionType]}>
                            {SESSION_TYPE_LABELS[session.sessionType]}
                          </Badge>
                          {session.featured && (
                            <Badge variant="outline" className="border-accent text-accent">
                              Featured
                            </Badge>
                          )}
                        </div>
                        <CardTitle className="text-2xl mb-2">{session.title}</CardTitle>
                        <CardDescription className="text-base">
                          {session.description}
                        </CardDescription>
                      </div>
                      {isAuthenticated && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => toggleSaveSession(session.id)}
                          className="flex-shrink-0"
                        >
                          {isSaved ? (
                            <BookmarkCheck className="h-5 w-5 text-primary" />
                          ) : (
                            <Bookmark className="h-5 w-5" />
                          )}
                        </Button>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-4 text-sm mb-4">
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-muted-foreground" />
                        <span>
                          {startTime.toLocaleTimeString('en-US', { 
                            hour: 'numeric', 
                            minute: '2-digit' 
                          })} - {endTime.toLocaleTimeString('en-US', { 
                            hour: 'numeric', 
                            minute: '2-digit' 
                          })}
                        </span>
                      </div>
                      {session.location && (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span>{session.location}</span>
                        </div>
                      )}
                      {session.virtualLink && (
                        <div className="flex items-center gap-2">
                          <Video className="h-4 w-4 text-muted-foreground" />
                          <span>Virtual attendance available</span>
                        </div>
                      )}
                      {session.capacity && (
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground">
                            Capacity: {session.capacity} attendees
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="mt-4 pt-4 border-t">
                      <AddToCalendar
                        event={{
                          title: session.title,
                          description: session.description || '',
                          location: session.location || 'E-novate Expo, Harare, Zimbabwe',
                          startTime: new Date(session.startTime),
                          endTime: new Date(session.endTime),
                        }}
                        filename={`${session.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.ics`}
                      />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
