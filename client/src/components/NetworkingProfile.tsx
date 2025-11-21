import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Users, Save } from "lucide-react";

export default function NetworkingProfile() {
  const [formData, setFormData] = useState({
    bio: "",
    interests: "",
    linkedIn: "",
    twitter: "",
    profileVisible: false,
    openToNetworking: true,
  });

  const { data: profile, refetch } = trpc.networking.getMyProfile.useQuery();

  useEffect(() => {
    if (profile) {
      setFormData({
        bio: profile.bio || "",
        interests: profile.interests || "",
        linkedIn: profile.linkedIn || "",
        twitter: profile.twitter || "",
        profileVisible: profile.profileVisible,
        openToNetworking: profile.openToNetworking,
      });
    }
  }, [profile]);

  const updateProfileMutation = trpc.networking.updateProfile.useMutation({
    onSuccess: () => {
      toast.success("Profile updated successfully!");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update profile");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate(formData);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" />
          <CardTitle>Networking Profile</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              placeholder="Tell other attendees about yourself..."
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              rows={4}
            />
          </div>

          <div>
            <Label htmlFor="interests">Interests (comma-separated)</Label>
            <Input
              id="interests"
              placeholder="e.g., AI, IoT, Fintech, Cloud Computing"
              value={formData.interests}
              onChange={(e) => setFormData({ ...formData, interests: e.target.value })}
            />
          </div>

          <div>
            <Label htmlFor="linkedIn">LinkedIn Profile URL</Label>
            <Input
              id="linkedIn"
              type="url"
              placeholder="https://linkedin.com/in/yourprofile"
              value={formData.linkedIn}
              onChange={(e) => setFormData({ ...formData, linkedIn: e.target.value })}
            />
          </div>

          <div>
            <Label htmlFor="twitter">Twitter Profile URL</Label>
            <Input
              id="twitter"
              type="url"
              placeholder="https://twitter.com/yourhandle"
              value={formData.twitter}
              onChange={(e) => setFormData({ ...formData, twitter: e.target.value })}
            />
          </div>

          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div className="space-y-0.5">
              <Label htmlFor="profileVisible">Show in Directory</Label>
              <p className="text-sm text-muted-foreground">
                Make your profile visible to other attendees
              </p>
            </div>
            <Switch
              id="profileVisible"
              checked={formData.profileVisible}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, profileVisible: checked })
              }
            />
          </div>

          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div className="space-y-0.5">
              <Label htmlFor="openToNetworking">Open to Networking</Label>
              <p className="text-sm text-muted-foreground">
                Allow others to request meetings with you
              </p>
            </div>
            <Switch
              id="openToNetworking"
              checked={formData.openToNetworking}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, openToNetworking: checked })
              }
            />
          </div>

          <Button type="submit" className="w-full" disabled={updateProfileMutation.isPending}>
            <Save className="mr-2 h-4 w-4" />
            {updateProfileMutation.isPending ? "Saving..." : "Save Profile"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
