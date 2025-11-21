import Navigation from "@/components/Navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Cookie, Shield, Settings, Info } from "lucide-react";

export default function CookiesPolicy() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <div className="container py-12">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Header */}
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                <Cookie className="h-8 w-8 text-primary" />
              </div>
            </div>
            <h1 className="text-4xl font-bold">Cookies Policy</h1>
            <p className="text-muted-foreground text-lg">
              Last updated: November 18, 2025
            </p>
          </div>

          {/* Introduction */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Info className="h-5 w-5" />
                What Are Cookies?
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                Cookies are small text files that are placed on your device when you visit our website. 
                They help us provide you with a better experience by remembering your preferences and 
                understanding how you use our site.
              </p>
              <p>
                This Cookies Policy explains what cookies are, how we use them, and how you can manage 
                your cookie preferences for the E-novate Expo 2025 website.
              </p>
            </CardContent>
          </Card>

          {/* Types of Cookies */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Types of Cookies We Use
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Essential Cookies */}
              <div>
                <h3 className="font-semibold text-lg mb-2">1. Essential Cookies</h3>
                <p className="text-muted-foreground mb-3">
                  These cookies are necessary for the website to function properly. They enable core 
                  functionality such as security, authentication, and session management.
                </p>
                <div className="bg-muted p-4 rounded-lg space-y-2">
                  <div className="flex justify-between">
                    <span className="font-medium">Session Cookie</span>
                    <span className="text-sm text-muted-foreground">Required</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Maintains your login session and authentication state throughout your visit.
                  </p>
                </div>
              </div>

              {/* Functional Cookies */}
              <div>
                <h3 className="font-semibold text-lg mb-2">2. Functional Cookies</h3>
                <p className="text-muted-foreground mb-3">
                  These cookies enable enhanced functionality and personalization, such as remembering 
                  your preferences and settings.
                </p>
                <div className="bg-muted p-4 rounded-lg space-y-2">
                  <div className="flex justify-between">
                    <span className="font-medium">Preference Cookies</span>
                    <span className="text-sm text-muted-foreground">Optional</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Remembers your language preferences, theme settings, and other customization options.
                  </p>
                </div>
              </div>

              {/* Analytics Cookies */}
              <div>
                <h3 className="font-semibold text-lg mb-2">3. Analytics Cookies</h3>
                <p className="text-muted-foreground mb-3">
                  These cookies help us understand how visitors interact with our website by collecting 
                  and reporting information anonymously.
                </p>
                <div className="bg-muted p-4 rounded-lg space-y-2">
                  <div className="flex justify-between">
                    <span className="font-medium">Analytics Cookies</span>
                    <span className="text-sm text-muted-foreground">Optional</span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Tracks page views, user interactions, and navigation patterns to help us improve 
                    the website experience.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* How We Use Cookies */}
          <Card>
            <CardHeader>
              <CardTitle>How We Use Cookies</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>We use cookies for the following purposes:</p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                <li>
                  <strong>Authentication:</strong> To keep you logged in and maintain your session 
                  across pages
                </li>
                <li>
                  <strong>Security:</strong> To protect against fraudulent activity and enhance 
                  website security
                </li>
                <li>
                  <strong>Preferences:</strong> To remember your settings, language, and display 
                  preferences
                </li>
                <li>
                  <strong>Analytics:</strong> To understand how visitors use our site and identify 
                  areas for improvement
                </li>
                <li>
                  <strong>Performance:</strong> To monitor website performance and ensure optimal 
                  loading times
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Managing Cookies */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Managing Your Cookie Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                You have the right to decide whether to accept or reject cookies. You can manage your 
                cookie preferences through your browser settings.
              </p>
              
              <div className="space-y-3">
                <h4 className="font-semibold">Browser Settings</h4>
                <p className="text-muted-foreground">
                  Most web browsers allow you to control cookies through their settings. Here's how 
                  to manage cookies in popular browsers:
                </p>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground ml-4">
                  <li>
                    <strong>Google Chrome:</strong> Settings → Privacy and security → Cookies and 
                    other site data
                  </li>
                  <li>
                    <strong>Mozilla Firefox:</strong> Options → Privacy & Security → Cookies and 
                    Site Data
                  </li>
                  <li>
                    <strong>Safari:</strong> Preferences → Privacy → Manage Website Data
                  </li>
                  <li>
                    <strong>Microsoft Edge:</strong> Settings → Cookies and site permissions → 
                    Manage and delete cookies
                  </li>
                </ul>
              </div>

              <div className="bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 p-4 rounded-lg">
                <p className="text-sm">
                  <strong>Note:</strong> Blocking or deleting essential cookies may affect the 
                  functionality of our website. Some features may not work properly if you disable 
                  cookies.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Third-Party Cookies */}
          <Card>
            <CardHeader>
              <CardTitle>Third-Party Cookies</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                In addition to our own cookies, we may use various third-party cookies to provide 
                enhanced functionality and analytics:
              </p>
              <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                <li>
                  <strong>Authentication Services:</strong> OAuth providers (Google, etc.) may set 
                  cookies during the login process
                </li>
                <li>
                  <strong>Analytics Services:</strong> We use analytics tools to understand website 
                  usage and improve user experience
                </li>
              </ul>
              <p className="text-muted-foreground">
                These third-party services have their own privacy policies and cookie policies. We 
                recommend reviewing their policies to understand how they use cookies.
              </p>
            </CardContent>
          </Card>

          {/* Cookie Duration */}
          <Card>
            <CardHeader>
              <CardTitle>Cookie Duration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>Cookies can be either session cookies or persistent cookies:</p>
              <div className="space-y-3">
                <div>
                  <h4 className="font-semibold mb-1">Session Cookies</h4>
                  <p className="text-muted-foreground">
                    These are temporary cookies that expire when you close your browser. They are 
                    used to maintain your session while you navigate the website.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-1">Persistent Cookies</h4>
                  <p className="text-muted-foreground">
                    These cookies remain on your device for a set period or until you delete them. 
                    They help us remember your preferences for future visits.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Updates to Policy */}
          <Card>
            <CardHeader>
              <CardTitle>Updates to This Policy</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                We may update this Cookies Policy from time to time to reflect changes in our 
                practices or for other operational, legal, or regulatory reasons. We will notify 
                you of any material changes by posting the updated policy on this page with a new 
                "Last updated" date.
              </p>
              <p className="text-muted-foreground">
                We encourage you to review this policy periodically to stay informed about how we 
                use cookies.
              </p>
            </CardContent>
          </Card>

          {/* Contact */}
          <Card>
            <CardHeader>
              <CardTitle>Contact Us</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p>
                If you have any questions about our use of cookies or this Cookies Policy, please 
                contact us:
              </p>
              <div className="space-y-2 text-muted-foreground">
                <p><strong>Email:</strong> privacy@enovate-expo.co.zw</p>
                <p><strong>Phone:</strong> +263 4 123 4567</p>
                <p><strong>Address:</strong> Econet Wireless, Harare, Zimbabwe</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
