import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EVENT_NAME, EVENT_TAGLINE, EVENT_DATES, EVENT_LOCATION, EVENT_DESCRIPTION } from "@/const";
import { Calendar, MapPin, Users, Zap, Award, Globe, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import Navigation from "@/components/Navigation";
import CountdownTimer from "@/components/CountdownTimer";
import PartnersCarousel from "@/components/PartnersCarousel";

export default function Home() {
  return (
    <div className="min-h-screen">
      <Navigation />

      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 md:py-32">
        {/* Background Video with Image Fallback */}
        <div className="absolute inset-0 z-0">
          {/* Video Background */}
          <video 
            autoPlay 
            loop 
            muted 
            playsInline
            preload="auto"
            className="w-full h-full object-cover"
            poster="/hero-bg.jpg"
            webkit-playsinline="true"
            x5-playsinline="true"
            onLoadedData={(e) => {
              const video = e.currentTarget;
              video.play().catch(() => {
                // Autoplay failed, video will show poster image
                console.log('Video autoplay prevented by browser');
              });
            }}
          >
            <source src="/hero-video.mp4" type="video/mp4" />
            {/* Fallback image for browsers that don't support video */}
            <img 
              src="/hero-bg.jpg" 
              alt="E-novate Expo" 
              className="w-full h-full object-cover"
            />
          </video>
          <div className="absolute inset-0 bg-gradient-to-br from-primary/90 via-primary/80 to-secondary/90"></div>
        </div>
        
        <div className="container relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/20 text-white text-sm font-medium backdrop-blur-sm animate-in fade-in slide-in-from-top-4 duration-700">
              <Zap className="h-4 w-4" />
              Hosted by Econet Wireless
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-200">
              {EVENT_NAME}
            </h1>
            <p className="text-2xl md:text-3xl text-white/90 font-medium animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-300">
              {EVENT_TAGLINE}
            </p>
            <p className="text-lg text-white/80 max-w-2xl mx-auto animate-in fade-in duration-1000 delay-500">
              {EVENT_DESCRIPTION}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 animate-in fade-in duration-1000 delay-700">
              <div className="flex items-center gap-2 text-lg text-white">
                <Calendar className="h-5 w-5 text-white" />
                <span className="font-semibold">{EVENT_DATES}</span>
              </div>
              <div className="hidden sm:block text-white/60">•</div>
              <div className="flex items-center gap-2 text-lg text-white">
                <MapPin className="h-5 w-5 text-white" />
                <span className="font-semibold">{EVENT_LOCATION}</span>
              </div>
            </div>
            
            {/* Countdown Timer */}
            <div className="max-w-2xl mx-auto pt-4 animate-in fade-in duration-1000 delay-900">
              <CountdownTimer />
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4 animate-in fade-in duration-1000 delay-1000">
              <Button asChild size="lg" className="text-lg px-8 bg-white text-primary hover:bg-white/90">
                <Link href="/register">
                  Register as Attendee
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="text-lg px-8 border-white text-white hover:bg-white/10">
                <Link href="/exhibitor-register">
                  Become an Exhibitor
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container">
          <div className="text-center mb-16 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <h2 className="text-4xl font-bold mb-4">Why Attend E-novate Expo?</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Join Zimbabwe's premier technology and innovation expo featuring cutting-edge solutions, 
              industry leaders, and networking opportunities.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Network with Industry Leaders</CardTitle>
                <CardDescription>
                  Connect with innovators, entrepreneurs, and technology experts from across the region.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-secondary/10 flex items-center justify-center mb-4">
                  <Zap className="h-6 w-6 text-secondary" />
                </div>
                <CardTitle>Discover Innovations</CardTitle>
                <CardDescription>
                  Explore the latest in AI, IoT, mobile technology, and digital solutions transforming Zimbabwe.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                  <Award className="h-6 w-6 text-accent" />
                </div>
                <CardTitle>Learn from Experts</CardTitle>
                <CardDescription>
                  Attend keynotes, workshops, and panel discussions led by industry thought leaders.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Globe className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>Hybrid Experience</CardTitle>
                <CardDescription>
                  Join us in-person or virtually from anywhere in the world with our hybrid event platform.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-secondary/10 flex items-center justify-center mb-4">
                  <Users className="h-6 w-6 text-secondary" />
                </div>
                <CardTitle>Exhibition Showcase</CardTitle>
                <CardDescription>
                  Visit 50+ exhibitor booths showcasing products, services, and solutions from leading companies.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card className="transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                  <Zap className="h-6 w-6 text-accent" />
                </div>
                <CardTitle>Business Opportunities</CardTitle>
                <CardDescription>
                  Discover partnerships, investment opportunities, and business connections to grow your venture.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Event Highlights with Image */}
      <section className="py-20">
        <div className="container">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="animate-in fade-in slide-in-from-left-8 duration-1000">
              <h2 className="text-4xl font-bold mb-6">3 Days of Innovation & Technology</h2>
              <div className="space-y-6">
                <div className="flex gap-4">
                  <div className="flex-shrink-0 h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                    1
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Day 1: Monday, December 8 - Opening & Keynotes</h3>
                    <p className="text-muted-foreground">
                      Kick off with inspiring keynotes from technology leaders and industry pioneers.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 h-12 w-12 rounded-full bg-secondary/10 flex items-center justify-center text-secondary font-bold text-lg">
                    2
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Day 2: Tuesday, December 9 - Workshops & Exhibitions</h3>
                    <p className="text-muted-foreground">
                      Hands-on workshops, product demonstrations, and interactive exhibitor sessions.
                    </p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="flex-shrink-0 h-12 w-12 rounded-full bg-accent/10 flex items-center justify-center text-accent font-bold text-lg">
                    3
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg mb-2">Day 3: Wednesday, December 10 - Networking & Closing</h3>
                    <p className="text-muted-foreground">
                      Networking sessions, panel discussions, and closing ceremony with awards.
                    </p>
                  </div>
                </div>
              </div>
              <div className="mt-8">
                <Button asChild size="lg">
                  <Link href="/schedule">
                    View Full Schedule
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
            <div className="relative animate-in fade-in slide-in-from-right-8 duration-1000">
              <img 
                src="/innovation-showcase.jpg" 
                alt="Innovation Showcase" 
                className="rounded-lg shadow-2xl w-full h-auto"
              />
              <div className="absolute -bottom-6 -right-6 bg-primary text-white p-6 rounded-lg shadow-xl">
                <div className="text-4xl font-bold">50+</div>
                <div className="text-sm">Exhibitors</div>
                <div className="text-xs opacity-80">Showcasing Innovation</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Partners Carousel */}
      <PartnersCarousel />

      {/* Networking Section with Image */}
      <section className="py-20 bg-muted/30">
        <div className="container">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="order-2 md:order-1 animate-in fade-in slide-in-from-left-8 duration-1000">
              <img 
                src="/networking-event.jpg" 
                alt="Networking Event" 
                className="rounded-lg shadow-2xl w-full h-auto"
              />
            </div>
            <div className="order-1 md:order-2 animate-in fade-in slide-in-from-right-8 duration-1000">
              <h2 className="text-4xl font-bold mb-6">Connect & Collaborate</h2>
              <p className="text-lg text-muted-foreground mb-6">
                E-novate Expo brings together technology professionals, business leaders, and innovators 
                for meaningful connections and collaborations that drive Zimbabwe's digital transformation.
              </p>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <div className="h-6 w-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-1">
                    <Users className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold">One-on-One Meetings</h4>
                    <p className="text-sm text-muted-foreground">Schedule private meetings with exhibitors and attendees</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="h-6 w-6 rounded-full bg-secondary/10 flex items-center justify-center flex-shrink-0 mt-1">
                    <Globe className="h-4 w-4 text-secondary" />
                  </div>
                  <div>
                    <h4 className="font-semibold">Virtual Networking Lounge</h4>
                    <p className="text-sm text-muted-foreground">Connect with remote participants through our digital platform</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="h-6 w-6 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0 mt-1">
                    <Zap className="h-4 w-4 text-accent" />
                  </div>
                  <div>
                    <h4 className="font-semibold">AI-Powered Matchmaking</h4>
                    <p className="text-sm text-muted-foreground">Get personalized recommendations based on your interests</p>
                  </div>
                </li>
              </ul>
              <div className="mt-8">
                <Button asChild size="lg">
                  <Link href="/network">
                    Explore Networking
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary to-secondary text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <img 
            src="/exhibition-hall.jpg" 
            alt="Exhibition Hall" 
            className="w-full h-full object-cover"
          />
        </div>
        <div className="container relative z-10">
          <div className="max-w-3xl mx-auto text-center space-y-6 animate-in fade-in zoom-in-95 duration-1000">
            <h2 className="text-4xl md:text-5xl font-bold">Ready to Join Us?</h2>
            <p className="text-xl text-white/90">
              Don't miss Zimbabwe's biggest technology and innovation event of the year.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Button asChild size="lg" className="bg-white text-primary hover:bg-white/90 text-lg px-8">
                <Link href="/register">
                  Register Now
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white text-white hover:bg-white/10 text-lg px-8">
                <Link href="/contact">
                  Contact Us
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-muted py-12">
        <div className="container">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <h3 className="font-bold text-lg mb-4">{EVENT_NAME}</h3>
              <p className="text-sm text-muted-foreground">
                Hosted by Econet Wireless Zimbabwe. All rights reserved.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/schedule" className="text-muted-foreground hover:text-primary transition-colors">Schedule</Link></li>
                <li><Link href="/speakers" className="text-muted-foreground hover:text-primary transition-colors">Speakers</Link></li>
                <li><Link href="/exhibitors" className="text-muted-foreground hover:text-primary transition-colors">Exhibitors</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">For Attendees</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/register" className="text-muted-foreground hover:text-primary transition-colors">Register</Link></li>
                <li><Link href="/dashboard" className="text-muted-foreground hover:text-primary transition-colors">Dashboard</Link></li>
                <li><Link href="/network" className="text-muted-foreground hover:text-primary transition-colors">Network</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">For Exhibitors</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/exhibitor-register" className="text-muted-foreground hover:text-primary transition-colors">Become an Exhibitor</Link></li>
                <li><Link href="/contact" className="text-muted-foreground hover:text-primary transition-colors">Contact</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground space-y-2">
            <div>
              © 2025 E-novate Expo. Powered by Econet Wireless Zimbabwe. All rights reserved.
            </div>
            <div>
              <Link href="/cookies-policy" className="hover:text-primary transition-colors">
                Cookies Policy
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
