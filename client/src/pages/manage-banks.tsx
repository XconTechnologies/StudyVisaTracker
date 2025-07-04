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
  CreditCard,
  MapPin,
  Camera,
  Printer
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
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { insertBankSchema } from "@shared/schema";

type BankFormData = z.infer<typeof insertBankSchema>;

const bankSchema = insertBankSchema.extend({
  name: z.string().min(1, "Bank name is required"),
  code: z.string().min(1, "Bank code is required"),
  branchName: z.string().min(1, "Branch name is required"),
});

export default function ManageBanks() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedBank, setSelectedBank] = useState<any>(null);
  const [editingBank, setEditingBank] = useState<any>(null);
  const modalContentRef = useRef<HTMLDivElement>(null);

  // Fetch banks
  const { data: banks = [], isLoading: banksLoading } = useQuery({
    queryKey: ["/api/banks"],
  });

  // Form for adding/editing banks
  const form = useForm<BankFormData>({
    resolver: zodResolver(bankSchema),
    defaultValues: {
      name: "",
      code: "",
      branchName: "",
      branchCode: "",
      address: "",
      contactPhone: "",
      swiftCode: "",
      routingNumber: "",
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
      const response = await fetch(`/api/banks/${editingBank.id}`, {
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

  const handleEdit = (bank: any) => {
    setEditingBank(bank);
    form.reset({
      name: bank.name,
      code: bank.code,
      branchName: bank.branchName,
      branchCode: bank.branchCode || "",
      address: bank.address || "",
      contactPhone: bank.contactPhone || "",
      swiftCode: bank.swiftCode || "",
      routingNumber: bank.routingNumber || "",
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

  const handleExportJPG = async () => {
    if (!modalContentRef.current || !selectedBank) return;
    
    try {
      const canvas = await html2canvas(modalContentRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
        useCORS: true,
      });
      
      const link = document.createElement('a');
      link.download = `bank-${selectedBank.name}-details.jpg`;
      link.href = canvas.toDataURL('image/jpeg', 0.8);
      link.click();
      
      toast({
        title: "Export Successful",
        description: "Bank details exported as JPG",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Could not export bank details",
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
            <title>Bank Details - ${selectedBank?.name || 'Unknown'}</title>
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
        description: "Bank details sent to printer",
      });
    }
  };

  // Filter banks
  const filteredBanks = banks.filter((bank: any) => {
    const matchesSearch = bank.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         bank.branchName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         bank.code.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  if (banksLoading) {
    return <div>Loading banks...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Manage Banks</h1>
          <p className="text-muted-foreground">
            Manage banking partners and their branch details
          </p>
        </div>
        <div className="flex space-x-2">
          <Button onClick={handleExportExcel} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export Excel
          </Button>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => { setEditingBank(null); form.reset(); }}>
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
                            <Input {...field} />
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
                      name="branchName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Branch Name</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="branchCode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Branch Code</FormLabel>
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
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Address</FormLabel>
                        <FormControl>
                          <Textarea {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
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
                    <FormField
                      control={form.control}
                      name="swiftCode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>SWIFT Code</FormLabel>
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
                    name="routingNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Routing Number</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={createBankMutation.isPending || updateBankMutation.isPending}>
                      {editingBank ? "Update" : "Create"} Bank
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Search */}
      <div className="flex space-x-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search banks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Banks</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{banks.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Branches</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {banks.filter((b: any) => b.branchName).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Banks with SWIFT</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {banks.filter((b: any) => b.swiftCode).length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Banks Table */}
      <Card>
        <CardHeader>
          <CardTitle>Banks ({filteredBanks.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Bank Name</TableHead>
                  <TableHead>Bank Code</TableHead>
                  <TableHead>Branch Name</TableHead>
                  <TableHead>Branch Code</TableHead>
                  <TableHead>SWIFT Code</TableHead>
                  <TableHead>Contact Phone</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBanks.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      No banks found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredBanks.map((bank: any) => (
                    <TableRow key={bank.id}>
                      <TableCell className="font-medium">{bank.name}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{bank.code}</Badge>
                      </TableCell>
                      <TableCell>{bank.branchName}</TableCell>
                      <TableCell>{bank.branchCode || '-'}</TableCell>
                      <TableCell>{bank.swiftCode || '-'}</TableCell>
                      <TableCell>{bank.contactPhone || '-'}</TableCell>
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
                                setSelectedBank(bank);
                                setIsViewDialogOpen(true);
                              }}
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => handleEdit(bank)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="text-red-600"
                              onClick={() => handleDelete(bank.id)}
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

      {/* Bank Details Modal */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="flex flex-row items-center justify-between">
            <DialogTitle className="text-xl font-semibold">Bank Details</DialogTitle>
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
          {selectedBank && (
            <div ref={modalContentRef} className="space-y-6">
              {/* Basic Information */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <Building2 className="w-5 h-5 mr-2" />
                  Bank Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-600">Bank Name</Label>
                    <p className="text-sm font-medium mt-1">{selectedBank.name}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Bank Code</Label>
                    <p className="text-sm font-medium mt-1">
                      <Badge variant="secondary">{selectedBank.code}</Badge>
                    </p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Branch Name</Label>
                    <p className="text-sm font-medium mt-1">{selectedBank.branchName}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Branch Code</Label>
                    <p className="text-sm font-medium mt-1">{selectedBank.branchCode || '-'}</p>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="bg-blue-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <MapPin className="w-5 h-5 mr-2" />
                  Contact Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-600">Contact Phone</Label>
                    <p className="text-sm font-medium mt-1">{selectedBank.contactPhone || '-'}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">SWIFT Code</Label>
                    <p className="text-sm font-medium mt-1">{selectedBank.swiftCode || '-'}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Routing Number</Label>
                    <p className="text-sm font-medium mt-1">{selectedBank.routingNumber || '-'}</p>
                  </div>
                </div>
                {selectedBank.address && (
                  <div className="mt-4">
                    <Label className="text-gray-600">Address</Label>
                    <p className="text-sm p-4 bg-white rounded border border-blue-200 mt-1">
                      {selectedBank.address}
                    </p>
                  </div>
                )}
              </div>

              {/* System Information */}
              <div className="bg-green-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <CreditCard className="w-5 h-5 mr-2" />
                  System Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-600">Created Date</Label>
                    <p className="text-sm font-medium mt-1">
                      {selectedBank.createdAt ? new Date(selectedBank.createdAt).toLocaleDateString() : '-'}
                    </p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Last Updated</Label>
                    <p className="text-sm font-medium mt-1">
                      {selectedBank.updatedAt ? new Date(selectedBank.updatedAt).toLocaleDateString() : '-'}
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