import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Loader2, CheckCircle2, Building2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";
import Navigation from "@/components/Navigation";

export default function ExhibitorRegister() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { data: existingExhibitor, isLoading: checkingExhibitor } = trpc.exhibitor.getMyExhibitor.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const [formData, setFormData] = useState({
    companyName: "",
    description: "",
    website: "",
    logo: "",
    category: "",
    contactEmail: "",
    contactPhone: "",
  });

  const registerMutation = trpc.exhibitor.register.useMutation({
    onSuccess: () => {
      toast.success("Exhibitor registration submitted! Awaiting approval.");
      setLocation("/exhibitor-portal");
    },
    onError: (error) => {
      toast.error(error.message || "Registration failed");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    registerMutation.mutate(formData);
  };

  if (authLoading || checkingExhibitor) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Navigation />
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <Navigation />
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="mx-auto h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <CardTitle>Sign In Required</CardTitle>
            <CardDescription>
              Please sign in to register as an exhibitor
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" onClick={() => window.location.href = getLoginUrl()}>
              Sign In to Continue
            </Button>
            <div className="mt-4 text-center">
              <Link href="/" className="text-sm text-muted-foreground hover:text-primary">
                ← Back to Home
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (existingExhibitor) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30">
        <Navigation />
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="mx-auto h-12 w-12 rounded-full bg-green-100 flex items-center justify-center mb-4">
              <CheckCircle2 className="h-6 w-6 text-green-600" />
            </div>
            <CardTitle>Already Registered!</CardTitle>
            <CardDescription>
              {existingExhibitor.approved 
                ? "Your exhibitor profile is active"
                : "Your application is pending approval"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-muted p-4 rounded-lg space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Company:</span>
                <span className="text-sm font-medium">{existingExhibitor.companyName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Status:</span>
                <span className="text-sm font-medium">
                  {existingExhibitor.approved ? "Approved" : "Pending"}
                </span>
              </div>
              {existingExhibitor.boothNumber && (
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">Booth:</span>
                  <span className="text-sm font-medium">{existingExhibitor.boothNumber}</span>
                </div>
              )}
            </div>
            <Button className="w-full" onClick={() => setLocation("/exhibitor-portal")}>
              Go to Exhibitor Portal
            </Button>
            <div className="text-center">
              <Link href="/" className="text-sm text-muted-foreground hover:text-primary">
                ← Back to Home
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30 py-12">
      <Navigation />
      <div className="container max-w-2xl">
        <div className="mb-8">
          <Link href="/" className="text-sm text-muted-foreground hover:text-primary inline-flex items-center gap-2">
            ← Back to Home
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-3xl">Become an Exhibitor</CardTitle>
            <CardDescription>
              Showcase your products and services at E-novate Expo 2024
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="companyName">Company Name *</Label>
                <Input
                  id="companyName"
                  value={formData.companyName}
                  onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                  required
                  placeholder="Your Company Ltd"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Company Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Tell us about your company and what you'll be showcasing..."
                  rows={4}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">Industry Category</Label>
                <Input
                  id="category"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  placeholder="e.g., Telecommunications, FinTech, IoT"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  type="url"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  placeholder="https://yourcompany.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="logo">Logo URL</Label>
                <Input
                  id="logo"
                  type="url"
                  value={formData.logo}
                  onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
                  placeholder="https://yourcompany.com/logo.png"
                />
                <p className="text-xs text-muted-foreground">
                  Provide a URL to your company logo (recommended: 400x400px)
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="contactEmail">Contact Email *</Label>
                <Input
                  id="contactEmail"
                  type="email"
                  value={formData.contactEmail}
                  onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                  required
                  placeholder="contact@yourcompany.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contactPhone">Contact Phone</Label>
                <Input
                  id="contactPhone"
                  type="tel"
                  value={formData.contactPhone}
                  onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                  placeholder="+263 XXX XXXX"
                />
              </div>

              <div className="bg-muted p-4 rounded-lg">
                <h3 className="font-semibold mb-2">What's Next?</h3>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Your application will be reviewed by our team</li>
                  <li>• You'll receive an email once approved</li>
                  <li>• Access the exhibitor portal to manage your booth</li>
                  <li>• Connect with attendees and capture leads</li>
                </ul>
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={registerMutation.isPending}
              >
                {registerMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Application"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
