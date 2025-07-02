import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Search, 
  Filter, 
  Download, 
  FileText, 
  TrendingUp,
  Users,
  Building2,
  Landmark,
  Calendar,
  DollarSign
} from "lucide-react";

export default function Reports() {
  const [searchTerm, setSearchTerm] = useState("");
  const [universityFilter, setUniversityFilter] = useState("all");
  const [bankFilter, setBankFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("payments");

  // Fetch data
  const { data: payments = [], isLoading: paymentsLoading } = useQuery({
    queryKey: ["/api/commission-payments"],
  });

  const { data: invoices = [], isLoading: invoicesLoading } = useQuery({
    queryKey: ["/api/invoices"],
  });

  const { data: universities = [] } = useQuery({
    queryKey: ["/api/universities"],
  });

  const { data: banks = [] } = useQuery({
    queryKey: ["/api/banks"],
  });

  const { data: students = [] } = useQuery({
    queryKey: ["/api/students"],
  });

  const { data: stats } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  const formatCurrency = (amount: string | number, currency: "GBP" | "PKR") => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    const symbol = currency === "GBP" ? "£" : "₨";
    return `${symbol}${num.toLocaleString()}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  // Calculate analytics
  const totalCommissionGBP = payments.reduce((sum: number, payment: any) => 
    sum + parseFloat(payment.totalAmountGBP || 0), 0
  );

  const totalCommissionPKR = payments.reduce((sum: number, payment: any) => 
    sum + parseFloat(payment.netAmountPKR || 0), 0
  );

  const totalTaxDeducted = payments.reduce((sum: number, payment: any) => 
    sum + parseFloat(payment.taxAmountPKR || 0), 0
  );

  const averageExchangeRate = payments.length > 0 
    ? payments.reduce((sum: number, payment: any) => sum + parseFloat(payment.exchangeRate || 0), 0) / payments.length 
    : 0;

  // Group payments by university
  const paymentsByUniversity = payments.reduce((acc: any, payment: any) => {
    const university = universities.find((u: any) => u.id === payment.universityId);
    const universityName = university?.name || 'Unknown';
    
    if (!acc[universityName]) {
      acc[universityName] = {
        totalGBP: 0,
        totalPKR: 0,
        count: 0,
        university: university
      };
    }
    
    acc[universityName].totalGBP += parseFloat(payment.totalAmountGBP || 0);
    acc[universityName].totalPKR += parseFloat(payment.netAmountPKR || 0);
    acc[universityName].count += 1;
    
    return acc;
  }, {});

  // Group payments by bank
  const paymentsByBank = payments.reduce((acc: any, payment: any) => {
    const bank = banks.find((b: any) => b.id === payment.bankId);
    const bankName = bank?.name || 'Unknown';
    
    if (!acc[bankName]) {
      acc[bankName] = {
        totalGBP: 0,
        totalPKR: 0,
        count: 0,
        bank: bank
      };
    }
    
    acc[bankName].totalGBP += parseFloat(payment.totalAmountGBP || 0);
    acc[bankName].totalPKR += parseFloat(payment.netAmountPKR || 0);
    acc[bankName].count += 1;
    
    return acc;
  }, {});

  // Filter payments based on criteria
  const filteredPayments = payments.filter((payment: any) => {
    const university = universities.find((u: any) => u.id === payment.universityId);
    const bank = banks.find((b: any) => b.id === payment.bankId);
    
    const matchesSearch = !searchTerm || 
      university?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bank?.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesUniversity = universityFilter === "all" || payment.universityId.toString() === universityFilter;
    const matchesBank = bankFilter === "all" || payment.bankId.toString() === bankFilter;
    
    return matchesSearch && matchesUniversity && matchesBank;
  });

  // Filter invoices
  const filteredInvoices = invoices.filter((invoice: any) => {
    const university = universities.find((u: any) => u.id === invoice.universityId);
    
    const matchesSearch = !searchTerm || 
      university?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.invoiceNumber?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesUniversity = universityFilter === "all" || invoice.universityId.toString() === universityFilter;
    
    return matchesSearch && matchesUniversity;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <Badge className="bg-green-100 text-green-800">Paid</Badge>;
      case "partially_paid":
        return <Badge className="bg-yellow-100 text-yellow-800">Partially Paid</Badge>;
      default:
        return <Badge className="bg-red-100 text-red-800">Pending</Badge>;
    }
  };

  const handleExport = (type: "excel" | "pdf") => {
    // TODO: Implement actual export functionality
    console.log(`Exporting ${activeTab} data as ${type}`);
  };

  return (
    <div className="min-h-screen flex bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header 
          title="Reports & Analytics" 
          subtitle="Comprehensive financial reports and analytics"
          showPaymentButton={false}
        />

        <div className="p-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <DollarSign className="text-blue-600" size={20} />
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Total Commission (GBP)</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCurrency(totalCommissionGBP, "GBP")}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <TrendingUp className="text-green-600" size={20} />
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Total Commission (PKR)</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCurrency(totalCommissionPKR, "PKR")}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                      <FileText className="text-red-600" size={20} />
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Tax Deducted</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCurrency(totalTaxDeducted, "PKR")}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Users className="text-purple-600" size={20} />
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Avg Exchange Rate</p>
                    <p className="text-2xl font-bold text-gray-900">
                      ₨{averageExchangeRate.toFixed(2)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Filters & Export</h3>
                <div className="flex items-center space-x-2">
                  <Button variant="outline" onClick={() => handleExport("excel")}>
                    <Download className="w-4 h-4 mr-2" />
                    Export Excel
                  </Button>
                  <Button variant="outline" onClick={() => handleExport("pdf")}>
                    <Download className="w-4 h-4 mr-2" />
                    Export PDF
                  </Button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
                
                <Select value={universityFilter} onValueChange={setUniversityFilter}>
                  <SelectTrigger>
                    <Building2 className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="All Universities" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Universities</SelectItem>
                    {universities.map((university: any) => (
                      <SelectItem key={university.id} value={university.id.toString()}>
                        {university.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={bankFilter} onValueChange={setBankFilter}>
                  <SelectTrigger>
                    <Landmark className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="All Banks" />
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

                <Select value={dateFilter} onValueChange={setDateFilter}>
                  <SelectTrigger>
                    <Calendar className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="All Time" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Time</SelectItem>
                    <SelectItem value="today">Today</SelectItem>
                    <SelectItem value="week">This Week</SelectItem>
                    <SelectItem value="month">This Month</SelectItem>
                    <SelectItem value="quarter">This Quarter</SelectItem>
                    <SelectItem value="year">This Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Tabs for different report types */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="payments">Commission Payments</TabsTrigger>
              <TabsTrigger value="invoices">Invoices</TabsTrigger>
              <TabsTrigger value="universities">By University</TabsTrigger>
              <TabsTrigger value="banks">By Bank</TabsTrigger>
            </TabsList>

            {/* Commission Payments Tab */}
            <TabsContent value="payments">
              <Card>
                <CardHeader>
                  <CardTitle>Commission Payments Report</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">University</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Exchange Rate</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bank</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tax</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {paymentsLoading ? (
                          <tr>
                            <td colSpan={6} className="px-6 py-4 text-center text-gray-500">Loading payments...</td>
                          </tr>
                        ) : filteredPayments.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="px-6 py-4 text-center text-gray-500">No payments found matching your criteria.</td>
                          </tr>
                        ) : (
                          filteredPayments.map((payment: any) => {
                            const university = universities.find((u: any) => u.id === payment.universityId);
                            const bank = banks.find((b: any) => b.id === payment.bankId);
                            return (
                              <tr key={payment.id}>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-sm font-medium text-gray-900">{university?.name || 'Unknown'}</div>
                                  <div className="text-sm text-gray-500">{university?.country}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-sm font-medium text-gray-900">{formatCurrency(payment.totalAmountGBP, "GBP")}</div>
                                  <div className="text-xs text-gray-500">{formatCurrency(payment.netAmountPKR, "PKR")} (net)</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-sm text-gray-900">₨{parseFloat(payment.exchangeRate).toFixed(2)}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-sm text-gray-900">{bank?.name || 'Unknown'}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {formatDate(payment.paymentDate)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-sm text-gray-900">{parseFloat(payment.taxPercentage).toFixed(2)}%</div>
                                  <div className="text-xs text-gray-500">{formatCurrency(payment.taxAmountPKR, "PKR")}</div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Invoices Tab */}
            <TabsContent value="invoices">
              <Card>
                <CardHeader>
                  <CardTitle>Invoices Report</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">University</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Invoice Number</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {invoicesLoading ? (
                          <tr>
                            <td colSpan={5} className="px-6 py-4 text-center text-gray-500">Loading invoices...</td>
                          </tr>
                        ) : filteredInvoices.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="px-6 py-4 text-center text-gray-500">No invoices found matching your criteria.</td>
                          </tr>
                        ) : (
                          filteredInvoices.map((invoice: any) => {
                            const university = universities.find((u: any) => u.id === invoice.universityId);
                            return (
                              <tr key={invoice.id}>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-sm font-medium text-gray-900">{university?.name || 'Unknown'}</div>
                                  <div className="text-sm text-gray-500">{university?.country}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                  {invoice.invoiceNumber || 'No Number'}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  <div className="text-sm text-gray-900">
                                    {invoice.amountGBP && formatCurrency(invoice.amountGBP, "GBP")}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    {invoice.amountPKR && formatCurrency(invoice.amountPKR, "PKR")}
                                  </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                  {formatDate(invoice.invoiceDate)}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  {getStatusBadge(invoice.status)}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* By University Tab */}
            <TabsContent value="universities">
              <Card>
                <CardHeader>
                  <CardTitle>Summary by University</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">University</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Payments</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Amount (GBP)</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Amount (PKR)</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {Object.entries(paymentsByUniversity).map(([universityName, data]: [string, any]) => (
                          <tr key={universityName}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">{universityName}</div>
                              <div className="text-sm text-gray-500">{data.university?.country}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {data.count}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {formatCurrency(data.totalGBP, "GBP")}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {formatCurrency(data.totalPKR, "PKR")}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* By Bank Tab */}
            <TabsContent value="banks">
              <Card>
                <CardHeader>
                  <CardTitle>Summary by Bank</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bank</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Payments</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Amount (GBP)</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Amount (PKR)</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {Object.entries(paymentsByBank).map(([bankName, data]: [string, any]) => (
                          <tr key={bankName}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">{bankName}</div>
                              <div className="text-sm text-gray-500">{data.bank?.code}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {data.count}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {formatCurrency(data.totalGBP, "GBP")}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {formatCurrency(data.totalPKR, "PKR")}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}
