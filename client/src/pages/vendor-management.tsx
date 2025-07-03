import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import VendorModal from "@/components/modals/vendor-modal";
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
  MapPin,
  Building2
} from "lucide-react";

export default function VendorManagement() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isVendorModalOpen, setIsVendorModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedVendor, setSelectedVendor] = useState<any>(null);

  const { data: vendors = [], isLoading } = useQuery({
    queryKey: ["/api/vendors"],
  });

  const deleteVendorMutation = useMutation({
    mutationFn: async (vendorId: number) => {
      return await apiRequest("DELETE", `/api/vendors/${vendorId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vendors"] });
      toast({
        title: "Success",
        description: "Vendor deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete vendor",
        variant: "destructive",
      });
    },
  });

  const filteredVendors = vendors.filter((vendor: any) =>
    vendor.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    vendor.type?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    vendor.contactPerson?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDeleteVendor = async (vendorId: number, vendorName: string) => {
    if (confirm(`Are you sure you want to delete "${vendorName}"? This action cannot be undone.`)) {
      await deleteVendorMutation.mutateAsync(vendorId);
    }
  };

  const getVendorTypeColor = (type: string) => {
    const colors = {
      legal: "bg-purple-100 text-purple-800",
      marketing: "bg-blue-100 text-blue-800",
      it: "bg-green-100 text-green-800",
      translation: "bg-orange-100 text-orange-800",
      office_supplies: "bg-gray-100 text-gray-800",
      consulting: "bg-yellow-100 text-yellow-800",
      printing: "bg-pink-100 text-pink-800",
      travel: "bg-cyan-100 text-cyan-800",
      training: "bg-indigo-100 text-indigo-800",
      courier: "bg-red-100 text-red-800",
      telecommunications: "bg-emerald-100 text-emerald-800",
      banking: "bg-amber-100 text-amber-800",
      real_estate: "bg-violet-100 text-violet-800",
      utilities: "bg-slate-100 text-slate-800",
      other: "bg-neutral-100 text-neutral-800",
    };
    return colors[type as keyof typeof colors] || colors.other;
  };

  return (
    <div className="min-h-screen flex bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header 
          title="Vendor Management" 
          subtitle="Manage your business vendors and service providers"
        />

        <div className="p-6">
          {/* Header Actions */}
          <div className="flex justify-between items-center mb-6">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search vendors..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 w-64"
                />
              </div>
            </div>
            <Button onClick={() => setIsVendorModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add New Vendor
            </Button>
          </div>

          {/* Vendors Grid */}
          {isLoading ? (
            <div className="text-center py-8">Loading vendors...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredVendors.map((vendor: any) => (
                <Card key={vendor.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-2">
                        <Building2 className="w-5 h-5 text-gray-600" />
                        <CardTitle className="text-lg">{vendor.name}</CardTitle>
                      </div>
                      <div className="flex space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedVendor(vendor);
                            setIsVendorModalOpen(true);
                          }}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteVendor(vendor.id, vendor.name)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div>
                      <Badge className={getVendorTypeColor(vendor.type)}>
                        {vendor.type?.replace("_", " ").toUpperCase()}
                      </Badge>
                    </div>
                    
                    {vendor.contactPerson && (
                      <div className="flex items-center text-sm text-gray-600">
                        <span className="font-medium">Contact: </span>
                        <span className="ml-1">{vendor.contactPerson}</span>
                      </div>
                    )}
                    
                    {vendor.email && (
                      <div className="flex items-center text-sm text-gray-600">
                        <Mail className="w-4 h-4 mr-2" />
                        <span className="truncate">{vendor.email}</span>
                      </div>
                    )}
                    
                    {vendor.phone && (
                      <div className="flex items-center text-sm text-gray-600">
                        <Phone className="w-4 h-4 mr-2" />
                        <span>{vendor.phone}</span>
                      </div>
                    )}
                    
                    {vendor.address && (
                      <div className="flex items-start text-sm text-gray-600">
                        <MapPin className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
                        <span className="line-clamp-2">{vendor.address}</span>
                      </div>
                    )}
                    
                    {vendor.description && (
                      <div className="text-sm text-gray-500 line-clamp-3">
                        {vendor.description}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {filteredVendors.length === 0 && !isLoading && (
            <div className="text-center py-12">
              <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No vendors found</h3>
              <p className="text-gray-500 mb-4">
                {searchQuery ? "Try adjusting your search terms." : "Get started by adding your first vendor."}
              </p>
              {!searchQuery && (
                <Button onClick={() => setIsVendorModalOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add First Vendor
                </Button>
              )}
            </div>
          )}
        </div>
      </main>

      <VendorModal 
        isOpen={isVendorModalOpen} 
        onClose={() => {
          setIsVendorModalOpen(false);
          setSelectedVendor(null);
        }}
        vendor={selectedVendor}
      />
    </div>
  );
}