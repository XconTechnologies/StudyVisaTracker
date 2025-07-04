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
  FileText,
  Building2,
  Calendar,
  DollarSign,
  Camera,
  Printer,
  Upload,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  GraduationCap,
  CreditCard,
  TrendingUp
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { 
  Tabs, 
  TabsContent, 
  TabsList, 
  TabsTrigger 
} from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { insertInvoiceSchema } from "@shared/schema";

type Invoice = {
  id: number;
  universityId: number;
  invoiceNumber: string;
  invoiceDate: string;
  amount: string;
  currency: string;
  status: string;
  paymentStatus: string;
  dueDate: string | null;
  description: string | null;
  createdAt: string;
};

type University = {
  id: number;
  name: string;
  country: string;
  portal: string;
  isActive: boolean;
};

type InvoiceFormData = z.infer<typeof insertInvoiceSchema>;

const invoiceSchema = insertInvoiceSchema.extend({
  universityId: z.number({ required_error: "University is required" }),
  invoiceNumber: z.string().min(1, "Invoice number is required"),
  invoiceDate: z.string().min(1, "Invoice date is required"),
});

const formatCurrency = (amount: number | string | null, currency: string) => {
  if (!amount) return `${currency} 0.00`;
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
  }).format(num);
};

const formatDate = (dateString: string | Date | null) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString();
};

const STATUS_CONFIG = {
  'pending': {
    icon: Clock,
    color: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    badgeColor: 'bg-yellow-500 text-white'
  },
  'partially_paid': {
    icon: AlertCircle,
    color: 'bg-blue-100 text-blue-800 border-blue-200',
    badgeColor: 'bg-blue-500 text-white'
  },
  'paid': {
    icon: CheckCircle,
    color: 'bg-green-100 text-green-800 border-green-200',
    badgeColor: 'bg-green-500 text-white'
  },
  'overdue': {
    icon: XCircle,
    color: 'bg-red-100 text-red-800 border-red-200',
    badgeColor: 'bg-red-500 text-white'
  }
};

const PORTAL_INFO = {
  'CRIZAC': { 
    color: 'border-blue-200 bg-blue-50', 
    textColor: 'text-blue-800',
    icon: '🟦'
  },
  'ADVENTUS': { 
    color: 'border-green-200 bg-green-50', 
    textColor: 'text-green-800',
    icon: '🟩'
  },
  'DIRECT': { 
    color: 'border-orange-200 bg-orange-50', 
    textColor: 'text-orange-800',
    icon: '🟧'
  }
};

