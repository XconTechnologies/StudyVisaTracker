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
  CreditCard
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

export default function ReceiptManagement() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterBank, setFilterBank] = useState("all");
  const [filterType, setFilterType] = useState("all");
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
      receivedDate: formatDate(payment.receivedDate),
    }));
    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Receipts");
    XLSX.writeFile(workbook, "receipts-report.xlsx");
    
    toast({
      title: "Export Successful",
      description: "Receipts data exported to Excel",
    });
  };

  const handleExportJPG = async () => {
    if (!modalContentRef.current || !selectedReceipt) return;
    
    try {
      const canvas = await html2canvas(modalContentRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
        useCORS: true,
      });
      
      const link = document.createElement('a');
      link.download = `receipt-${selectedReceipt.id}-details.jpg`;
      link.href = canvas.toDataURL('image/jpeg', 0.8);
      link.click();
      
      toast({
        title: "Export Successful",
        description: "Receipt details exported as JPG",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Could not export receipt details",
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
            <title>Receipt Details - ${selectedReceipt?.id || 'Unknown'}</title>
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
        description: "Receipt details sent to printer",
      });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>;
      case 'processed':
        return <Badge className="bg-blue-100 text-blue-800">Processed</Badge>;
      case 'completed':
        return <Badge className="bg-green-100 text-green-800">Completed</Badge>;
      case 'failed':
        return <Badge className="bg-red-100 text-red-800">Failed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getPaymentType = (payment: any) => {
    if (payment.universityId && payment.branchId) return "Branch Payment";
    if (payment.universityId && !payment.branchId) return "University Payment";
    if (payment.vendorId) return "Vendor Payment";
    return "Other Payment";
  };

  // Filter receipts
  const filteredReceipts = commissionPayments.filter((payment: any) => {
    const bank = banks.find((b: any) => b.id === payment.bankId);
    const university = payment.universityId ? universities.find((u: any) => u.id === payment.universityId) : null;
    const vendor = payment.vendorId ? vendors.find((v: any) => v.id === payment.vendorId) : null;
    
    const matchesSearch = payment.totalAmountPKR?.toString().includes(searchTerm) ||
                         payment.totalAmountGBP?.toString().includes(searchTerm) ||
                         bank?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         university?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         vendor?.name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesBank = filterBank === "all" || payment.bankId.toString() === filterBank;
    const matchesType = filterType === "all" || getPaymentType(payment).toLowerCase().includes(filterType.toLowerCase());
    
    return matchesSearch && matchesBank && matchesType;
  });

  if (paymentsLoading) {
    return <div>Loading receipts...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Receipt Management</h1>
          <p className="text-muted-foreground">
            View and manage payment receipts and transaction records
          </p>
        </div>
        <div className="flex space-x-2">
          <Button onClick={handleExportExcel} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export Excel
          </Button>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex space-x-4">
        <div className="flex-1">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search receipts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>
        <Select value={filterBank} onValueChange={setFilterBank}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by bank" />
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
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="branch">Branch Payment</SelectItem>
            <SelectItem value="university">University Payment</SelectItem>
            <SelectItem value="vendor">Vendor Payment</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Receipts</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{commissionPayments.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">With Receipt URL</CardTitle>
            <Upload className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {commissionPayments.filter((p: any) => p.receiptUrl).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Amount (GBP)</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(
                commissionPayments.reduce((sum: number, p: any) => 
                  sum + parseFloat(p.totalAmountGBP || '0'), 0
                ), 
                'GBP'
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Amount (PKR)</CardTitle>
            <CreditCard className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(
                commissionPayments.reduce((sum: number, p: any) => 
                  sum + parseFloat(p.totalAmountPKR || '0'), 0
                ), 
                'PKR'
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Receipts Table */}
      <Card>
        <CardHeader>
          <CardTitle>Receipts ({filteredReceipts.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Payment ID</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Bank</TableHead>
                  <TableHead>Amount (GBP)</TableHead>
                  <TableHead>Amount (PKR)</TableHead>
                  <TableHead>Received Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Receipt</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredReceipts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8">
                      No receipts found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredReceipts.map((payment: any) => {
                    const bank = banks.find((b: any) => b.id === payment.bankId);
                    return (
                      <TableRow key={payment.id}>
                        <TableCell className="font-medium">#{payment.id}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{getPaymentType(payment)}</Badge>
                        </TableCell>
                        <TableCell>{bank?.name || 'Unknown Bank'}</TableCell>
                        <TableCell>{formatCurrency(payment.totalAmountGBP, 'GBP')}</TableCell>
                        <TableCell>{formatCurrency(payment.totalAmountPKR, 'PKR')}</TableCell>
                        <TableCell>{formatDate(payment.receivedDate)}</TableCell>
                        <TableCell>{getStatusBadge(payment.status)}</TableCell>
                        <TableCell>
                          {payment.receiptUrl ? (
                            <Badge className="bg-green-100 text-green-800">Available</Badge>
                          ) : (
                            <Badge className="bg-red-100 text-red-800">Not Available</Badge>
                          )}
                        </TableCell>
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
                                  setSelectedReceipt(payment);
                                  setIsViewDialogOpen(true);
                                }}
                              >
                                <Eye className="mr-2 h-4 w-4" />
                                View Details
                              </DropdownMenuItem>
                              {payment.receiptUrl && (
                                <DropdownMenuItem 
                                  onClick={() => window.open(payment.receiptUrl, '_blank')}
                                >
                                  <Upload className="mr-2 h-4 w-4" />
                                  View Receipt
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Receipt Details Modal */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="flex flex-row items-center justify-between">
            <DialogTitle className="text-xl font-semibold">Receipt Details</DialogTitle>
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
          {selectedReceipt && (
            <div ref={modalContentRef} className="space-y-6">
              {/* Payment Information */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <FileText className="w-5 h-5 mr-2" />
                  Payment Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-600">Payment ID</Label>
                    <p className="text-sm font-medium mt-1">#{selectedReceipt.id}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Payment Type</Label>
                    <p className="text-sm font-medium mt-1">{getPaymentType(selectedReceipt)}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Bank</Label>
                    <p className="text-sm font-medium mt-1">
                      {banks.find((b: any) => b.id === selectedReceipt.bankId)?.name || 'Unknown Bank'}
                    </p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Status</Label>
                    <div className="mt-1">{getStatusBadge(selectedReceipt.status)}</div>
                  </div>
                </div>
              </div>

              {/* Financial Information */}
              <div className="bg-blue-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <DollarSign className="w-5 h-5 mr-2" />
                  Financial Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-600">Amount (GBP)</Label>
                    <p className="text-sm font-medium mt-1">{formatCurrency(selectedReceipt.totalAmountGBP, 'GBP')}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Amount (PKR)</Label>
                    <p className="text-sm font-medium mt-1">{formatCurrency(selectedReceipt.totalAmountPKR, 'PKR')}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Exchange Rate</Label>
                    <p className="text-sm font-medium mt-1">{selectedReceipt.exchangeRate || '-'}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Tax Rate (%)</Label>
                    <p className="text-sm font-medium mt-1">{selectedReceipt.taxRate ? `${selectedReceipt.taxRate}%` : '-'}</p>
                  </div>
                </div>
              </div>

              {/* Transaction Details */}
              <div className="bg-green-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <Calendar className="w-5 h-5 mr-2" />
                  Transaction Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-600">Received Date</Label>
                    <p className="text-sm font-medium mt-1">{formatDate(selectedReceipt.receivedDate)}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Created Date</Label>
                    <p className="text-sm font-medium mt-1">{formatDate(selectedReceipt.createdAt)}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Receipt URL</Label>
                    <p className="text-sm font-medium mt-1">
                      {selectedReceipt.receiptUrl ? (
                        <a 
                          href={selectedReceipt.receiptUrl} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline"
                        >
                          View Receipt
                        </a>
                      ) : (
                        'Not Available'
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Related Information */}
              {(selectedReceipt.universityId || selectedReceipt.vendorId) && (
                <div className="bg-purple-50 p-6 rounded-lg">
                  <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <Building2 className="w-5 h-5 mr-2" />
                    Related Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedReceipt.universityId && (
                      <div>
                        <Label className="text-gray-600">University</Label>
                        <p className="text-sm font-medium mt-1">
                          {universities.find((u: any) => u.id === selectedReceipt.universityId)?.name || 'Unknown University'}
                        </p>
                      </div>
                    )}
                    {selectedReceipt.vendorId && (
                      <div>
                        <Label className="text-gray-600">Vendor</Label>
                        <p className="text-sm font-medium mt-1">
                          {vendors.find((v: any) => v.id === selectedReceipt.vendorId)?.name || 'Unknown Vendor'}
                        </p>
                      </div>
                    )}
                    {selectedReceipt.branchId && (
                      <div>
                        <Label className="text-gray-600">Branch ID</Label>
                        <p className="text-sm font-medium mt-1">#{selectedReceipt.branchId}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Remarks */}
              {selectedReceipt.remarks && (
                <div className="bg-yellow-50 p-6 rounded-lg">
                  <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <FileText className="w-5 h-5 mr-2" />
                    Remarks
                  </h3>
                  <p className="text-sm p-4 bg-white rounded border border-yellow-200">
                    {selectedReceipt.remarks}
                  </p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}