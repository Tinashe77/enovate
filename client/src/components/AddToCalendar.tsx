import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Calendar, ChevronDown } from "lucide-react";
import {
  downloadICalFile,
  getGoogleCalendarUrl,
  getOutlookCalendarUrl,
  getOffice365CalendarUrl,
  type CalendarEvent,
} from "@/lib/calendar";

interface AddToCalendarProps {
  event: CalendarEvent;
  filename?: string;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm" | "lg";
  className?: string;
}

export default function AddToCalendar({
  event,
  filename,
  variant = "outline",
  size = "sm",
  className = "",
}: AddToCalendarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleGoogleCalendar = () => {
    window.open(getGoogleCalendarUrl(event), '_blank');
    setIsOpen(false);
  };

  const handleOutlook = () => {
    window.open(getOutlookCalendarUrl(event), '_blank');
    setIsOpen(false);
  };

  const handleOffice365 = () => {
    window.open(getOffice365CalendarUrl(event), '_blank');
    setIsOpen(false);
  };

  const handleICalDownload = () => {
    downloadICalFile(event, filename);
    setIsOpen(false);
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button variant={variant} size={size} className={className}>
          <Calendar className="mr-2 h-4 w-4" />
          Add to Calendar
          <ChevronDown className="ml-2 h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuItem onClick={handleGoogleCalendar}>
          <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M12 0C5.372 0 0 5.373 0 12s5.372 12 12 12c6.627 0 12-5.373 12-12S18.627 0 12 0zm5.696 16.287c-1.22 2.086-3.53 3.467-6.196 3.467-3.866 0-7-3.134-7-7s3.134-7 7-7c1.778 0 3.404.663 4.652 1.757l-1.885 1.814A4.465 4.465 0 0 0 11.5 8.25c-2.485 0-4.5 2.015-4.5 4.5s2.015 4.5 4.5 4.5c1.944 0 3.6-1.235 4.222-2.963H11.5v-2.5h6.696c.082.43.125.875.125 1.338 0 1.224-.277 2.38-.625 3.162z"
            />
          </svg>
          Google Calendar
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleOutlook}>
          <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M7.88 12.04q0 .45-.11.87-.1.41-.33.74-.22.33-.58.52-.37.2-.87.2t-.85-.2q-.35-.21-.57-.55-.22-.33-.33-.75-.1-.42-.1-.86t.1-.87q.1-.43.34-.76.22-.34.59-.54.36-.2.87-.2t.86.2q.35.21.57.55.22.34.31.77.1.43.1.88zM24 12v9.38q0 .46-.33.8-.33.32-.8.32H7.13q-.46 0-.8-.33-.32-.33-.32-.8V18H1q-.41 0-.7-.3-.3-.29-.3-.7V7q0-.41.3-.7Q.58 6 1 6h6.5V2.55q0-.44.3-.75.3-.3.75-.3h12.9q.44 0 .75.3.3.3.3.75V10.85l1.24.72h.01q.1.07.18.18.07.12.07.25zm-6-8.25v3h3v-3zm0 4.5v3h3v-3zm0 4.5v1.83l3.05-1.83zm-5.25-9v3h3.75v-3zm0 4.5v3h3.75v-3zm0 4.5v2.03l2.41 1.5 1.34-.8v-2.73zM9 3.75V6h2l.13.01.12.04v-2.3zM5.98 15.98q.9 0 1.6-.3.7-.32 1.19-.86.48-.55.73-1.28.25-.74.25-1.61 0-.83-.25-1.55-.24-.71-.71-1.24t-1.15-.83q-.68-.3-1.55-.3-.92 0-1.64.3-.71.3-1.2.85-.5.54-.75 1.3-.25.74-.25 1.63 0 .85.26 1.56.26.72.74 1.23.48.52 1.17.81.69.3 1.56.3zM7.5 21h12.39L12 16.08V17q0 .41-.3.7-.29.3-.7.3H7.5zm15-.13v-7.24l-5.9 3.54Z"
            />
          </svg>
          Outlook
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleOffice365}>
          <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M21.53 4.306v15.363q0 .807-.472 1.433-.472.627-1.253.85l-6.888 1.974q-.136.037-.29.055-.156.019-.293.019-.396 0-.72-.105-.321-.106-.656-.292l-4.505-2.544q-.248-.137-.391-.366-.143-.23-.143-.515 0-.434.304-.738.303-.303.737-.303.188 0 .36.064.173.064.324.145l3.858 2.18 7.344-2.106V5.689l-7.344 2.105v11.499q0 .434-.303.738-.304.303-.738.303-.434 0-.738-.303-.303-.304-.303-.738V7.583L1.646 6.25q-.248-.07-.43-.335-.18-.266-.18-.553 0-.423.288-.714.287-.29.71-.29.127 0 .248.028.121.027.237.07l7.95 2.271q.196.056.366.056.17 0 .366-.056l7.95-2.271q.116-.043.237-.07.121-.028.248-.028.423 0 .71.29.288.291.288.714z"
            />
          </svg>
          Office 365
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleICalDownload}>
          <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M17.9 17.39c-.26-.8-1.01-1.39-1.9-1.39h-1v-3a1 1 0 0 0-1-1H8v-2h2a1 1 0 0 0 1-1V7h2a2 2 0 0 0 2-2v-.41a7.984 7.984 0 0 1 2.9 12.8M11 19.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.22.21-1.79L9 15v1a2 2 0 0 0 2 2m1-16A10 10 0 0 0 2 12a10 10 0 0 0 10 10 10 10 0 0 0 10-10A10 10 0 0 0 12 2Z"
            />
          </svg>
          iCal / Apple Calendar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
