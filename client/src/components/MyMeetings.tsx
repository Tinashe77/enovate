import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Calendar, Check, X, Trash2, Clock } from "lucide-react";
import { toast } from "sonner";
import AddToCalendar from "@/components/AddToCalendar";

export default function MyMeetings() {
  const { data: meetings = [], refetch } = trpc.networking.getMyMeetings.useQuery();
  const { data: attendee } = trpc.attendee.getMyRegistration.useQuery();

  const updateStatusMutation = trpc.networking.updateMeetingStatus.useMutation({
    onSuccess: () => {
      toast.success("Meeting status updated");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update meeting");
    },
  });

  const deleteMeetingMutation = trpc.networking.deleteMeeting.useMutation({
    onSuccess: () => {
      toast.success("Meeting deleted");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete meeting");
    },
  });

  const handleAccept = (meetingId: number) => {
    updateStatusMutation.mutate({ meetingId, status: "accepted" });
  };

  const handleDecline = (meetingId: number) => {
    updateStatusMutation.mutate({ meetingId, status: "declined" });
  };

  const handleCancel = (meetingId: number) => {
    updateStatusMutation.mutate({ meetingId, status: "cancelled" });
  };

  const handleDelete = (meetingId: number) => {
    if (confirm("Are you sure you want to delete this meeting?")) {
      deleteMeetingMutation.mutate({ meetingId });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "accepted":
        return <Badge className="bg-green-500">Accepted</Badge>;
      case "declined":
        return <Badge variant="destructive">Declined</Badge>;
      case "cancelled":
        return <Badge variant="secondary">Cancelled</Badge>;
      default:
        return <Badge variant="outline">Pending</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-primary" />
          <CardTitle>My Meetings</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        {meetings.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Calendar className="h-12 w-12 mx-auto mb-3 opacity-50" />
            <p>No meeting requests yet</p>
            <p className="text-sm mt-1">Visit the attendee directory to connect with others</p>
          </div>
        ) : (
          <div className="space-y-4">
            {meetings.map((meeting: any) => {
              const isRequester = meeting.requesterId === attendee?.id;
              const isRecipient = meeting.recipientId === attendee?.id;

              return (
                <div key={meeting.id} className="border rounded-lg p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-medium">
                          {isRequester ? "Meeting Request Sent" : "Meeting Request Received"}
                        </p>
                        {getStatusBadge(meeting.status)}
                      </div>
                      {meeting.meetingTime && (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          <span>{new Date(meeting.meetingTime).toLocaleString()}</span>
                        </div>
                      )}
                      {meeting.location && (
                        <p className="text-sm text-muted-foreground mt-1">
                          Location: {meeting.location}
                        </p>
                      )}
                      {meeting.notes && (
                        <p className="text-sm mt-2 p-2 bg-muted rounded">{meeting.notes}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {meeting.status === "accepted" && meeting.meetingTime && (
                      <AddToCalendar
                        event={{
                          title: `Meeting: ${isRequester ? 'Meeting Request' : 'Meeting with Attendee'}`,
                          description: meeting.notes || '',
                          location: meeting.location || 'E-novate Expo, Harare, Zimbabwe',
                          startTime: new Date(meeting.meetingTime),
                          endTime: new Date(new Date(meeting.meetingTime).getTime() + 30 * 60000), // 30 min default
                        }}
                        filename="meeting.ics"
                        size="sm"
                      />
                    )}
                    {isRecipient && meeting.status === "pending" && (
                      <>
                        <Button
                          size="sm"
                          onClick={() => handleAccept(meeting.id)}
                          disabled={updateStatusMutation.isPending}
                        >
                          <Check className="mr-1 h-4 w-4" />
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDecline(meeting.id)}
                          disabled={updateStatusMutation.isPending}
                        >
                          <X className="mr-1 h-4 w-4" />
                          Decline
                        </Button>
                      </>
                    )}

                    {isRequester && meeting.status === "pending" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleCancel(meeting.id)}
                        disabled={updateStatusMutation.isPending}
                      >
                        Cancel Request
                      </Button>
                    )}

                    {(meeting.status === "declined" || meeting.status === "cancelled") && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(meeting.id)}
                        disabled={deleteMeetingMutation.isPending}
                      >
                        <Trash2 className="mr-1 h-4 w-4" />
                        Delete
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
