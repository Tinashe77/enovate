import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Search, CheckCircle2, Users, Download, Filter, Printer } from "lucide-react";
import { toast } from "sonner";
import QRScanner from "@/components/QRScanner";
import AttendeeBadge from "@/components/AttendeeBadge";

export default function AttendeeManagement() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState<"all" | "in-person" | "virtual" | "hybrid">("all");
  const [filterCheckedIn, setFilterCheckedIn] = useState<"all" | "checked-in" | "not-checked-in">("all");

  const { data: attendees = [], refetch } = trpc.attendee.list.useQuery();
  const checkInMutation = trpc.attendee.checkIn.useMutation({
    onSuccess: () => {
      toast.success("Attendee checked in successfully");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to check in attendee");
    },
  });

  const filteredAttendees = attendees.filter((attendee) => {
    const matchesSearch =
      attendee.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      attendee.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      attendee.organization?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = filterType === "all" || attendee.attendanceType === filterType;
    const matchesCheckedIn =
      filterCheckedIn === "all" ||
      (filterCheckedIn === "checked-in" && attendee.checkedIn) ||
      (filterCheckedIn === "not-checked-in" && !attendee.checkedIn);

    return matchesSearch && matchesType && matchesCheckedIn;
  });

  const stats = {
    total: attendees.length,
    checkedIn: attendees.filter((a) => a.checkedIn).length,
    inPerson: attendees.filter((a) => a.attendanceType === "in-person").length,
    virtual: attendees.filter((a) => a.attendanceType === "virtual").length,
    hybrid: attendees.filter((a) => a.attendanceType === "hybrid").length,
  };

  const printBulkBadges = (attendees: any[]) => {
    if (attendees.length === 0) {
      toast.error("No attendees to print");
      return;
    }

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast.error("Please allow popups to print badges");
      return;
    }

    const badgesHTML = attendees.map((attendee) => `
      <div style="page-break-after: always; width: 4in; height: 6in; border: 2px solid #0066CC; border-radius: 12px; padding: 24px; margin: 20px auto; background: white; box-shadow: 0 4px 6px rgba(0,0,0,0.1); display: flex; flex-direction: column; align-items: center; justify-content: space-between;">
        <!-- Header -->
        <div style="text-align: center; width: 100%;">
          <div style="background: linear-gradient(135deg, #0066CC 0%, #004C99 100%); color: white; padding: 16px; border-radius: 8px; margin-bottom: 20px;">
            <h1 style="margin: 0; font-size: 20px; font-weight: bold;">E-novate Expo 2024</h1>
            <p style="margin: 4px 0 0 0; font-size: 12px; opacity: 0.9;">by Econet Wireless</p>
          </div>
        </div>

        <!-- Attendee Info -->
        <div style="text-align: center; flex: 1; display: flex; flex-direction: column; justify-content: center; width: 100%;">
          <h2 style="font-size: 28px; font-weight: bold; color: #1a1a1a; margin: 0 0 8px 0; word-wrap: break-word;">${attendee.fullName}</h2>
          ${attendee.organization ? `<p style="font-size: 16px; color: #666; margin: 0 0 12px 0; word-wrap: break-word;">${attendee.organization}</p>` : ''}
          <div style="display: inline-block; background: #E6F2FF; color: #0066CC; padding: 6px 16px; border-radius: 20px; font-size: 14px; font-weight: 600; margin-top: 8px;">
            ${attendee.attendanceType.toUpperCase()}
          </div>
        </div>

        <!-- QR Code -->
        <div style="text-align: center; margin: 20px 0;">
          <div style="background: white; padding: 12px; border-radius: 8px; display: inline-block; border: 2px solid #E5E7EB;">
            <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(`ATTENDEE:${attendee.id}`)}" alt="QR Code" style="display: block; width: 150px; height: 150px;" />
          </div>
          <p style="font-size: 11px; color: #999; margin: 8px 0 0 0;">ID: ${attendee.id}</p>
        </div>

        <!-- Footer -->
        <div style="text-align: center; width: 100%; border-top: 1px solid #E5E7EB; padding-top: 12px;">
          <p style="font-size: 12px; color: #666; margin: 0;">December 8-10, 2024</p>
        </div>
      </div>
    `).join('');

    const bulkHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Bulk Badges - ${attendees.length} attendees</title>
        <style>
          @media print {
            body { margin: 0; padding: 0; }
            .no-print { display: none; }
            @page { margin: 0.5in; }
          }
          body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            background: #f3f4f6;
            padding: 20px;
          }
        </style>
      </head>
      <body>
        <button class="no-print" onclick="window.print()" style="position: fixed; top: 20px; right: 20px; padding: 12px 24px; background: #0066CC; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 14px; font-weight: 600; box-shadow: 0 2px 4px rgba(0,0,0,0.2); z-index: 1000;">Print All Badges (${attendees.length})</button>
        ${badgesHTML}
      </body>
      </html>
    `;

    printWindow.document.write(bulkHTML);
    printWindow.document.close();

    toast.success(`${attendees.length} badge(s) ready for printing`);
  };

  const printBadge = (attendee: any) => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      toast.error("Please allow popups to print badges");
      return;
    }

    const badgeHTML = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Badge - ${attendee.fullName}</title>
        <style>
          @media print {
            body { margin: 0; padding: 0; }
            .no-print { display: none; }
            @page { margin: 0.5in; }
          }
          body {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            background: #f3f4f6;
            padding: 20px;
          }
        </style>
      </head>
      <body>
        <button class="no-print" onclick="window.print()" style="position: fixed; top: 20px; right: 20px; padding: 12px 24px; background: #0066CC; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 14px; font-weight: 600; box-shadow: 0 2px 4px rgba(0,0,0,0.2); z-index: 1000;">Print Badge</button>
        
        <div style="width: 4in; height: 6in; border: 2px solid #0066CC; border-radius: 12px; padding: 24px; background: white; box-shadow: 0 4px 6px rgba(0,0,0,0.1); display: flex; flex-direction: column; align-items: center; justify-content: space-between;">
          <!-- Header -->
          <div style="text-align: center; width: 100%;">
            <div style="background: linear-gradient(135deg, #0066CC 0%, #004C99 100%); color: white; padding: 16px; border-radius: 8px; margin-bottom: 20px;">
              <h1 style="margin: 0; font-size: 20px; font-weight: bold;">E-novate Expo 2024</h1>
              <p style="margin: 4px 0 0 0; font-size: 12px; opacity: 0.9;">by Econet Wireless</p>
            </div>
          </div>

          <!-- Attendee Info -->
          <div style="text-align: center; flex: 1; display: flex; flex-direction: column; justify-content: center; width: 100%;">
            <h2 style="font-size: 28px; font-weight: bold; color: #1a1a1a; margin: 0 0 8px 0; word-wrap: break-word;">${attendee.fullName}</h2>
            ${attendee.organization ? `<p style="font-size: 16px; color: #666; margin: 0 0 12px 0; word-wrap: break-word;">${attendee.organization}</p>` : ''}
            <div style="display: inline-block; background: #E6F2FF; color: #0066CC; padding: 6px 16px; border-radius: 20px; font-size: 14px; font-weight: 600; margin-top: 8px;">
              ${attendee.attendanceType.toUpperCase()}
            </div>
          </div>

          <!-- QR Code -->
          <div style="text-align: center; margin: 20px 0;">
            <div style="background: white; padding: 12px; border-radius: 8px; display: inline-block; border: 2px solid #E5E7EB;">
              <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(`ATTENDEE:${attendee.id}`)}" alt="QR Code" style="display: block; width: 150px; height: 150px;" />
            </div>
            <p style="font-size: 11px; color: #999; margin: 8px 0 0 0;">ID: ${attendee.id}</p>
          </div>

          <!-- Footer -->
          <div style="text-align: center; width: 100%; border-top: 1px solid #E5E7EB; padding-top: 12px;">
            <p style="font-size: 12px; color: #666; margin: 0;">December 8-10, 2024</p>
          </div>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(badgeHTML);
    printWindow.document.close();

    toast.success("Badge ready for printing");
  };

  const handleCheckIn = (attendeeId: number) => {
    checkInMutation.mutate({ id: attendeeId, checkedIn: true });
  };

  const exportToCSV = () => {
    const headers = ["Name", "Email", "Organization", "Attendance Type", "Checked In", "Registration Date"];
    const rows = filteredAttendees.map((a) => [
      a.fullName,
      a.email,
      a.organization || "",
      a.attendanceType,
      a.checkedIn ? "Yes" : "No",
      new Date(a.registrationDate).toLocaleDateString(),
    ]);

    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendees-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Attendee list exported");
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <div className="text-sm text-muted-foreground">Total</div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <div className="text-sm text-muted-foreground">Checked In</div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.checkedIn}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <div className="text-sm text-muted-foreground">In-Person</div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">{stats.inPerson}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <div className="text-sm text-muted-foreground">Virtual</div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-secondary">{stats.virtual}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <div className="text-sm text-muted-foreground">Hybrid</div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-accent">{stats.hybrid}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Attendees ({filteredAttendees.length})</CardTitle>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => printBulkBadges(filteredAttendees)}>
                <Printer className="h-4 w-4 mr-2" />
                Print All Badges
              </Button>
              <Button variant="outline" size="sm" onClick={exportToCSV}>
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, or organization..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="flex gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Attendance:</span>
            </div>
            {(["all", "in-person", "virtual", "hybrid"] as const).map((type) => (
              <Button
                key={type}
                variant={filterType === type ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterType(type)}
              >
                {type === "all" ? "All" : type.charAt(0).toUpperCase() + type.slice(1)}
              </Button>
            ))}

            <div className="flex items-center gap-2 ml-4">
              <span className="text-sm text-muted-foreground">Status:</span>
            </div>
            {(["all", "checked-in", "not-checked-in"] as const).map((status) => (
              <Button
                key={status}
                variant={filterCheckedIn === status ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterCheckedIn(status)}
              >
                {status === "all" ? "All" : status === "checked-in" ? "Checked In" : "Not Checked In"}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* QR Scanner */}
      <QRScanner />

      {/* Attendee List */}
      <Card>
        <CardContent className="p-0">
          {filteredAttendees.length === 0 ? (
            <div className="text-center py-12">
              <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                {searchQuery || filterType !== "all" || filterCheckedIn !== "all"
                  ? "No attendees match your filters"
                  : "No attendees registered yet"}
              </p>
            </div>
          ) : (
            <div className="divide-y">
              {filteredAttendees.map((attendee) => (
                <div
                  key={attendee.id}
                  className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <p className="font-medium truncate">{attendee.fullName}</p>
                      <Badge variant="outline" className="flex-shrink-0">
                        {attendee.attendanceType}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">{attendee.email}</p>
                    {attendee.organization && (
                      <p className="text-sm text-muted-foreground truncate">{attendee.organization}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      Registered: {new Date(attendee.registrationDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 ml-4">
                    {attendee.checkedIn ? (
                      <Badge className="bg-green-600 text-white flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        Checked In
                      </Badge>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => handleCheckIn(attendee.id)}
                        disabled={checkInMutation.isPending}
                      >
                        Check In
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => printBadge(attendee)}
                      title="Print Badge"
                    >
                      <Printer className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
