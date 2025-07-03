import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import UniversityModal from "@/components/modals/university-modal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Mail, 
  Phone, 
  Globe,
  GraduationCap,
  MapPin
} from "lucide-react";

export default function UniversityManagement() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isUniversityModalOpen, setIsUniversityModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUniversity, setSelectedUniversity] = useState<any>(null);
  const [filterPortal, setFilterPortal] = useState<string>("");

  const { data: universities = [], isLoading } = useQuery({
    queryKey: ["/api/universities"],
  });

  const deleteUniversityMutation = useMutation({
    mutationFn: async (universityId: number) => {
      return await apiRequest("DELETE", `/api/universities/${universityId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/universities"] });
      toast({
        title: "Success",
        description: "University deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete university",
        variant: "destructive",
      });
    },
  });

  const filteredUniversities = universities.filter((university: any) => {
    const matchesSearch = 
      university.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      university.country?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      university.city?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesPortal = !filterPortal || university.portalCategory === filterPortal;
    
    return matchesSearch && matchesPortal;
  });

  const handleDeleteUniversity = async (universityId: number, universityName: string) => {
    if (confirm(`Are you sure you want to delete "${universityName}"? This action cannot be undone.`)) {
      await deleteUniversityMutation.mutateAsync(universityId);
    }
  };

  const getPortalBadgeColor = (portal: string) => {
    switch (portal) {
      case "ADVENTUS":
        return "bg-green-100 text-green-800";
      case "CRIZAC":
        return "bg-blue-100 text-blue-800";
      case "DIRECT":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const portalCounts = {
    ADVENTUS: universities.filter((u: any) => u.portalCategory === "ADVENTUS").length,
    CRIZAC: universities.filter((u: any) => u.portalCategory === "CRIZAC").length,
    DIRECT: universities.filter((u: any) => u.portalCategory === "DIRECT").length,
  };

  return (
    <div className="min-h-screen flex bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header 
          title="University Management" 
          subtitle="Manage partner universities and portal categories"
        />

        <div className="p-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center">
                  <GraduationCap className="w-8 h-8 text-blue-600" />
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-600">Total Universities</p>
                    <p className="text-2xl font-bold text-gray-900">{universities.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="cursor-pointer hover:bg-green-50" onClick={() => setFilterPortal(filterPortal === "ADVENTUS" ? "" : "ADVENTUS")}>
              <CardContent className="p-4">
                <div className="flex items-center">
                  <Badge className="bg-green-100 text-green-800">ADVENTUS</Badge>
                  <div className="ml-3">
                    <p className="text-2xl font-bold text-gray-900">{portalCounts.ADVENTUS}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="cursor-pointer hover:bg-blue-50" onClick={() => setFilterPortal(filterPortal === "CRIZAC" ? "" : "CRIZAC")}>
              <CardContent className="p-4">
                <div className="flex items-center">
                  <Badge className="bg-blue-100 text-blue-800">CRIZAC</Badge>
                  <div className="ml-3">
                    <p className="text-2xl font-bold text-gray-900">{portalCounts.CRIZAC}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="cursor-pointer hover:bg-orange-50" onClick={() => setFilterPortal(filterPortal === "DIRECT" ? "" : "DIRECT")}>
              <CardContent className="p-4">
                <div className="flex items-center">
                  <Badge className="bg-orange-100 text-orange-800">DIRECT</Badge>
                  <div className="ml-3">
                    <p className="text-2xl font-bold text-gray-900">{portalCounts.DIRECT}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Header Actions */}
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search universities..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
              {filterPortal && (
                <Badge variant="outline" className="cursor-pointer" onClick={() => setFilterPortal("")}>
                  {filterPortal} ✕
                </Badge>
              )}
            </div>
            <Button onClick={() => setIsUniversityModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add New University
            </Button>
          </div>

          {/* Universities Grid */}
          {isLoading ? (
            <div className="text-center py-8">Loading universities...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredUniversities.map((university: any) => (
                <Card key={university.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-2">
                        <GraduationCap className="w-5 h-5 text-gray-600 mt-1 flex-shrink-0" />
                        <div>
                          <CardTitle className="text-lg leading-tight">{university.name}</CardTitle>
                          {university.code && (
                            <p className="text-sm text-gray-500 mt-1">Code: {university.code}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedUniversity(university);
                            setIsUniversityModalOpen(true);
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteUniversity(university.id, university.name)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-2">
                      {university.portalCategory && (
                        <Badge className={getPortalBadgeColor(university.portalCategory)}>
                          {university.portalCategory}
                        </Badge>
                      )}
                      {university.commissionRate && (
                        <Badge variant="outline">
                          {university.commissionRate}% Commission
                        </Badge>
                      )}
                    </div>
                    
                    {(university.city || university.country) && (
                      <div className="flex items-center text-sm text-gray-600">
                        <MapPin className="w-4 h-4 mr-2" />
                        <span>
                          {university.city}{university.city && university.country && ", "}{university.country}
                        </span>
                      </div>
                    )}
                    
                    {university.contactEmail && (
                      <div className="flex items-center text-sm text-gray-600">
                        <Mail className="w-4 h-4 mr-2" />
                        <span className="truncate">{university.contactEmail}</span>
                      </div>
                    )}
                    
                    {university.contactPhone && (
                      <div className="flex items-center text-sm text-gray-600">
                        <Phone className="w-4 h-4 mr-2" />
                        <span>{university.contactPhone}</span>
                      </div>
                    )}
                    
                    {university.website && (
                      <div className="flex items-center text-sm text-gray-600">
                        <Globe className="w-4 h-4 mr-2" />
                        <a 
                          href={university.website} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline truncate"
                        >
                          {university.website}
                        </a>
                      </div>
                    )}
                    
                    {university.description && (
                      <div className="text-sm text-gray-500 line-clamp-3">
                        {university.description}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {filteredUniversities.length === 0 && !isLoading && (
            <div className="text-center py-12">
              <GraduationCap className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No universities found</h3>
              <p className="text-gray-500 mb-4">
                {searchQuery || filterPortal ? "Try adjusting your search or filter." : "Get started by adding your first university."}
              </p>
              {!searchQuery && !filterPortal && (
                <Button onClick={() => setIsUniversityModalOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add First University
                </Button>
              )}
            </div>
          )}
        </div>
      </main>

      <UniversityModal 
        isOpen={isUniversityModalOpen} 
        onClose={() => {
          setIsUniversityModalOpen(false);
          setSelectedUniversity(null);
        }}
        university={selectedUniversity}
      />
    </div>
  );
}