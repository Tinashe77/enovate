import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, BellOff, Clock, X } from "lucide-react";
import { toast } from "sonner";

export default function SessionReminders() {
  const { user, isAuthenticated } = useAuth();
  const [dismissed, setDismissed] = useState<Set<number>>(new Set());
  const [upcomingReminders, setUpcomingReminders] = useState<any[]>([]);

  const { data: savedSessions = [] } = trpc.session.getMySavedSessions.useQuery(
    undefined,
    { enabled: isAuthenticated, refetchInterval: 60000 } // Refetch every minute
  );

  useEffect(() => {
    if (!savedSessions.length) return;

    const now = new Date();
    const reminders: any[] = [];

    savedSessions.forEach((session: any) => {
      const sessionStart = new Date(session.startTime);
      const timeUntilSession = sessionStart.getTime() - now.getTime();
      const minutesUntil = Math.floor(timeUntilSession / (1000 * 60));

      // Show reminder if session is 15-30 minutes away
      if (minutesUntil > 0 && minutesUntil <= 30 && !dismissed.has(session.id)) {
        reminders.push({
          ...session,
          minutesUntil,
        });
      }
    });

    setUpcomingReminders(reminders);

    // Show toast notifications for sessions starting in 15 minutes
    reminders.forEach((session) => {
      if (session.minutesUntil === 15) {
        toast.info(`Session starting in 15 minutes: ${session.title}`, {
          description: `${session.location || "TBA"} at ${new Date(session.startTime).toLocaleTimeString()}`,
          duration: 10000,
        });
      }
    });
  }, [savedSessions, dismissed]);

  const handleDismiss = (sessionId: number) => {
    setDismissed((prev) => new Set(Array.from(prev).concat(sessionId)));
  };

  if (!isAuthenticated || upcomingReminders.length === 0) {
    return null;
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-sm space-y-2">
      {upcomingReminders.map((session) => (
        <Card key={session.id} className="shadow-lg border-primary">
          <CardHeader className="pb-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-primary animate-pulse" />
                <CardTitle className="text-sm">Session Reminder</CardTitle>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0"
                onClick={() => handleDismiss(session.id)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-2">
            <div>
              <p className="font-medium text-sm">{session.title}</p>
              <p className="text-xs text-muted-foreground">{session.location || "TBA"}</p>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-3 w-3 text-muted-foreground" />
              <span className="text-xs">
                Starting in {session.minutesUntil} minute{session.minutesUntil !== 1 ? "s" : ""}
              </span>
            </div>
            <Badge variant={session.minutesUntil <= 15 ? "destructive" : "secondary"} className="text-xs">
              {new Date(session.startTime).toLocaleTimeString([], {
                hour: "numeric",
                minute: "2-digit",
              })}
            </Badge>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
