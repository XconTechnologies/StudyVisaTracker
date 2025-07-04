import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import * as XLSX from 'xlsx';
import { 
  Plus, 
  Search, 
  Download,
  Edit,
  Trash2,
  Building2,
  GraduationCap,
  Globe,
  MapPin,
  Percent
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { 
  Form, 
  FormControl, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from "@/components/ui/form";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { insertUniversitySchema } from "@shared/schema";

type University = {
  id: number;
  name: string;
  country: string;
  city: string;
  portal: string;
  commissionRate: string;
  isActive: boolean;
  createdAt: string;
};

type Vendor = {
  id: number;
  name: string;
  type: string;
  isActive: boolean;
  universities: string[];
};

type UniversityFormData = z.infer<typeof insertUniversitySchema>;

const universitySchema = insertUniversitySchema.extend({
  name: z.string().min(1, "Name is required"),
  country: z.string().min(1, "Country is required"),
});

const PORTAL_INFO = {
  'CRIZAC': { 
    color: 'border-blue-200 bg-blue-50', 
    textColor: 'text-blue-800',
    badgeColor: 'bg-blue-500 text-white',
    icon: '🟦',
    description: 'CRIZAC Portal Universities'
  },
  'ADVENTUS': { 
    color: 'border-green-200 bg-green-50', 
    textColor: 'text-green-800',
    badgeColor: 'bg-green-500 text-white',
    icon: '🟩',
    description: 'ADVENTUS Portal Universities'
  },
  'DIRECT': { 
    color: 'border-orange-200 bg-orange-50', 
    textColor: 'text-orange-800',
    badgeColor: 'bg-orange-500 text-white',
    icon: '🟧',
    description: 'DIRECT Portal Universities'
  }
};

export default function ManageUniversities() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingUniversity, setEditingUniversity] = useState<University | null>(null);
  const [activePortal, setActivePortal] = useState("CRIZAC");

  // Fetch universities
  const { data: universities = [], isLoading: universitiesLoading } = useQuery<University[]>({
    queryKey: ["/api/universities"],
  });

  // Fetch vendors
  const { data: vendors = [], isLoading: vendorsLoading } = useQuery<Vendor[]>({
    queryKey: ["/api/vendors"],
  });

  // Form for adding/editing universities
  const form = useForm<UniversityFormData>({
    resolver: zodResolver(universitySchema),
    defaultValues: {
      name: "",
      country: "",
      city: "",
      portal: "none",
      commissionRate: "0.00",
      isActive: true,
    },
  });

  // Create university mutation
  const createUniversityMutation = useMutation({
    mutationFn: async (data: UniversityFormData) => {
      const submitData = {
        ...data,
        portal: data.portal === "none" ? "" : data.portal
      };
      
      const response = await fetch("/api/universities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submitData),
      });
      if (!response.ok) throw new Error("Failed to create university");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/universities"] });
      toast({
        title: "Success",
        description: "University created successfully",
      });
      setIsAddDialogOpen(false);
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create university",
        variant: "destructive",
      });
    },
  });

  // Update university mutation
  const updateUniversityMutation = useMutation({
    mutationFn: async (data: UniversityFormData) => {
      const submitData = {
        ...data,
        portal: data.portal === "none" ? "" : data.portal
      };
      
      const response = await fetch(`/api/universities/${editingUniversity?.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submitData),
      });
      if (!response.ok) throw new Error("Failed to update university");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/universities"] });
      toast({
        title: "Success",
        description: "University updated successfully",
      });
      setEditingUniversity(null);
      form.reset();
      setIsAddDialogOpen(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update university",
        variant: "destructive",
      });
    },
  });

  // Delete university mutation
  const deleteUniversityMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/universities/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete university");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/universities"] });
      toast({
        title: "Success",
        description: "University deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete university",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: UniversityFormData) => {
    if (editingUniversity) {
      updateUniversityMutation.mutate(data);
    } else {
      createUniversityMutation.mutate(data);
    }
  };

  const handleEdit = (university: University) => {
    setEditingUniversity(university);
    form.reset({
      name: university.name,
      country: university.country || "",
      city: university.city || "",
      portal: university.portal && university.portal !== "" ? university.portal : "none",
      commissionRate: university.commissionRate || "0.00",
      isActive: university.isActive,
    });
    setIsAddDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this university?")) {
      deleteUniversityMutation.mutate(id);
    }
  };

  // Export functions
  const handleExportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(universities);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Universities");
    XLSX.writeFile(workbook, "universities-report.xlsx");
    
    toast({
      title: "Export Successful",
      description: "Universities data exported to Excel",
    });
  };

  // Get universities by portal
  const getUniversitiesForPortal = (portalName: string) => {
    const filtered = universities.filter(u => u.portal === portalName);
    if (searchTerm) {
      return filtered.filter(u => 
        u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.city?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    return filtered;
  };

  // Get portal vendor info
  const getPortalVendor = (portalName: string) => {
    return vendors.find(v => v.name === portalName && v.type === "PORTAL");
  };

  if (universitiesLoading || vendorsLoading) {
    return <div>Loading universities and vendors...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">University Portal Management</h1>
          <p className="text-muted-foreground">
            Manage universities across all three portals with vendor relationships
          </p>
        </div>
        <div className="flex space-x-2">
          <Button onClick={handleExportExcel} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export Excel
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => { 
                setEditingUniversity(null); 
                form.reset({
                  name: "",
                  country: "",
                  city: "",
                  portal: "none",
                  commissionRate: "0.00",
                  isActive: true,
                });
              }}>
                <Plus className="w-4 h-4 mr-2" />
                Add University
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingUniversity ? "Edit University" : "Add New University"}
                </DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>University Name</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="country"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Country</FormLabel>
                          <FormControl>
                            <Input {...field} value={field.value || ""} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City</FormLabel>
                          <FormControl>
                            <Input {...field} value={field.value || ""} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="portal"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Portal Type</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value || ""}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select portal type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="none">No Portal</SelectItem>
                              <SelectItem value="CRIZAC">CRIZAC</SelectItem>
                              <SelectItem value="ADVENTUS">ADVENTUS</SelectItem>
                              <SelectItem value="DIRECT">DIRECT</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="commissionRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Commission Rate (%)</FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            type="number"
                            min="0"
                            max="100"
                            step="0.01"
                            value={field.value || ""}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">
                      {editingUniversity ? "Update" : "Create"} University
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center space-x-4">
        <div className="flex-1">
          <Input
            placeholder="Search universities across all portals..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full"
          />
        </div>
      </div>

      {/* Portal Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {Object.entries(PORTAL_INFO).map(([portalName, info]) => {
          const portalUniversities = getUniversitiesForPortal(portalName);
          const vendor = getPortalVendor(portalName);
          
          return (
            <Card key={portalName} className={info.color}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className={`text-lg font-semibold ${info.textColor}`}>
                  {info.icon} {portalName} Portal
                </CardTitle>
                <Globe className={`h-6 w-6 ${info.textColor.replace('800', '600')}`} />
              </CardHeader>
              <CardContent>
                <div className={`text-3xl font-bold ${info.textColor} mb-2`}>
                  {portalUniversities.length}
                </div>
                <p className={`text-sm ${info.textColor.replace('800', '600')} mb-3`}>
                  Partner Universities
                </p>
                <div className="flex justify-between items-center">
                  <Badge className={info.badgeColor}>
                    {vendor ? 'Vendor Active' : 'No Vendor'}
                  </Badge>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => setActivePortal(portalName)}
                    className={info.textColor}
                  >
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Portal Universities Tabs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Building2 className="w-5 h-5 mr-2" />
            Universities by Portal
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activePortal} onValueChange={setActivePortal}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="CRIZAC" className="data-[state=active]:bg-blue-500 data-[state=active]:text-white">
                🟦 CRIZAC ({getUniversitiesForPortal('CRIZAC').length})
              </TabsTrigger>
              <TabsTrigger value="ADVENTUS" className="data-[state=active]:bg-green-500 data-[state=active]:text-white">
                🟩 ADVENTUS ({getUniversitiesForPortal('ADVENTUS').length})
              </TabsTrigger>
              <TabsTrigger value="DIRECT" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">
                🟧 DIRECT ({getUniversitiesForPortal('DIRECT').length})
              </TabsTrigger>
            </TabsList>

            {Object.keys(PORTAL_INFO).map((portalName) => (
              <TabsContent key={portalName} value={portalName} className="mt-6">
                <div className="mb-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">
                      {PORTAL_INFO[portalName as keyof typeof PORTAL_INFO].description}
                    </h3>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-muted-foreground">
                        Vendor: {getPortalVendor(portalName)?.name || 'Not assigned'}
                      </span>
                      {getPortalVendor(portalName) && (
                        <Badge variant="outline">Active</Badge>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {getUniversitiesForPortal(portalName).map((university) => (
                    <Card key={university.id} className={`${PORTAL_INFO[portalName as keyof typeof PORTAL_INFO].color} hover:shadow-md transition-shadow`}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <GraduationCap className={`w-5 h-5 mt-1 ${PORTAL_INFO[portalName as keyof typeof PORTAL_INFO].textColor.replace('800', '600')}`} />
                          <div className="flex space-x-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(university)}
                              className="h-6 w-6 p-0"
                            >
                              <Edit className="w-3 h-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDelete(university.id)}
                              className="h-6 w-6 p-0"
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        </div>
                        <h3 className={`font-semibold text-sm mb-2 ${PORTAL_INFO[portalName as keyof typeof PORTAL_INFO].textColor}`}>
                          {university.name}
                        </h3>
                        <div className="space-y-1">
                          <div className="flex items-center text-xs">
                            <MapPin className={`w-3 h-3 mr-1 ${PORTAL_INFO[portalName as keyof typeof PORTAL_INFO].textColor.replace('800', '600')}`} />
                            <span className={PORTAL_INFO[portalName as keyof typeof PORTAL_INFO].textColor.replace('800', '600')}>
                              {university.city}, {university.country}
                            </span>
                          </div>
                          <div className="flex items-center text-xs">
                            <Percent className={`w-3 h-3 mr-1 ${PORTAL_INFO[portalName as keyof typeof PORTAL_INFO].textColor.replace('800', '600')}`} />
                            <span className={PORTAL_INFO[portalName as keyof typeof PORTAL_INFO].textColor.replace('800', '600')}>
                              {university.commissionRate}% Commission
                            </span>
                          </div>
                        </div>
                        <div className="mt-2">
                          <Badge 
                            variant={university.isActive ? "default" : "secondary"}
                            className="text-xs"
                          >
                            {university.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                
                {getUniversitiesForPortal(portalName).length === 0 && (
                  <div className="text-center py-8">
                    <GraduationCap className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold text-muted-foreground mb-2">
                      No universities found
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {searchTerm 
                        ? `No universities match your search in ${portalName} portal`
                        : `No universities assigned to ${portalName} portal yet`
                      }
                    </p>
                  </div>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}