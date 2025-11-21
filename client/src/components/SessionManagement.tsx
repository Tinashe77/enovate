import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Plus, Edit, Trash2, Calendar, Clock, MapPin, Users } from "lucide-react";
import { toast } from "sonner";

export default function SessionManagement() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<any>(null);

  const { data: sessions = [], refetch } = trpc.session.list.useQuery();
  const { data: speakers = [] } = trpc.speaker.list.useQuery();

  const createMutation = trpc.session.create.useMutation({
    onSuccess: () => {
      toast.success("Session created successfully");
      setIsCreateOpen(false);
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to create session");
    },
  });

  const updateMutation = trpc.session.update.useMutation({
    onSuccess: () => {
      toast.success("Session updated successfully");
      setEditingSession(null);
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update session");
    },
  });

  const deleteMutation = trpc.session.delete.useMutation({
    onSuccess: () => {
      toast.success("Session deleted successfully");
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to delete session");
    },
  });

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    createMutation.mutate({
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      startTime: new Date(formData.get("startTime") as string),
      endTime: new Date(formData.get("endTime") as string),
      location: formData.get("location") as string,
      speakerId: parseInt(formData.get("speakerId") as string),
      capacity: formData.get("capacity") ? parseInt(formData.get("capacity") as string) : undefined,
      sessionType: (formData.get("sessionType") || "keynote") as "keynote" | "workshop" | "panel" | "networking" | "exhibition",
    });
  };

  const handleUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    updateMutation.mutate({
      id: editingSession.id,
      data: {
        title: formData.get("title") as string,
        description: formData.get("description") as string,
        startTime: new Date(formData.get("startTime") as string),
        endTime: new Date(formData.get("endTime") as string),
        location: formData.get("location") as string,
        speakerId: parseInt(formData.get("speakerId") as string),
        capacity: formData.get("capacity") ? parseInt(formData.get("capacity") as string) : undefined,
        sessionType: (formData.get("sessionType") || "keynote") as "keynote" | "workshop" | "panel" | "networking" | "exhibition",
      },
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this session?")) {
      deleteMutation.mutate({ id });
    }
  };

  const SessionForm = ({ session, onSubmit }: { session?: any; onSubmit: (e: React.FormEvent<HTMLFormElement>) => void }) => {
    const defaultStartTime = session?.startTime 
      ? new Date(session.startTime).toISOString().slice(0, 16)
      : "";
    const defaultEndTime = session?.endTime 
      ? new Date(session.endTime).toISOString().slice(0, 16)
      : "";

    return (
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <Label htmlFor="title">Session Title</Label>
          <Input
            id="title"
            name="title"
            defaultValue={session?.title}
            required
            placeholder="e.g., AI in Healthcare"
          />
        </div>

        <div>
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            name="description"
            defaultValue={session?.description}
            required
            placeholder="Session description..."
            rows={3}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="startTime">Start Time</Label>
            <Input
              id="startTime"
              name="startTime"
              type="datetime-local"
              defaultValue={defaultStartTime}
              required
            />
          </div>

          <div>
            <Label htmlFor="endTime">End Time</Label>
            <Input
              id="endTime"
              name="endTime"
              type="datetime-local"
              defaultValue={defaultEndTime}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              name="location"
              defaultValue={session?.location}
              required
              placeholder="e.g., Main Hall A"
            />
          </div>

          <div>
            <Label htmlFor="sessionType">Session Type</Label>
            <Select name="sessionType" defaultValue={session?.sessionType || "keynote"}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="keynote">Keynote</SelectItem>
                <SelectItem value="workshop">Workshop</SelectItem>
                <SelectItem value="panel">Panel Discussion</SelectItem>
                <SelectItem value="demo">Product Demo</SelectItem>
                <SelectItem value="networking">Networking</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="speakerId">Speaker</Label>
            <Select name="speakerId" defaultValue={session?.speakerId?.toString()}>
              <SelectTrigger>
                <SelectValue placeholder="Select speaker" />
              </SelectTrigger>
              <SelectContent>
                {speakers.map((speaker: any) => (
                  <SelectItem key={speaker.id} value={speaker.id.toString()}>
                    {speaker.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="capacity">Capacity (Optional)</Label>
            <Input
              id="capacity"
              name="capacity"
              type="number"
              defaultValue={session?.capacity || ""}
              placeholder="e.g., 100"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
            {session ? "Update Session" : "Create Session"}
          </Button>
        </div>
      </form>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Session Management</h2>
          <p className="text-muted-foreground">Manage event sessions and schedules</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Session
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Session</DialogTitle>
            </DialogHeader>
            <SessionForm onSubmit={handleCreate} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Sessions List */}
      <div className="grid gap-4">
        {sessions.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No sessions yet. Create your first session!</p>
            </CardContent>
          </Card>
        ) : (
          sessions.map((session: any) => {
            const speaker = speakers.find((s: any) => s.id === session.speakerId);
            return (
              <Card key={session.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-semibold">{session.title}</h3>
                        <Badge variant="outline">{session.sessionType}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-4">{session.description}</p>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          {new Date(session.startTime).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          {new Date(session.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(session.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <MapPin className="h-4 w-4" />
                          {session.location}
                        </div>
                        {session.capacity && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Users className="h-4 w-4" />
                            Capacity: {session.capacity}
                          </div>
                        )}
                      </div>

                      {speaker && (
                        <div className="mt-4 pt-4 border-t">
                          <p className="text-sm font-medium">Speaker: {speaker.name}</p>
                          <p className="text-sm text-muted-foreground">{speaker.title}</p>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2 ml-4">
                      <Dialog open={editingSession?.id === session.id} onOpenChange={(open) => !open && setEditingSession(null)}>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => setEditingSession(session)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Edit Session</DialogTitle>
                          </DialogHeader>
                          <SessionForm session={editingSession} onSubmit={handleUpdate} />
                        </DialogContent>
                      </Dialog>

                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleDelete(session.id)}
                        disabled={deleteMutation.isPending}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
