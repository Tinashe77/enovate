import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import Navigation from "@/components/Navigation";
import { 
  Video, 
  FileText, 
  Image as ImageIcon, 
  Download, 
  Play, 
  Search,
  Clock,
  Eye,
  Calendar,
  User,
  ExternalLink
} from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";

export default function Resources() {
  const { isAuthenticated, loading } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const { data: sessions = [] } = trpc.session.list.useQuery();
  const { data: photos = [] } = trpc.gallery.list.useQuery();
  const { data: speakers = [] } = trpc.speaker.list.useQuery();
  
  const incrementViewMutation = trpc.content.incrementViewCount.useMutation();

  // Filter sessions with content
  const sessionsWithContent = sessions.filter(s => s.recordingUrl || s.slidesUrl);

  // Filter by search
  const filteredSessions = sessionsWithContent.filter(session =>
    session.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    session.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredPhotos = selectedCategory === "all" 
    ? photos 
    : photos.filter(p => p.category === selectedCategory);

  const handlePlayRecording = (sessionId: number) => {
    incrementViewMutation.mutate({ sessionId });
  };

  const formatDuration = (seconds?: number) => {
    if (!seconds) return "N/A";
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Navigation />
        <div className="animate-pulse">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <Navigation />
      
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white py-16">
        <div className="container">
          <h1 className="text-4xl font-bold mb-4">Event Resources</h1>
          <p className="text-lg text-white/90">
            Access session recordings, presentation slides, photos, and speaker information
          </p>
        </div>
      </div>

      <div className="container py-12">
        <Tabs defaultValue="recordings" className="space-y-8">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="recordings">
              <Video className="h-4 w-4 mr-2" />
              Recordings
            </TabsTrigger>
            <TabsTrigger value="slides">
              <FileText className="h-4 w-4 mr-2" />
              Slides
            </TabsTrigger>
            <TabsTrigger value="photos">
              <ImageIcon className="h-4 w-4 mr-2" />
              Photos
            </TabsTrigger>
            <TabsTrigger value="speakers">
              <User className="h-4 w-4 mr-2" />
              Speakers
            </TabsTrigger>
          </TabsList>

          {/* Session Recordings */}
          <TabsContent value="recordings" className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search recordings..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {filteredSessions.filter(s => s.recordingUrl).length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <Video className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No recordings available yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {filteredSessions.filter(s => s.recordingUrl).map(session => (
                  <Card key={session.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="aspect-video bg-muted relative group">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Button
                          size="lg"
                          className="rounded-full w-16 h-16"
                          onClick={() => {
                            handlePlayRecording(session.id);
                            window.open(session.recordingUrl!, '_blank');
                          }}
                        >
                          <Play className="h-6 w-6" />
                        </Button>
                      </div>
                      <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-sm">
                        <Clock className="h-3 w-3 inline mr-1" />
                        {formatDuration(session.recordingDuration || undefined)}
                      </div>
                    </div>
                    <CardHeader>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <CardTitle className="text-lg">{session.title}</CardTitle>
                          <CardDescription className="mt-2">
                            {session.description}
                          </CardDescription>
                        </div>
                        <Badge>{session.sessionType}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <div className="flex items-center gap-4">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {new Date(session.startTime).toLocaleDateString()}
                          </span>
                          <span className="flex items-center gap-1">
                            <Eye className="h-4 w-4" />
                            {session.viewCount || 0} views
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Presentation Slides */}
          <TabsContent value="slides" className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search slides..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            {filteredSessions.filter(s => s.slidesUrl).length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No slides available yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-3 gap-6">
                {filteredSessions.filter(s => s.slidesUrl).map(session => (
                  <Card key={session.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                        <FileText className="h-6 w-6 text-primary" />
                      </div>
                      <CardTitle className="text-lg">{session.title}</CardTitle>
                      <CardDescription>
                        {new Date(session.startTime).toLocaleDateString()}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <Button
                        className="w-full"
                        variant="outline"
                        onClick={() => {
                          window.open(session.slidesUrl!, '_blank');
                          toast.success("Opening slides...");
                        }}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download Slides
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Photo Gallery */}
          <TabsContent value="photos" className="space-y-6">
            <div className="flex items-center gap-4 flex-wrap">
              <Button
                variant={selectedCategory === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("all")}
              >
                All Photos
              </Button>
              <Button
                variant={selectedCategory === "keynote" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("keynote")}
              >
                Keynotes
              </Button>
              <Button
                variant={selectedCategory === "workshop" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("workshop")}
              >
                Workshops
              </Button>
              <Button
                variant={selectedCategory === "networking" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("networking")}
              >
                Networking
              </Button>
              <Button
                variant={selectedCategory === "exhibition" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory("exhibition")}
              >
                Exhibition
              </Button>
            </div>

            {filteredPhotos.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <ImageIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No photos available yet</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredPhotos.map(photo => (
                  <Card key={photo.id} className="overflow-hidden group cursor-pointer hover:shadow-lg transition-shadow">
                    <div 
                      className="aspect-square bg-muted relative"
                      onClick={() => window.open(photo.imageUrl, '_blank')}
                    >
                      <img
                        src={photo.thumbnailUrl || photo.imageUrl}
                        alt={photo.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                        <ExternalLink className="h-6 w-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                    <CardContent className="p-3">
                      <p className="font-medium text-sm truncate">{photo.title}</p>
                      {photo.photographer && (
                        <p className="text-xs text-muted-foreground">by {photo.photographer}</p>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Speaker Contacts */}
          <TabsContent value="speakers" className="space-y-6">
            {speakers.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No speaker information available</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {speakers.map(speaker => (
                  <Card key={speaker.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-center gap-4">
                        {speaker.photo ? (
                          <img
                            src={speaker.photo}
                            alt={speaker.name}
                            className="h-16 w-16 rounded-full object-cover"
                          />
                        ) : (
                          <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                            <User className="h-8 w-8 text-primary" />
                          </div>
                        )}
                        <div>
                          <CardTitle className="text-lg">{speaker.name}</CardTitle>
                          <CardDescription>
                            {speaker.title}
                            {speaker.organization && ` at ${speaker.organization}`}
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {speaker.bio && (
                        <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                          {speaker.bio}
                        </p>
                      )}
                      <div className="flex gap-2">
                        {speaker.linkedin && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.open(speaker.linkedin!, '_blank')}
                          >
                            LinkedIn
                          </Button>
                        )}
                        {speaker.twitter && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.open(speaker.twitter!, '_blank')}
                          >
                            Twitter
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
