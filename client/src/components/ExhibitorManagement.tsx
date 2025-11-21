import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { Search, Building2, CheckCircle2, Clock, Star, Globe, Mail, Phone, Plus } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export default function ExhibitorManagement() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | "approved" | "pending">("all");
  const [editingExhibitor, setEditingExhibitor] = useState<number | null>(null);
  const [boothNumber, setBoothNumber] = useState("");
  const [featured, setFeatured] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const { data: exhibitors = [], refetch } = trpc.exhibitor.listAll.useQuery();
  
  const updateMutation = trpc.exhibitor.update.useMutation({
    onSuccess: () => {
      toast.success("Exhibitor updated successfully");
      refetch();
      setEditingExhibitor(null);
      setBoothNumber("");
      setFeatured(false);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update exhibitor");
    },
  });

  const createMutation = trpc.exhibitor.createByAdmin.useMutation({
    onSuccess: () => {
      toast.success("Exhibitor created successfully");
      refetch();
      setIsCreateOpen(false);
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to create exhibitor");
    },
  });

  const filteredExhibitors = exhibitors.filter((exhibitor) => {
    const matchesSearch =
      exhibitor.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exhibitor.category?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      exhibitor.contactEmail.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus =
      filterStatus === "all" ||
      (filterStatus === "approved" && exhibitor.approved) ||
      (filterStatus === "pending" && !exhibitor.approved);

    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: exhibitors.length,
    approved: exhibitors.filter((e) => e.approved).length,
    pending: exhibitors.filter((e) => !e.approved).length,
    featured: exhibitors.filter((e) => e.featured).length,
  };

  const handleApprove = (exhibitorId: number) => {
    updateMutation.mutate({ id: exhibitorId, data: { approved: true } });
  };

  const handleUpdate = (exhibitorId: number) => {
    const data: any = {};
    if (boothNumber) data.boothNumber = boothNumber;
    data.featured = featured;
    updateMutation.mutate({ id: exhibitorId, data });
  };

  const openEditDialog = (exhibitor: typeof exhibitors[0]) => {
    setEditingExhibitor(exhibitor.id);
    setBoothNumber(exhibitor.boothNumber || "");
    setFeatured(exhibitor.featured);
  };

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <div className="text-sm text-muted-foreground">Total Exhibitors</div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <div className="text-sm text-muted-foreground">Approved</div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.approved}</div>
          </CardContent>
        </Card>
        <Card className={stats.pending > 0 ? "border-orange-200 bg-orange-50" : ""}>
          <CardHeader className="pb-3">
            <div className={`text-sm ${stats.pending > 0 ? "text-orange-700" : "text-muted-foreground"}`}>
              Pending Approval
            </div>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${stats.pending > 0 ? "text-orange-600" : ""}`}>
              {stats.pending}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <div className="text-sm text-muted-foreground">Featured</div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-accent">{stats.featured}</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Exhibitors ({filteredExhibitors.length})</CardTitle>
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Exhibitor
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Create New Exhibitor</DialogTitle>
                  <DialogDescription>
                    Add a new exhibitor directly. They will be auto-approved.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  createMutation.mutate({
                    companyName: formData.get("companyName") as string,
                    description: formData.get("description") as string,
                    website: formData.get("website") as string,
                    logo: formData.get("logo") as string,
                    category: formData.get("category") as string,
                    contactEmail: formData.get("contactEmail") as string,
                    contactPhone: formData.get("contactPhone") as string,
                    boothNumber: formData.get("boothNumber") as string,
                    featured: formData.get("featured") === "on",
                  });
                }} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="companyName">Company Name *</Label>
                      <Input id="companyName" name="companyName" required placeholder="e.g., Tech Corp" />
                    </div>
                    <div>
                      <Label htmlFor="category">Category</Label>
                      <Input id="category" name="category" placeholder="e.g., Technology" />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea id="description" name="description" rows={3} placeholder="Company description..." />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="contactEmail">Contact Email *</Label>
                      <Input id="contactEmail" name="contactEmail" type="email" required placeholder="contact@company.com" />
                    </div>
                    <div>
                      <Label htmlFor="contactPhone">Contact Phone</Label>
                      <Input id="contactPhone" name="contactPhone" placeholder="+263..." />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="website">Website</Label>
                      <Input id="website" name="website" type="url" placeholder="https://..." />
                    </div>
                    <div>
                      <Label htmlFor="logo">Logo URL</Label>
                      <Input id="logo" name="logo" type="url" placeholder="https://..." />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="boothNumber">Booth Number</Label>
                      <Input id="boothNumber" name="boothNumber" placeholder="e.g., A-101" />
                    </div>
                    <div className="flex items-center space-x-2 pt-8">
                      <input type="checkbox" id="featured" name="featured" className="h-4 w-4" />
                      <Label htmlFor="featured">Featured Exhibitor</Label>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setIsCreateOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={createMutation.isPending}>
                      Create Exhibitor
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by company name, category, or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          <div className="flex gap-2">
            {(["all", "approved", "pending"] as const).map((status) => (
              <Button
                key={status}
                variant={filterStatus === status ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterStatus(status)}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Exhibitor List */}
      <div className="space-y-4">
        {filteredExhibitors.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Building2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">
                {searchQuery || filterStatus !== "all"
                  ? "No exhibitors match your filters"
                  : "No exhibitor applications yet"}
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredExhibitors.map((exhibitor) => (
            <Card key={exhibitor.id} className={!exhibitor.approved ? "border-orange-200" : ""}>
              <CardContent className="p-6">
                <div className="flex gap-6">
                  {/* Logo */}
                  <div className="flex-shrink-0">
                    <div className="h-20 w-20 rounded-lg bg-muted flex items-center justify-center overflow-hidden">
                      {exhibitor.logo ? (
                        <img
                          src={exhibitor.logo}
                          alt={exhibitor.companyName}
                          className="w-full h-full object-contain p-2"
                        />
                      ) : (
                        <Building2 className="h-10 w-10 text-muted-foreground" />
                      )}
                    </div>
                  </div>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div>
                        <h3 className="text-xl font-semibold mb-2">{exhibitor.companyName}</h3>
                        <div className="flex flex-wrap gap-2 mb-2">
                          {exhibitor.category && (
                            <Badge variant="outline">{exhibitor.category}</Badge>
                          )}
                          {exhibitor.boothNumber && (
                            <Badge variant="secondary">Booth {exhibitor.boothNumber}</Badge>
                          )}
                          {exhibitor.featured && (
                            <Badge className="bg-accent text-accent-foreground">
                              <Star className="h-3 w-3 mr-1" />
                              Featured
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {exhibitor.approved ? (
                          <Badge className="bg-green-600 text-white flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3" />
                            Approved
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Pending
                          </Badge>
                        )}
                      </div>
                    </div>

                    {exhibitor.description && (
                      <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                        {exhibitor.description}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-4">
                      {exhibitor.contactEmail && (
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4" />
                          <span>{exhibitor.contactEmail}</span>
                        </div>
                      )}
                      {exhibitor.contactPhone && (
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4" />
                          <span>{exhibitor.contactPhone}</span>
                        </div>
                      )}
                      {exhibitor.website && (
                        <div className="flex items-center gap-2">
                          <Globe className="h-4 w-4" />
                          <a
                            href={exhibitor.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-primary"
                          >
                            Website
                          </a>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2">
                      {!exhibitor.approved && (
                        <Button
                          size="sm"
                          onClick={() => handleApprove(exhibitor.id)}
                          disabled={updateMutation.isPending}
                        >
                          <CheckCircle2 className="h-4 w-4 mr-2" />
                          Approve
                        </Button>
                      )}
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openEditDialog(exhibitor)}
                          >
                            Edit Details
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Edit Exhibitor</DialogTitle>
                            <DialogDescription>
                              Update booth assignment and featured status for {exhibitor.companyName}
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4 py-4">
                            <div className="space-y-2">
                              <Label htmlFor="boothNumber">Booth Number</Label>
                              <Input
                                id="boothNumber"
                                value={boothNumber}
                                onChange={(e) => setBoothNumber(e.target.value)}
                                placeholder="e.g., A-101"
                              />
                            </div>
                            <div className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                id="featured"
                                checked={featured}
                                onChange={(e) => setFeatured(e.target.checked)}
                                className="h-4 w-4"
                              />
                              <Label htmlFor="featured" className="cursor-pointer">
                                Mark as Featured Exhibitor
                              </Label>
                            </div>
                            <Button
                              onClick={() => handleUpdate(exhibitor.id)}
                              disabled={updateMutation.isPending}
                              className="w-full"
                            >
                              Save Changes
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
