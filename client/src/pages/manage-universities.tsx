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
  const [editingUniversity, setEditingUniversity] = useState<University | null>(null);

  // Fetch universities
  const { data: universities = [], isLoading: universitiesLoading } = useQuery<University[]>({
    queryKey: ["/api/universities"],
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
      const response = await fetch(`/api/universities/${editingUniversity?.id}`, {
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
    // Convert "none" back to empty string for database
    const submitData = {
      ...data,
      portal: data.portal === "none" ? "" : data.portal
    };
    
    if (editingUniversity) {
      updateUniversityMutation.mutate(submitData);
    } else {
      createUniversityMutation.mutate(submitData);
    }
  };

  const handleEdit = (university: University) => {
    setEditingUniversity(university);
    form.reset({
      name: university.name,
      country: university.country,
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

  // Get unique countries for filter
  const uniqueCountries = Array.from(new Set(universities.map(u => u.country).filter(Boolean)));

  // Filter universities
  const filteredUniversities = universities.filter((university) => {
    const matchesSearch = university.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         university.city?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCountry = filterCountry === "all" || university.country === filterCountry;
    const matchesPortal = filterPortal === "all" || 
                         (filterPortal === "none" && (!university.portal || university.portal === "" || university.portal === "none")) ||
                         university.portal === filterPortal;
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

      {/* Filters */}
      <div className="flex space-x-4">
        <div className="flex-1">
          <Input
            placeholder="Search universities..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full"
          />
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
            <SelectItem value="none">No Portal</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Universities</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{universities.length}</div>
            <p className="text-xs text-muted-foreground">
              Active partner institutions
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">CRIZAC Portal</CardTitle>
            <GraduationCap className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{universities.filter(u => u.portal === 'CRIZAC').length}</div>
            <p className="text-xs text-muted-foreground">
              Blue portal universities
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">ADVENTUS Portal</CardTitle>
            <GraduationCap className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{universities.filter(u => u.portal === 'ADVENTUS').length}</div>
            <p className="text-xs text-muted-foreground">
              Green portal universities
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">DIRECT Portal</CardTitle>
            <GraduationCap className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{universities.filter(u => u.portal === 'DIRECT').length}</div>
            <p className="text-xs text-muted-foreground">
              Orange portal universities
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Universities Table */}
      <Card>
        <CardHeader>
          <CardTitle>Universities ({filteredUniversities.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Country</TableHead>
                <TableHead>City</TableHead>
                <TableHead>Portal</TableHead>
                <TableHead>Commission Rate</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUniversities.map((university) => (
                <TableRow key={university.id}>
                  <TableCell className="font-medium">{university.name}</TableCell>
                  <TableCell>{university.country}</TableCell>
                  <TableCell>{university.city || 'N/A'}</TableCell>
                  <TableCell>{getPortalBadge(university.portal)}</TableCell>
                  <TableCell>{university.commissionRate}%</TableCell>
                  <TableCell>
                    <Badge variant={university.isActive ? "default" : "secondary"}>
                      {university.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(university)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(university.id)}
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