import { useEffect, useRef } from "react";
import QRCode from "qrcode";
import { Calendar, MapPin, User, Building2 } from "lucide-react";
import { APP_LOGO } from "@/const";

interface AttendeeBadgeProps {
  attendee: {
    id: number;
    name: string;
    email: string;
    organization?: string | null;
    attendanceType: string;
    ticketType: string;
    checkedIn: boolean;
  };
  printMode?: boolean;
}

export default function AttendeeBadge({ attendee, printMode = false }: AttendeeBadgeProps) {
  const qrCanvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (qrCanvasRef.current) {
      // Generate QR code with attendee ID
      QRCode.toCanvas(
        qrCanvasRef.current,
        `ENOVATE-${attendee.id}`,
        {
          width: 120,
          margin: 1,
          color: {
            dark: "#000000",
            light: "#FFFFFF",
          },
        },
        (error) => {
          if (error) console.error("QR Code generation error:", error);
        }
      );
    }
  }, [attendee.id]);

  const getAccessLevel = () => {
    switch (attendee.ticketType) {
      case "vip":
        return "VIP Access";
      case "speaker":
        return "Speaker";
      case "exhibitor":
        return "Exhibitor";
      case "standard":
      default:
        return "Standard Access";
    }
  };

  const getAccessColor = () => {
    switch (attendee.ticketType) {
      case "vip":
        return "bg-gradient-to-r from-yellow-500 to-orange-500";
      case "speaker":
        return "bg-gradient-to-r from-purple-500 to-pink-500";
      case "exhibitor":
        return "bg-gradient-to-r from-green-500 to-teal-500";
      case "standard":
      default:
        return "bg-gradient-to-r from-blue-500 to-cyan-500";
    }
  };

  return (
    <div
      className={`
        ${printMode ? "print-badge" : ""}
        w-[350px] h-[500px] bg-white rounded-lg shadow-lg overflow-hidden
        flex flex-col border-4 border-gray-200
      `}
    >
      {/* Header with Access Level */}
      <div className={`${getAccessColor()} text-white py-3 px-4 text-center`}>
        <p className="text-sm font-semibold uppercase tracking-wide">
          {getAccessLevel()}
        </p>
      </div>

      {/* Event Branding */}
      <div className="bg-gradient-to-r from-[oklch(0.55_0.15_240)] to-[oklch(0.65_0.15_160)] text-white py-4 px-4 text-center">
        <div className="flex items-center justify-center gap-2 mb-1">
          <img src={APP_LOGO} alt="Logo" className="h-8 w-8" />
          <h2 className="text-xl font-bold">E-novate Expo 2024</h2>
        </div>
        <p className="text-xs opacity-90">December 8-10, 2024 • Harare, Zimbabwe</p>
      </div>

      {/* QR Code */}
      <div className="flex justify-center py-4 bg-gray-50">
        <canvas ref={qrCanvasRef} className="border-2 border-gray-300 rounded" />
      </div>

      {/* Attendee Information */}
      <div className="flex-1 px-6 py-4 space-y-3">
        <div className="text-center border-b pb-3">
          <h3 className="text-2xl font-bold text-gray-900 mb-1">{attendee.name}</h3>
          {attendee.organization && (
            <p className="text-sm text-gray-600 flex items-center justify-center gap-1">
              <Building2 className="h-4 w-4" />
              {attendee.organization}
            </p>
          )}
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-gray-700">
            <User className="h-4 w-4 text-primary" />
            <span className="font-medium">ID:</span>
            <span className="font-mono">EN-{String(attendee.id).padStart(4, "0")}</span>
          </div>

          <div className="flex items-center gap-2 text-gray-700">
            <MapPin className="h-4 w-4 text-primary" />
            <span className="font-medium">Type:</span>
            <span className="capitalize">{attendee.attendanceType}</span>
          </div>

          <div className="flex items-center gap-2 text-gray-700">
            <Calendar className="h-4 w-4 text-primary" />
            <span className="font-medium">Status:</span>
            <span className={attendee.checkedIn ? "text-green-600 font-semibold" : "text-gray-500"}>
              {attendee.checkedIn ? "Checked In" : "Not Checked In"}
            </span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-gray-100 py-2 px-4 text-center">
        <p className="text-xs text-gray-600">
          Hosted by <span className="font-semibold">Econet Wireless</span>
        </p>
      </div>
    </div>
  );
}
