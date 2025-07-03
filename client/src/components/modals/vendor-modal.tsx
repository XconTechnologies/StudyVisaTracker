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
      const universities = await apiRequest("/api/universities", "GET");
      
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
      toast({
        title: "Success",
        description: vendor?.id ? "Vendor updated successfully" : "Vendor created successfully",
      });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save vendor",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      await syncUniversitiesWithVendorData();
      
      const vendorData = {
        ...data,
        type: "PORTAL",
        universities: selectedUniversities,
      };
      await mutation.mutateAsync(vendorData);
    } finally {
      setIsLoading(false);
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
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            {vendor?.id ? "Edit Vendor" : "Add New Vendor"}
            <Button variant="ghost" size="sm" onClick={handleClose}>
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>

        {!showFullForm ? (
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Vendor Name *</label>
              <Select 
                onValueChange={(value) => {
                  setVendorName(value);
                  form.setValue('name', value);
                  handlePortalChange(value);
                  setShowFullForm(true);
                }} 
                defaultValue={vendorName}
              >
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Select portal company" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CRIZAC">CRIZAC</SelectItem>
                  <SelectItem value="ADVENTUS">ADVENTUS</SelectItem>
                  <SelectItem value="DIRECT">DIRECT</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={handleClose}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="p-3 bg-gray-50 rounded-md">
                <div className="text-sm text-gray-600">Selected Vendor:</div>
                <div className="text-lg font-semibold text-gray-900">{vendorName}</div>
                <Button 
                  type="button" 
                  variant="link" 
                  size="sm" 
                  onClick={() => setShowFullForm(false)}
                  className="p-0 h-auto text-blue-600"
                >
                  Change vendor
                </Button>
              </div>

              <input type="hidden" {...form.register('name')} value={vendorName} />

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
                        <Input placeholder="contact@vendor.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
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
                  name="taxId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tax ID</FormLabel>
                      <FormControl>
                        <Input placeholder="TAX123456" {...field} />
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
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Business address" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div>
                <label className="text-sm font-medium">
                  Universities/Services ({selectedUniversities.length} universities)
                </label>
                <div className="mt-2 flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                  {selectedUniversities.map((university, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {university}
                      <button
                        type="button"
                        onClick={() => {
                          const newSelected = selectedUniversities.filter(u => u !== university);
                          setSelectedUniversities(newSelected);
                          form.setValue('paymentTerms', `Universities: ${newSelected.join(', ')}`);
                        }}
                        className="ml-1 hover:text-red-600"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>

                <div className="flex gap-2 mt-2">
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

                <FormField
                  control={form.control}
                  name="paymentTerms"
                  render={({ field }) => (
                    <input type="hidden" {...field} />
                  )}
                />
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <Button type="button" variant="outline" onClick={handleClose}>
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
        )}
      </DialogContent>
    </Dialog>
  );
}