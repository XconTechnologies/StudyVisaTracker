import { useState } from "react";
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
import { insertUniversitySchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { X } from "lucide-react";

interface UniversityModalProps {
  isOpen: boolean;
  onClose: () => void;
  university?: any;
}

const PORTAL_UNIVERSITIES = {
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

export default function UniversityModal({ isOpen, onClose, university }: UniversityModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPortal, setSelectedPortal] = useState<string>("");
  const [quickSelectUniversity, setQuickSelectUniversity] = useState<string>("");

  const form = useForm({
    resolver: zodResolver(insertUniversitySchema),
    defaultValues: {
      name: university?.name || "",
      code: university?.code || "",
      country: university?.country || "UK",
      city: university?.city || "",
      portalCategory: university?.portalCategory || "",
      commissionRate: university?.commissionRate || "",
      contactEmail: university?.contactEmail || "",
      contactPhone: university?.contactPhone || "",
      website: university?.website || "",
      description: university?.description || "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      if (university?.id) {
        return await apiRequest("PUT", `/api/universities/${university.id}`, data);
      } else {
        return await apiRequest("POST", "/api/universities", data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/universities"] });
      toast({
        title: "Success",
        description: university?.id ? "University updated successfully" : "University added successfully",
      });
      form.reset();
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add university",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      await mutation.mutateAsync(data);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickSelect = (universityName: string, portal: string) => {
    form.setValue("name", universityName);
    form.setValue("portalCategory", portal);
    form.setValue("country", "UK");
    // Auto-generate code from university name
    const code = universityName
      .split(" ")
      .map(word => word.charAt(0).toUpperCase())
      .join("")
      .substring(0, 6);
    form.setValue("code", code);
    
    // Set default commission rate based on portal
    const defaultRates = {
      "ADVENTUS": "15.00",
      "CRIZAC": "12.50",
      "DIRECT": "18.00"
    };
    form.setValue("commissionRate", defaultRates[portal as keyof typeof defaultRates] || "15.00");
  };

  const handlePortalChange = (portal: string) => {
    setSelectedPortal(portal);
    form.setValue("portalCategory", portal);
    setQuickSelectUniversity("");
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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            {university?.id ? "Edit University" : "Add New University"}
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Quick Select Section */}
            <div className="bg-gray-50 p-4 rounded-lg border">
              <h4 className="text-sm font-medium text-gray-900 mb-3">Quick Select from Portal Universities</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-gray-600">Select Portal:</label>
                  <Select onValueChange={handlePortalChange} value={selectedPortal}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Choose portal" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ADVENTUS">
                        <Badge className="bg-green-100 text-green-800">ADVENTUS</Badge>
                      </SelectItem>
                      <SelectItem value="CRIZAC">
                        <Badge className="bg-blue-100 text-blue-800">CRIZAC</Badge>
                      </SelectItem>
                      <SelectItem value="DIRECT">
                        <Badge className="bg-orange-100 text-orange-800">DIRECT</Badge>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {selectedPortal && (
                  <div>
                    <label className="text-sm text-gray-600">Select University:</label>
                    <Select onValueChange={(value) => handleQuickSelect(value, selectedPortal)} value={quickSelectUniversity}>
                      <SelectTrigger className="mt-1">
                        <SelectValue placeholder="Choose university" />
                      </SelectTrigger>
                      <SelectContent>
                        {PORTAL_UNIVERSITIES[selectedPortal as keyof typeof PORTAL_UNIVERSITIES]?.map((uni) => (
                          <SelectItem key={uni} value={uni}>{uni}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>University Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="University of Oxford" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="code"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>University Code</FormLabel>
                    <FormControl>
                      <Input placeholder="OXFD" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Country</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select country" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="UK">United Kingdom</SelectItem>
                        <SelectItem value="US">United States</SelectItem>
                        <SelectItem value="CA">Canada</SelectItem>
                        <SelectItem value="AU">Australia</SelectItem>
                        <SelectItem value="NZ">New Zealand</SelectItem>
                        <SelectItem value="DE">Germany</SelectItem>
                        <SelectItem value="FR">France</SelectItem>
                        <SelectItem value="NL">Netherlands</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="city"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>City</FormLabel>
                    <FormControl>
                      <Input placeholder="Oxford" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="portalCategory"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Portal Category</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select portal" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="ADVENTUS">
                          <div className="flex items-center gap-2">
                            <Badge className="bg-green-100 text-green-800">ADVENTUS</Badge>
                          </div>
                        </SelectItem>
                        <SelectItem value="CRIZAC">
                          <div className="flex items-center gap-2">
                            <Badge className="bg-blue-100 text-blue-800">CRIZAC</Badge>
                          </div>
                        </SelectItem>
                        <SelectItem value="DIRECT">
                          <div className="flex items-center gap-2">
                            <Badge className="bg-orange-100 text-orange-800">DIRECT</Badge>
                          </div>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="commissionRate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Commission Rate (%)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="15.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="contactEmail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="admissions@university.edu" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="contactPhone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact Phone</FormLabel>
                    <FormControl>
                      <Input placeholder="+44 1865 270000" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="website"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Website</FormLabel>
                  <FormControl>
                    <Input placeholder="https://www.university.edu" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="University details, programs offered, etc." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-3 pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading 
                  ? (university?.id ? "Updating..." : "Adding...") 
                  : (university?.id ? "Update University" : "Add University")
                }
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}