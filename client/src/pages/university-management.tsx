import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Edit, Trash2, Building2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { University, InsertUniversity, Vendor } from "@shared/schema";

// Portal mapping for color coding
const PORTAL_MAPPING = {
  "ADVENTUS": { color: "bg-green-100 text-green-800", count: 15 },
  "CRIZAC": { color: "bg-blue-100 text-blue-800", count: 22 },
  "DIRECT": { color: "bg-orange-100 text-orange-800", count: 14 }
};

export default function UniversityManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUniversity, setSelectedUniversity] = useState<University | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: universities, isLoading } = useQuery<University[]>({
    queryKey: ["/api/universities"],
  });

  const { data: vendors } = useQuery<Vendor[]>({
    queryKey: ["/api/vendors"],
  });

  const createUniversityMutation = useMutation({
    mutationFn: (data: InsertUniversity) => 
      apiRequest("/api/universities", "POST", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/universities"] });
      toast({ title: "Success", description: "University created successfully" });
      setIsModalOpen(false);
      setSelectedUniversity(null);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create university", variant: "destructive" });
    }
  });

  const updateUniversityMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: InsertUniversity }) =>
      apiRequest(`/api/universities/${id}`, "PUT", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/universities"] });
      toast({ title: "Success", description: "University updated successfully" });
      setIsModalOpen(false);
      setSelectedUniversity(null);
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update university", variant: "destructive" });
    }
  });

  const deleteUniversityMutation = useMutation({
    mutationFn: (id: number) => apiRequest(`/api/universities/${id}`, "DELETE"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/universities"] });
      toast({ title: "Success", description: "University deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete university", variant: "destructive" });
    }
  });

  const getUniversityPortal = (universityName: string): string => {
    if (!vendors) return "DIRECT";
    
    for (const vendor of vendors) {
      if (vendor.universities && vendor.universities.includes(universityName)) {
        return vendor.name;
      }
    }
    return "DIRECT";
  };

  const filteredUniversities = universities?.filter(university =>
    university.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    university.country.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const adventusUniversities = filteredUniversities.filter(u => getUniversityPortal(u.name) === "ADVENTUS");
  const crizacUniversities = filteredUniversities.filter(u => getUniversityPortal(u.name) === "CRIZAC");
  const directUniversities = filteredUniversities.filter(u => getUniversityPortal(u.name) === "DIRECT");

  const handleEdit = (university: University) => {
    setSelectedUniversity(university);
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    if (window.confirm("Are you sure you want to delete this university?")) {
      deleteUniversityMutation.mutate(id);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const data: InsertUniversity = {
      name: formData.get("name") as string,
      country: formData.get("country") as string,
      isActive: true,
    };

    if (selectedUniversity) {
      updateUniversityMutation.mutate({ id: selectedUniversity.id, data });
    } else {
      createUniversityMutation.mutate(data);
    }
  };

  const renderUniversityCard = (university: University) => {
    const portal = getUniversityPortal(university.name);
    const portalStyle = PORTAL_MAPPING[portal as keyof typeof PORTAL_MAPPING];
    
    return (
      <Card key={university.id} className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <Building2 className="h-4 w-4 text-muted-foreground" />
                <h3 className="font-semibold">{university.name}</h3>
              </div>
              <div className="space-y-1">
                <Badge variant="secondary">{university.country}</Badge>
                <Badge className={`${portalStyle?.color} border-0`}>
                  {portal}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                Country: {university.country || "Not specified"}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleEdit(university)}
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => handleDelete(university.id)}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">University Management</h1>
          <p className="text-muted-foreground">Manage partner universities and portal categories</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add New University
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-muted-foreground">
                {universities?.length || 0}
              </div>
              <div className="text-sm text-muted-foreground">Total Universities</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {adventusUniversities.length}
              </div>
              <div className="text-sm text-muted-foreground">ADVENTUS</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {crizacUniversities.length}
              </div>
              <div className="text-sm text-muted-foreground">CRIZAC</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {directUniversities.length}
              </div>
              <div className="text-sm text-muted-foreground">DIRECT</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="flex items-center gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search universities..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Universities by Portal */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          {/* ADVENTUS Universities */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Badge className="bg-green-100 text-green-800 border-0">
                ADVENTUS ({adventusUniversities.length})
              </Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {adventusUniversities.map(renderUniversityCard)}
            </div>
          </div>

          {/* CRIZAC Universities */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Badge className="bg-blue-100 text-blue-800 border-0">
                CRIZAC ({crizacUniversities.length})
              </Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {crizacUniversities.map(renderUniversityCard)}
            </div>
          </div>

          {/* DIRECT Universities */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Badge className="bg-orange-100 text-orange-800 border-0">
                DIRECT ({directUniversities.length})
              </Badge>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {directUniversities.map(renderUniversityCard)}
            </div>
          </div>
        </div>
      )}

      {/* Modal for Add/Edit University */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white p-6 rounded-lg w-full max-w-md mx-4">
            <h2 className="text-xl font-bold mb-4">
              {selectedUniversity ? "Edit University" : "Add New University"}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">University Name</label>
                <Input
                  name="name"
                  required
                  defaultValue={selectedUniversity?.name || ""}
                  placeholder="Enter university name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Country</label>
                <Input
                  name="country"
                  required
                  defaultValue={selectedUniversity?.country || ""}
                  placeholder="Enter country"
                />
              </div>

              <div className="flex gap-2 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsModalOpen(false);
                    setSelectedUniversity(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createUniversityMutation.isPending || updateUniversityMutation.isPending}
                >
                  {selectedUniversity ? "Update" : "Create"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}