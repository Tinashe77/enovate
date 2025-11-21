import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { Bell, Plus, AlertCircle, Info, AlertTriangle, Trash2, Edit } from "lucide-react";
import { toast } from "sonner";

export default function AnnouncementManagement() {
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    content: "",
    priority: "normal" as "high" | "normal" | "low",
  });

  const { data: announcements = [], refetch } = trpc.announcement.list.useQuery();
  
  const createMutation = trpc.announcement.create.useMutation({
    onSuccess: () => {
      toast.success("Announcement created successfully");
      refetch();
      resetForm();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to create announcement");
    },
  });

  const resetForm = () => {
    setFormData({ title: "", content: "", priority: "normal" });
    setIsCreating(false);
    setEditingId(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(formData);
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case "high":
        return <AlertCircle className="h-4 w-4" />;
      case "low":
        return <Info className="h-4 w-4" />;
      default:
        return <Bell className="h-4 w-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800 border-red-200";
      case "low":
        return "bg-blue-100 text-blue-800 border-blue-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Create Button */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">Announcements ({announcements.length})</h3>
          <p className="text-sm text-muted-foreground">Communicate with attendees in real-time</p>
        </div>
        <Dialog open={isCreating} onOpenChange={setIsCreating}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Announcement
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Announcement</DialogTitle>
              <DialogDescription>
                Send important updates and information to all attendees
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Venue Change for Day 2"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="content">Message *</Label>
                <Textarea
                  id="content"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Enter the announcement message..."
                  rows={4}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Priority Level</Label>
                <div className="flex gap-2">
                  {(["high", "normal", "low"] as const).map((priority) => (
                    <Button
                      key={priority}
                      type="button"
                      variant={formData.priority === priority ? "default" : "outline"}
                      size="sm"
                      onClick={() => setFormData({ ...formData, priority })}
                      className="flex items-center gap-2"
                    >
                      {getPriorityIcon(priority)}
                      {priority.charAt(0).toUpperCase() + priority.slice(1)}
                    </Button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  High priority announcements are displayed prominently
                </p>
              </div>

              <div className="flex gap-2 pt-4">
                <Button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="flex-1"
                >
                  {createMutation.isPending ? "Publishing..." : "Publish Announcement"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={resetForm}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Announcements List */}
      {announcements.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg font-medium mb-2">No announcements yet</p>
            <p className="text-sm text-muted-foreground mb-4">
              Create your first announcement to communicate with attendees
            </p>
            <Button onClick={() => setIsCreating(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Announcement
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {announcements.map((announcement) => (
            <Card
              key={announcement.id}
              className={`${
                announcement.priority === "high" ? "border-red-200 bg-red-50" : ""
              }`}
            >
              <CardContent className="p-6">
                <div className="flex gap-4">
                  <div className="flex-shrink-0">
                    <div
                      className={`h-10 w-10 rounded-full flex items-center justify-center ${getPriorityColor(
                        announcement.priority
                      )}`}
                    >
                      {getPriorityIcon(announcement.priority)}
                    </div>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div className="flex-1">
                        <h4 className="font-semibold text-lg mb-1">{announcement.title}</h4>
                        <div className="flex items-center gap-2 mb-2">
                          <Badge
                            variant="outline"
                            className={getPriorityColor(announcement.priority)}
                          >
                            {announcement.priority.charAt(0).toUpperCase() +
                              announcement.priority.slice(1)} Priority
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {new Date(announcement.publishedAt).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {announcement.content}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Info Card */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="p-4">
          <div className="flex gap-3">
            <Info className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-medium text-blue-900 mb-1">About Announcements</p>
              <p className="text-blue-700">
                Announcements are displayed on attendee dashboards in real-time. High priority
                announcements are highlighted to ensure visibility. Use this feature to communicate
                venue changes, schedule updates, or important event information.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
