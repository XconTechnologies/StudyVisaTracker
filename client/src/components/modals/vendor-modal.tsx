import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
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
  const [showFullForm, setShowFullForm] = useState(false);
  const [vendorName, setVendorName] = useState("");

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
        return apiRequest(`/api/vendors/${vendor.id}`, "PUT", data);
      } else {
        return apiRequest("/api/vendors", "POST", data);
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
    
    // Validate required fields
    if (!vendorName.trim()) {
      setIsLoading(false);
      toast({
        title: "Error",
        description: "Vendor name is required",
        variant: "destructive",
      });
      return;
    }

    try {
      // Only sync universities if it's a portal vendor with universities
      if (selectedUniversities.length > 0) {
        await syncUniversitiesWithVendorData();
      }
      
      // Determine vendor type based on whether it's a portal company
      const isPortalCompany = ['CRIZAC', 'ADVENTUS', 'DIRECT'].includes(vendorName);
      
      const vendorData = {
        name: vendorName,
        type: isPortalCompany ? "PORTAL" : "VENDOR",
        contactPerson: data.contactPerson || "",
        contactEmail: data.contactEmail || "",
        contactPhone: data.contactPhone || "",
        address: data.address || "",
        paymentTerms: isPortalCompany 
          ? `Universities: ${selectedUniversities.join(', ')}`
          : data.paymentTerms || "",
        taxId: data.taxId || null,
        universities: selectedUniversities,
        isActive: true,
      };

      console.log('Submitting vendor data:', vendorData);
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
      setVendorName(vendor.name || "");
      setShowFullForm(true);
      form.reset({
        name: vendor.name || "",
        type: vendor.type || "PORTAL",
        contactPerson: vendor.contactPerson || "",
        contactEmail: vendor.contactEmail || "",
        contactPhone: vendor.contactPhone || "",
        address: vendor.address || "",
        paymentTerms: vendor.paymentTerms || "",
        taxId: vendor.taxId || "",
      });
    } else {
      setSelectedUniversities([]);
      setVendorName("");
      setShowFullForm(false);
      form.reset({
        name: "",
        type: "PORTAL",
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
    setShowFullForm(false);
    setVendorName("");
    setSelectedUniversities([]);
    form.reset();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            {vendor?.id ? "Edit Vendor" : "Add New Vendor"}
            <Button variant="ghost" size="sm" onClick={handleClose}>
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
          <DialogDescription>
            {vendor?.id ? "Edit vendor details and university assignments." : "Add a new vendor by selecting from portal companies or creating a custom entry."}
          </DialogDescription>
        </DialogHeader>

        {!showFullForm ? (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Vendor Type *</label>
              <div className="mt-2 space-y-3">
                <div>
                  <label className="text-xs text-gray-600 mb-2 block">Portal Companies</label>
                  <Select 
                    onValueChange={(value) => {
                      setVendorName(value);
                      form.setValue('name', value);
                      handlePortalChange(value);
                      setShowFullForm(true);
                    }} 
                    defaultValue={vendorName}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select portal company" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="CRIZAC">CRIZAC</SelectItem>
                      <SelectItem value="ADVENTUS">ADVENTUS</SelectItem>
                      <SelectItem value="DIRECT">DIRECT</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="flex-1 border-t border-gray-300"></div>
                  <span className="text-xs text-gray-500">OR</span>
                  <div className="flex-1 border-t border-gray-300"></div>
                </div>
                
                <div>
                  <label className="text-xs text-gray-600 mb-2 block">Manual Entry</label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter vendor name manually..."
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          const value = (e.target as HTMLInputElement).value.trim();
                          if (value) {
                            setVendorName(value);
                            form.setValue('name', value);
                            setSelectedUniversities([]);
                            setShowFullForm(true);
                          }
                        }
                      }}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={(e) => {
                        const input = (e.target as HTMLElement).parentElement?.querySelector('input');
                        const value = input?.value.trim();
                        if (value) {
                          setVendorName(value);
                          form.setValue('name', value);
                          setSelectedUniversities([]);
                          setShowFullForm(true);
                        }
                      }}
                    >
                      Add
                    </Button>
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={handleClose}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Vendor Header Section */}
              <div className="border-b pb-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">Selected Vendor</h3>
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setShowFullForm(false)}
                    className="text-blue-600 border-blue-200 hover:bg-blue-50"
                  >
                    Change vendor
                  </Button>
                </div>
                <div className="text-2xl font-bold text-blue-600">{vendorName}</div>
              </div>

              <input type="hidden" {...form.register('name')} value={vendorName} />

              {/* Contact Information Section */}
              <div className="space-y-4">
                <h4 className="text-base font-medium text-gray-700 border-b pb-2">Contact Information</h4>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="contactPerson"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-gray-700">Contact Person</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="John Doe" 
                            {...field} 
                            className="border-gray-300 focus:border-blue-500"
                          />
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
                        <FormLabel className="text-sm font-medium text-gray-700">Email</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="contact@vendor.com" 
                            {...field} 
                            className="border-gray-300 focus:border-blue-500"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="contactPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-gray-700">Phone</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="+92 300 1234567" 
                            {...field} 
                            className="border-gray-300 focus:border-blue-500"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="taxId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-sm font-medium text-gray-700">Tax ID</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="TAX123456" 
                            {...field} 
                            className="border-gray-300 focus:border-blue-500"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-sm font-medium text-gray-700">Address</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Business address" 
                          {...field} 
                          className="border-gray-300 focus:border-blue-500 min-h-[80px]"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Universities Section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b pb-2">
                  <h4 className="text-base font-medium text-gray-700">
                    {['CRIZAC', 'ADVENTUS', 'DIRECT'].includes(vendorName) 
                      ? 'Universities/Services' 
                      : 'Services/Description'
                    }
                  </h4>
                  <div className="text-sm text-gray-500">
                    {['CRIZAC', 'ADVENTUS', 'DIRECT'].includes(vendorName) 
                      ? `${selectedUniversities.length} universities`
                      : 'Custom vendor'
                    }
                  </div>
                </div>

                {['CRIZAC', 'ADVENTUS', 'DIRECT'].includes(vendorName) ? (
                  // Portal vendor - enhanced university management
                  <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                    {/* Add University Section */}
                    <div className="bg-white rounded-lg border border-gray-200 p-3">
                      <label className="text-sm font-medium text-gray-700 mb-2 block">Add University</label>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Enter university name..."
                          className="flex-1 border-gray-300 focus:border-blue-500"
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              const value = (e.target as HTMLInputElement).value.trim();
                              if (value && !selectedUniversities.includes(value)) {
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
                            if (value && !selectedUniversities.includes(value)) {
                              addUniversity(value);
                              if (input) input.value = '';
                            }
                          }}
                          className="bg-blue-600 text-white hover:bg-blue-700 px-4"
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          Add
                        </Button>
                      </div>
                    </div>

                    {/* Universities List */}
                    <div className="bg-white rounded-lg border border-gray-200 p-3">
                      <div className="flex items-center justify-between mb-3">
                        <label className="text-sm font-medium text-gray-700">
                          Selected Universities ({selectedUniversities.length})
                        </label>
                        {selectedUniversities.length > 0 && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              setSelectedUniversities([]);
                              form.setValue('paymentTerms', '');
                            }}
                            className="text-red-600 border-red-200 hover:bg-red-50 text-xs"
                          >
                            Clear All
                          </Button>
                        )}
                      </div>
                      
                      {selectedUniversities.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                          <div className="text-sm">No universities selected</div>
                          <div className="text-xs mt-1">Add universities using the field above</div>
                        </div>
                      ) : (
                        <div className="max-h-40 overflow-y-auto space-y-2">
                          {selectedUniversities.map((university, index) => (
                            <div 
                              key={index} 
                              className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2 group hover:bg-gray-100"
                            >
                              <span className="text-sm text-gray-700 flex-1">{university}</span>
                              <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  const newSelected = selectedUniversities.filter(u => u !== university);
                                  setSelectedUniversities(newSelected);
                                  form.setValue('paymentTerms', `Universities: ${newSelected.join(', ')}`);
                                }}
                                className="h-6 w-6 p-0 text-gray-400 hover:text-red-600 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  // Manual vendor - show services description field
                  <div className="bg-gray-50 rounded-lg p-4">
                    <FormField
                      control={form.control}
                      name="paymentTerms"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-sm font-medium text-gray-700">
                            Services Description
                          </FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Describe the services provided by this vendor..."
                              {...field}
                              className="border-gray-300 focus:border-blue-500 min-h-[100px]"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                )}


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
        )}
      </DialogContent>
    </Dialog>
  );
}