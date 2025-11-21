import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useRoute, Link } from "wouter";
import { Zap, ArrowLeft, ExternalLink, Calendar, MapPin, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";

export default function LandingPage() {
  const [, params] = useRoute("/pages/:slug");
  const slug = params?.slug || "";

  const { data: page, isLoading } = trpc.landingPage.getBySlug.useQuery({ slug });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Zap className="h-8 w-8 animate-pulse text-primary" />
      </div>
    );
  }

  if (!page || !page.published) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <CardTitle>Page Not Found</CardTitle>
            <CardDescription>
              The page you're looking for doesn't exist or hasn't been published yet.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Go to Homepage
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  let content;
  try {
    content = JSON.parse(page.content);
  } catch (e) {
    content = {};
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      {/* Header */}
      <div className="border-b bg-background sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <Zap className="h-6 w-6 text-primary" />
              <span className="font-bold text-xl">E-novate Expo</span>
            </div>
          </Link>
          <Button asChild variant="outline" size="sm">
            <Link href="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Home
            </Link>
          </Button>
        </div>
      </div>

      {/* Page Content */}
      <div className="container py-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold mb-4">{page.title}</h1>
          <div className="mb-8">
            <Badge variant="outline">{getTemplateName(page.template)}</Badge>
          </div>

          {renderTemplate(page.template, content)}
        </div>
      </div>
    </div>
  );
}

function getTemplateName(template: string): string {
  const names: Record<string, string> = {
    "sponsor-showcase": "Sponsor Showcase",
    "event-highlights": "Event Highlights",
    "speaker-spotlight": "Speaker Spotlight",
    "product-demo": "Product Demos",
    "networking-lounge": "Networking Lounge",
    "faq-help": "FAQ & Help",
  };
  return names[template] || template;
}

function renderTemplate(template: string, content: any) {
  switch (template) {
    case "sponsor-showcase":
      return <SponsorShowcase data={content} />;
    case "event-highlights":
      return <EventHighlights data={content} />;
    case "speaker-spotlight":
      return <SpeakerSpotlight data={content} />;
    case "product-demo":
      return <ProductDemo data={content} />;
    case "networking-lounge":
      return <NetworkingLounge data={content} />;
    case "faq-help":
      return <FAQHelp data={content} />;
    default:
      return <div>Template not found</div>;
  }
}

function SponsorShowcase({ data }: { data: any }) {
  const sponsors = data.sponsors || [];
  
  return (
    <div className="space-y-8">
      <p className="text-lg text-muted-foreground">
        Thank you to our amazing sponsors who make E-novate Expo possible!
      </p>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sponsors.map((sponsor: any, index: number) => (
          <Card key={index}>
            <CardHeader>
              {sponsor.logo && (
                <img
                  src={sponsor.logo}
                  alt={sponsor.name}
                  className="h-16 object-contain mb-4"
                />
              )}
              <CardTitle>{sponsor.name}</CardTitle>
              {sponsor.tier && <Badge>{sponsor.tier}</Badge>}
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">{sponsor.description}</p>
              {sponsor.website && (
                <a
                  href={sponsor.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline flex items-center gap-2"
                >
                  Visit Website
                  <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function EventHighlights({ data }: { data: any }) {
  const highlights = data.highlights || [];
  
  return (
    <div className="space-y-8">
      {highlights.map((highlight: any, index: number) => (
        <Card key={index}>
          {highlight.image && (
            <img
              src={highlight.image}
              alt={highlight.title}
              className="w-full h-64 object-cover rounded-t-lg"
            />
          )}
          <CardHeader>
            <CardTitle>{highlight.title}</CardTitle>
            {highlight.date && (
              <CardDescription>
                {new Date(highlight.date).toLocaleDateString()}
              </CardDescription>
            )}
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">{highlight.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function SpeakerSpotlight({ data }: { data: any }) {
  const featured = data.featured_speakers || [];
  
  return (
    <div className="space-y-6">
      {featured.map((item: any, index: number) => (
        <Card key={index}>
          <CardHeader>
            <CardTitle>{item.session_title}</CardTitle>
            {item.quote && (
              <blockquote className="border-l-4 border-primary pl-4 italic text-muted-foreground mt-4">
                "{item.quote}"
              </blockquote>
            )}
          </CardHeader>
        </Card>
      ))}
    </div>
  );
}

function ProductDemo({ data }: { data: any }) {
  const demos = data.demos || [];
  
  return (
    <div className="space-y-4">
      {demos.map((demo: any, index: number) => (
        <Card key={index}>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle>{demo.product}</CardTitle>
                <CardDescription>{demo.company}</CardDescription>
              </div>
              <Badge variant="outline">{demo.time}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">{demo.description}</p>
            {demo.location && (
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="h-4 w-4" />
                {demo.location}
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function NetworkingLounge({ data }: { data: any }) {
  const info = data.networking_info || {};
  
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Networking Opportunities</CardTitle>
          <CardDescription>{info.description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {info.location && (
            <div className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-muted-foreground" />
              <span><strong>Location:</strong> {info.location}</span>
            </div>
          )}
          {info.hours && (
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-muted-foreground" />
              <span><strong>Hours:</strong> {info.hours}</span>
            </div>
          )}
          {info.activities && Array.isArray(info.activities) && (
            <div>
              <strong>Activities:</strong>
              <ul className="list-disc list-inside mt-2 space-y-1">
                {info.activities.map((activity: string, index: number) => (
                  <li key={index}>{activity}</li>
                ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function FAQHelp({ data }: { data: any }) {
  const faqs = data.faqs || [];
  const categories = Array.from(new Set(faqs.map((faq: any) => faq.category || "General")));
  
  return (
    <div className="space-y-8">
      {categories.map((category) => (
        <div key={category as string}>
          <h2 className="text-2xl font-bold mb-4">{category as string}</h2>
          <div className="space-y-4">
            {faqs
              .filter((faq: any) => (faq.category || "General") === category)
              .map((faq: any, index: number) => (
                <Card key={index}>
                  <CardHeader>
                    <CardTitle className="text-lg">{faq.question}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{faq.answer}</p>
                  </CardContent>
                </Card>
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}
