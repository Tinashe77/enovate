import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { CheckCircle2, XCircle, Loader2, Mail } from "lucide-react";
import { APP_TITLE } from "@/const";

export default function VerifyEmail() {
  const [, setLocation] = useLocation();
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tokenParam = params.get("token");
    setToken(tokenParam);
  }, []);

  const verifyEmail = trpc.auth.verifyEmail.useMutation({
    onSuccess: () => {
      setTimeout(() => {
        setLocation("/login");
      }, 3000);
    },
  });

  useEffect(() => {
    if (token && !verifyEmail.isSuccess && !verifyEmail.isError && !verifyEmail.isPending) {
      verifyEmail.mutate({ token });
    }
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/5 via-background to-secondary/5 p-4">
      <Card className="max-w-md w-full">
        <CardHeader className="text-center">
          {verifyEmail.isPending && (
            <>
              <Loader2 className="h-16 w-16 text-primary mx-auto mb-4 animate-spin" />
              <CardTitle>Verifying Your Email</CardTitle>
              <CardDescription>
                Please wait while we verify your email address...
              </CardDescription>
            </>
          )}

          {verifyEmail.isSuccess && (
            <>
              <CheckCircle2 className="h-16 w-16 text-green-600 mx-auto mb-4" />
              <CardTitle className="text-green-600">Email Verified!</CardTitle>
              <CardDescription>
                Your email has been successfully verified. You can now log in to {APP_TITLE}.
              </CardDescription>
            </>
          )}

          {verifyEmail.isError && (
            <>
              <XCircle className="h-16 w-16 text-destructive mx-auto mb-4" />
              <CardTitle className="text-destructive">Verification Failed</CardTitle>
              <CardDescription>
                {verifyEmail.error?.message || "The verification link is invalid or has expired."}
              </CardDescription>
            </>
          )}

          {!token && !verifyEmail.isPending && (
            <>
              <Mail className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <CardTitle>No Verification Token</CardTitle>
              <CardDescription>
                Please use the verification link sent to your email.
              </CardDescription>
            </>
          )}
        </CardHeader>

        <CardContent className="space-y-4">
          {verifyEmail.isSuccess && (
            <div className="text-center text-sm text-muted-foreground">
              Redirecting to login page in 3 seconds...
            </div>
          )}

          {(verifyEmail.isError || !token) && (
            <div className="space-y-2">
              <Button
                className="w-full"
                onClick={() => setLocation("/login")}
              >
                Go to Login
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setLocation("/")}
              >
                Back to Home
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
