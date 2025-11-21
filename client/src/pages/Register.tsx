import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { Loader2, CheckCircle2, Zap } from "lucide-react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";
import Navigation from "@/components/Navigation";
import SocialShare from "@/components/SocialShare";

export default function Register() {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { data: existingRegistration, isLoading: checkingRegistration } = trpc.attendee.getMyRegistration.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    organization: "",
    jobTitle: "",
    attendanceType: "in-person" as "in-person" | "virtual" | "hybrid",
  });

  const registerMutation = trpc.attendee.register.useMutation({
    onSuccess: () => {
      toast.success("Registration successful!");
      setLocation("/dashboard");
    },
    onError: (error) => {
      toast.error(error.message || "Registration failed");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    registerMutation.mutate(formData);
  };

  if (authLoading || checkingRegistration) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <Navigation />
        <div className="flex items-center justify-center h-[calc(100vh-80px)]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
        <Navigation />
        <div className="container py-20">
          <div className="max-w-md mx-auto">
            <Card className="border-2 shadow-lg">
              <CardHeader className="text-center space-y-4">
                <div className="mx-auto h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                  <Zap className="h-8 w-8 text-primary" />
                </div>
                <div>
                  <CardTitle className="text-2xl">Sign In Required</CardTitle>
                  <CardDescription className="mt-2">
                    Please sign in to register for E-novate Expo 2024
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-muted/50 p-4 rounded-lg text-sm text-muted-foreground">
                  <p>You need to sign in to access the registration form. This helps us:</p>
                  <ul className="mt-2 space-y-1 list-disc list-inside">
                    <li>Save your registration information</li>
                    <li>Provide you with event updates</li>
                    <li>Give you access to your dashboard</li>
                  </ul>
                </div>
                <Button className="w-full" size="lg" onClick={() => window.location.href = getLoginUrl()}>
                  Sign In to Register
                </Button>
                <div className="text-center pt-2">
                  <Link href="/" className="text-sm text-muted-foreground hover:text-primary inline-flex items-center gap-1">
                    ← Back to Home
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (existingRegistration) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 py-12">
        <Navigation />
        <div className="container max-w-4xl">
          <div className="mb-8">
            <Link href="/" className="text-sm text-muted-foreground hover:text-primary inline-flex items-center gap-2">
              ← Back to Home
            </Link>
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="h-fit border-2 shadow-lg">
              <CardHeader className="text-center space-y-4">
                <div className="mx-auto h-16 w-16 rounded-full bg-green-100 flex items-center justify-center">
                  <CheckCircle2 className="h-8 w-8 text-green-600" />
                </div>
                <div>
                  <CardTitle className="text-2xl">Already Registered!</CardTitle>
                  <CardDescription className="mt-2">
                    You're all set for E-novate Expo 2024
                  </CardDescription>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-muted/50 p-4 rounded-lg space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Name:</span>
                    <span className="text-sm font-medium">{existingRegistration.fullName}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Email:</span>
                    <span className="text-sm font-medium">{existingRegistration.email}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Type:</span>
                    <span className="text-sm font-medium capitalize">{existingRegistration.attendanceType}</span>
                  </div>
                </div>
                <Button className="w-full" size="lg" onClick={() => setLocation("/dashboard")}>
                  Go to Dashboard
                </Button>
              </CardContent>
            </Card>

            <SocialShare attendeeName={existingRegistration.fullName} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5 py-12">
      <Navigation />
      <div className="container max-w-2xl">
        <div className="mb-8">
          <Link href="/" className="text-sm text-muted-foreground hover:text-primary inline-flex items-center gap-2">
            ← Back to Home
          </Link>
        </div>

        <Card className="border-2 shadow-lg">
          <CardHeader className="space-y-2">
            <CardTitle className="text-3xl">Register for E-novate Expo 2024</CardTitle>
            <CardDescription className="text-base">
              Join us for Zimbabwe's premier technology and innovation expo
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name *</Label>
                <Input
                  id="fullName"
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  required
                  placeholder="John Doe"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                  placeholder="john@example.com"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+263 XXX XXXX"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="organization">Organization</Label>
                <Input
                  id="organization"
                  value={formData.organization}
                  onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                  placeholder="Your company or organization"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="jobTitle">Job Title</Label>
                <Input
                  id="jobTitle"
                  value={formData.jobTitle}
                  onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                  placeholder="Your role"
                />
              </div>

              <div className="space-y-3">
                <Label>Attendance Type *</Label>
                <RadioGroup
                  value={formData.attendanceType}
                  onValueChange={(value) => setFormData({ ...formData, attendanceType: value as any })}
                >
                  <div className="flex items-center space-x-2 border rounded-lg p-4">
                    <RadioGroupItem value="in-person" id="in-person" />
                    <Label htmlFor="in-person" className="flex-1 cursor-pointer">
                      <div className="font-medium">In-Person</div>
                      <div className="text-sm text-muted-foreground">
                        Attend the expo in Harare, Zimbabwe
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 border rounded-lg p-4">
                    <RadioGroupItem value="virtual" id="virtual" />
                    <Label htmlFor="virtual" className="flex-1 cursor-pointer">
                      <div className="font-medium">Virtual</div>
                      <div className="text-sm text-muted-foreground">
                        Join online from anywhere in the world
                      </div>
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 border rounded-lg p-4">
                    <RadioGroupItem value="hybrid" id="hybrid" />
                    <Label htmlFor="hybrid" className="flex-1 cursor-pointer">
                      <div className="font-medium">Hybrid</div>
                      <div className="text-sm text-muted-foreground">
                        Flexible - attend some sessions in-person and others virtually
                      </div>
                    </Label>
                  </div>
                </RadioGroup>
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
                    Registering...
                  </>
                ) : (
                  "Complete Registration"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
