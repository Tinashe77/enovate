import { useState, useEffect } from "react";
import { Calendar, Clock } from "lucide-react";

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

export default function CountdownTimer() {
  const [timeRemaining, setTimeRemaining] = useState<TimeRemaining>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isExpired: false,
  });

  useEffect(() => {
    const calculateTimeRemaining = (): TimeRemaining => {
      // Event starts at 9:00 AM on December 8, 2025 (Zimbabwe time - CAT/UTC+2)
      const eventDate = new Date("2025-12-08T09:00:00+02:00");
      const now = new Date();
      const difference = eventDate.getTime() - now.getTime();

      if (difference <= 0) {
        return {
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          isExpired: true,
        };
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      return {
        days,
        hours,
        minutes,
        seconds,
        isExpired: false,
      };
    };

    // Initial calculation
    setTimeRemaining(calculateTimeRemaining());

    // Update every second
    const interval = setInterval(() => {
      setTimeRemaining(calculateTimeRemaining());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  if (timeRemaining.isExpired) {
    return (
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
        <div className="text-center">
          <div className="inline-flex items-center gap-2 text-white text-xl font-bold mb-2">
            <Calendar className="h-6 w-6" />
            Event is Live!
          </div>
          <p className="text-white/90 text-sm">
            E-novate Expo 2025 is now in progress
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20">
      <div className="text-center mb-4">
        <div className="inline-flex items-center gap-2 text-white text-sm font-medium mb-1">
          <Clock className="h-4 w-4" />
          Event Starts In
        </div>
      </div>
      
      <div className="grid grid-cols-4 gap-3 md:gap-4">
        <div className="text-center">
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-3 md:p-4 mb-2">
            <div className="text-3xl md:text-4xl font-bold text-white tabular-nums">
              {String(timeRemaining.days).padStart(2, "0")}
            </div>
          </div>
          <div className="text-white/80 text-xs md:text-sm font-medium">Days</div>
        </div>

        <div className="text-center">
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-3 md:p-4 mb-2">
            <div className="text-3xl md:text-4xl font-bold text-white tabular-nums">
              {String(timeRemaining.hours).padStart(2, "0")}
            </div>
          </div>
          <div className="text-white/80 text-xs md:text-sm font-medium">Hours</div>
        </div>

        <div className="text-center">
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-3 md:p-4 mb-2">
            <div className="text-3xl md:text-4xl font-bold text-white tabular-nums">
              {String(timeRemaining.minutes).padStart(2, "0")}
            </div>
          </div>
          <div className="text-white/80 text-xs md:text-sm font-medium">Minutes</div>
        </div>

        <div className="text-center">
          <div className="bg-white/20 backdrop-blur-sm rounded-xl p-3 md:p-4 mb-2">
            <div className="text-3xl md:text-4xl font-bold text-white tabular-nums">
              {String(timeRemaining.seconds).padStart(2, "0")}
            </div>
          </div>
          <div className="text-white/80 text-xs md:text-sm font-medium">Seconds</div>
        </div>
      </div>
    </div>
  );
}
