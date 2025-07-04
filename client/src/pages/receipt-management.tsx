import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import * as XLSX from 'xlsx';
import html2canvas from 'html2canvas';
import { 
  Search, 
  Filter, 
  MoreHorizontal,
  Download,
  Eye,
  FileText,
  Building2,
  Calendar,
  DollarSign,
  Camera,
  Printer,
  Upload,
  CreditCard,
  Receipt,
  Banknote,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle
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
  DialogTitle
} from "@/components/ui/dialog";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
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
    bgColor: 'bg-yellow-50',
    badgeColor: 'bg-yellow-500 text-white'
  },
  'processed': {
    icon: CheckCircle,
    color: 'bg-green-100 text-green-800 border-green-200',
    bgColor: 'bg-green-50',
    badgeColor: 'bg-green-500 text-white'
  },
  'failed': {
    icon: XCircle,
    color: 'bg-red-100 text-red-800 border-red-200',
    bgColor: 'bg-red-50',
    badgeColor: 'bg-red-500 text-white'
  },
  'review': {
    icon: AlertCircle,
    color: 'bg-blue-100 text-blue-800 border-blue-200',
    bgColor: 'bg-blue-50',
    badgeColor: 'bg-blue-500 text-white'
  }
};

export default function ReceiptManagement() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterBank, setFilterBank] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [activeTab, setActiveTab] = useState("overview");
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState<any>(null);
  const modalContentRef = useRef<HTMLDivElement>(null);

  // Fetch data
  const { data: commissionPayments = [], isLoading: paymentsLoading } = useQuery({
    queryKey: ["/api/commission-payments"],
  });

  const { data: banks = [] } = useQuery({
    queryKey: ["/api/banks"],
  });

  const { data: universities = [] } = useQuery({
    queryKey: ["/api/universities"],
  });

  const { data: vendors = [] } = useQuery({
    queryKey: ["/api/vendors"],
  });

  // Export functions
  const handleExportExcel = () => {
    const exportData = commissionPayments.map((payment: any) => ({
      ...payment,
      bankName: banks.find((b: any) => b.id === payment.bankId)?.name || 'Unknown',
      universityName: payment.universityId ? universities.find((u: any) => u.id === payment.universityId)?.name || 'Unknown' : 'N/A',
      vendorName: payment.vendorId ? vendors.find((v: any) => v.id === payment.vendorId)?.name || 'Unknown' : 'N/A',
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Commission Payments");
    XLSX.writeFile(workbook, "commission-payments-receipts.xlsx");
    
    toast({
      title: "Export Successful",
      description: "Receipt data exported to Excel",
    });
  };

  const handleViewReceipt = (payment: any) => {
    setSelectedReceipt(payment);
    setIsViewDialogOpen(true);
  };

  const handleDownloadReceipt = async () => {
    if (!modalContentRef.current) return;

    try {
      const canvas = await html2canvas(modalContentRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
        logging: false,
      });

      const link = document.createElement('a');
      link.download = `receipt-${selectedReceipt?.id || 'unknown'}.png`;
      link.href = canvas.toDataURL();
      link.click();
      
      toast({
        title: "Download Successful",
        description: "Receipt downloaded as image",
      });
    } catch (error) {
      toast({
        title: "Download Failed",
        description: "Unable to download receipt",
        variant: "destructive",
      });
    }
  };

  const handlePrintReceipt = () => {
    if (!selectedReceipt) return;
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Receipt - ${selectedReceipt.id}</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .receipt { max-width: 600px; margin: 0 auto; }
              .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; }
              .details { margin: 20px 0; }
              .row { display: flex; justify-content: space-between; margin: 10px 0; }
              .label { font-weight: bold; }
            </style>
          </head>
          <body>
            <div class="receipt">
              <div class="header">
                <h1>Commission Payment Receipt</h1>
                <p>Receipt ID: ${selectedReceipt.id}</p>
              </div>
              <div class="details">
                <div class="row">
                  <span class="label">Date:</span>
                  <span>${formatDate(selectedReceipt.paymentDate)}</span>
                </div>
                <div class="row">
                  <span class="label">Amount (GBP):</span>
                  <span>${formatCurrency(selectedReceipt.gbpAmount, 'GBP')}</span>
                </div>
                <div class="row">
                  <span class="label">Amount (PKR):</span>
                  <span>${formatCurrency(selectedReceipt.pkrAmount, 'PKR')}</span>
                </div>
                <div class="row">
                  <span class="label">Exchange Rate:</span>
                  <span>${selectedReceipt.exchangeRate}</span>
                </div>
              </div>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.print();
    }
  };

  // Filter and group receipts
  const getFilteredReceipts = () => {
    let filtered = [...commissionPayments];
    
    if (searchTerm) {
      filtered = filtered.filter(payment => 
        payment.id?.toString().includes(searchTerm) ||
        banks.find((b: any) => b.id === payment.bankId)?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        universities.find((u: any) => u.id === payment.universityId)?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        vendors.find((v: any) => v.id === payment.vendorId)?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterBank !== "all") {
      filtered = filtered.filter(payment => payment.bankId?.toString() === filterBank);
    }

    if (filterType !== "all") {
      if (filterType === "university") {
        filtered = filtered.filter(payment => payment.universityId);
      } else if (filterType === "vendor") {
        filtered = filtered.filter(payment => payment.vendorId);
      }
    }

    if (filterStatus !== "all") {
      filtered = filtered.filter(payment => payment.status === filterStatus);
    }

    return filtered;
  };

  const getReceiptsByStatus = () => {
    const filtered = getFilteredReceipts();
    const grouped: { [key: string]: any[] } = {};
    
    filtered.forEach(payment => {
      const status = payment.status || 'pending';
      if (!grouped[status]) {
        grouped[status] = [];
      }
      grouped[status].push(payment);
    });
    
    return grouped;
  };

  // Statistics
  const totalReceipts = commissionPayments.length;
  const pendingReceipts = commissionPayments.filter((p: any) => p.status === 'pending').length;
  const processedReceipts = commissionPayments.filter((p: any) => p.status === 'processed').length;
  const totalAmount = commissionPayments.reduce((sum: number, p: any) => sum + (parseFloat(p.gbpAmount) || 0), 0);

  if (paymentsLoading) {
    return <div>Loading receipts...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Digital Receipt Management</h1>
          <p className="text-muted-foreground">
            Track and manage commission payment receipts with advanced filtering
          </p>
        </div>
        <div className="flex space-x-2">
          <Button onClick={handleExportExcel} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export Excel
          </Button>
          <Button>
            <Upload className="w-4 h-4 mr-2" />
            Upload Receipt
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search receipts..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterBank} onValueChange={setFilterBank}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by Bank" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Banks</SelectItem>
            {banks.map((bank: any) => (
              <SelectItem key={bank.id} value={bank.id.toString()}>
                {bank.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="university">University Payments</SelectItem>
            <SelectItem value="vendor">Vendor Payments</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="processed">Processed</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
            <SelectItem value="review">Under Review</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-800">Total Receipts</CardTitle>
            <Receipt className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-800">{totalReceipts}</div>
            <p className="text-xs text-blue-600">All payment receipts</p>
          </CardContent>
        </Card>

        <Card className="border-yellow-200 bg-yellow-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-yellow-800">Pending</CardTitle>
            <Clock className="h-5 w-5 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-800">{pendingReceipts}</div>
            <p className="text-xs text-yellow-600">Awaiting processing</p>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-green-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">Processed</CardTitle>
            <CheckCircle className="h-5 w-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-800">{processedReceipts}</div>
            <p className="text-xs text-green-600">Successfully processed</p>
          </CardContent>
        </Card>

        <Card className="border-purple-200 bg-purple-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-800">Total Value</CardTitle>
            <Banknote className="h-5 w-5 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-800">£{totalAmount.toFixed(2)}</div>
            <p className="text-xs text-purple-600">Total commission value</p>
          </CardContent>
        </Card>
      </div>

      {/* Receipts organized by Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="w-5 h-5 mr-2" />
            Receipt Status Overview
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview ({getFilteredReceipts().length})</TabsTrigger>
              <TabsTrigger value="pending">Pending ({(getReceiptsByStatus().pending || []).length})</TabsTrigger>
              <TabsTrigger value="processed">Processed ({(getReceiptsByStatus().processed || []).length})</TabsTrigger>
              <TabsTrigger value="review">Review ({(getReceiptsByStatus().review || []).length})</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-6">
              <div className="space-y-6">
                {Object.entries(getReceiptsByStatus()).map(([status, receipts]) => (
                  <div key={status} className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold flex items-center">
                        {(() => {
                          const config = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG];
                          const Icon = config?.icon || Receipt;
                          return <Icon className="w-5 h-5 mr-2" />;
                        })()}
                        {status.charAt(0).toUpperCase() + status.slice(1)} Receipts
                      </h3>
                      <Badge variant="outline">
                        {receipts.length} {receipts.length === 1 ? 'receipt' : 'receipts'}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {receipts.map((receipt: any) => {
                        const config = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.pending;
                        const bankInfo = banks.find((b: any) => b.id === receipt.bankId);
                        const universityInfo = universities.find((u: any) => u.id === receipt.universityId);
                        const vendorInfo = vendors.find((v: any) => v.id === receipt.vendorId);
                        
                        return (
                          <Card key={receipt.id} className={`${config.color} hover:shadow-md transition-shadow`}>
                            <CardContent className="p-4">
                              <div className="flex items-start justify-between mb-3">
                                <Receipt className="w-5 h-5 text-current mt-1" />
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                                      <MoreHorizontal className="w-3 h-3" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => handleViewReceipt(receipt)}>
                                      <Eye className="w-4 h-4 mr-2" />
                                      View Receipt
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleViewReceipt(receipt)}>
                                      <Download className="w-4 h-4 mr-2" />
                                      Download
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleViewReceipt(receipt)}>
                                      <Printer className="w-4 h-4 mr-2" />
                                      Print
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </div>
                              
                              <h3 className="font-semibold text-sm mb-2">
                                Receipt #{receipt.id}
                              </h3>
                              
                              <div className="space-y-2 text-xs">
                                <div className="flex items-center">
                                  <Calendar className="w-3 h-3 mr-1" />
                                  <span>{formatDate(receipt.paymentDate)}</span>
                                </div>
                                <div className="flex items-center">
                                  <DollarSign className="w-3 h-3 mr-1" />
                                  <span>{formatCurrency(receipt.gbpAmount, 'GBP')}</span>
                                </div>
                                <div className="flex items-center">
                                  <Building2 className="w-3 h-3 mr-1" />
                                  <span>{bankInfo?.name || 'Unknown Bank'}</span>
                                </div>
                                {universityInfo && (
                                  <div className="flex items-center">
                                    <span className="w-3 h-3 mr-1">🎓</span>
                                    <span className="truncate">{universityInfo.name}</span>
                                  </div>
                                )}
                                {vendorInfo && (
                                  <div className="flex items-center">
                                    <span className="w-3 h-3 mr-1">🏢</span>
                                    <span className="truncate">{vendorInfo.name}</span>
                                  </div>
                                )}
                              </div>
                              
                              <div className="mt-3">
                                <Badge className={config.badgeColor}>
                                  {status.charAt(0).toUpperCase() + status.slice(1)}
                                </Badge>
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

            {/* Individual status tabs */}
            {Object.keys(STATUS_CONFIG).map(status => (
              <TabsContent key={status} value={status} className="mt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(getReceiptsByStatus()[status] || []).map((receipt: any) => {
                    const config = STATUS_CONFIG[status as keyof typeof STATUS_CONFIG];
                    const bankInfo = banks.find((b: any) => b.id === receipt.bankId);
                    const universityInfo = universities.find((u: any) => u.id === receipt.universityId);
                    const vendorInfo = vendors.find((v: any) => v.id === receipt.vendorId);
                    
                    return (
                      <Card key={receipt.id} className={`${config.color} hover:shadow-md transition-shadow`}>
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between mb-3">
                            <Receipt className="w-5 h-5 text-current mt-1" />
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleViewReceipt(receipt)}
                              className="h-6 w-6 p-0"
                            >
                              <Eye className="w-3 h-3" />
                            </Button>
                          </div>
                          
                          <h3 className="font-semibold text-sm mb-2">
                            Receipt #{receipt.id}
                          </h3>
                          
                          <div className="space-y-2 text-xs">
                            <div className="flex items-center">
                              <Calendar className="w-3 h-3 mr-1" />
                              <span>{formatDate(receipt.paymentDate)}</span>
                            </div>
                            <div className="flex items-center">
                              <DollarSign className="w-3 h-3 mr-1" />
                              <span>{formatCurrency(receipt.gbpAmount, 'GBP')}</span>
                            </div>
                            <div className="flex items-center">
                              <Building2 className="w-3 h-3 mr-1" />
                              <span>{bankInfo?.name || 'Unknown Bank'}</span>
                            </div>
                            {universityInfo && (
                              <div className="flex items-center">
                                <span className="w-3 h-3 mr-1">🎓</span>
                                <span className="truncate">{universityInfo.name}</span>
                              </div>
                            )}
                            {vendorInfo && (
                              <div className="flex items-center">
                                <span className="w-3 h-3 mr-1">🏢</span>
                                <span className="truncate">{vendorInfo.name}</span>
                              </div>
                            )}
                          </div>
                          
                          <div className="mt-3">
                            <Badge className={config.badgeColor}>
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
                
                {(!getReceiptsByStatus()[status] || getReceiptsByStatus()[status].length === 0) && (
                  <div className="text-center py-8">
                    <Receipt className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-semibold text-muted-foreground mb-2">
                      No {status} receipts found
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      No receipts with {status} status match your current filters
                    </p>
                  </div>
                )}
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      {/* Receipt View Dialog */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>Receipt #{selectedReceipt?.id}</span>
              <div className="flex space-x-2">
                <Button onClick={handleDownloadReceipt} variant="outline" size="sm">
                  <Camera className="w-4 h-4 mr-2" />
                  Download
                </Button>
                <Button onClick={handlePrintReceipt} variant="outline" size="sm">
                  <Printer className="w-4 h-4 mr-2" />
                  Print
                </Button>
              </div>
            </DialogTitle>
          </DialogHeader>
          
          <div ref={modalContentRef} className="bg-white p-6 rounded-lg shadow-lg">
            {selectedReceipt && (
              <div className="space-y-6">
                <div className="text-center border-b pb-4">
                  <h2 className="text-2xl font-bold text-gray-800">Commission Payment Receipt</h2>
                  <p className="text-gray-600">Receipt ID: {selectedReceipt.id}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Payment Date</Label>
                      <p className="text-lg font-semibold">{formatDate(selectedReceipt.paymentDate)}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Bank</Label>
                      <p className="text-lg font-semibold">
                        {banks.find((b: any) => b.id === selectedReceipt.bankId)?.name || 'Unknown'}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Exchange Rate</Label>
                      <p className="text-lg font-semibold">{selectedReceipt.exchangeRate}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Amount (GBP)</Label>
                      <p className="text-2xl font-bold text-green-600">
                        {formatCurrency(selectedReceipt.gbpAmount, 'GBP')}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Amount (PKR)</Label>
                      <p className="text-2xl font-bold text-blue-600">
                        {formatCurrency(selectedReceipt.pkrAmount, 'PKR')}
                      </p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-gray-600">Tax Deducted</Label>
                      <p className="text-lg font-semibold text-red-600">
                        {formatCurrency(selectedReceipt.taxDeducted, 'PKR')}
                      </p>
                    </div>
                  </div>
                </div>
                
                {selectedReceipt.universityId && (
                  <div>
                    <Label className="text-sm font-medium text-gray-600">University</Label>
                    <p className="text-lg font-semibold">
                      {universities.find((u: any) => u.id === selectedReceipt.universityId)?.name || 'Unknown'}
                    </p>
                  </div>
                )}
                
                {selectedReceipt.vendorId && (
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Vendor</Label>
                    <p className="text-lg font-semibold">
                      {vendors.find((v: any) => v.id === selectedReceipt.vendorId)?.name || 'Unknown'}
                    </p>
                  </div>
                )}
                
                {selectedReceipt.remarks && (
                  <div>
                    <Label className="text-sm font-medium text-gray-600">Remarks</Label>
                    <p className="text-gray-800">{selectedReceipt.remarks}</p>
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