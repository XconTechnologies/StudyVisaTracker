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
  Users,
  Globe,
  GraduationCap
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
import { insertVendorSchema } from "@shared/schema";

type Vendor = {
  id: number;
  name: string;
  type: string;
  isActive: boolean;
  universities: string[];
  createdAt: string;
};

type University = {
  id: number;
  name: string;
  country: string;
  city: string;
  portal: string;
  commissionRate: string;
  isActive: boolean;
};

type VendorFormData = z.infer<typeof insertVendorSchema>;

const vendorSchema = insertVendorSchema.extend({
  name: z.string().min(1, "Name is required"),
  type: z.enum(["PORTAL", "VENDOR"], { required_error: "Type is required" }),
});

const PORTAL_COLORS = {
  'CRIZAC': 'bg-blue-500 text-white',
  'ADVENTUS': 'bg-green-500 text-white', 
  'DIRECT': 'bg-orange-500 text-white'
};

export default function ManageVendors() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);
  const [activeTab, setActiveTab] = useState("crizac");

  // Fetch vendors
  const { data: vendors = [], isLoading: vendorsLoading } = useQuery<Vendor[]>({
    queryKey: ["/api/vendors"],
  });

  // Fetch universities
  const { data: universities = [], isLoading: universitiesLoading } = useQuery<University[]>({
    queryKey: ["/api/universities"],
  });

  // Form for adding/editing vendors
  const form = useForm<VendorFormData>({
    resolver: zodResolver(vendorSchema),
    defaultValues: {
      name: "",
      type: "VENDOR",
      universities: [],
      isActive: true,
    },
  });

  // Create vendor mutation
  const createVendorMutation = useMutation({
    mutationFn: async (data: VendorFormData) => {
      const response = await fetch("/api/vendors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create vendor");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vendors"] });
      toast({
        title: "Success",
        description: "Vendor created successfully",
      });
      setIsAddDialogOpen(false);
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create vendor",
        variant: "destructive",
      });
    },
  });

  // Update vendor mutation
  const updateVendorMutation = useMutation({
    mutationFn: async (data: VendorFormData) => {
      const response = await fetch(`/api/vendors/${editingVendor?.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update vendor");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vendors"] });
      toast({
        title: "Success",
        description: "Vendor updated successfully",
      });
      setEditingVendor(null);
      form.reset();
      setIsAddDialogOpen(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update vendor",
        variant: "destructive",
      });
    },
  });

  // Delete vendor mutation
  const deleteVendorMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/vendors/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete vendor");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/vendors"] });
      toast({
        title: "Success",
        description: "Vendor deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete vendor",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: VendorFormData) => {
    if (editingVendor) {
      updateVendorMutation.mutate(data);
    } else {
      createVendorMutation.mutate(data);
    }
  };

  const handleEdit = (vendor: Vendor) => {
    setEditingVendor(vendor);
    form.reset({
      name: vendor.name,
      type: vendor.type as "PORTAL" | "VENDOR",
      universities: vendor.universities || [],
      isActive: vendor.isActive,
    });
    setIsAddDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this vendor?")) {
      deleteVendorMutation.mutate(id);
    }
  };

  // Export functions
  const handleExportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(vendors);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Vendors");
    XLSX.writeFile(workbook, "vendors-report.xlsx");
    
    toast({
      title: "Export Successful",
      description: "Vendors data exported to Excel",
    });
  };

  // Get portal vendors and their universities
  const portalVendors = vendors.filter(v => v.type === "PORTAL");
  const serviceVendors = vendors.filter(v => v.type === "VENDOR");

  const getUniversitiesForPortal = (portalName: string) => {
    return universities.filter(u => u.portal === portalName);
  };

  const getPortalVendor = (portalName: string) => {
    return portalVendors.find(v => v.name === portalName);
  };

  if (vendorsLoading || universitiesLoading) {
    return <div>Loading vendors and universities...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Portal Management</h1>
          <p className="text-muted-foreground">
            Manage university portals and service providers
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
                setEditingVendor(null); 
                form.reset({
                  name: "",
                  type: "VENDOR",
                  universities: [],
                  isActive: true,
                });
              }}>
                <Plus className="w-4 h-4 mr-2" />
                Add Vendor
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-xl">
              <DialogHeader>
                <DialogTitle>
                  {editingVendor ? "Edit Vendor" : "Add New Vendor"}
                </DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Vendor Name</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select vendor type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="PORTAL">Portal Vendor</SelectItem>
                            <SelectItem value="VENDOR">Service Vendor</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">
                      {editingVendor ? "Update" : "Create"} Vendor
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Portal Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-lg font-semibold text-blue-800">CRIZAC Portal</CardTitle>
            <Globe className="h-6 w-6 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-800 mb-2">
              {getUniversitiesForPortal('CRIZAC').length}
            </div>
            <p className="text-sm text-blue-600 mb-3">Partner Universities</p>
            <Badge className="bg-blue-500 text-white">
              {getPortalVendor('CRIZAC') ? 'Active' : 'Inactive'}
            </Badge>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-green-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-lg font-semibold text-green-800">ADVENTUS Portal</CardTitle>
            <Globe className="h-6 w-6 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-800 mb-2">
              {getUniversitiesForPortal('ADVENTUS').length}
            </div>
            <p className="text-sm text-green-600 mb-3">Partner Universities</p>
            <Badge className="bg-green-500 text-white">
              {getPortalVendor('ADVENTUS') ? 'Active' : 'Inactive'}
            </Badge>
          </CardContent>
        </Card>

        <Card className="border-orange-200 bg-orange-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-lg font-semibold text-orange-800">DIRECT Portal</CardTitle>
            <Globe className="h-6 w-6 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-800 mb-2">
              {getUniversitiesForPortal('DIRECT').length}
            </div>
            <p className="text-sm text-orange-600 mb-3">Partner Universities</p>
            <Badge className="bg-orange-500 text-white">
              {getPortalVendor('DIRECT') ? 'Active' : 'Inactive'}
            </Badge>
          </CardContent>
        </Card>
      </div>

      {/* Portal Universities Tabs */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Building2 className="w-5 h-5 mr-2" />
            Portal Universities
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="crizac" className="data-[state=active]:bg-blue-500 data-[state=active]:text-white">
                🟦 CRIZAC ({getUniversitiesForPortal('CRIZAC').length})
              </TabsTrigger>
              <TabsTrigger value="adventus" className="data-[state=active]:bg-green-500 data-[state=active]:text-white">
                🟩 ADVENTUS ({getUniversitiesForPortal('ADVENTUS').length})
              </TabsTrigger>
              <TabsTrigger value="direct" className="data-[state=active]:bg-orange-500 data-[state=active]:text-white">
                🟧 DIRECT ({getUniversitiesForPortal('DIRECT').length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="crizac" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {getUniversitiesForPortal('CRIZAC').map((university) => (
                  <Card key={university.id} className="border-blue-200 hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <GraduationCap className="w-5 h-5 text-blue-600 mt-1" />
                        <Badge className="bg-blue-100 text-blue-800 text-xs">
                          {university.commissionRate}%
                        </Badge>
                      </div>
                      <h3 className="font-semibold text-sm mb-1 text-blue-900">
                        {university.name}
                      </h3>
                      <p className="text-xs text-blue-600">
                        {university.city}, {university.country}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="adventus" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {getUniversitiesForPortal('ADVENTUS').map((university) => (
                  <Card key={university.id} className="border-green-200 hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <GraduationCap className="w-5 h-5 text-green-600 mt-1" />
                        <Badge className="bg-green-100 text-green-800 text-xs">
                          {university.commissionRate}%
                        </Badge>
                      </div>
                      <h3 className="font-semibold text-sm mb-1 text-green-900">
                        {university.name}
                      </h3>
                      <p className="text-xs text-green-600">
                        {university.city}, {university.country}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="direct" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {getUniversitiesForPortal('DIRECT').map((university) => (
                  <Card key={university.id} className="border-orange-200 hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <GraduationCap className="w-5 h-5 text-orange-600 mt-1" />
                        <Badge className="bg-orange-100 text-orange-800 text-xs">
                          {university.commissionRate}%
                        </Badge>
                      </div>
                      <h3 className="font-semibold text-sm mb-1 text-orange-900">
                        {university.name}
                      </h3>
                      <p className="text-xs text-orange-600">
                        {university.city}, {university.country}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Service Vendors */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Users className="w-5 h-5 mr-2" />
            Service Vendors ({serviceVendors.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 mb-4">
            <div className="flex-1">
              <Input
                placeholder="Search service vendors..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
          </div>
          
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {serviceVendors
                .filter(vendor => 
                  vendor.name.toLowerCase().includes(searchTerm.toLowerCase())
                )
                .map((vendor) => (
                <TableRow key={vendor.id}>
                  <TableCell className="font-medium">{vendor.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {vendor.type}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={vendor.isActive ? "default" : "secondary"}>
                      {vendor.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(vendor)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(vendor.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}