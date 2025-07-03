import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { insertVendorSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { X, Plus, Minus } from "lucide-react";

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
  const [availableUniversities, setAvailableUniversities] = useState<string[]>([]);

  const form = useForm({
    resolver: zodResolver(insertVendorSchema),
    defaultValues: {
      name: vendor?.name || "",
      type: "PORTAL",
      contactPerson: vendor?.contactPerson || "",
      contactEmail: vendor?.contactEmail || "",
      contactPhone: vendor?.contactPhone || "",
      address: vendor?.address || "",
      paymentTerms: vendor?.paymentTerms || "",
      taxId: vendor?.taxId || "",
    },
  });

  const portalUniversities = {
    CRIZAC: [
      "Lincoln University",
      "Buckinghamshire New University",
      "Coventry University",
      "De Montfort University",
      "Hertfordshire University",
      "Essex University",
      "University of Greenwich",
      "University of Stirling",
      "Middlesex University",
      "Nottingham Trent University",
      "Liverpool John Moores University",
      "University of West London",
      "Aston University",
      "University of Hull - London",
      "University of East London",
      "Brunel University London",
      "Anglia Ruskin University",
      "Roehampton University",
      "University of Derby",
      "Bedfordshire University",
      "Staffordshire University",
      "Birmingham City University"
    ],
    ADVENTUS: [
      "London Metropolitan University",
      "Glasgow Caledonian University (GCU)",
      "Ulster University (QA)",
      "Leeds Beckett University",
      "Northumbria University",
      "University of Salford",
      "University of Sunderland",
      "London South Bank University (LSBU)",
      "University of Suffolk",
      "UWE Bristol",
      "University of Chester",
      "Edge Hill University",
      "Robert Gordon University",
      "Royal Holloway, University of London",
      "University of Surrey"
    ],
    DIRECT: [
      "University of Northampton",
      "Canterbury Christ Church University (CCCU)",
      "University of Gloucestershire (UOG)",
      "University for the Creative Arts (UCA)",
      "University of Law (ULAW)",
      "Bangor University",
      "Leeds Trinity University",
      "Heriot-Watt University",
      "Ulster University (Belfast)",
      "Teesside University",
      "University of Huddersfield",
      "University of East Anglia",
      "Anglia Ruskin University",
      "QA Northumbria"
    ]
  };

  const handlePortalChange = (portal: string) => {
    form.setValue('name', portal);
    const universities = portalUniversities[portal as keyof typeof portalUniversities] || [];
    setSelectedUniversities([...universities]);
    setAvailableUniversities([]);
    form.setValue('paymentTerms', `Universities: ${universities.join(', ')}`);
  };

  const addUniversity = (university: string) => {
    if (!selectedUniversities.includes(university)) {
      const newSelected = [...selectedUniversities, university];
      setSelectedUniversities(newSelected);
      setAvailableUniversities(prev => prev.filter(u => u !== university));
      form.setValue('paymentTerms', `Universities: ${newSelected.join(', ')}`);
    }
  };

  const syncUniversitiesWithVendorData = async () => {
    try {
      // Get all current universities
      const universities = await apiRequest("/api/universities", "GET");
      
      // Update or create universities based on vendor data
      for (const universityName of selectedUniversities) {
        const existingUniversity = universities.find((u: any) => u.name === universityName);
        
        if (!existingUniversity) {
          // Create new university
          await apiRequest("/api/universities", "POST", {
            name: universityName,
            country: "United Kingdom", // Default country for portal universities
            commissionRate: 0,
            isActive: true,
          });
        }
      }
    } catch (error) {
      console.error("Error syncing universities with vendor data:", error);
    }
  };

  const removeUniversity = (university: string) => {
    const newSelected = selectedUniversities.filter(u => u !== university);
    setSelectedUniversities(newSelected);
    form.setValue('paymentTerms', `Universities: ${newSelected.join(', ')}`);
  };

  // Initialize universities when editing an existing vendor
  useEffect(() => {
    if (vendor?.paymentTerms && isOpen) {
      const universitiesText = vendor.paymentTerms.replace('Universities: ', '');
      const universities = universitiesText.split(', ').filter(u => u.trim());
      setSelectedUniversities(universities);
    } else if (isOpen) {
      setSelectedUniversities([]);
    }
  }, [vendor, isOpen]);

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      if (vendor?.id) {
        return await apiRequest("PUT", `/api/vendors/${vendor.id}`, data);
      } else {
        return await apiRequest("POST", "/api/vendors", data);
      }
    },
    onSuccess: async () => {
      // Sync universities with the vendor data
      await syncUniversitiesWithVendorData();
      
      queryClient.invalidateQueries({ queryKey: ["/api/vendors"] });
      queryClient.invalidateQueries({ queryKey: ["/api/universities"] });
      toast({
        title: "Success",
        description: vendor?.id ? "Vendor updated successfully" : "Vendor added successfully",
      });
      form.reset();
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add vendor",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      // Add universities array to the vendor data
      const vendorData = {
        ...data,
        universities: selectedUniversities,
      };
      await mutation.mutateAsync(vendorData);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            {vendor?.id ? "Edit Vendor" : "Add New Vendor"}
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Vendor Name *</FormLabel>
                  <FormControl>
                    <Select onValueChange={(value) => {
                      field.onChange(value);
                      handlePortalChange(value);
                    }} defaultValue={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select portal company" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CRIZAC">CRIZAC</SelectItem>
                        <SelectItem value="ADVENTUS">ADVENTUS</SelectItem>
                        <SelectItem value="DIRECT">DIRECT</SelectItem>
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="contactPerson"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact Person</FormLabel>
                    <FormControl>
                      <Input placeholder="John Doe" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="contactEmail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="contact@vendor.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="contactPhone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone</FormLabel>
                  <FormControl>
                    <Input placeholder="+92 300 1234567" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address</FormLabel>
                  <FormControl>
                    <Input placeholder="Business address" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <FormLabel>Universities/Services</FormLabel>
                <span className="text-sm text-gray-500">
                  {selectedUniversities.length} universities
                </span>
              </div>
              
              {/* Selected Universities */}
              <div className="space-y-2 max-h-48 overflow-y-auto border rounded-md p-3">
                {selectedUniversities.length > 0 ? (
                  selectedUniversities.map((university, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded-sm">
                      <span className="text-sm text-gray-700">{university}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeUniversity(university)}
                        className="h-6 w-6 p-0 text-red-500 hover:text-red-700"
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4 text-gray-500 text-sm">
                    Select a portal to load universities
                  </div>
                )}
              </div>

              {/* Add Custom University */}
              <div className="flex gap-2">
                <Input
                  placeholder="Add custom university..."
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
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    const input = (e.target as HTMLElement).parentElement?.querySelector('input');
                    const value = input?.value.trim();
                    if (value) {
                      addUniversity(value);
                      if (input) input.value = '';
                    }
                  }}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {/* Hidden field for form submission */}
              <FormField
                control={form.control}
                name="paymentTerms"
                render={({ field }) => (
                  <input type="hidden" {...field} />
                )}
              />
            </div>

            <div className="flex justify-end space-x-3 pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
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