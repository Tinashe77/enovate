import Navigation from "@/components/Navigation";
import MagicLinkLogin from "@/components/MagicLinkLogin";
import { OAuthButtons } from "@/components/OAuthButtons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function Login() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      <Navigation />
      <div className="container py-20">
        <div className="max-w-md mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Login to E-novate Expo</h1>
            <p className="text-muted-foreground">
              Access your dashboard, manage registrations, and connect with attendees
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Sign In</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <OAuthButtons />
              <MagicLinkLogin />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
