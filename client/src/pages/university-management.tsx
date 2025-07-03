import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Edit, Trash2, Building2, Search, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { University, InsertUniversity, Vendor } from "@shared/schema";
import UniversityModal from "@/components/modals/university-modal";

// Portal mapping for color coding
const PORTAL_MAPPING = {
  "ADVENTUS": { color: "bg-green-100 text-green-800", count: 15 },
  "CRIZAC": { color: "bg-blue-100 text-blue-800", count: 22 },
  "DIRECT": { color: "bg-orange-100 text-orange-800", count: 14 }
};

export default function UniversityManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUniversity, setSelectedUniversity] = useState<University | null>(null);
  const [selectedPortal, setSelectedPortal] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: universities, isLoading } = useQuery<University[]>({
    queryKey: ["/api/universities"],
  });

  const { data: vendors } = useQuery<Vendor[]>({
    queryKey: ["/api/vendors"],
  });

  // Function to get portal for a university
  const getUniversityPortal = (universityName: string): string | null => {
    if (!vendors) return null;
    
    for (const vendor of vendors) {
      if (vendor.universities && vendor.universities.includes(universityName)) {
        return vendor.name;
      }
    }
    return null;
  };

  // Filter universities based on selected portal and search term
  const filteredUniversities = universities?.filter(university => {
    const matchesSearch = university.name.toLowerCase().includes(searchTerm.toLowerCase());
    if (!selectedPortal) return matchesSearch;
    
    const portal = getUniversityPortal(university.name);
    return matchesSearch && portal === selectedPortal;
  }) || [];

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

  // Get universities by portal for summary counts
  const adventusUniversities = universities?.filter(u => getUniversityPortal(u.name) === "ADVENTUS") || [];
  const crizacUniversities = universities?.filter(u => getUniversityPortal(u.name) === "CRIZAC") || [];
  const directUniversities = universities?.filter(u => getUniversityPortal(u.name) === "DIRECT") || [];

  const handleEdit = (university: University) => {
    setSelectedUniversity(university);
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this university?")) {
      deleteUniversityMutation.mutate(id);
    }
  };



  const renderUniversityCard = (university: University) => {
    const portal = getUniversityPortal(university.name);
    const portalStyle = PORTAL_MAPPING[portal as keyof typeof PORTAL_MAPPING];
    
    return (
      <Card key={university.id} className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex justify-between items-start mb-3">
            <div className="flex-1">
              <h3 className="font-medium text-lg leading-tight">{university.name}</h3>
              <div className="flex items-center gap-2 mt-2">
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
                variant="outline"
                size="sm"
                onClick={() => handleDelete(university.id)}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          {selectedPortal && (
            <Button 
              variant="outline" 
              onClick={() => setSelectedPortal(null)}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to All Portals
            </Button>
          )}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {selectedPortal ? `${selectedPortal} Universities` : 'University Management'}
            </h1>
            <p className="text-gray-600">
              {selectedPortal ? `Manage universities for ${selectedPortal} portal` : 'Manage partner universities and portal categories'}
            </p>
          </div>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Add New University
        </Button>
      </div>

      {!selectedPortal ? (
        <>
          {/* Portal Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-gray-900">{universities?.length || 0}</div>
                <div className="text-sm text-gray-500">Total Universities</div>
              </CardContent>
            </Card>
            <Card 
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setSelectedPortal("ADVENTUS")}
            >
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600">{adventusUniversities.length}</div>
                <div className="text-sm text-gray-500">ADVENTUS</div>
              </CardContent>
            </Card>
            <Card 
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setSelectedPortal("CRIZAC")}
            >
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">{crizacUniversities.length}</div>
                <div className="text-sm text-gray-500">CRIZAC</div>
              </CardContent>
            </Card>
            <Card 
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => setSelectedPortal("DIRECT")}
            >
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-orange-600">{directUniversities.length}</div>
                <div className="text-sm text-gray-500">DIRECT</div>
              </CardContent>
            </Card>
          </div>

          {/* Portal Sections */}
          <div className="space-y-8">
            {["ADVENTUS", "CRIZAC", "DIRECT"].map((portal) => {
              const portalUniversities = universities?.filter(u => getUniversityPortal(u.name) === portal) || [];
              const portalStyle = PORTAL_MAPPING[portal as keyof typeof PORTAL_MAPPING];
              
              return (
                <div key={portal}>
                  <div 
                    className="flex items-center gap-3 mb-4 cursor-pointer"
                    onClick={() => setSelectedPortal(portal)}
                  >
                    <Badge className={`${portalStyle.color} border-0 text-base px-3 py-1`}>
                      🟦 {portal}
                    </Badge>
                    <span className="text-lg font-semibold">{portalUniversities.length} Universities</span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {portalUniversities.slice(0, 6).map(renderUniversityCard)}
                    {portalUniversities.length > 6 && (
                      <Card 
                        className="cursor-pointer hover:shadow-md transition-shadow border-dashed"
                        onClick={() => setSelectedPortal(portal)}
                      >
                        <CardContent className="p-4 flex items-center justify-center">
                          <div className="text-center text-muted-foreground">
                            <Building2 className="h-8 w-8 mx-auto mb-2" />
                            <p>+{portalUniversities.length - 6} more universities</p>
                            <p className="text-sm">Click to view all</p>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <>
          {/* Search Bar for Selected Portal */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search universities..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Universities Grid for Selected Portal */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredUniversities.map(renderUniversityCard)}
          </div>

          {filteredUniversities.length === 0 && (
            <div className="text-center py-12">
              <Building2 className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No universities found</h3>
              <p className="text-gray-600">
                {searchTerm ? "Try adjusting your search criteria" : "No universities available for this portal"}
              </p>
            </div>
          )}
        </>
      )}

      <UniversityModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedUniversity(null);
        }}
        university={selectedUniversity}
      />
    </div>
  );
}