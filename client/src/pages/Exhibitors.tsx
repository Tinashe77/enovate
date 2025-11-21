import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { Building2, Globe, Mail, Phone, MapPin, Star, Search, Zap } from "lucide-react";
import { Link } from "wouter";
import Navigation from "@/components/Navigation";

export default function Exhibitors() {
  const [searchQuery, setSearchQuery] = useState("");
  const { data: exhibitors = [], isLoading } = trpc.exhibitor.list.useQuery();

  const filteredExhibitors = exhibitors.filter(exhibitor =>
    exhibitor.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    exhibitor.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    exhibitor.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const featuredExhibitors = filteredExhibitors.filter(e => e.featured);
  const regularExhibitors = filteredExhibitors.filter(e => !e.featured);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Zap className="h-12 w-12 animate-pulse text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading exhibitors...</p>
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
          <h1 className="text-4xl font-bold mb-4">Exhibitors</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mb-6">
            Discover innovative companies showcasing their products, services, and solutions at E-novate Expo 2024.
          </p>
          
          {/* Search */}
          <div className="max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search exhibitors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="container py-12">
        {filteredExhibitors.length === 0 && searchQuery === "" ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg text-muted-foreground mb-4">
                Exhibitor showcase coming soon!
              </p>
              <p className="text-sm text-muted-foreground mb-6">
                We're onboarding amazing companies. Check back soon to see who's exhibiting.
              </p>
              <Link href="/exhibitor-register">
                <Button>Become an Exhibitor</Button>
              </Link>
            </CardContent>
          </Card>
        ) : filteredExhibitors.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg text-muted-foreground">
                No exhibitors found matching "{searchQuery}"
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-12">
            {/* Featured Exhibitors */}
            {featuredExhibitors.length > 0 && (
              <div>
                <div className="mb-8">
                  <h2 className="text-3xl font-bold mb-2">Featured Exhibitors</h2>
                  <p className="text-muted-foreground">
                    Spotlight on our premier exhibitors
                  </p>
                </div>
                <div className="grid md:grid-cols-2 gap-8">
                  {featuredExhibitors.map(exhibitor => (
                    <Card key={exhibitor.id} className="overflow-hidden">
                      <CardHeader>
                        <div className="flex items-start gap-4">
                          <div className="h-20 w-20 rounded-lg bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center flex-shrink-0 overflow-hidden">
                            {exhibitor.logo ? (
                              <img 
                                src={exhibitor.logo} 
                                alt={exhibitor.companyName}
                                className="w-full h-full object-contain p-2"
                              />
                            ) : (
                              <Building2 className="h-10 w-10 text-primary" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <CardTitle className="text-2xl">{exhibitor.companyName}</CardTitle>
                              <Badge className="bg-accent text-accent-foreground flex-shrink-0">
                                <Star className="h-3 w-3 mr-1" />
                                Featured
                              </Badge>
                            </div>
                            {exhibitor.category && (
                              <Badge variant="outline" className="mb-2">
                                {exhibitor.category}
                              </Badge>
                            )}
                            {exhibitor.boothNumber && (
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <MapPin className="h-4 w-4" />
                                <span>Booth {exhibitor.boothNumber}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        {exhibitor.description && (
                          <p className="text-sm text-muted-foreground mb-4">
                            {exhibitor.description}
                          </p>
                        )}
                        <div className="flex flex-wrap gap-2">
                          {exhibitor.website && (
                            <Button variant="outline" size="sm" asChild>
                              <a href={exhibitor.website} target="_blank" rel="noopener noreferrer">
                                <Globe className="h-4 w-4 mr-2" />
                                Website
                              </a>
                            </Button>
                          )}
                          {exhibitor.contactEmail && (
                            <Button variant="outline" size="sm" asChild>
                              <a href={`mailto:${exhibitor.contactEmail}`}>
                                <Mail className="h-4 w-4 mr-2" />
                                Email
                              </a>
                            </Button>
                          )}
                          {exhibitor.contactPhone && (
                            <Button variant="outline" size="sm" asChild>
                              <a href={`tel:${exhibitor.contactPhone}`}>
                                <Phone className="h-4 w-4 mr-2" />
                                Call
                              </a>
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {/* Regular Exhibitors */}
            {regularExhibitors.length > 0 && (
              <div>
                {featuredExhibitors.length > 0 && (
                  <div className="mb-8">
                    <h2 className="text-3xl font-bold mb-2">All Exhibitors</h2>
                    <p className="text-muted-foreground">
                      Browse all companies exhibiting at E-novate Expo
                    </p>
                  </div>
                )}
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {regularExhibitors.map(exhibitor => (
                    <Card key={exhibitor.id} className="overflow-hidden">
                      <CardHeader>
                        <div className="h-16 w-16 rounded-lg bg-gradient-to-br from-primary/10 to-secondary/10 flex items-center justify-center mb-4 overflow-hidden">
                          {exhibitor.logo ? (
                            <img 
                              src={exhibitor.logo} 
                              alt={exhibitor.companyName}
                              className="w-full h-full object-contain p-2"
                            />
                          ) : (
                            <Building2 className="h-8 w-8 text-primary" />
                          )}
                        </div>
                        <CardTitle className="text-xl">{exhibitor.companyName}</CardTitle>
                        {exhibitor.category && (
                          <Badge variant="outline" className="w-fit">
                            {exhibitor.category}
                          </Badge>
                        )}
                        {exhibitor.boothNumber && (
                          <CardDescription className="flex items-center gap-2 mt-2">
                            <MapPin className="h-3 w-3" />
                            <span>Booth {exhibitor.boothNumber}</span>
                          </CardDescription>
                        )}
                      </CardHeader>
                      {exhibitor.description && (
                        <CardContent>
                          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                            {exhibitor.description}
                          </p>
                          <div className="flex gap-2">
                            {exhibitor.website && (
                              <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                                <a href={exhibitor.website} target="_blank" rel="noopener noreferrer">
                                  <Globe className="h-4 w-4" />
                                </a>
                              </Button>
                            )}
                            {exhibitor.contactEmail && (
                              <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                                <a href={`mailto:${exhibitor.contactEmail}`}>
                                  <Mail className="h-4 w-4" />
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

        {/* CTA for becoming an exhibitor */}
        <div className="mt-16">
          <Card className="bg-gradient-to-r from-primary/10 to-secondary/10 border-primary/20">
            <CardContent className="py-12 text-center">
              <Building2 className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-2xl font-bold mb-2">Want to Exhibit?</h3>
              <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
                Showcase your products and services to thousands of attendees. Join us as an exhibitor at E-novate Expo 2024.
              </p>
              <Link href="/exhibitor-register">
                <Button size="lg">
                  Become an Exhibitor
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
