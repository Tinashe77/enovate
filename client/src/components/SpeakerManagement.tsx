import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { Plus, Edit, Trash2, User, Star } from "lucide-react";
import { toast } from "sonner";

export default function SpeakerManagement() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingSpeaker, setEditingSpeaker] = useState<any>(null);

  const { data: speakers = [], refetch } = trpc.speaker.list.useQuery();

  const createMutation = trpc.speaker.create.useMutation({
    onSuccess: () => {
      toast.success("Speaker created successfully");
      setIsCreateOpen(false);
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to create speaker");
    },
  });

  const updateMutation = trpc.speaker.update.useMutation({
    onSuccess: () => {
      toast.success("Speaker updated successfully");
      setEditingSpeaker(null);
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update speaker");
    },
  });

  const deleteMutation = trpc.speaker.delete.useMutation({
    onSuccess: () => {
      toast.success("Speaker deleted successfully");
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to delete speaker");
    },
  });

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    createMutation.mutate({
      name: formData.get("name") as string,
      title: formData.get("title") as string,
      organization: formData.get("organization") as string,
      bio: formData.get("bio") as string,
      photo: formData.get("photo") as string,
      linkedin: formData.get("linkedin") as string,
      twitter: formData.get("twitter") as string,
      featured: formData.get("featured") === "on",
    });
  };

  const handleUpdate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    updateMutation.mutate({
      id: editingSpeaker.id,
      data: {
        name: formData.get("name") as string,
        title: formData.get("title") as string,
        organization: formData.get("organization") as string,
        bio: formData.get("bio") as string,
        photo: formData.get("photo") as string,
        linkedin: formData.get("linkedin") as string,
        twitter: formData.get("twitter") as string,
        featured: formData.get("featured") === "on",
      },
    });
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this speaker?")) {
      deleteMutation.mutate({ id });
    }
  };

  const SpeakerForm = ({ speaker, onSubmit }: { speaker?: any; onSubmit: (e: React.FormEvent<HTMLFormElement>) => void }) => {
    const [featured, setFeatured] = useState(speaker?.featured || false);

    return (
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              name="name"
              defaultValue={speaker?.name}
              required
              placeholder="e.g., John Doe"
            />
          </div>

          <div>
            <Label htmlFor="title">Job Title</Label>
            <Input
              id="title"
              name="title"
              defaultValue={speaker?.title}
              placeholder="e.g., CEO"
            />
          </div>
        </div>

        <div>
          <Label htmlFor="organization">Company</Label>
          <Input
            id="organization"
            name="organization"
            defaultValue={speaker?.organization}
            placeholder="e.g., Tech Corp"
          />
        </div>

        <div>
          <Label htmlFor="bio">Biography</Label>
          <Textarea
            id="bio"
            name="bio"
            defaultValue={speaker?.bio}
            required
            placeholder="Speaker biography..."
            rows={4}
          />
        </div>

        <div>
          <Label htmlFor="photo">Photo URL</Label>
          <Input
            id="photo"
            name="photo"
            type="url"
            defaultValue={speaker?.photo}
            placeholder="https://example.com/photo.jpg"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="linkedin">LinkedIn URL</Label>
            <Input
              id="linkedin"
              name="linkedin"
              type="url"
              defaultValue={speaker?.linkedin}
              placeholder="https://linkedin.com/in/..."
            />
          </div>

          <div>
            <Label htmlFor="twitter">Twitter/X URL</Label>
            <Input
              id="twitter"
              name="twitter"
              type="url"
              defaultValue={speaker?.twitter}
              placeholder="https://twitter.com/..."
            />
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Switch
            id="featured"
            name="featured"
            checked={featured}
            onCheckedChange={setFeatured}
          />
          <Label htmlFor="featured">Featured Speaker</Label>
        </div>

        <div className="flex justify-end gap-2">
          <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
            {speaker ? "Update Speaker" : "Create Speaker"}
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
          <h2 className="text-2xl font-bold">Speaker Management</h2>
          <p className="text-muted-foreground">Manage event speakers and their profiles</p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Add Speaker
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Speaker</DialogTitle>
            </DialogHeader>
            <SpeakerForm onSubmit={handleCreate} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Speakers Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {speakers.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="py-12 text-center">
              <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No speakers yet. Add your first speaker!</p>
            </CardContent>
          </Card>
        ) : (
          speakers.map((speaker: any) => (
            <Card key={speaker.id} className="relative">
              {speaker.featured && (
                <div className="absolute top-3 right-3">
                  <Badge variant="default" className="gap-1">
                    <Star className="h-3 w-3 fill-current" />
                    Featured
                  </Badge>
                </div>
              )}
              <CardContent className="p-6">
                <div className="flex flex-col items-center text-center mb-4">
                  {speaker.photo ? (
                    <img
                      src={speaker.photo}
                      alt={speaker.name}
                      className="w-24 h-24 rounded-full object-cover mb-4"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mb-4">
                      <User className="h-12 w-12 text-muted-foreground" />
                    </div>
                  )}
                  <h3 className="font-semibold text-lg">{speaker.name}</h3>
                  {speaker.title && (
                    <p className="text-sm text-muted-foreground">{speaker.title}</p>
                  )}
                  {speaker.organization && (
                    <p className="text-sm text-muted-foreground">{speaker.organization}</p>
                  )}
                </div>

                {speaker.bio && (
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                    {speaker.bio}
                  </p>
                )}

                <div className="flex gap-2 justify-center">
                  <Dialog open={editingSpeaker?.id === speaker.id} onOpenChange={(open) => !open && setEditingSpeaker(null)}>
                    <DialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setEditingSpeaker(speaker)}
                      >
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Edit Speaker</DialogTitle>
                      </DialogHeader>
                      <SpeakerForm speaker={editingSpeaker} onSubmit={handleUpdate} />
                    </DialogContent>
                  </Dialog>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(speaker.id)}
                    disabled={deleteMutation.isPending}
                  >
                    <Trash2 className="h-4 w-4 mr-1 text-destructive" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
