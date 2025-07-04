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
  Building,
  CreditCard,
  MapPin,
  Phone,
  Mail,
  Hash
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import { insertBankSchema } from "@shared/schema";

type Bank = {
  id: number;
  name: string;
  code: string;
  branchId: number | null;
  iban: string;
  remarks: string;
  isActive: boolean;
  createdAt: string;
};

type Branch = {
  id: number;
  name: string;
  location: string;
  managerName: string;
  contactPhone: string;
  contactEmail: string;
  isActive: boolean;
};

type BankFormData = z.infer<typeof insertBankSchema>;

const bankSchema = insertBankSchema.extend({
  name: z.string().min(1, "Bank name is required"),
  code: z.string().min(1, "Bank code is required"),
});

export default function ManageBanks() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingBank, setEditingBank] = useState<Bank | null>(null);
  const [activeView, setActiveView] = useState("all");

  // Fetch banks
  const { data: banks = [], isLoading: banksLoading } = useQuery<Bank[]>({
    queryKey: ["/api/banks"],
  });

  // Fetch branches
  const { data: branches = [], isLoading: branchesLoading } = useQuery<Branch[]>({
    queryKey: ["/api/branches"],
  });

  // Form for adding/editing banks
  const form = useForm<BankFormData>({
    resolver: zodResolver(bankSchema),
    defaultValues: {
      name: "",
      code: "",
      branchId: null,
      iban: "",
      remarks: "",
      isActive: true,
    },
  });

  // Create bank mutation
  const createBankMutation = useMutation({
    mutationFn: async (data: BankFormData) => {
      const response = await fetch("/api/banks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create bank");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/banks"] });
      toast({
        title: "Success",
        description: "Bank created successfully",
      });
      setIsAddDialogOpen(false);
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create bank",
        variant: "destructive",
      });
    },
  });

  // Update bank mutation
  const updateBankMutation = useMutation({
    mutationFn: async (data: BankFormData) => {
      const response = await fetch(`/api/banks/${editingBank?.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update bank");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/banks"] });
      toast({
        title: "Success",
        description: "Bank updated successfully",
      });
      setEditingBank(null);
      form.reset();
      setIsAddDialogOpen(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update bank",
        variant: "destructive",
      });
    },
  });

  // Delete bank mutation
  const deleteBankMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/banks/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete bank");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/banks"] });
      toast({
        title: "Success",
        description: "Bank deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete bank",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: BankFormData) => {
    if (editingBank) {
      updateBankMutation.mutate(data);
    } else {
      createBankMutation.mutate(data);
    }
  };

  const handleEdit = (bank: Bank) => {
    setEditingBank(bank);
    form.reset({
      name: bank.name,
      code: bank.code,
      branchId: bank.branchId,
      iban: bank.iban || "",
      remarks: bank.remarks || "",
      isActive: bank.isActive,
    });
    setIsAddDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this bank?")) {
      deleteBankMutation.mutate(id);
    }
  };

  // Export functions
  const handleExportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(banks);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Banks");
    XLSX.writeFile(workbook, "banks-report.xlsx");
    
    toast({
      title: "Export Successful",
      description: "Banks data exported to Excel",
    });
  };

  // Get branch info
  const getBranchInfo = (branchId: number | null) => {
    if (!branchId) return null;
    return branches.find(b => b.id === branchId);
  };

  // Filter banks
  const getFilteredBanks = () => {
    let filtered = banks;
    
    if (searchTerm) {
      filtered = filtered.filter(bank => 
        bank.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bank.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        bank.iban?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (activeView === "with-branches") {
      filtered = filtered.filter(bank => bank.branchId !== null);
    } else if (activeView === "without-branches") {
      filtered = filtered.filter(bank => bank.branchId === null);
    }

    return filtered;
  };

  // Group banks by branch
  const getBanksByBranch = () => {
    const filtered = getFilteredBanks();
    const grouped: { [key: string]: Bank[] } = {};
    
    filtered.forEach(bank => {
      const branchInfo = getBranchInfo(bank.branchId);
      const key = branchInfo ? branchInfo.name : "No Branch";
      if (!grouped[key]) {
        grouped[key] = [];
      }
      grouped[key].push(bank);
    });
    
    return grouped;
  };

  if (banksLoading || branchesLoading) {
    return <div>Loading banks and branches...</div>;
  }

  const banksWithBranches = banks.filter(b => b.branchId !== null).length;
  const banksWithoutBranches = banks.filter(b => b.branchId === null).length;
  const banksWithSwift = banks.filter(b => b.code && b.code.length > 3).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Banking Network Management</h1>
          <p className="text-muted-foreground">
            Manage banking partners and their branch relationships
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
                setEditingBank(null); 
                form.reset({
                  name: "",
                  code: "",
                  branchId: null,
                  iban: "",
                  remarks: "",
                  isActive: true,
                });
              }}>
                <Plus className="w-4 h-4 mr-2" />
                Add Bank
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingBank ? "Edit Bank" : "Add New Bank"}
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
                          <FormLabel>Bank Name</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="e.g., Meezan Bank" />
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
                          <FormLabel>Bank Code</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="e.g., MEEZA" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="branchId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Branch (Optional)</FormLabel>
                          <Select 
                            onValueChange={(value) => field.onChange(value ? parseInt(value) : null)} 
                            value={field.value?.toString() || ""}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select branch" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="none">No Branch</SelectItem>
                              {branches.map((branch) => (
                                <SelectItem key={branch.id} value={branch.id.toString()}>
                                  {branch.name} - {branch.location}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="iban"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>IBAN (Optional)</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="e.g., PK36MEZN0000012345678901" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="remarks"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Remarks (Optional)</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Additional notes or comments" />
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
                      {editingBank ? "Update" : "Create"} Bank
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex items-center space-x-4">
        <div className="flex-1">
          <Input
            placeholder="Search banks by name, code, or IBAN..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full"
          />
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-800">Total Banks</CardTitle>
            <Building className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-800">{banks.length}</div>
            <p className="text-xs text-blue-600">Banking partners</p>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-green-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">With Branches</CardTitle>
            <MapPin className="h-5 w-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-800">{banksWithBranches}</div>
            <p className="text-xs text-green-600">Branch-linked banks</p>
          </CardContent>
        </Card>

        <Card className="border-orange-200 bg-orange-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-orange-800">Independent</CardTitle>
            <CreditCard className="h-5 w-5 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-800">{banksWithoutBranches}</div>
            <p className="text-xs text-orange-600">Without branches</p>
          </CardContent>
        </Card>

        <Card className="border-purple-200 bg-purple-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-800">SWIFT Enabled</CardTitle>
            <Hash className="h-5 w-5 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-800">{banksWithSwift}</div>
            <p className="text-xs text-purple-600">International ready</p>
          </CardContent>
        </Card>
      </div>

      {/* Banks organized by Branch */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Building className="w-5 h-5 mr-2" />
            Banks by Branch Network
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeView} onValueChange={setActiveView}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="all">All Banks ({getFilteredBanks().length})</TabsTrigger>
              <TabsTrigger value="with-branches">With Branches ({banks.filter(b => b.branchId !== null).length})</TabsTrigger>
              <TabsTrigger value="without-branches">Independent ({banks.filter(b => b.branchId === null).length})</TabsTrigger>
            </TabsList>

            <TabsContent value="all" className="mt-6">
              <div className="space-y-6">
                {Object.entries(getBanksByBranch()).map(([branchName, branchBanks]) => (
                  <div key={branchName} className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold flex items-center">
                        {branchName === "No Branch" ? (
                          <CreditCard className="w-5 h-5 mr-2 text-orange-600" />
                        ) : (
                          <MapPin className="w-5 h-5 mr-2 text-green-600" />
                        )}
                        {branchName}
                      </h3>
                      <Badge variant="outline">
                        {branchBanks.length} {branchBanks.length === 1 ? 'bank' : 'banks'}
                      </Badge>
                    </div>
                    
                    {branchName !== "No Branch" && (
                      <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                        {(() => {
                          const branch = branches.find(b => b.name === branchName);
                          return branch ? (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                              <div className="flex items-center">
                                <MapPin className="w-4 h-4 mr-1 text-gray-600" />
                                <span>{branch.location}</span>
                              </div>
                              {branch.managerName && (
                                <div className="flex items-center">
                                  <span className="w-4 h-4 mr-1 text-gray-600">👤</span>
                                  <span>{branch.managerName}</span>
                                </div>
                              )}
                              {branch.contactPhone && (
                                <div className="flex items-center">
                                  <Phone className="w-4 h-4 mr-1 text-gray-600" />
                                  <span>{branch.contactPhone}</span>
                                </div>
                              )}
                            </div>
                          ) : null;
                        })()}
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {branchBanks.map((bank) => (
                        <Card key={bank.id} className="hover:shadow-md transition-shadow">
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between mb-3">
                              <Building className="w-5 h-5 text-blue-600 mt-1" />
                              <div className="flex space-x-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleEdit(bank)}
                                  className="h-6 w-6 p-0"
                                >
                                  <Edit className="w-3 h-3" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDelete(bank.id)}
                                  className="h-6 w-6 p-0"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                            
                            <h3 className="font-semibold text-sm mb-2 text-gray-900">
                              {bank.name}
                            </h3>
                            
                            <div className="space-y-1">
                              <div className="flex items-center text-xs text-gray-600">
                                <Hash className="w-3 h-3 mr-1" />
                                <span>Code: {bank.code}</span>
                              </div>
                              
                              {bank.iban && (
                                <div className="flex items-center text-xs text-gray-600">
                                  <CreditCard className="w-3 h-3 mr-1" />
                                  <span className="truncate">IBAN: {bank.iban}</span>
                                </div>
                              )}
                              
                              {bank.remarks && (
                                <div className="text-xs text-gray-500 mt-2">
                                  {bank.remarks}
                                </div>
                              )}
                            </div>
                            
                            <div className="mt-3 flex justify-between items-center">
                              <Badge 
                                variant={bank.isActive ? "default" : "secondary"}
                                className="text-xs"
                              >
                                {bank.isActive ? "Active" : "Inactive"}
                              </Badge>
                              
                              {bank.code && bank.code.length > 3 && (
                                <Badge variant="outline" className="text-xs">
                                  SWIFT
                                </Badge>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="with-branches" className="mt-6">
              <div className="space-y-6">
                {Object.entries(getBanksByBranch())
                  .filter(([branchName]) => branchName !== "No Branch")
                  .map(([branchName, branchBanks]) => (
                    <div key={branchName} className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold flex items-center">
                          <MapPin className="w-5 h-5 mr-2 text-green-600" />
                          {branchName}
                        </h3>
                        <Badge variant="outline">
                          {branchBanks.length} {branchBanks.length === 1 ? 'bank' : 'banks'}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {branchBanks.map((bank) => (
                          <Card key={bank.id} className="hover:shadow-md transition-shadow border-green-200">
                            <CardContent className="p-4">
                              <div className="flex items-start justify-between mb-3">
                                <Building className="w-5 h-5 text-green-600 mt-1" />
                                <div className="flex space-x-1">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleEdit(bank)}
                                    className="h-6 w-6 p-0"
                                  >
                                    <Edit className="w-3 h-3" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleDelete(bank.id)}
                                    className="h-6 w-6 p-0"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </Button>
                                </div>
                              </div>
                              
                              <h3 className="font-semibold text-sm mb-2 text-gray-900">
                                {bank.name}
                              </h3>
                              
                              <div className="space-y-1">
                                <div className="flex items-center text-xs text-gray-600">
                                  <Hash className="w-3 h-3 mr-1" />
                                  <span>Code: {bank.code}</span>
                                </div>
                                
                                {bank.iban && (
                                  <div className="flex items-center text-xs text-gray-600">
                                    <CreditCard className="w-3 h-3 mr-1" />
                                    <span className="truncate">IBAN: {bank.iban}</span>
                                  </div>
                                )}
                              </div>
                              
                              <div className="mt-3">
                                <Badge 
                                  variant={bank.isActive ? "default" : "secondary"}
                                  className="text-xs"
                                >
                                  {bank.isActive ? "Active" : "Inactive"}
                                </Badge>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            </TabsContent>

            <TabsContent value="without-branches" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {getBanksByBranch()["No Branch"]?.map((bank) => (
                  <Card key={bank.id} className="hover:shadow-md transition-shadow border-orange-200">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-3">
                        <CreditCard className="w-5 h-5 text-orange-600 mt-1" />
                        <div className="flex space-x-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(bank)}
                            className="h-6 w-6 p-0"
                          >
                            <Edit className="w-3 h-3" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(bank.id)}
                            className="h-6 w-6 p-0"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                      
                      <h3 className="font-semibold text-sm mb-2 text-gray-900">
                        {bank.name}
                      </h3>
                      
                      <div className="space-y-1">
                        <div className="flex items-center text-xs text-gray-600">
                          <Hash className="w-3 h-3 mr-1" />
                          <span>Code: {bank.code}</span>
                        </div>
                        
                        {bank.iban && (
                          <div className="flex items-center text-xs text-gray-600">
                            <CreditCard className="w-3 h-3 mr-1" />
                            <span className="truncate">IBAN: {bank.iban}</span>
                          </div>
                        )}
                        
                        {bank.remarks && (
                          <div className="text-xs text-gray-500 mt-2">
                            {bank.remarks}
                          </div>
                        )}
                      </div>
                      
                      <div className="mt-3 flex justify-between items-center">
                        <Badge 
                          variant={bank.isActive ? "default" : "secondary"}
                          className="text-xs"
                        >
                          {bank.isActive ? "Active" : "Inactive"}
                        </Badge>
                        
                        {bank.code && bank.code.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            SWIFT
                          </Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )) || (
                  <div className="col-span-full text-center py-8">
                    <CreditCard className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold text-muted-foreground mb-2">
                      No independent banks found
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      All banks are currently linked to branches
                    </p>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}