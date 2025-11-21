import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Plus, Edit, Trash2, Eye, EyeOff, FileText } from "lucide-react";
import { toast } from "sonner";

type Template = "sponsor-showcase" | "event-highlights" | "speaker-spotlight" | "product-demo" | "networking-lounge" | "faq-help";

const templateInfo: Record<Template, { name: string; description: string; fields: string[] }> = {
  "sponsor-showcase": {
    name: "Sponsor Showcase",
    description: "Display sponsor logos, descriptions, and links",
    fields: ["sponsors"],
  },
  "event-highlights": {
    name: "Event Highlights",
    description: "Showcase key moments, photos, and achievements",
    fields: ["highlights"],
  },
  "speaker-spotlight": {
    name: "Speaker Spotlight",
    description: "Feature speaker profiles and their sessions",
    fields: ["featured_speakers"],
  },
  "product-demo": {
    name: "Product Demo Schedule",
    description: "List product demonstrations and schedules",
    fields: ["demos"],
  },
  "networking-lounge": {
    name: "Networking Lounge",
    description: "Information about networking opportunities",
    fields: ["networking_info"],
  },
  "faq-help": {
    name: "FAQ & Help Center",
    description: "Frequently asked questions and help resources",
    fields: ["faqs"],
  },
};

export default function LandingPageManagement() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingPage, setEditingPage] = useState<number | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<Template>("sponsor-showcase");

  const { data: pages = [], refetch } = trpc.landingPage.list.useQuery();

  const createMutation = trpc.landingPage.create.useMutation({
    onSuccess: () => {
      toast.success("Landing page created successfully");
      refetch();
      setIsCreateOpen(false);
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to create landing page");
    },
  });

  const updateMutation = trpc.landingPage.update.useMutation({
    onSuccess: () => {
      toast.success("Landing page updated successfully");
      refetch();
      setEditingPage(null);
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update landing page");
    },
  });

  const deleteMutation = trpc.landingPage.delete.useMutation({
    onSuccess: () => {
      toast.success("Landing page deleted successfully");
      refetch();
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to delete landing page");
    },
  });

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const content = {
      template: selectedTemplate,
      data: formData.get("content") as string,
    };

    createMutation.mutate({
      slug: formData.get("slug") as string,
      title: formData.get("title") as string,
      template: selectedTemplate,
      content: JSON.stringify(content),
      published: formData.get("published") === "on",
    });
  };

  const handleUpdate = (pageId: number, published: boolean) => {
    updateMutation.mutate({
      id: pageId,
      data: { published },
    });
  };

  const handleDelete = (pageId: number) => {
    if (confirm("Are you sure you want to delete this landing page?")) {
      deleteMutation.mutate({ id: pageId });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Landing Pages</h2>
          <p className="text-muted-foreground">
            Create and manage custom pages for your event
          </p>
        </div>

        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Page
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Landing Page</DialogTitle>
              <DialogDescription>
                Choose a template and customize your landing page content
              </DialogDescription>
            </DialogHeader>
            
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <Label htmlFor="template">Template</Label>
                <Select value={selectedTemplate} onValueChange={(value) => setSelectedTemplate(value as Template)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(templateInfo).map(([key, info]) => (
                      <SelectItem key={key} value={key}>
                        {info.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground mt-1">
                  {templateInfo[selectedTemplate].description}
                </p>
              </div>

              <div>
                <Label htmlFor="title">Page Title *</Label>
                <Input
                  id="title"
                  name="title"
                  required
                  placeholder="e.g., Our Amazing Sponsors"
                />
              </div>

              <div>
                <Label htmlFor="slug">URL Slug *</Label>
                <Input
                  id="slug"
                  name="slug"
                  required
                  placeholder="e.g., sponsors"
                  pattern="[a-z0-9-]+"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Will be accessible at: /pages/[slug]
                </p>
              </div>

              <div>
                <Label htmlFor="content">Content (JSON) *</Label>
                <Textarea
                  id="content"
                  name="content"
                  required
                  rows={10}
                  placeholder={getTemplatePlaceholder(selectedTemplate)}
                  className="font-mono text-sm"
                />
                <p className="text-sm text-muted-foreground mt-1">
                  Enter content as JSON. See placeholder for structure.
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="published"
                  name="published"
                  className="h-4 w-4"
                />
                <Label htmlFor="published">Publish immediately</Label>
              </div>

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={createMutation.isPending}>
                  Create Page
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Pages List */}
      <div className="grid gap-4">
        {pages.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground mb-4">
                No landing pages created yet
              </p>
              <Button onClick={() => setIsCreateOpen(true)}>
                Create Your First Page
              </Button>
            </CardContent>
          </Card>
        ) : (
          pages.map((page) => (
            <Card key={page.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <CardTitle>{page.title}</CardTitle>
                      <Badge variant={page.published ? "default" : "secondary"}>
                        {page.published ? "Published" : "Draft"}
                      </Badge>
                      <Badge variant="outline">
                        {templateInfo[page.template].name}
                      </Badge>
                    </div>
                    <CardDescription>
                      URL: /pages/{page.slug}
                    </CardDescription>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleUpdate(page.id, !page.published)}
                      disabled={updateMutation.isPending}
                    >
                      {page.published ? (
                        <>
                          <EyeOff className="h-4 w-4 mr-2" />
                          Unpublish
                        </>
                      ) : (
                        <>
                          <Eye className="h-4 w-4 mr-2" />
                          Publish
                        </>
                      )}
                    </Button>

                    {page.published && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(`/pages/${page.slug}`, "_blank")}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View
                      </Button>
                    )}

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(page.id)}
                      disabled={deleteMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

function getTemplatePlaceholder(template: Template): string {
  const placeholders: Record<Template, string> = {
    "sponsor-showcase": JSON.stringify({
      sponsors: [
        {
          name: "Company Name",
          logo: "https://example.com/logo.png",
          description: "Company description",
          website: "https://example.com",
          tier: "Gold"
        }
      ]
    }, null, 2),
    "event-highlights": JSON.stringify({
      highlights: [
        {
          title: "Highlight Title",
          description: "Description of the highlight",
          image: "https://example.com/image.jpg",
          date: "2024-12-08"
        }
      ]
    }, null, 2),
    "speaker-spotlight": JSON.stringify({
      featured_speakers: [
        {
          speaker_id: 1,
          quote: "Inspirational quote",
          session_title: "Session Title"
        }
      ]
    }, null, 2),
    "product-demo": JSON.stringify({
      demos: [
        {
          product: "Product Name",
          company: "Company Name",
          time: "10:00 AM",
          location: "Demo Area A",
          description: "Demo description"
        }
      ]
    }, null, 2),
    "networking-lounge": JSON.stringify({
      networking_info: {
        location: "Main Hall",
        hours: "9:00 AM - 5:00 PM",
        activities: ["Speed Networking", "Coffee Breaks", "Panel Discussions"],
        description: "Join fellow attendees for networking opportunities"
      }
    }, null, 2),
    "faq-help": JSON.stringify({
      faqs: [
        {
          question: "Question here?",
          answer: "Answer here",
          category: "General"
        }
      ]
    }, null, 2),
  };

  return placeholders[template];
}
