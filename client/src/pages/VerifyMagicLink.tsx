import { useEffect, useState } from "react";
import { useLocation, useRoute } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle, XCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function VerifyMagicLink() {
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/auth/verify");
  const [token, setToken] = useState<string | null>(null);
  const [status, setStatus] = useState<"verifying" | "success" | "error">("verifying");
  const [errorMessage, setErrorMessage] = useState("");

  const verifyMagicLink = trpc.auth.verifyMagicLink.useMutation({
    onSuccess: () => {
      setStatus("success");
      setTimeout(() => {
        setLocation("/dashboard");
      }, 2000);
    },
    onError: (error) => {
      setStatus("error");
      setErrorMessage(error.message || "Invalid or expired link");
    },
  });

  useEffect(() => {
    // Get token from URL query params
    const urlParams = new URLSearchParams(window.location.search);
    const tokenParam = urlParams.get("token");
    
    if (tokenParam) {
      setToken(tokenParam);
      verifyMagicLink.mutate({ token: tokenParam });
    } else {
      setStatus("error");
      setErrorMessage("No token provided");
    }
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-muted/30">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          {status === "verifying" && (
            <>
              <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
                <Loader2 className="h-6 w-6 text-primary animate-spin" />
              </div>
              <CardTitle>Verifying Your Link</CardTitle>
              <CardDescription>Please wait while we log you in...</CardDescription>
            </>
          )}
          
          {status === "success" && (
            <>
              <div className="mx-auto w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mb-4">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <CardTitle>Login Successful!</CardTitle>
              <CardDescription>Redirecting you to your dashboard...</CardDescription>
            </>
          )}
          
          {status === "error" && (
            <>
              <div className="mx-auto w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-4">
                <XCircle className="h-6 w-6 text-red-600" />
              </div>
              <CardTitle>Verification Failed</CardTitle>
              <CardDescription>{errorMessage}</CardDescription>
            </>
          )}
        </CardHeader>
        
        {status === "error" && (
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground text-center">
              The magic link may have expired or been used already. Please request a new one.
            </p>
            <Button
              className="w-full"
              onClick={() => setLocation("/login")}
            >
              Back to Login
            </Button>
          </CardContent>
        )}
      </Card>
    </div>
  );
}
