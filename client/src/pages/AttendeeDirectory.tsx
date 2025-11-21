import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Search, Users, Calendar, Linkedin, Twitter, Mail, Briefcase, Building2 } from "lucide-react";
import { toast } from "sonner";
import { Link } from "wouter";
import Navigation from "@/components/Navigation";

export default function AttendeeDirectory() {
  const { isAuthenticated } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAttendee, setSelectedAttendee] = useState<any>(null);
  const [meetingNotes, setMeetingNotes] = useState("");

  const { data: directory = [] } = trpc.networking.getDirectory.useQuery();
  const { data: searchResults } = trpc.networking.searchDirectory.useQuery(
    { query: searchQuery },
    { enabled: searchQuery.length >= 2 }
  );

  const requestMeetingMutation = trpc.networking.requestMeeting.useMutation({
    onSuccess: () => {
      toast.success("Meeting request sent!");
      setSelectedAttendee(null);
      setMeetingNotes("");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to send meeting request");
    },
  });

  const displayedProfiles = searchQuery.length >= 2 ? searchResults : directory;

  const handleRequestMeeting = (attendeeId: number) => {
    if (!isAuthenticated) {
      toast.error("Please log in to request meetings");
      return;
    }
    requestMeetingMutation.mutate({
      recipientId: attendeeId,
      notes: meetingNotes,
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <Navigation />
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur">
        <div className="container py-8">
          <div className="flex items-center gap-3 mb-2">
            <Users className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-bold">Attendee Directory</h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Connect with fellow attendees and expand your professional network
          </p>
        </div>
      </div>

      <div className="container py-8">
        {/* Search */}
        <div className="mb-8">
          <div className="relative max-w-2xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by name, company, job title, or interests..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12 text-lg"
            />
          </div>
        </div>

        {/* Directory Grid */}
        {displayedProfiles && displayedProfiles.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedProfiles.map((item: any) => {
              const { profile, attendee } = item;
              return (
                <Card key={attendee.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-2">{attendee.fullName}</CardTitle>
                        {attendee.jobTitle && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-1">
                            <Briefcase className="h-4 w-4" />
                            <span>{attendee.jobTitle}</span>
                          </div>
                        )}
                        {attendee.organization && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Building2 className="h-4 w-4" />
                            <span>{attendee.organization}</span>
                          </div>
                        )}
                      </div>
                      {profile.openToNetworking && (
                        <Badge variant="secondary" className="ml-2">
                          Open to connect
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {profile.bio && (
                      <p className="text-sm text-muted-foreground line-clamp-3">{profile.bio}</p>
                    )}

                    {profile.interests && (
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground mb-2">Interests</p>
                        <div className="flex flex-wrap gap-1">
                          {profile.interests.split(",").map((interest: string, idx: number) => (
                            <Badge key={idx} variant="outline" className="text-xs">
                              {interest.trim()}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-2 pt-2">
                      {profile.linkedIn && (
                        <a
                          href={profile.linkedIn}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted-foreground hover:text-primary transition-colors"
                        >
                          <Linkedin className="h-5 w-5" />
                        </a>
                      )}
                      {profile.twitter && (
                        <a
                          href={profile.twitter}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted-foreground hover:text-primary transition-colors"
                        >
                          <Twitter className="h-5 w-5" />
                        </a>
                      )}
                      {attendee.email && (
                        <a
                          href={`mailto:${attendee.email}`}
                          className="text-muted-foreground hover:text-primary transition-colors"
                        >
                          <Mail className="h-5 w-5" />
                        </a>
                      )}
                    </div>

                    {profile.openToNetworking && isAuthenticated && (
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button className="w-full" size="sm" onClick={() => setSelectedAttendee(attendee)}>
                            <Calendar className="mr-2 h-4 w-4" />
                            Request Meeting
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Request Meeting with {attendee.fullName}</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4 pt-4">
                            <div>
                              <Label>Message (Optional)</Label>
                              <Textarea
                                placeholder="Introduce yourself and suggest a meeting topic..."
                                value={meetingNotes}
                                onChange={(e) => setMeetingNotes(e.target.value)}
                                rows={4}
                              />
                            </div>
                            <Button
                              className="w-full"
                              onClick={() => handleRequestMeeting(attendee.id)}
                              disabled={requestMeetingMutation.isPending}
                            >
                              {requestMeetingMutation.isPending ? "Sending..." : "Send Request"}
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg text-muted-foreground mb-2">No attendees found</p>
              <p className="text-sm text-muted-foreground">
                {searchQuery
                  ? "Try adjusting your search terms"
                  : "Attendees will appear here once they opt-in to the directory"}
              </p>
            </CardContent>
          </Card>
        )}

        {/* CTA for non-authenticated users */}
        {!isAuthenticated && (
          <Card className="mt-8 border-primary/20 bg-primary/5">
            <CardContent className="py-8 text-center">
              <h3 className="text-xl font-semibold mb-2">Want to connect with attendees?</h3>
              <p className="text-muted-foreground mb-4">
                Register for the event to request meetings and expand your network
              </p>
              <Link href="/register">
                <Button size="lg">Register Now</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
