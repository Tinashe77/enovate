import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Video, FileText, Image as ImageIcon, Upload, Loader2, ExternalLink } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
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

export default function ContentManagement() {
  const utils = trpc.useUtils();
  const { data: sessions = [] } = trpc.session.list.useQuery();
  const { data: photos = [] } = trpc.gallery.list.useQuery();

  const [selectedSession, setSelectedSession] = useState<number | null>(null);
  const [recordingUrl, setRecordingUrl] = useState("");
  const [slidesUrl, setSlidesUrl] = useState("");
  const [recordingDuration, setRecordingDuration] = useState("");

  const [photoTitle, setPhotoTitle] = useState("");
  const [photoDescription, setPhotoDescription] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");
  const [photoCategory, setPhotoCategory] = useState<"keynote" | "workshop" | "networking" | "exhibition" | "general">("general");
  const [photographer, setPhotographer] = useState("");

  const updateContentMutation = trpc.content.updateSessionContent.useMutation({
    onSuccess: () => {
      toast.success("Session content updated successfully!");
      utils.session.list.invalidate();
      setSelectedSession(null);
      setRecordingUrl("");
      setSlidesUrl("");
      setRecordingDuration("");
    },
    onError: (error) => {
      toast.error(`Failed to update content: ${error.message}`);
    },
  });

  const uploadPhotoMutation = trpc.gallery.upload.useMutation({
    onSuccess: () => {
      toast.success("Photo uploaded successfully!");
      utils.gallery.list.invalidate();
      setPhotoTitle("");
      setPhotoDescription("");
      setPhotoUrl("");
      setPhotoCategory("general");
      setPhotographer("");
    },
    onError: (error) => {
      toast.error(`Failed to upload photo: ${error.message}`);
    },
  });

  const deletePhotoMutation = trpc.gallery.delete.useMutation({
    onSuccess: () => {
      toast.success("Photo deleted successfully!");
      utils.gallery.list.invalidate();
    },
    onError: (error) => {
      toast.error(`Failed to delete photo: ${error.message}`);
    },
  });

  const handleUpdateContent = () => {
    if (!selectedSession) {
      toast.error("Please select a session");
      return;
    }

    const data: any = { id: selectedSession };
    if (recordingUrl) data.recordingUrl = recordingUrl;
    if (slidesUrl) data.slidesUrl = slidesUrl;
    if (recordingDuration) data.recordingDuration = parseInt(recordingDuration);

    updateContentMutation.mutate(data);
  };

  const handleUploadPhoto = () => {
    if (!photoTitle || !photoUrl) {
      toast.error("Please provide title and image URL");
      return;
    }

    uploadPhotoMutation.mutate({
      title: photoTitle,
      description: photoDescription || undefined,
      imageUrl: photoUrl,
      category: photoCategory,
      photographer: photographer || undefined,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Content Management</h2>
        <p className="text-muted-foreground">
          Upload session recordings, presentation slides, and event photos
        </p>
      </div>

      <Tabs defaultValue="sessions" className="space-y-6">
        <TabsList>
          <TabsTrigger value="sessions">
            <Video className="h-4 w-4 mr-2" />
            Session Content
          </TabsTrigger>
          <TabsTrigger value="photos">
            <ImageIcon className="h-4 w-4 mr-2" />
            Photo Gallery
          </TabsTrigger>
        </TabsList>

        {/* Session Content Management */}
        <TabsContent value="sessions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Upload Session Content</CardTitle>
              <CardDescription>
                Add recording and slide URLs for sessions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Select Session</Label>
                <Select
                  value={selectedSession?.toString() || ""}
                  onValueChange={(value) => {
                    const sessionId = parseInt(value);
                    setSelectedSession(sessionId);
                    const session = sessions.find(s => s.id === sessionId);
                    if (session) {
                      setRecordingUrl(session.recordingUrl || "");
                      setSlidesUrl(session.slidesUrl || "");
                      setRecordingDuration(session.recordingDuration?.toString() || "");
                    }
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a session" />
                  </SelectTrigger>
                  <SelectContent>
                    {sessions.map(session => (
                      <SelectItem key={session.id} value={session.id.toString()}>
                        {session.title} - {new Date(session.startTime).toLocaleDateString()}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="recordingUrl">Recording URL</Label>
                <Input
                  id="recordingUrl"
                  placeholder="https://example.com/recording.mp4"
                  value={recordingUrl}
                  onChange={(e) => setRecordingUrl(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="slidesUrl">Slides URL</Label>
                <Input
                  id="slidesUrl"
                  placeholder="https://example.com/slides.pdf"
                  value={slidesUrl}
                  onChange={(e) => setSlidesUrl(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">Recording Duration (seconds)</Label>
                <Input
                  id="duration"
                  type="number"
                  placeholder="3600"
                  value={recordingDuration}
                  onChange={(e) => setRecordingDuration(e.target.value)}
                />
              </div>

              <Button
                onClick={handleUpdateContent}
                disabled={updateContentMutation.isPending || !selectedSession}
                className="w-full"
              >
                {updateContentMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    Update Session Content
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Sessions with Content */}
          <Card>
            <CardHeader>
              <CardTitle>Sessions with Content</CardTitle>
              <CardDescription>
                {sessions.filter(s => s.recordingUrl || s.slidesUrl).length} sessions have content uploaded
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {sessions.filter(s => s.recordingUrl || s.slidesUrl).map(session => (
                  <div key={session.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{session.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(session.startTime).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {session.recordingUrl && (
                        <Badge variant="secondary">
                          <Video className="h-3 w-3 mr-1" />
                          Recording
                        </Badge>
                      )}
                      {session.slidesUrl && (
                        <Badge variant="secondary">
                          <FileText className="h-3 w-3 mr-1" />
                          Slides
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
                {sessions.filter(s => s.recordingUrl || s.slidesUrl).length === 0 && (
                  <p className="text-center text-muted-foreground py-8">
                    No content uploaded yet
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Photo Gallery Management */}
        <TabsContent value="photos" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Upload Photo</CardTitle>
              <CardDescription>
                Add photos to the event gallery
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="photoTitle">Photo Title *</Label>
                <Input
                  id="photoTitle"
                  placeholder="Keynote Session - Opening Remarks"
                  value={photoTitle}
                  onChange={(e) => setPhotoTitle(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="photoDescription">Description</Label>
                <Input
                  id="photoDescription"
                  placeholder="Brief description of the photo"
                  value={photoDescription}
                  onChange={(e) => setPhotoDescription(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="photoUrl">Image URL *</Label>
                <Input
                  id="photoUrl"
                  placeholder="https://example.com/photo.jpg"
                  value={photoUrl}
                  onChange={(e) => setPhotoUrl(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Category</Label>
                <Select
                  value={photoCategory}
                  onValueChange={(value: any) => setPhotoCategory(value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="keynote">Keynote</SelectItem>
                    <SelectItem value="workshop">Workshop</SelectItem>
                    <SelectItem value="networking">Networking</SelectItem>
                    <SelectItem value="exhibition">Exhibition</SelectItem>
                    <SelectItem value="general">General</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="photographer">Photographer</Label>
                <Input
                  id="photographer"
                  placeholder="Photographer name"
                  value={photographer}
                  onChange={(e) => setPhotographer(e.target.value)}
                />
              </div>

              <Button
                onClick={handleUploadPhoto}
                disabled={uploadPhotoMutation.isPending || !photoTitle || !photoUrl}
                className="w-full"
              >
                {uploadPhotoMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="mr-2 h-4 w-4" />
                    Upload Photo
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Photo Gallery */}
          <Card>
            <CardHeader>
              <CardTitle>Photo Gallery</CardTitle>
              <CardDescription>
                {photos.length} photos uploaded
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {photos.map(photo => (
                  <div key={photo.id} className="group relative aspect-square rounded-lg overflow-hidden border">
                    <img
                      src={photo.thumbnailUrl || photo.imageUrl}
                      alt={photo.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-2">
                      <p className="text-white text-sm font-medium text-center line-clamp-2">
                        {photo.title}
                      </p>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => window.open(photo.imageUrl, '_blank')}
                        >
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button size="sm" variant="destructive">
                              Delete
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Delete Photo</DialogTitle>
                              <DialogDescription>
                                Are you sure you want to delete "{photo.title}"? This action cannot be undone.
                              </DialogDescription>
                            </DialogHeader>
                            <div className="flex justify-end gap-2">
                              <Button variant="outline" onClick={() => {}}>
                                Cancel
                              </Button>
                              <Button
                                variant="destructive"
                                onClick={() => deletePhotoMutation.mutate({ id: photo.id })}
                                disabled={deletePhotoMutation.isPending}
                              >
                                {deletePhotoMutation.isPending ? (
                                  <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Deleting...
                                  </>
                                ) : (
                                  "Delete"
                                )}
                              </Button>
                            </div>
                          </DialogContent>
                        </Dialog>
                      </div>
                    </div>
                  </div>
                ))}
                {photos.length === 0 && (
                  <div className="col-span-full text-center py-12 text-muted-foreground">
                    No photos uploaded yet
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