export default function InvoiceManagement() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterPortal, setFilterPortal] = useState("all");
  const [filterCurrency, setFilterCurrency] = useState("all");
  const [activeTab, setActiveTab] = useState("overview");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const modalContentRef = useRef<HTMLDivElement>(null);

  // Fetch invoices
  const { data: invoices = [], isLoading: invoicesLoading } = useQuery<Invoice[]>({
    queryKey: ["/api/invoices"],
  });

  // Fetch universities
  const { data: universities = [], isLoading: universitiesLoading } = useQuery<University[]>({
    queryKey: ["/api/universities"],
  });

  // Form for adding/editing invoices
  const form = useForm<InvoiceFormData>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      universityId: 0,
      invoiceNumber: "",
      invoiceDate: "",
      amount: "",
      currency: "GBP",
      status: "pending",
      paymentStatus: "unpaid",
      dueDate: "",
      description: "",
    },
  });

  // Create invoice mutation
  const createInvoiceMutation = useMutation({
    mutationFn: async (data: InvoiceFormData) => {
      const response = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create invoice");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
      toast({
        title: "Success",
        description: "Invoice created successfully",
      });
      setIsAddDialogOpen(false);
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create invoice",
        variant: "destructive",
      });
    },
  });

  // Update invoice mutation
  const updateInvoiceMutation = useMutation({
    mutationFn: async (data: InvoiceFormData) => {
      const response = await fetch(`/api/invoices/${editingInvoice?.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update invoice");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
      toast({
        title: "Success",
        description: "Invoice updated successfully",
      });
      setEditingInvoice(null);
      form.reset();
      setIsAddDialogOpen(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update invoice",
        variant: "destructive",
      });
    },
  });

  // Delete invoice mutation
  const deleteInvoiceMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/invoices/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete invoice");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
      toast({
        title: "Success",
        description: "Invoice deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete invoice",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InvoiceFormData) => {
    if (editingInvoice) {
      updateInvoiceMutation.mutate(data);
    } else {
      createInvoiceMutation.mutate(data);
    }
  };

  const handleEdit = (invoice: Invoice) => {
    setEditingInvoice(invoice);
    form.reset({
      universityId: invoice.universityId,
      invoiceNumber: invoice.invoiceNumber,
      invoiceDate: invoice.invoiceDate,
      amount: invoice.amount,
      currency: invoice.currency,
      status: invoice.status,
      paymentStatus: invoice.paymentStatus,
      dueDate: invoice.dueDate || "",
      description: invoice.description || "",
    });
    setIsAddDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this invoice?")) {
      deleteInvoiceMutation.mutate(id);
    }
  };

  const handleViewInvoice = (invoice: Invoice) => {
    setSelectedInvoice(invoice);
    setIsViewDialogOpen(true);
  };

  // Export functions
  const handleExportExcel = () => {
    const exportData = invoices.map((invoice) => ({
      ...invoice,
      universityName: universities.find((u) => u.id === invoice.universityId)?.name || 'Unknown',
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Invoices");
    XLSX.writeFile(workbook, "invoices-report.xlsx");
    
    toast({
      title: "Export Successful",
      description: "Invoice data exported to Excel",
    });
  };

  // Filter and group invoices
  const getFilteredInvoices = () => {
    let filtered = [...invoices];
    
    if (searchTerm) {
      filtered = filtered.filter(invoice => 
        invoice.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        universities.find((u) => u.id === invoice.universityId)?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterStatus !== "all") {
      filtered = filtered.filter(invoice => invoice.status === filterStatus);
    }

    if (filterPortal !== "all") {
      filtered = filtered.filter(invoice => {
        const university = universities.find((u) => u.id === invoice.universityId);
        return university?.portal === filterPortal;
      });
    }

    if (filterCurrency !== "all") {
      filtered = filtered.filter(invoice => invoice.currency === filterCurrency);
    }

    return filtered;
  };

  const getInvoicesByStatus = () => {
    const filtered = getFilteredInvoices();
    const grouped: { [key: string]: Invoice[] } = {};
    
    filtered.forEach(invoice => {
      const status = invoice.status || 'pending';
      if (!grouped[status]) {
        grouped[status] = [];
      }
      grouped[status].push(invoice);
    });
    
    return grouped;
  };

  const getInvoicesByPortal = () => {
    const filtered = getFilteredInvoices();
    const grouped: { [key: string]: Invoice[] } = {};
    
    filtered.forEach(invoice => {
      const university = universities.find((u) => u.id === invoice.universityId);
      const portal = university?.portal || 'No Portal';
      if (!grouped[portal]) {
        grouped[portal] = [];
      }
      grouped[portal].push(invoice);
    });
    
    return grouped;
  };

  // Statistics
  const totalInvoices = invoices.length;
  const pendingInvoices = invoices.filter((i) => i.status === 'pending').length;
  const paidInvoices = invoices.filter((i) => i.status === 'paid').length;
  const totalValue = invoices.reduce((sum, i) => sum + (parseFloat(i.amount) || 0), 0);

  if (invoicesLoading || universitiesLoading) {
    return <div>Loading invoices...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">University Invoice Management</h1>
          <p className="text-muted-foreground">
            Track and manage university invoices across all portal systems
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
                setEditingInvoice(null); 
                form.reset({
                  universityId: 0,
                  invoiceNumber: "",
                  invoiceDate: "",
                  amount: "",
                  currency: "GBP",
                  status: "pending",
                  paymentStatus: "unpaid",
                  dueDate: "",
                  description: "",
                });
              }}>
                <Plus className="w-4 h-4 mr-2" />
                Add Invoice
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>
                  {editingInvoice ? "Edit Invoice" : "Add New Invoice"}
                </DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="universityId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>University</FormLabel>
                          <Select onValueChange={(value) => field.onChange(parseInt(value))} value={field.value?.toString() || ""}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select university" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {universities.map((university) => (
                                <SelectItem key={university.id} value={university.id.toString()}>
                                  {university.name}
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
                      name="invoiceNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Invoice Number</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="e.g., INV-2024-001" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="invoiceDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Invoice Date</FormLabel>
                          <FormControl>
                            <Input {...field} type="date" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="amount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Amount</FormLabel>
                          <FormControl>
                            <Input {...field} type="number" step="0.01" placeholder="0.00" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="currency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Currency</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select currency" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="GBP">GBP (£)</SelectItem>
                              <SelectItem value="PKR">PKR (₨)</SelectItem>
                              <SelectItem value="USD">USD ($)</SelectItem>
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
                      name="status"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Status</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select status" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="partially_paid">Partially Paid</SelectItem>
                              <SelectItem value="paid">Paid</SelectItem>
                              <SelectItem value="overdue">Overdue</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="dueDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Due Date (Optional)</FormLabel>
                          <FormControl>
                            <Input {...field} type="date" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description (Optional)</FormLabel>
                        <FormControl>
                          <Textarea {...field} placeholder="Additional notes about this invoice" />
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
                      {editingInvoice ? "Update" : "Create"} Invoice
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search invoices..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="partially_paid">Partially Paid</SelectItem>
            <SelectItem value="paid">Paid</SelectItem>
            <SelectItem value="overdue">Overdue</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterPortal} onValueChange={setFilterPortal}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by Portal" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Portals</SelectItem>
            <SelectItem value="CRIZAC">CRIZAC</SelectItem>
            <SelectItem value="ADVENTUS">ADVENTUS</SelectItem>
            <SelectItem value="DIRECT">DIRECT</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterCurrency} onValueChange={setFilterCurrency}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by Currency" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Currencies</SelectItem>
            <SelectItem value="GBP">GBP (£)</SelectItem>
            <SelectItem value="PKR">PKR (₨)</SelectItem>
            <SelectItem value="USD">USD ($)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-800">Total Invoices</CardTitle>
            <FileText className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-800">{totalInvoices}</div>
            <p className="text-xs text-blue-600">All university invoices</p>
          </CardContent>
        </Card>

        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-yellow-800">Pending</CardTitle>
            <Clock className="h-5 w-5 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-800">{pendingInvoices}</div>
            <p className="text-xs text-yellow-600">Awaiting payment</p>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-green-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">Paid</CardTitle>
            <CheckCircle className="h-5 w-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-800">{paidInvoices}</div>
            <p className="text-xs text-green-600">Successfully paid</p>
          </CardContent>
        </Card>

        <Card className="border-purple-200 bg-purple-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-800">Total Value</CardTitle>
            <TrendingUp className="h-5 w-5 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-800">£{totalValue.toFixed(2)}</div>
            <p className="text-xs text-purple-600">Combined invoice value</p>
          </CardContent>
        </Card>
      </div>

      {/* Invoice Organization */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="w-5 h-5 mr-2" />
            Invoice Organization
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Status Overview ({getFilteredInvoices().length})</TabsTrigger>
              <TabsTrigger value="portals">By Portal</TabsTrigger>
              <TabsTrigger value="timeline">Timeline View</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-6">
              <div className="space-y-6">
                {Object.entries(getInvoicesByStatus()).map(([status, invoices]) => (
                  <div key={status} className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold flex items-center">
                        {(() => {
                          const config = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG];
                          const Icon = config?.icon || FileText;
                          return <Icon className="w-5 h-5 mr-2" />;
                        })()}
                        {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')} Invoices
                      </h3>
                      <Badge variant="outline">
                        {invoices.length} {invoices.length === 1 ? 'invoice' : 'invoices'}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {invoices.map((invoice) => {
                        const config = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.pending;
                        const university = universities.find((u) => u.id === invoice.universityId);
                        const portalInfo = university?.portal ? PORTAL_INFO[university.portal as keyof typeof PORTAL_INFO] : null;
                        
                        return (
                          <Card key={invoice.id} className={`${config.color} hover:shadow-md transition-shadow`}>
                            <CardContent className="p-4">
                              <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center">
                                  <FileText className="w-5 h-5 text-current mt-1 mr-2" />
                                  {portalInfo && (
                                    <span className="text-xs">{portalInfo.icon}</span>
                                  )}
                                </div>
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                                      <MoreHorizontal className="w-3 h-3" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => handleViewInvoice(invoice)}>
                                      <Eye className="w-4 h-4 mr-2" />
                                      View Invoice
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleEdit(invoice)}>
                                      <Edit className="w-4 h-4 mr-2" />
                                      Edit
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleDelete(invoice.id)}>
                                      <Trash2 className="w-4 h-4 mr-2" />
                                      Delete
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </div>
                              
                              <h3 className="font-semibold text-sm mb-2">
                                {invoice.invoiceNumber}
                              </h3>
                              
                              <div className="space-y-2 text-xs">
                                <div className="flex items-center">
                                  <GraduationCap className="w-3 h-3 mr-1" />
                                  <span className="truncate">{university?.name || 'Unknown University'}</span>
                                </div>
                                <div className="flex items-center">
                                  <Calendar className="w-3 h-3 mr-1" />
                                  <span>{formatDate(invoice.invoiceDate)}</span>
                                </div>
                                <div className="flex items-center">
                                  <DollarSign className="w-3 h-3 mr-1" />
                                  <span>{formatCurrency(invoice.amount, invoice.currency)}</span>
                                </div>
                                {invoice.dueDate && (
                                  <div className="flex items-center">
                                    <Clock className="w-3 h-3 mr-1" />
                                    <span>Due: {formatDate(invoice.dueDate)}</span>
                                  </div>
                                )}
                              </div>
                              
                              <div className="mt-3 flex justify-between items-center">
                                <Badge className={config.badgeColor}>
                                  {status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
                                </Badge>
                                {university?.portal && (
                                  <Badge variant="outline" className="text-xs">
                                    {university.portal}
                                  </Badge>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="portals" className="mt-6">
              <div className="space-y-6">
                {Object.entries(getInvoicesByPortal()).map(([portal, invoices]) => {
                  const portalInfo = PORTAL_INFO[portal as keyof typeof PORTAL_INFO];
                  
                  return (
                    <div key={portal} className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold flex items-center">
                          {portalInfo ? (
                            <>
                              <span className="mr-2">{portalInfo.icon}</span>
                              <span className={portalInfo.textColor}>{portal} Portal</span>
                            </>
                          ) : (
                            <>
                              <FileText className="w-5 h-5 mr-2" />
                              {portal}
                            </>
                          )}
                        </h3>
                        <Badge variant="outline">
                          {invoices.length} {invoices.length === 1 ? 'invoice' : 'invoices'}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {invoices.map((invoice) => {
                          const university = universities.find((u) => u.id === invoice.universityId);
                          const config = STATUS_CONFIG[invoice.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.pending;
                          
                          return (
                            <Card key={invoice.id} className={`${portalInfo?.color || 'border-gray-200'} hover:shadow-md transition-shadow`}>
                              <CardContent className="p-4">
                                <div className="flex items-start justify-between mb-3">
                                  <FileText className="w-5 h-5 text-current mt-1" />
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleViewInvoice(invoice)}
                                    className="h-6 w-6 p-0"
                                  >
                                    <Eye className="w-3 h-3" />
                                  </Button>
                                </div>
                                
                                <h3 className="font-semibold text-sm mb-2">
                                  {invoice.invoiceNumber}
                                </h3>
                                
                                <div className="space-y-2 text-xs">
                                  <div className="flex items-center">
                                    <GraduationCap className="w-3 h-3 mr-1" />
                                    <span className="truncate">{university?.name || 'Unknown'}</span>
                                  </div>
                                  <div className="flex items-center">
                                    <DollarSign className="w-3 h-3 mr-1" />
                                    <span>{formatCurrency(invoice.amount, invoice.currency)}</span>
                                  </div>
                                  <div className="flex items-center">
                                    <Calendar className="w-3 h-3 mr-1" />
                                    <span>{formatDate(invoice.invoiceDate)}</span>
                                  </div>
                                </div>
                                
                                <div className="mt-3">
                                  <Badge className={config.badgeColor}>
                                    {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1).replace('_', ' ')}
                                  </Badge>
                                </div>
                              </CardContent>
                            </Card>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="timeline" className="mt-6">
              <div className="space-y-4">
                {getFilteredInvoices()
                  .sort((a, b) => new Date(b.invoiceDate).getTime() - new Date(a.invoiceDate).getTime())
                  .map((invoice) => {
                    const university = universities.find((u) => u.id === invoice.universityId);
                    const config = STATUS_CONFIG[invoice.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.pending;
                    const portalInfo = university?.portal ? PORTAL_INFO[university.portal as keyof typeof PORTAL_INFO] : null;
                    
                    return (
                      <Card key={invoice.id} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-4">
                              <div className={`p-2 rounded-full ${config.color}`}>
                                <FileText className="w-4 h-4" />
                              </div>
                              <div>
                                <h3 className="font-semibold">{invoice.invoiceNumber}</h3>
                                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                                  <span>{university?.name}</span>
                                  {portalInfo && (
                                    <>
                                      <span>•</span>
                                      <span className="flex items-center">
                                        {portalInfo.icon} {university?.portal}
                                      </span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center space-x-4">
                              <div className="text-right">
                                <div className="font-semibold">{formatCurrency(invoice.amount, invoice.currency)}</div>
                                <div className="text-sm text-muted-foreground">{formatDate(invoice.invoiceDate)}</div>
                              </div>
                              <Badge className={config.badgeColor}>
                                {invoice.status.charAt(0).toUpperCase() + invoice.status.slice(1).replace('_', ' ')}
                              </Badge>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleViewInvoice(invoice)}
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Invoice View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Invoice {selectedInvoice?.invoiceNumber}</span>
              <div className="flex space-x-2">
                <Button variant="outline" size="sm">
                  <Camera className="w-4 h-4 mr-2" />
                  Download
                </Button>
                <Button variant="outline" size="sm">
                  <Printer className="w-4 h-4 mr-2" />
                  Print
                </Button>
              </div>
            </DialogTitle>
          </DialogHeader>
          
          <div ref={modalContentRef} className="bg-white p-6 rounded-lg shadow-lg">
            {selectedInvoice && (
              <div className="space-y-6">
                <div className="text-center border-b pb-4">
                  <h2 className="text-2xl font-bold text-gray-800">University Invoice</h2>
                  <p className="text-gray-600">Invoice #: {selectedInvoice.invoiceNumber}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm font-medium text-gray-600">University</Label>
                      <p className="text-lg font-semibold">
                        {universities.find((u) => u.id === selectedInvoice.universityId)?.name || 'Unknown'}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Invoice Date</Label>
                      <p className="text-lg font-semibold">{formatDate(selectedInvoice.invoiceDate)}</p>
                    </div>
                    {selectedInvoice.dueDate && (
                      <div>
                        <Label className="text-sm font-medium text-gray-600">Due Date</Label>
                        <p className="text-lg font-semibold">{formatDate(selectedInvoice.dueDate)}</p>
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Amount</Label>
                      <p className="text-3xl font-bold text-green-600">
                        {formatCurrency(selectedInvoice.amount, selectedInvoice.currency)}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Status</Label>
                      <div className="mt-1">
                        <Badge className={STATUS_CONFIG[selectedInvoice.status as keyof typeof STATUS_CONFIG]?.badgeColor || 'bg-gray-500 text-white'}>
                          {selectedInvoice.status.charAt(0).toUpperCase() + selectedInvoice.status.slice(1).replace('_', ' ')}
                        </Badge>
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Payment Status</Label>
                      <p className="text-lg font-semibold">{selectedInvoice.paymentStatus}</p>
                    </div>
                  </div>
                </div>
                
                {selectedInvoice.description && (
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Description</Label>
                    <p className="text-gray-800 mt-1">{selectedInvoice.description}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}