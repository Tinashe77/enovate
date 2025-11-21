import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { QrCode, Download, CheckCircle2 } from "lucide-react";
import QRCodeLib from "qrcode";
import { toast } from "sonner";

interface AttendeeQRCodeProps {
  attendeeId: number;
  fullName: string;
  email: string;
  checkedIn: boolean;
}

export default function AttendeeQRCode({ attendeeId, fullName, email, checkedIn }: AttendeeQRCodeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [qrGenerated, setQrGenerated] = useState(false);

  useEffect(() => {
    if (canvasRef.current) {
      const qrData = JSON.stringify({
        id: attendeeId,
        name: fullName,
        email: email,
        type: "attendee",
      });

      QRCodeLib.toCanvas(
        canvasRef.current,
        qrData,
        {
          width: 256,
          margin: 2,
          color: {
            dark: "#000000",
            light: "#FFFFFF",
          },
        },
        (error) => {
          if (error) {
            console.error("QR Code generation error:", error);
            toast.error("Failed to generate QR code");
          } else {
            setQrGenerated(true);
          }
        }
      );
    }
  }, [attendeeId, fullName, email]);

  const downloadQRCode = () => {
    if (canvasRef.current) {
      const url = canvasRef.current.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `enovate-expo-qr-${attendeeId}.png`;
      link.href = url;
      link.click();
      toast.success("QR code downloaded");
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <QrCode className="h-5 w-5 text-primary" />
          <CardTitle>Your Check-In QR Code</CardTitle>
        </div>
        <CardDescription>
          Show this QR code at the venue entrance for quick check-in
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex justify-center">
          <div className="relative">
            <canvas ref={canvasRef} className="border-4 border-muted rounded-lg" />
            {checkedIn && (
              <div className="absolute inset-0 bg-green-500/90 rounded-lg flex items-center justify-center">
                <div className="text-center text-white">
                  <CheckCircle2 className="h-16 w-16 mx-auto mb-2" />
                  <p className="font-bold text-lg">Checked In</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {qrGenerated && !checkedIn && (
          <div className="space-y-2">
            <Button onClick={downloadQRCode} variant="outline" className="w-full">
              <Download className="h-4 w-4 mr-2" />
              Download QR Code
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              You can also screenshot this QR code for offline access
            </p>
          </div>
        )}

        {checkedIn && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
            <p className="text-sm text-green-800 font-medium">
              ✓ You've been checked in successfully!
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
