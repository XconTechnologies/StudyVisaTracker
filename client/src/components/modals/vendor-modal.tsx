import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { insertVendorSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { X, Plus } from "lucide-react";

interface VendorModalProps {
  isOpen: boolean;
  onClose: () => void;
  vendor?: any;
}

export default function VendorModal({ isOpen, onClose, vendor }: VendorModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedUniversities, setSelectedUniversities] = useState<string[]>([]);

  const form = useForm({
    resolver: zodResolver(insertVendorSchema),
    defaultValues: {
      name: vendor?.name || "",
      type: "VENDOR",
      contactPerson: "",
      contactEmail: "",
      contactPhone: "",
      address: "",
      paymentTerms: "",
      taxId: "",
    },
  });

  const addUniversity = (university: string) => {
    if (university.trim() && !selectedUniversities.includes(university.trim())) {
      const newSelected = [...selectedUniversities, university.trim()];
      setSelectedUniversities(newSelected);
      form.setValue('paymentTerms', `Universities: ${newSelected.join(', ')}`);
    }
  };

  const removeUniversity = (university: string) => {
    const newSelected = selectedUniversities.filter(u => u !== university);
    setSelectedUniversities(newSelected);
    form.setValue('paymentTerms', `Universities: ${newSelected.join(', ')}`);
  };

  const syncUniversitiesWithVendorData = async () => {
    try {
      const response = await fetch("/api/universities");
      const universities = await response.json();
      
      for (const universityName of selectedUniversities) {
        const existingUniversity = universities.find((u: any) => u.name === universityName);
        
        if (!existingUniversity) {
          await apiRequest("/api/universities", "POST", {
            name: universityName,
            country: "United Kingdom",
            commissionRate: 0,
            isActive: true,
          });
        }
      }
    } catch (error) {
      console.error("Error syncing universities:", error);
    }
  };

  const mutation = useMutation({
    mutationFn: (data: any) => {
      if (vendor?.id) {
        return apiRequest("PUT", `/api/vendors/${vendor.id}`, data);
      } else {
        return apiRequest("POST", "/api/vendors", data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vendors"] });
      setIsLoading(false);
      toast({
        title: "Success",
        description: vendor?.id ? "Vendor updated successfully" : "Vendor created successfully",
      });
      onClose();
    },
    onError: (error: any) => {
      setIsLoading(false);
      console.error('Mutation error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to save vendor",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    
    if (!data.name.trim()) {
      setIsLoading(false);
      toast({
        title: "Error",
        description: "Vendor name is required",
        variant: "destructive",
      });
      return;
    }

    try {
      if (selectedUniversities.length > 0) {
        await syncUniversitiesWithVendorData();
      }
      
      const vendorData = {
        name: data.name.trim(),
        type: "VENDOR",
        contactPerson: "",
        contactEmail: "",
        contactPhone: "",
        address: "",
        paymentTerms: selectedUniversities.length > 0 
          ? `Universities: ${selectedUniversities.join(', ')}`
          : "",
        taxId: null,
        universities: selectedUniversities,
        isActive: true,
      };

      mutation.mutate(vendorData);
    } catch (error) {
      setIsLoading(false);
      console.error('Vendor submission error:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to save vendor",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    if (vendor) {
      setSelectedUniversities(vendor.universities || []);
      form.reset({
        name: vendor.name || "",
        type: "VENDOR",
        contactPerson: "",
        contactEmail: "",
        contactPhone: "",
        address: "",
        paymentTerms: "",
        taxId: "",
      });
    } else {
      setSelectedUniversities([]);
      form.reset({
        name: "",
        type: "VENDOR",
        contactPerson: "",
        contactEmail: "",
        contactPhone: "",
        address: "",
        paymentTerms: "",
        taxId: "",
      });
    }
  }, [vendor, form]);

  const handleClose = () => {
    setSelectedUniversities([]);
    form.reset();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            {vendor?.id ? "Edit Vendor" : "Add New Vendor"}
            <Button variant="ghost" size="sm" onClick={handleClose}>
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
          <DialogDescription>
            {vendor?.id ? "Edit vendor name and university assignments." : "Add a new vendor and assign universities."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Vendor Name */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium text-gray-700">Vendor Name *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter vendor name..." 
                      {...field} 
                      className="border-gray-300 focus:border-blue-500"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Universities Section */}
            <div className="space-y-4">
              <div className="border-b pb-2">
                <h4 className="text-sm font-medium text-gray-700">Universities</h4>
                <p className="text-xs text-gray-500">{selectedUniversities.length} universities selected</p>
              </div>

              {/* Add University */}
              <div className="space-y-3">
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter university name..."
                    className="flex-1 border-gray-300 focus:border-blue-500"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const value = (e.target as HTMLInputElement).value.trim();
                        if (value) {
                          addUniversity(value);
                          (e.target as HTMLInputElement).value = '';
                        }
                      }
                    }}
                  />
                  <Button
                    type="button"
                    size="sm"
                    onClick={(e) => {
                      const input = (e.target as HTMLElement).parentElement?.querySelector('input');
                      const value = input?.value.trim();
                      if (value) {
                        addUniversity(value);
                        if (input) input.value = '';
                      }
                    }}
                    className="bg-blue-600 text-white hover:bg-blue-700"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add
                  </Button>
                </div>

                {/* Universities List */}
                {selectedUniversities.length === 0 ? (
                  <div className="text-center py-6 text-gray-500 border border-gray-200 rounded-lg">
                    <div className="text-sm">No universities added</div>
                    <div className="text-xs mt-1">Add universities using the field above</div>
                  </div>
                ) : (
                  <div className="border border-gray-200 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-medium text-gray-700">
                        Selected Universities ({selectedUniversities.length})
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedUniversities([])}
                        className="text-red-600 border-red-200 hover:bg-red-50 text-xs"
                      >
                        Clear All
                      </Button>
                    </div>
                    <div className="max-h-32 overflow-y-auto space-y-2">
                      {selectedUniversities.map((university, index) => (
                        <div 
                          key={index} 
                          className="flex items-center justify-between bg-gray-50 rounded px-3 py-2 group hover:bg-gray-100"
                        >
                          <span className="text-sm text-gray-700 flex-1">{university}</span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeUniversity(university)}
                            className="h-6 w-6 p-0 text-gray-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-6 border-t">
              <Button type="button" variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isLoading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {isLoading 
                  ? (vendor?.id ? "Updating..." : "Adding...") 
                  : (vendor?.id ? "Update Vendor" : "Add Vendor")
                }
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}