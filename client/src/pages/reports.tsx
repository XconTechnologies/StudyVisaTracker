import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell,
  AreaChart,
  Area,
  Legend,
  ComposedChart
} from "recharts";
import { 
  Search, 
  Download, 
  TrendingUp,
  DollarSign,
  Building2,
  Landmark,
  Calendar,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  Filter,
  FileText,
  Users,
  Globe,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  Percent
} from "lucide-react";
import { exportCommissionPayments, exportInvoices, exportDashboardStats } from "@/lib/export-utils";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF7C7C'];
const PORTAL_COLORS = {
  'ADVENTUS': '#10B981', // Green
  'CRIZAC': '#3B82F6',   // Blue  
  'DIRECT': '#F59E0B'    // Orange
};

interface FilterState {
  university: string;
  bank: string;
  dateRange: {
    from: string;
    to: string;
  };
  status: string;
  portalType: string;
}

export default function Reports() {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("dashboard");
  const [filters, setFilters] = useState<FilterState>({
    university: "all",
    bank: "all",
    dateRange: { from: "", to: "" },
    status: "all",
    portalType: "all"
  });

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

  const { data: vendors = [] } = useQuery({
    queryKey: ["/api/vendors"],
  });

  const { data: branches = [] } = useQuery({
    queryKey: ["/api/branches"],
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

  // Filter data based on selected filters
  const filteredData = useMemo(() => {
    let filteredPayments = payments || [];
    let filteredInvoices = invoices || [];

    // Apply university filter
    if (filters.university !== "all") {
      filteredPayments = filteredPayments.filter((p: any) => p.universityId === parseInt(filters.university));
      filteredInvoices = filteredInvoices.filter((i: any) => i.universityId === parseInt(filters.university));
    }

    // Apply bank filter
    if (filters.bank !== "all") {
      filteredPayments = filteredPayments.filter((p: any) => p.bankId === parseInt(filters.bank));
    }

    // Apply date range filter
    if (filters.dateRange.from && filters.dateRange.to) {
      const fromDate = new Date(filters.dateRange.from);
      const toDate = new Date(filters.dateRange.to);
      
      filteredPayments = filteredPayments.filter((p: any) => {
        const paymentDate = new Date(p.createdAt);
        return paymentDate >= fromDate && paymentDate <= toDate;
      });
      
      filteredInvoices = filteredInvoices.filter((i: any) => {
        const invoiceDate = new Date(i.createdAt);
        return invoiceDate >= fromDate && invoiceDate <= toDate;
      });
    }

    // Apply status filter
    if (filters.status !== "all") {
      filteredPayments = filteredPayments.filter((p: any) => p.status === filters.status);
      filteredInvoices = filteredInvoices.filter((i: any) => i.status === filters.status);
    }

    // Apply portal type filter
    if (filters.portalType !== "all") {
      const portalUniversities = universities.filter((u: any) => u.portalType === filters.portalType).map((u: any) => u.id);
      filteredPayments = filteredPayments.filter((p: any) => portalUniversities.includes(p.universityId));
      filteredInvoices = filteredInvoices.filter((i: any) => portalUniversities.includes(i.universityId));
    }

    return { payments: filteredPayments, invoices: filteredInvoices };
  }, [payments, invoices, filters, universities]);

  // Advanced Analytics calculations
  const analytics = useMemo(() => {
    const { payments: filteredPayments, invoices: filteredInvoices } = filteredData;

    // KPI Calculations
    const totalCommissionGBP = filteredPayments.reduce((sum: number, payment: any) => 
      sum + parseFloat(payment.totalAmountGBP || 0), 0
    );

    const totalCommissionPKR = filteredPayments.reduce((sum: number, payment: any) => 
      sum + parseFloat(payment.netAmountPKR || 0), 0
    );

    const totalTaxDeducted = filteredPayments.reduce((sum: number, payment: any) => 
      sum + parseFloat(payment.taxAmountPKR || 0), 0
    );

    const averageExchangeRate = filteredPayments.length > 0 
      ? filteredPayments.reduce((sum: number, payment: any) => sum + parseFloat(payment.exchangeRate || 0), 0) / filteredPayments.length 
      : 0;

    // Monthly trends with growth rates
    const monthlyData = filteredPayments.reduce((acc: any, payment: any) => {
      const date = new Date(payment.createdAt);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!acc[monthKey]) {
        acc[monthKey] = {
          month: date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' }),
          monthKey,
          totalGBP: 0,
          totalPKR: 0,
          count: 0,
          tax: 0,
          avgRate: 0,
          rateCount: 0
        };
      }
      
      acc[monthKey].totalGBP += parseFloat(payment.totalAmountGBP || 0);
      acc[monthKey].totalPKR += parseFloat(payment.netAmountPKR || 0);
      acc[monthKey].tax += parseFloat(payment.taxAmountPKR || 0);
      acc[monthKey].count += 1;
      acc[monthKey].avgRate += parseFloat(payment.exchangeRate || 0);
      acc[monthKey].rateCount += 1;
      
      return acc;
    }, {});

    const monthlyTrends = Object.values(monthlyData)
      .map((item: any) => ({
        ...item,
        avgRate: item.rateCount > 0 ? item.avgRate / item.rateCount : 0,
        growthRate: 0 // Will be calculated below
      }))
      .sort((a: any, b: any) => a.monthKey.localeCompare(b.monthKey));

    // Calculate growth rates
    monthlyTrends.forEach((item: any, index: number) => {
      if (index > 0) {
        const prevAmount = monthlyTrends[index - 1].totalGBP;
        item.growthRate = prevAmount > 0 ? ((item.totalGBP - prevAmount) / prevAmount * 100) : 0;
      }
    });

    // University performance with portal analysis
    const universityData = filteredPayments.reduce((acc: any, payment: any) => {
      const university = universities.find((u: any) => u.id === payment.universityId);
      const universityName = university?.name || 'Unknown';
      const portal = university?.portalType || 'Unknown';
      
      if (!acc[universityName]) {
        acc[universityName] = {
          name: universityName,
          totalGBP: 0,
          totalPKR: 0,
          count: 0,
          country: university?.country || 'Unknown',
          portal,
          portalColor: PORTAL_COLORS[portal as keyof typeof PORTAL_COLORS] || '#6B7280',
          avgPayment: 0,
          efficiency: 0
        };
      }
      
      acc[universityName].totalGBP += parseFloat(payment.totalAmountGBP || 0);
      acc[universityName].totalPKR += parseFloat(payment.netAmountPKR || 0);
      acc[universityName].count += 1;
      
      return acc;
    }, {});

    const universityPerformance = Object.values(universityData)
      .map((uni: any) => ({
        ...uni,
        avgPayment: uni.count > 0 ? uni.totalGBP / uni.count : 0,
        efficiency: uni.totalGBP // Can be enhanced with more complex efficiency metrics
      }))
      .sort((a: any, b: any) => b.totalGBP - a.totalGBP);

    // Portal analysis
    const portalData = universityPerformance.reduce((acc: any, uni: any) => {
      const portal = uni.portal;
      if (!acc[portal]) {
        acc[portal] = {
          name: portal,
          totalGBP: 0,
          count: 0,
          universities: 0,
          color: PORTAL_COLORS[portal as keyof typeof PORTAL_COLORS] || '#6B7280'
        };
      }
      
      acc[portal].totalGBP += uni.totalGBP;
      acc[portal].count += uni.count;
      acc[portal].universities += 1;
      
      return acc;
    }, {});

    const portalAnalysis = Object.values(portalData).sort((a: any, b: any) => b.totalGBP - a.totalGBP);

    // Bank analysis with market share
    const bankData = filteredPayments.reduce((acc: any, payment: any) => {
      const bank = banks.find((b: any) => b.id === payment.bankId);
      const bankName = bank?.name || 'Unknown';
      
      if (!acc[bankName]) {
        acc[bankName] = {
          name: bankName,
          totalGBP: 0,
          totalPKR: 0,
          count: 0,
          marketShare: 0
        };
      }
      
      acc[bankName].totalGBP += parseFloat(payment.totalAmountGBP || 0);
      acc[bankName].totalPKR += parseFloat(payment.netAmountPKR || 0);
      acc[bankName].count += 1;
      
      return acc;
    }, {});

    const bankAnalysis = Object.values(bankData)
      .map((bank: any) => ({
        ...bank,
        marketShare: totalCommissionGBP > 0 ? (bank.totalGBP / totalCommissionGBP * 100) : 0
      }))
      .sort((a: any, b: any) => b.totalGBP - a.totalGBP);

    // Invoice analysis with conversion funnel
    const invoiceStatusData = filteredInvoices.reduce((acc: any, invoice: any) => {
      const status = invoice.status || 'pending';
      if (!acc[status]) {
        acc[status] = { 
          status, 
          name: status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, ' '),
          count: 0, 
          totalAmount: 0,
          avgAmount: 0
        };
      }
      acc[status].count += 1;
      acc[status].totalAmount += parseFloat(invoice.amountGBP || 0);
      return acc;
    }, {});

    const invoiceBreakdown = Object.values(invoiceStatusData).map((item: any) => ({
      ...item,
      avgAmount: item.count > 0 ? item.totalAmount / item.count : 0
    }));

    // Exchange rate trends with volatility
    const exchangeRateTrends = filteredPayments
      .map((payment: any) => ({
        date: formatDate(payment.createdAt),
        fullDate: new Date(payment.createdAt),
        rate: parseFloat(payment.exchangeRate || 0),
        amount: parseFloat(payment.totalAmountGBP || 0)
      }))
      .sort((a: any, b: any) => a.fullDate.getTime() - b.fullDate.getTime())
      .map((item: any, index: number, array: any[]) => ({
        ...item,
        volatility: index > 0 ? Math.abs(item.rate - array[index - 1].rate) : 0
      }));

    // Geographic distribution
    const geographicData = universityPerformance.reduce((acc: any, uni: any) => {
      const country = uni.country;
      if (!acc[country]) {
        acc[country] = {
          country,
          totalGBP: 0,
          count: 0,
          universities: 0
        };
      }
      
      acc[country].totalGBP += uni.totalGBP;
      acc[country].count += uni.count;
      acc[country].universities += 1;
      
      return acc;
    }, {});

    const geographicAnalysis = Object.values(geographicData)
      .sort((a: any, b: any) => b.totalGBP - a.totalGBP);

    return {
      totalCommissionGBP,
      totalCommissionPKR,
      totalTaxDeducted,
      averageExchangeRate,
      monthlyTrends,
      universityPerformance,
      bankAnalysis,
      invoiceBreakdown,
      exchangeRateTrends,
      portalAnalysis,
      geographicAnalysis,
      totalStudents: students.length,
      totalUniversities: universities.length,
      totalBranches: branches.length,
      conversionRate: filteredInvoices.length > 0 ? 
        ((invoiceStatusData.paid?.count || 0) / filteredInvoices.length * 100) : 0
    };
  }, [filteredData, universities, banks, students, branches]);

  const handleExport = (format: "excel" | "pdf") => {
    if (activeTab === "dashboard") {
      exportDashboardStats(stats, format);
    } else if (activeTab === "universities") {
      exportCommissionPayments(filteredData.payments, universities, banks, format);
    } else {
      exportInvoices(filteredData.invoices, universities, format);
    }
  };

  const resetFilters = () => {
    setFilters({
      university: "all",
      bank: "all",
      dateRange: { from: "", to: "" },
      status: "all",
      portalType: "all"
    });
    setSearchTerm("");
  };

  const isLoading = paymentsLoading || invoicesLoading;

  return (
    <div className="min-h-screen flex bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header 
          title="Advanced Reports & Analytics" 
          subtitle="Comprehensive financial insights with interactive charts and advanced filtering"
          showPaymentButton={false}
        />

        <div className="p-6">
          {/* Advanced Filters Panel */}
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center">
                  <Filter className="w-5 h-5 mr-2" />
                  Advanced Filters
                </CardTitle>
                <Button variant="outline" size="sm" onClick={resetFilters}>
                  Reset Filters
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <Label htmlFor="university-filter">University</Label>
                  <Select value={filters.university} onValueChange={(value) => 
                    setFilters(prev => ({ ...prev, university: value }))}>
                    <SelectTrigger id="university-filter">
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
                </div>

                <div>
                  <Label htmlFor="portal-filter">Portal Type</Label>
                  <Select value={filters.portalType} onValueChange={(value) => 
                    setFilters(prev => ({ ...prev, portalType: value }))}>
                    <SelectTrigger id="portal-filter">
                      <SelectValue placeholder="All Portals" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Portals</SelectItem>
                      <SelectItem value="ADVENTUS">ADVENTUS</SelectItem>
                      <SelectItem value="CRIZAC">CRIZAC</SelectItem>
                      <SelectItem value="DIRECT">DIRECT</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="bank-filter">Bank</Label>
                  <Select value={filters.bank} onValueChange={(value) => 
                    setFilters(prev => ({ ...prev, bank: value }))}>
                    <SelectTrigger id="bank-filter">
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
                </div>

                <div>
                  <Label htmlFor="status-filter">Status</Label>
                  <Select value={filters.status} onValueChange={(value) => 
                    setFilters(prev => ({ ...prev, status: value }))}>
                    <SelectTrigger id="status-filter">
                      <SelectValue placeholder="All Statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Statuses</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="paid">Paid</SelectItem>
                      <SelectItem value="overdue">Overdue</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                <div>
                  <Label>Date From</Label>
                  <Input
                    type="date"
                    value={filters.dateRange.from}
                    onChange={(e) => setFilters(prev => ({
                      ...prev,
                      dateRange: { ...prev.dateRange, from: e.target.value }
                    }))}
                  />
                </div>
                <div>
                  <Label>Date To</Label>
                  <Input
                    type="date"
                    value={filters.dateRange.to}
                    onChange={(e) => setFilters(prev => ({
                      ...prev,
                      dateRange: { ...prev.dateRange, to: e.target.value }
                    }))}
                  />
                </div>
                <div>
                  <Label htmlFor="search">Search</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="search"
                      placeholder="Search universities, banks..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* KPI Dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card className="relative overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <DollarSign className="text-blue-600" size={20} />
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Total Revenue (GBP)</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCurrency(analytics.totalCommissionGBP, "GBP")}
                    </p>
                    <p className="text-xs text-green-600 flex items-center mt-1">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      {filteredData.payments.length} payments
                    </p>
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-20 h-20 bg-blue-50 rounded-full -mr-10 -mt-10 opacity-50"></div>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <Activity className="text-green-600" size={20} />
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Net Amount (PKR)</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCurrency(analytics.totalCommissionPKR, "PKR")}
                    </p>
                    <p className="text-xs text-blue-600 flex items-center mt-1">
                      <BarChart3 className="w-3 h-3 mr-1" />
                      After tax deductions
                    </p>
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-20 h-20 bg-green-50 rounded-full -mr-10 -mt-10 opacity-50"></div>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                      <Target className="text-purple-600" size={20} />
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Conversion Rate</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {analytics.conversionRate.toFixed(1)}%
                    </p>
                    <p className="text-xs text-purple-600 flex items-center mt-1">
                      <Percent className="w-3 h-3 mr-1" />
                      Invoice to payment
                    </p>
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-20 h-20 bg-purple-50 rounded-full -mr-10 -mt-10 opacity-50"></div>
              </CardContent>
            </Card>

            <Card className="relative overflow-hidden">
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                      <TrendingUp className="text-orange-600" size={20} />
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Avg Exchange Rate</p>
                    <p className="text-2xl font-bold text-gray-900">
                      ₨{analytics.averageExchangeRate.toFixed(2)}
                    </p>
                    <p className="text-xs text-orange-600 mt-1">
                      GBP to PKR
                    </p>
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-20 h-20 bg-orange-50 rounded-full -mr-10 -mt-10 opacity-50"></div>
              </CardContent>
            </Card>
          </div>

          {/* Export Controls */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Export Reports</h3>
                  <p className="text-sm text-gray-500">Download comprehensive reports in Excel or PDF format</p>
                </div>
                <div className="flex items-center space-x-2">
                  <Button variant="outline" onClick={() => handleExport("excel")} disabled={isLoading}>
                    <Download className="w-4 h-4 mr-2" />
                    Export Excel
                  </Button>
                  <Button variant="outline" onClick={() => handleExport("pdf")} disabled={isLoading}>
                    <Download className="w-4 h-4 mr-2" />
                    Export PDF
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Analytics Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
              <TabsTrigger value="trends">Trends</TabsTrigger>
              <TabsTrigger value="universities">Universities</TabsTrigger>
              <TabsTrigger value="portals">Portals</TabsTrigger>
              <TabsTrigger value="banks">Banks</TabsTrigger>
              <TabsTrigger value="geography">Geography</TabsTrigger>
            </TabsList>

            {/* Dashboard Tab */}
            <TabsContent value="dashboard" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Revenue Trends */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <TrendingUp className="w-5 h-5 mr-2" />
                      Monthly Revenue Trends
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={350}>
                      <ComposedChart data={analytics.monthlyTrends}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis yAxisId="left" />
                        <YAxis yAxisId="right" orientation="right" />
                        <Tooltip 
                          formatter={(value: any, name: string) => [
                            name === 'totalGBP' ? `£${value.toLocaleString()}` : 
                            name === 'growthRate' ? `${value.toFixed(1)}%` : 
                            `₨${value.toLocaleString()}`,
                            name === 'totalGBP' ? 'Revenue (GBP)' : 
                            name === 'growthRate' ? 'Growth Rate' : 'Tax (PKR)'
                          ]}
                        />
                        <Legend />
                        <Area 
                          yAxisId="left"
                          type="monotone" 
                          dataKey="totalGBP" 
                          stackId="1" 
                          stroke="#8884d8" 
                          fill="#8884d8" 
                          name="Revenue (GBP)" 
                        />
                        <Bar 
                          yAxisId="left"
                          dataKey="tax" 
                          fill="#ff7c7c" 
                          name="Tax (PKR)" 
                        />
                        <Line 
                          yAxisId="right"
                          type="monotone" 
                          dataKey="growthRate" 
                          stroke="#00C49F" 
                          strokeWidth={3}
                          name="Growth Rate (%)" 
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Portal Distribution */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <PieChartIcon className="w-5 h-5 mr-2" />
                      Portal Distribution
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={350}>
                      <PieChart>
                        <Pie
                          data={analytics.portalAnalysis}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="totalGBP"
                        >
                          {analytics.portalAnalysis.map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value: any) => [`£${value.toLocaleString()}`, 'Revenue']} />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Exchange Rate Trends */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Activity className="w-5 h-5 mr-2" />
                      Exchange Rate Trends
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={analytics.exchangeRateTrends}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip 
                          formatter={(value: any) => [`₨${value}`, 'Exchange Rate']}
                        />
                        <Line 
                          type="monotone" 
                          dataKey="rate" 
                          stroke="#8884d8" 
                          strokeWidth={2}
                          dot={{ fill: '#8884d8', strokeWidth: 2, r: 4 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Invoice Status Distribution */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <FileText className="w-5 h-5 mr-2" />
                      Invoice Status Distribution
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={analytics.invoiceBreakdown}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="count"
                        >
                          {analytics.invoiceBreakdown.map((_: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => [`${value} invoices`, 'Count']} />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Trends Tab */}
            <TabsContent value="trends" className="space-y-6">
              <div className="grid grid-cols-1 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Detailed Monthly Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={400}>
                      <AreaChart data={analytics.monthlyTrends}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip 
                          formatter={(value: any, name: string) => [
                            name === 'totalGBP' ? `£${value.toLocaleString()}` : 
                            name === 'totalPKR' ? `₨${value.toLocaleString()}` : 
                            `₨${value.toLocaleString()}`,
                            name === 'totalGBP' ? 'GBP Revenue' : 
                            name === 'totalPKR' ? 'PKR Net' : 'Tax Deducted'
                          ]}
                        />
                        <Legend />
                        <Area type="monotone" dataKey="totalGBP" stackId="1" stroke="#8884d8" fill="#8884d8" />
                        <Area type="monotone" dataKey="totalPKR" stackId="2" stroke="#00C49F" fill="#00C49F" />
                        <Area type="monotone" dataKey="tax" stackId="3" stroke="#FF8042" fill="#FF8042" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Universities Tab */}
            <TabsContent value="universities" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Top Performing Universities</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={400}>
                      <BarChart data={analytics.universityPerformance.slice(0, 10)}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                        <YAxis />
                        <Tooltip formatter={(value: any) => [`£${value.toLocaleString()}`, 'Revenue']} />
                        <Bar dataKey="totalGBP" fill="#8884d8" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>University Performance by Portal</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analytics.universityPerformance.slice(0, 8).map((uni: any, index: number) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div 
                              className="w-4 h-4 rounded-full"
                              style={{ backgroundColor: uni.portalColor }}
                            ></div>
                            <div>
                              <p className="font-medium text-sm">{uni.name}</p>
                              <p className="text-xs text-gray-500">{uni.portal} • {uni.country}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-sm">{formatCurrency(uni.totalGBP, "GBP")}</p>
                            <p className="text-xs text-gray-500">{uni.count} payments</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Portals Tab */}
            <TabsContent value="portals" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Portal Performance Comparison</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={analytics.portalAnalysis}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip formatter={(value: any) => [`£${value.toLocaleString()}`, 'Revenue']} />
                        <Bar dataKey="totalGBP">
                          {analytics.portalAnalysis.map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Portal Statistics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analytics.portalAnalysis.map((portal: any, index: number) => (
                        <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div 
                              className="w-6 h-6 rounded-full"
                              style={{ backgroundColor: portal.color }}
                            ></div>
                            <div>
                              <p className="font-semibold">{portal.name}</p>
                              <p className="text-sm text-gray-500">{portal.universities} universities</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-lg">{formatCurrency(portal.totalGBP, "GBP")}</p>
                            <p className="text-sm text-gray-500">{portal.count} payments</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Banks Tab */}
            <TabsContent value="banks" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Bank Market Share</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={analytics.bankAnalysis}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, marketShare }) => `${name} ${marketShare.toFixed(1)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="totalGBP"
                        >
                          {analytics.bankAnalysis.map((_: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value: any) => [`£${value.toLocaleString()}`, 'Revenue']} />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Bank Performance Details</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {analytics.bankAnalysis.map((bank: any, index: number) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div 
                              className="w-4 h-4 rounded-full"
                              style={{ backgroundColor: COLORS[index % COLORS.length] }}
                            ></div>
                            <div>
                              <p className="font-medium">{bank.name}</p>
                              <p className="text-xs text-gray-500">{bank.marketShare.toFixed(1)}% market share</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold">{formatCurrency(bank.totalGBP, "GBP")}</p>
                            <p className="text-xs text-gray-500">{bank.count} transactions</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Geography Tab */}
            <TabsContent value="geography" className="space-y-6">
              <div className="grid grid-cols-1 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Geographic Revenue Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={400}>
                      <BarChart data={analytics.geographicAnalysis}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="country" />
                        <YAxis />
                        <Tooltip 
                          formatter={(value: any) => [`£${value.toLocaleString()}`, 'Revenue']}
                        />
                        <Bar dataKey="totalGBP" fill="#8884d8" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {analytics.geographicAnalysis.slice(0, 6).map((country: any, index: number) => (
                    <Card key={index}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-semibold">{country.country}</p>
                            <p className="text-sm text-gray-500">{country.universities} universities</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold">{formatCurrency(country.totalGBP, "GBP")}</p>
                            <p className="text-xs text-gray-500">{country.count} payments</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}