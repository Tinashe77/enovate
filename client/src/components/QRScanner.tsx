import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Html5Qrcode } from "html5-qrcode";
import { trpc } from "@/lib/trpc";
import { Camera, CameraOff, CheckCircle2, XCircle, Scan } from "lucide-react";
import { toast } from "sonner";

export default function QRScanner() {
  const [isScanning, setIsScanning] = useState(false);
  const [lastScanned, setLastScanned] = useState<{
    id: number;
    name: string;
    email: string;
    success: boolean;
  } | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [cameraPermission, setCameraPermission] = useState<"granted" | "denied" | "prompt">("prompt");

  const checkInMutation = trpc.attendee.checkIn.useMutation({
    onSuccess: (_, variables) => {
      toast.success("Attendee checked in successfully");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to check in attendee");
    },
  });

  useEffect(() => {
    // Check camera permission
    if (navigator.permissions) {
      navigator.permissions.query({ name: "camera" as PermissionName }).then((result) => {
        setCameraPermission(result.state as any);
      });
    }

    return () => {
      stopScanning();
    };
  }, []);

  const startScanning = async () => {
    try {
      const scanner = new Html5Qrcode("qr-reader");
      scannerRef.current = scanner;

      await scanner.start(
        { facingMode: "environment" },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        onScanSuccess,
        onScanError
      );

      setIsScanning(true);
      toast.success("Scanner started");
    } catch (error) {
      console.error("Scanner start error:", error);
      toast.error("Failed to start scanner. Please check camera permissions.");
      setCameraPermission("denied");
    }
  };

  const stopScanning = async () => {
    if (scannerRef.current) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
        scannerRef.current = null;
        setIsScanning(false);
        toast.info("Scanner stopped");
      } catch (error) {
        console.error("Scanner stop error:", error);
      }
    }
  };

  const onScanSuccess = (decodedText: string) => {
    try {
      const data = JSON.parse(decodedText);
      
      if (data.type === "attendee" && data.id) {
        // Check in the attendee
        checkInMutation.mutate(
          { id: data.id, checkedIn: true },
          {
            onSuccess: () => {
              setLastScanned({
                id: data.id,
                name: data.name || "Unknown",
                email: data.email || "",
                success: true,
              });
            },
            onError: () => {
              setLastScanned({
                id: data.id,
                name: data.name || "Unknown",
                email: data.email || "",
                success: false,
              });
            },
          }
        );
      } else {
        toast.error("Invalid QR code format");
      }
    } catch (error) {
      console.error("QR parse error:", error);
      toast.error("Failed to parse QR code");
    }
  };

  const onScanError = (errorMessage: string) => {
    // Ignore continuous scanning errors
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Scan className="h-5 w-5" />
                QR Code Scanner
              </CardTitle>
              <CardDescription>Scan attendee QR codes for quick check-in</CardDescription>
            </div>
            {isScanning ? (
              <Button variant="destructive" onClick={stopScanning}>
                <CameraOff className="h-4 w-4 mr-2" />
                Stop Scanner
              </Button>
            ) : (
              <Button onClick={startScanning}>
                <Camera className="h-4 w-4 mr-2" />
                Start Scanner
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div
            id="qr-reader"
            className="w-full max-w-md mx-auto rounded-lg overflow-hidden border-2 border-muted"
          />

          {!isScanning && cameraPermission === "denied" && (
            <div className="text-center py-8">
              <XCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
              <p className="font-medium mb-2">Camera Permission Denied</p>
              <p className="text-sm text-muted-foreground">
                Please enable camera access in your browser settings to use the QR scanner.
              </p>
            </div>
          )}

          {!isScanning && cameraPermission !== "denied" && (
            <div className="text-center py-8">
              <Camera className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                Click "Start Scanner" to begin scanning QR codes
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Last Scanned Result */}
      {lastScanned && (
        <Card className={lastScanned.success ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"}>
          <CardContent className="py-6">
            <div className="flex items-center gap-4">
              <div
                className={`h-12 w-12 rounded-full flex items-center justify-center ${
                  lastScanned.success ? "bg-green-100" : "bg-red-100"
                }`}
              >
                {lastScanned.success ? (
                  <CheckCircle2 className="h-6 w-6 text-green-600" />
                ) : (
                  <XCircle className="h-6 w-6 text-red-600" />
                )}
              </div>
              <div className="flex-1">
                <p className="font-semibold mb-1">
                  {lastScanned.success ? "Check-in Successful" : "Check-in Failed"}
                </p>
                <p className="text-sm">{lastScanned.name}</p>
                <p className="text-sm text-muted-foreground">{lastScanned.email}</p>
              </div>
              <Badge variant={lastScanned.success ? "default" : "destructive"}>
                ID: {lastScanned.id}
              </Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Instructions */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex gap-3">
            <Camera className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-blue-900 mb-1">How to Use QR Scanner</p>
              <ul className="text-blue-700 space-y-1 list-disc list-inside">
                <li>Click "Start Scanner" to activate your device camera</li>
                <li>Position the attendee's QR code within the scanning frame</li>
                <li>The system will automatically check them in when scanned</li>
                <li>Each attendee can only be checked in once</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
