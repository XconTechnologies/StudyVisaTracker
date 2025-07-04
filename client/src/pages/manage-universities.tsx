import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import * as XLSX from 'xlsx';
import html2canvas from 'html2canvas';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal,
  Download,
  Eye,
  Edit,
  Trash2,
  Building2,
  Users,
  FileText,
  Camera,
  Printer,
  GraduationCap
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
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
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { insertUniversitySchema } from "@shared/schema";

type UniversityFormData = z.infer<typeof insertUniversitySchema>;

const universitySchema = insertUniversitySchema.extend({
  name: z.string().min(1, "Name is required"),
  country: z.string().min(1, "Country is required"),
});

const PORTAL_TYPES = {
  'ADVENTUS': { color: 'bg-green-100 text-green-800 border-green-200', icon: '🟩' },
  'CRIZAC': { color: 'bg-blue-100 text-blue-800 border-blue-200', icon: '🟦' },
  'DIRECT': { color: 'bg-orange-100 text-orange-800 border-orange-200', icon: '🟧' }
};

export default function ManageUniversities() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCountry, setFilterCountry] = useState("all");
  const [filterPortal, setFilterPortal] = useState("all");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedUniversity, setSelectedUniversity] = useState<any>(null);
  const [editingUniversity, setEditingUniversity] = useState<any>(null);
  const modalContentRef = useRef<HTMLDivElement>(null);

  // Fetch universities
  const { data: universities = [], isLoading: universitiesLoading } = useQuery({
    queryKey: ["/api/universities"],
  });

  // Form for adding/editing universities
  const form = useForm<UniversityFormData>({
    resolver: zodResolver(universitySchema),
    defaultValues: {
      name: "",
      country: "",
      city: "",
      contactEmail: "",
      contactPhone: "",
      commissionPercentage: 0,
      portalType: "",
    },
  });

  // Create university mutation
  const createUniversityMutation = useMutation({
    mutationFn: async (data: UniversityFormData) => {
      const response = await fetch("/api/universities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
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
      const response = await fetch(`/api/universities/${editingUniversity.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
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

  const handleEdit = (university: any) => {
    setEditingUniversity(university);
    form.reset({
      name: university.name,
      country: university.country,
      city: university.city || "",
      contactEmail: university.contactEmail || "",
      contactPhone: university.contactPhone || "",
      commissionPercentage: university.commissionPercentage || 0,
      portalType: university.portalType || "",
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

  const handleExportJPG = async () => {
    if (!modalContentRef.current || !selectedUniversity) return;
    
    try {
      const canvas = await html2canvas(modalContentRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
        useCORS: true,
      });
      
      const link = document.createElement('a');
      link.download = `university-${selectedUniversity.name}-details.jpg`;
      link.href = canvas.toDataURL('image/jpeg', 0.8);
      link.click();
      
      toast({
        title: "Export Successful",
        description: "University details exported as JPG",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Could not export university details",
        variant: "destructive",
      });
    }
  };

  const handlePrint = () => {
    if (!modalContentRef.current) return;
    
    const printContent = modalContentRef.current.cloneNode(true) as HTMLElement;
    const printWindow = window.open('', '_blank');
    
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>University Details - ${selectedUniversity?.name || 'Unknown'}</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .bg-gray-50 { background-color: #f9fafb !important; }
              .bg-blue-50 { background-color: #eff6ff !important; }
              .bg-green-50 { background-color: #f0fdf4 !important; }
              .text-lg { font-size: 1.125rem; }
              .text-sm { font-size: 0.875rem; }
              .font-semibold { font-weight: 600; }
              .font-medium { font-weight: 500; }
              .p-6 { padding: 1.5rem; }
              .p-4 { padding: 1rem; }
              .mb-4 { margin-bottom: 1rem; }
              .mt-1 { margin-top: 0.25rem; }
              .space-y-6 > * + * { margin-top: 1.5rem; }
              .grid { display: grid; }
              .grid-cols-2 { grid-template-columns: repeat(2, 1fr); }
              .gap-4 { gap: 1rem; }
              .rounded-lg { border-radius: 0.5rem; }
              .border { border: 1px solid #e5e7eb; }
              .flex { display: flex; }
              .items-center { align-items: center; }
              .w-5 { width: 1.25rem; }
              .h-5 { height: 1.25rem; }
              .mr-2 { margin-right: 0.5rem; }
              @media print {
                body { margin: 0; }
                .space-y-6 > * + * { margin-top: 1rem; }
              }
            </style>
          </head>
          <body>
            ${printContent.innerHTML}
          </body>
        </html>
      `);
      
      printWindow.document.close();
      printWindow.print();
      printWindow.close();
      
      toast({
        title: "Print Initiated",
        description: "University details sent to printer",
      });
    }
  };

  // Get unique countries for filter
  const uniqueCountries = Array.from(new Set(universities.map((u: any) => u.country)));

  // Filter universities
  const filteredUniversities = universities.filter((university: any) => {
    const matchesSearch = university.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         university.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         university.contactEmail?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCountry = filterCountry === "all" || university.country === filterCountry;
    const matchesPortal = filterPortal === "all" || university.portalType === filterPortal;
    return matchesSearch && matchesCountry && matchesPortal;
  });

  const getPortalBadge = (portalType: string) => {
    if (!portalType || !PORTAL_TYPES[portalType as keyof typeof PORTAL_TYPES]) {
      return <Badge variant="outline">No Portal</Badge>;
    }
    const portal = PORTAL_TYPES[portalType as keyof typeof PORTAL_TYPES];
    return (
      <Badge className={portal.color}>
        {portal.icon} {portalType}
      </Badge>
    );
  };

  if (universitiesLoading) {
    return <div>Loading universities...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Manage Universities</h1>
          <p className="text-muted-foreground">
            Manage partner universities and their details
          </p>
        </div>
        <div className="flex space-x-2">
          <Button onClick={handleExportExcel} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export Excel
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => { setEditingUniversity(null); form.reset(); }}>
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
                            <Input {...field} />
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
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="portalType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Portal Type</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select portal type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="">No Portal</SelectItem>
                              <SelectItem value="ADVENTUS">ADVENTUS</SelectItem>
                              <SelectItem value="CRIZAC">CRIZAC</SelectItem>
                              <SelectItem value="DIRECT">DIRECT</SelectItem>
                            </SelectContent>
                          </Select>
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
                            <Input {...field} type="email" />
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
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="commissionPercentage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Commission Percentage (%)</FormLabel>
                        <FormControl>
                          <Input 
                            {...field} 
                            type="number" 
                            min="0" 
                            max="100" 
                            step="0.1"
                            onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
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
                    <Button type="submit" disabled={createUniversityMutation.isPending || updateUniversityMutation.isPending}>
                      {editingUniversity ? "Update" : "Create"} University
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex space-x-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search universities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <Select value={filterCountry} onValueChange={setFilterCountry}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by country" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Countries</SelectItem>
            {uniqueCountries.map((country) => (
              <SelectItem key={country} value={country}>{country}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterPortal} onValueChange={setFilterPortal}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by portal" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Portals</SelectItem>
            <SelectItem value="ADVENTUS">ADVENTUS</SelectItem>
            <SelectItem value="CRIZAC">CRIZAC</SelectItem>
            <SelectItem value="DIRECT">DIRECT</SelectItem>
            <SelectItem value="">No Portal</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Universities</CardTitle>
            <GraduationCap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{universities.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">ADVENTUS Portal</CardTitle>
            <Building2 className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {universities.filter((u: any) => u.portalType === 'ADVENTUS').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">CRIZAC Portal</CardTitle>
            <Building2 className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {universities.filter((u: any) => u.portalType === 'CRIZAC').length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">DIRECT Portal</CardTitle>
            <Building2 className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {universities.filter((u: any) => u.portalType === 'DIRECT').length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Universities Table */}
      <Card>
        <CardHeader>
          <CardTitle>Universities ({filteredUniversities.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Country</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead>Portal Type</TableHead>
                  <TableHead>Commission %</TableHead>
                  <TableHead>Contact Email</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUniversities.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      No universities found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredUniversities.map((university: any) => (
                    <TableRow key={university.id}>
                      <TableCell className="font-medium">{university.name}</TableCell>
                      <TableCell>{university.country}</TableCell>
                      <TableCell>{university.city || '-'}</TableCell>
                      <TableCell>{getPortalBadge(university.portalType)}</TableCell>
                      <TableCell>{university.commissionPercentage ? `${university.commissionPercentage}%` : '-'}</TableCell>
                      <TableCell>{university.contactEmail || '-'}</TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" className="h-8 w-8 p-0">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem 
                              onClick={() => {
                                setSelectedUniversity(university);
                                setIsViewDialogOpen(true);
                              }}
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEdit(university)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-red-600"
                              onClick={() => handleDelete(university.id)}
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* University Details Modal */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="flex flex-row items-center justify-between">
            <DialogTitle className="text-xl font-semibold">University Details</DialogTitle>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportJPG}
                className="flex items-center"
              >
                <Camera className="w-4 h-4 mr-2" />
                Export JPG
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrint}
                className="flex items-center"
              >
                <Printer className="w-4 h-4 mr-2" />
                Print
              </Button>
            </div>
          </DialogHeader>
          {selectedUniversity && (
            <div ref={modalContentRef} className="space-y-6">
              {/* Basic Information */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <GraduationCap className="w-5 h-5 mr-2" />
                  Basic Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-600">University Name</Label>
                    <p className="text-sm font-medium mt-1">{selectedUniversity.name}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Country</Label>
                    <p className="text-sm font-medium mt-1">{selectedUniversity.country}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">City</Label>
                    <p className="text-sm font-medium mt-1">{selectedUniversity.city || '-'}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Portal Type</Label>
                    <div className="mt-1">{getPortalBadge(selectedUniversity.portalType)}</div>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="bg-blue-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Contact Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-600">Contact Email</Label>
                    <p className="text-sm font-medium mt-1">{selectedUniversity.contactEmail || '-'}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Contact Phone</Label>
                    <p className="text-sm font-medium mt-1">{selectedUniversity.contactPhone || '-'}</p>
                  </div>
                </div>
              </div>

              {/* Financial Information */}
              <div className="bg-green-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <FileText className="w-5 h-5 mr-2" />
                  Financial Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-600">Commission Percentage</Label>
                    <p className="text-sm font-medium mt-1">
                      {selectedUniversity.commissionPercentage ? `${selectedUniversity.commissionPercentage}%` : '-'}
                    </p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Created Date</Label>
                    <p className="text-sm font-medium mt-1">
                      {selectedUniversity.createdAt ? new Date(selectedUniversity.createdAt).toLocaleDateString() : '-'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}