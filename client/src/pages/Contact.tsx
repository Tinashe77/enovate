import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import Navigation from "@/components/Navigation";
import { MapPin, Phone, Mail, Clock, Car, Hotel, HelpCircle, Shield, Utensils } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In production, this would send to backend
    toast.success("Message sent! We'll get back to you soon.");
    setFormData({ name: "", email: "", subject: "", message: "" });
  };

  const faqs = [
    {
      question: "What are the event dates and times?",
      answer: "E-novate Expo 2025 runs from December 8-10, 2025. Daily hours are 9:00 AM to 6:00 PM, with registration opening at 8:00 AM each day."
    },
    {
      question: "Where is the event located?",
      answer: "The expo is held at the Harare International Conference Centre in Harare, Zimbabwe. The venue features multiple auditoriums, exhibition halls, and networking spaces."
    },
    {
      question: "How do I register for the event?",
      answer: "You can register online through our website by clicking the 'Register as Attendee' button. Registration is free for attendees. Simply fill out the form with your details and you'll receive a confirmation email with your QR code badge."
    },
    {
      question: "Is there a cost to attend?",
      answer: "Attendance is FREE for all registered participants. However, some premium workshops may require separate registration."
    },
    {
      question: "Can I attend virtually?",
      answer: "Yes! E-novate Expo offers a hybrid experience. You can attend virtually from anywhere in the world. Select 'Virtual' or 'Hybrid' when registering to access our online platform."
    },
    {
      question: "What should I bring to the event?",
      answer: "Bring your government-issued ID for check-in, business cards for networking, a notebook or device for taking notes, and comfortable shoes for walking the exhibition floor. Your QR code badge will be available in your dashboard."
    },
    {
      question: "Is parking available at the venue?",
      answer: "Yes, the Harare International Conference Centre offers ample free parking for attendees. Additional overflow parking is available at nearby lots with shuttle service."
    },
    {
      question: "Are meals provided?",
      answer: "Light refreshments and coffee breaks are provided throughout the day. Lunch is available for purchase at the venue's food court, which offers a variety of local and international cuisine options."
    },
    {
      question: "Can I become an exhibitor?",
      answer: "Yes! We welcome exhibitors showcasing technology products, services, and innovations. Visit our 'Become an Exhibitor' page to apply. Booth spaces are limited and assigned on a first-come, first-served basis."
    },
    {
      question: "What COVID-19 safety measures are in place?",
      answer: "We follow all local health guidelines. Hand sanitizing stations are available throughout the venue. We recommend attendees follow current health protocols and stay home if feeling unwell."
    },
    {
      question: "How can I schedule meetings with exhibitors or other attendees?",
      answer: "Use our networking platform accessible through your dashboard. You can browse attendee profiles, send meeting requests, and schedule one-on-one sessions during the event."
    },
    {
      question: "Will sessions be recorded?",
      answer: "Yes, keynote sessions and select workshops will be recorded and made available to registered attendees after the event through the virtual platform."
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-secondary/10 py-16">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Contact Us & FAQs</h1>
            <p className="text-lg text-muted-foreground">
              Have questions? We're here to help. Find answers below or get in touch with our team.
            </p>
          </div>
        </div>
      </section>

      {/* Contact Information */}
      <section className="py-16">
        <div className="container">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            <Card>
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                  <MapPin className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-lg">Location</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  <strong>Head Office:</strong><br />
                  No. 2 Old Mutare Road<br />
                  Msasa, Harare, Zimbabwe
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-secondary/10 flex items-center justify-center mb-2">
                  <Phone className="h-6 w-6 text-secondary" />
                </div>
                <CardTitle className="text-lg">Customer Care</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  <strong>Dial *111#</strong><br />
                  for instant support<br />
                  Available 24/7
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center mb-2">
                  <MapPin className="h-6 w-6 text-accent" />
                </div>
                <CardTitle className="text-lg">Event Venue</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  Harare International<br />
                  Conference Centre<br />
                  Samora Machel Avenue
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                  <Clock className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-lg">Event Hours</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">
                  December 8-10, 2025<br />
                  Daily: 9:00 AM - 6:00 PM<br />
                  Registration: 8:00 AM
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Venue Information */}
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            <Card>
              <CardHeader>
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                  <Car className="h-5 w-5 text-primary" />
                </div>
                <CardTitle>Parking & Transportation</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <h4 className="font-semibold text-sm mb-1">Free Parking</h4>
                  <p className="text-sm text-muted-foreground">
                    Ample parking available at the conference centre with overflow lots nearby.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-sm mb-1">Public Transport</h4>
                  <p className="text-sm text-muted-foreground">
                    Accessible via ZUPCO buses and local taxis. Shuttle service from major hotels.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-sm mb-1">Ride-Sharing</h4>
                  <p className="text-sm text-muted-foreground">
                    Uber and Bolt pickup/drop-off zones available at the main entrance.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="h-10 w-10 rounded-lg bg-secondary/10 flex items-center justify-center mb-2">
                  <Hotel className="h-5 w-5 text-secondary" />
                </div>
                <CardTitle>Accommodation</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <h4 className="font-semibold text-sm mb-1">Meikles Hotel</h4>
                  <p className="text-sm text-muted-foreground">
                    5-star luxury, 2km from venue. Special expo rates available.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-sm mb-1">Rainbow Towers</h4>
                  <p className="text-sm text-muted-foreground">
                    4-star comfort, 1.5km from venue. Conference package deals.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-sm mb-1">Cresta Lodge</h4>
                  <p className="text-sm text-muted-foreground">
                    Budget-friendly option, 3km from venue. Shuttle service included.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="h-10 w-10 rounded-lg bg-accent/10 flex items-center justify-center mb-2">
                  <Utensils className="h-5 w-5 text-accent" />
                </div>
                <CardTitle>Dining Options</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <h4 className="font-semibold text-sm mb-1">On-Site Food Court</h4>
                  <p className="text-sm text-muted-foreground">
                    Multiple vendors offering local and international cuisine.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-sm mb-1">Coffee Stations</h4>
                  <p className="text-sm text-muted-foreground">
                    Complimentary coffee and refreshments throughout the venue.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold text-sm mb-1">Nearby Restaurants</h4>
                  <p className="text-sm text-muted-foreground">
                    Walking distance to various restaurants in the CBD area.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 bg-muted/30">
        <div className="container">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 mb-4">
                <HelpCircle className="h-8 w-8 text-primary" />
                <h2 className="text-3xl font-bold">Frequently Asked Questions</h2>
              </div>
              <p className="text-muted-foreground">
                Find answers to common questions about E-novate Expo 2025
              </p>
            </div>

            <Accordion type="single" collapsible className="space-y-4">
              {faqs.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`} className="bg-background rounded-lg px-6">
                  <AccordionTrigger className="text-left hover:no-underline">
                    <span className="font-semibold">{faq.question}</span>
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      {/* Health & Safety */}
      <section className="py-16">
        <div className="container">
          <div className="max-w-3xl mx-auto">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    <Shield className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle>Health & Safety Guidelines</CardTitle>
                    <CardDescription>Your safety is our priority</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">General Guidelines</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                    <li>Hand sanitizing stations available throughout the venue</li>
                    <li>First aid stations located on each floor</li>
                    <li>Stay home if you're feeling unwell</li>
                    <li>Follow all posted safety signage and instructions</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Emergency Contacts</h4>
                  <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                    <li>Event Security: +263 77 999 8888</li>
                    <li>Medical Emergency: Dial 999 or contact venue staff</li>
                    <li>Lost & Found: Information desk on ground floor</li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Accessibility</h4>
                  <p className="text-sm text-muted-foreground">
                    The venue is fully wheelchair accessible with elevators, ramps, and accessible restrooms. 
                    Contact us in advance if you require special accommodations.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Contact Form */}
      <section className="py-16 bg-muted/30">
        <div className="container">
          <div className="max-w-2xl mx-auto">
            <Card>
              <CardHeader>
                <CardTitle className="text-2xl">Send Us a Message</CardTitle>
                <CardDescription>
                  Can't find the answer you're looking for? Reach out to our team directly.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject</Label>
                    <Input
                      id="subject"
                      placeholder="What is your inquiry about?"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="message">Message</Label>
                    <Textarea
                      id="message"
                      placeholder="Tell us more about your question or concern..."
                      rows={6}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      required
                    />
                  </div>
                  <Button type="submit" size="lg" className="w-full">
                    Send Message
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
