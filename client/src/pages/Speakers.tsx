import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { Linkedin, Twitter, Building2, Zap } from "lucide-react";
import { Link } from "wouter";
import Navigation from "@/components/Navigation";

export default function Speakers() {
  const { data: speakers = [], isLoading } = trpc.speaker.list.useQuery();

  const featuredSpeakers = speakers.filter(s => s.featured);
  const otherSpeakers = speakers.filter(s => !s.featured);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Zap className="h-12 w-12 animate-pulse text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading speakers...</p>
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
          <h1 className="text-4xl font-bold mb-4">Featured Speakers</h1>
          <p className="text-lg text-muted-foreground max-w-2xl">
            Learn from industry leaders, innovators, and technology experts shaping Zimbabwe's digital future.
          </p>
        </div>
      </div>

      <div className="container py-12">
        {speakers.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Zap className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg text-muted-foreground mb-4">
                Speaker lineup coming soon!
              </p>
              <p className="text-sm text-muted-foreground">
                We're finalizing our roster of amazing speakers. Check back soon for updates.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-12">
            {/* Featured Speakers */}
            {featuredSpeakers.length > 0 && (
              <div>
                <div className="mb-8">
                  <h2 className="text-3xl font-bold mb-2">Keynote Speakers</h2>
                  <p className="text-muted-foreground">
                    Our featured speakers leading the conversation on innovation and technology
                  </p>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {featuredSpeakers.map(speaker => (
                    <Card key={speaker.id} className="overflow-hidden">
                      <CardHeader className="pb-4">
                        <div className="aspect-square bg-gradient-to-br from-primary/10 to-secondary/10 rounded-lg mb-4 flex items-center justify-center overflow-hidden">
                          {speaker.photo ? (
                            <img 
                              src={speaker.photo} 
                              alt={speaker.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Zap className="h-16 w-16 text-primary" />
                          )}
                        </div>
                        <Badge className="w-fit mb-2 bg-accent text-accent-foreground">
                          Featured
                        </Badge>
                        <CardTitle className="text-2xl">{speaker.name}</CardTitle>
                        {speaker.title && (
                          <CardDescription className="text-base font-medium">
                            {speaker.title}
                          </CardDescription>
                        )}
                        {speaker.organization && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
                            <Building2 className="h-4 w-4" />
                            <span>{speaker.organization}</span>
                          </div>
                        )}
                      </CardHeader>
                      {(speaker.bio || speaker.linkedin || speaker.twitter) && (
                        <CardContent>
                          {speaker.bio && (
                            <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                              {speaker.bio}
                            </p>
                          )}
                          {(speaker.linkedin || speaker.twitter) && (
                            <div className="flex gap-2">
                              {speaker.linkedin && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  asChild
                                >
                                  <a href={speaker.linkedin} target="_blank" rel="noopener noreferrer">
                                    <Linkedin className="h-4 w-4 mr-2" />
                                    LinkedIn
                                  </a>
                                </Button>
                              )}
                              {speaker.twitter && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  asChild
                                >
                                  <a href={speaker.twitter} target="_blank" rel="noopener noreferrer">
                                    <Twitter className="h-4 w-4 mr-2" />
                                    Twitter
                                  </a>
                                </Button>
                              )}
                            </div>
                          )}
                        </CardContent>
                      )}
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Other Speakers */}
            {otherSpeakers.length > 0 && (
              <div>
                <div className="mb-8">
                  <h2 className="text-3xl font-bold mb-2">All Speakers</h2>
                  <p className="text-muted-foreground">
                    Meet the experts sharing their knowledge at E-novate Expo
                  </p>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {otherSpeakers.map(speaker => (
                    <Card key={speaker.id} className="overflow-hidden">
                      <CardHeader className="pb-4">
                        <div className="aspect-square bg-gradient-to-br from-primary/10 to-secondary/10 rounded-lg mb-4 flex items-center justify-center overflow-hidden">
                          {speaker.photo ? (
                            <img 
                              src={speaker.photo} 
                              alt={speaker.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Zap className="h-12 w-12 text-primary" />
                          )}
                        </div>
                        <CardTitle className="text-lg">{speaker.name}</CardTitle>
                        {speaker.title && (
                          <CardDescription className="text-sm">
                            {speaker.title}
                          </CardDescription>
                        )}
                        {speaker.organization && (
                          <div className="flex items-center gap-2 text-xs text-muted-foreground mt-2">
                            <Building2 className="h-3 w-3" />
                            <span>{speaker.organization}</span>
                          </div>
                        )}
                      </CardHeader>
                      {(speaker.linkedin || speaker.twitter) && (
                        <CardContent className="pt-0">
                          <div className="flex gap-2">
                            {speaker.linkedin && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                asChild
                              >
                                <a href={speaker.linkedin} target="_blank" rel="noopener noreferrer">
                                  <Linkedin className="h-4 w-4" />
                                </a>
                              </Button>
                            )}
                            {speaker.twitter && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                asChild
                              >
                                <a href={speaker.twitter} target="_blank" rel="noopener noreferrer">
                                  <Twitter className="h-4 w-4" />
                                </a>
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      )}
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
