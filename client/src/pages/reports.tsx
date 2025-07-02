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
  Legend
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
  Activity
} from "lucide-react";
import { exportCommissionPayments, exportInvoices, exportDashboardStats } from "@/lib/export-utils";

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658', '#FF7C7C'];

export default function Reports() {
  const [searchTerm, setSearchTerm] = useState("");
  const [universityFilter, setUniversityFilter] = useState("all");
  const [bankFilter, setBankFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("overview");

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

  const { data: ledgerEntries = [] } = useQuery({
    queryKey: ["/api/ledger-entries"],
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

  // Analytics calculations
  const analytics = useMemo(() => {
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

    // Monthly trends
    const monthlyData = payments.reduce((acc: any, payment: any) => {
      const date = new Date(payment.createdAt);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      
      if (!acc[monthKey]) {
        acc[monthKey] = {
          month: date.toLocaleDateString('en-US', { year: 'numeric', month: 'short' }),
          totalGBP: 0,
          totalPKR: 0,
          count: 0,
          tax: 0
        };
      }
      
      acc[monthKey].totalGBP += parseFloat(payment.totalAmountGBP || 0);
      acc[monthKey].totalPKR += parseFloat(payment.netAmountPKR || 0);
      acc[monthKey].tax += parseFloat(payment.taxAmountPKR || 0);
      acc[monthKey].count += 1;
      
      return acc;
    }, {});

    const monthlyTrends = Object.values(monthlyData).sort((a: any, b: any) => 
      new Date(a.month + ' 1').getTime() - new Date(b.month + ' 1').getTime()
    );

    // University performance
    const universityData = payments.reduce((acc: any, payment: any) => {
      const university = universities.find((u: any) => u.id === payment.universityId);
      const universityName = university?.name || 'Unknown';
      
      if (!acc[universityName]) {
        acc[universityName] = {
          name: universityName,
          totalGBP: 0,
          totalPKR: 0,
          count: 0,
          country: university?.country || 'Unknown'
        };
      }
      
      acc[universityName].totalGBP += parseFloat(payment.totalAmountGBP || 0);
      acc[universityName].totalPKR += parseFloat(payment.netAmountPKR || 0);
      acc[universityName].count += 1;
      
      return acc;
    }, {});

    const universityPerformance = Object.values(universityData)
      .sort((a: any, b: any) => b.totalGBP - a.totalGBP)
      .slice(0, 10);

    // Bank analysis
    const bankData = payments.reduce((acc: any, payment: any) => {
      const bank = banks.find((b: any) => b.id === payment.bankId);
      const bankName = bank?.name || 'Unknown';
      
      if (!acc[bankName]) {
        acc[bankName] = {
          name: bankName,
          totalGBP: 0,
          totalPKR: 0,
          count: 0
        };
      }
      
      acc[bankName].totalGBP += parseFloat(payment.totalAmountGBP || 0);
      acc[bankName].totalPKR += parseFloat(payment.netAmountPKR || 0);
      acc[bankName].count += 1;
      
      return acc;
    }, {});

    const bankAnalysis = Object.values(bankData).sort((a: any, b: any) => b.totalGBP - a.totalGBP);

    // Invoice status breakdown
    const invoiceStatusData = invoices.reduce((acc: any, invoice: any) => {
      const status = invoice.status || 'pending';
      if (!acc[status]) {
        acc[status] = { status, count: 0, totalAmount: 0 };
      }
      acc[status].count += 1;
      acc[status].totalAmount += parseFloat(invoice.totalAmount || 0);
      return acc;
    }, {});

    const invoiceBreakdown = Object.values(invoiceStatusData).map((item: any) => ({
      ...item,
      name: item.status.charAt(0).toUpperCase() + item.status.slice(1).replace(/_/g, ' ')
    }));

    // Exchange rate trends
    const exchangeRateTrends = payments.map((payment: any) => ({
      date: formatDate(payment.createdAt),
      rate: parseFloat(payment.exchangeRate || 0),
      amount: parseFloat(payment.totalAmountGBP || 0)
    })).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return {
      totalCommissionGBP,
      totalCommissionPKR,
      totalTaxDeducted,
      averageExchangeRate,
      monthlyTrends,
      universityPerformance,
      bankAnalysis,
      invoiceBreakdown,
      exchangeRateTrends
    };
  }, [payments, universities, banks, invoices]);

  const handleExport = (type: "excel" | "pdf") => {
    if (activeTab === "payments") {
      exportCommissionPayments(payments, universities, banks, type);
    } else if (activeTab === "invoices") {
      exportInvoices(invoices, universities, type);
    } else {
      exportDashboardStats(stats, type);
    }
  };

  const isLoading = paymentsLoading || invoicesLoading;

  return (
    <div className="min-h-screen flex bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header 
          title="Advanced Reports & Analytics" 
          subtitle="Comprehensive financial insights with interactive charts"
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
                      {formatCurrency(analytics.totalCommissionGBP, "GBP")}
                    </p>
                    <p className="text-xs text-green-600 flex items-center mt-1">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      {payments.length} payments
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
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                      <PieChartIcon className="text-red-600" size={20} />
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Tax Deducted</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCurrency(analytics.totalTaxDeducted, "PKR")}
                    </p>
                    <p className="text-xs text-red-600 mt-1">
                      {((analytics.totalTaxDeducted / (analytics.totalCommissionPKR + analytics.totalTaxDeducted)) * 100).toFixed(1)}% of gross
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
                      <TrendingUp className="text-purple-600" size={20} />
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Avg Exchange Rate</p>
                    <p className="text-2xl font-bold text-gray-900">
                      ₨{analytics.averageExchangeRate.toFixed(2)}
                    </p>
                    <p className="text-xs text-purple-600 mt-1">
                      GBP to PKR
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Export Controls */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Export Reports</h3>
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
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="trends">Trends</TabsTrigger>
              <TabsTrigger value="universities">Universities</TabsTrigger>
              <TabsTrigger value="banks">Banks</TabsTrigger>
              <TabsTrigger value="invoices">Invoice Analysis</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Monthly Revenue Trends */}
                <Card>
                  <CardHeader>
                    <CardTitle>Monthly Revenue Trends</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <AreaChart data={analytics.monthlyTrends}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip 
                          formatter={(value: any, name: string) => [
                            name === 'totalGBP' ? `£${value.toLocaleString()}` : 
                            name === 'totalPKR' ? `₨${value.toLocaleString()}` : 
                            `₨${value.toLocaleString()}`,
                            name === 'totalGBP' ? 'GBP' : name === 'totalPKR' ? 'PKR Net' : 'Tax'
                          ]}
                        />
                        <Legend />
                        <Area type="monotone" dataKey="totalGBP" stackId="1" stroke="#8884d8" fill="#8884d8" name="GBP" />
                        <Area type="monotone" dataKey="tax" stackId="2" stroke="#ff7c7c" fill="#ff7c7c" name="Tax" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Invoice Status Breakdown */}
                <Card>
                  <CardHeader>
                    <CardTitle>Invoice Status Distribution</CardTitle>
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

              {/* Payment Volume by Count */}
              <Card>
                <CardHeader>
                  <CardTitle>Monthly Payment Volume</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={analytics.monthlyTrends}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip formatter={(value) => [`${value} payments`, 'Count']} />
                      <Bar dataKey="count" fill="#00C49F" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Trends Tab */}
            <TabsContent value="trends" className="space-y-6">
              {/* Exchange Rate Trends */}
              <Card>
                <CardHeader>
                  <CardTitle>Exchange Rate Trends Over Time</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <LineChart data={analytics.exchangeRateTrends}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip formatter={(value) => [`₨${value}`, 'Exchange Rate']} />
                      <Line type="monotone" dataKey="rate" stroke="#8884d8" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Monthly Comparison */}
              <Card>
                <CardHeader>
                  <CardTitle>Monthly Performance Comparison</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={analytics.monthlyTrends}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip 
                        formatter={(value: any, name: string) => [
                          name === 'totalGBP' ? `£${value.toLocaleString()}` : `₨${value.toLocaleString()}`,
                          name === 'totalGBP' ? 'GBP Revenue' : 'PKR Net Amount'
                        ]}
                      />
                      <Legend />
                      <Bar dataKey="totalGBP" fill="#8884d8" name="GBP" />
                      <Bar dataKey="totalPKR" fill="#82ca9d" name="PKR Net" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Universities Tab */}
            <TabsContent value="universities" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>University Performance Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={500}>
                    <BarChart data={analytics.universityPerformance} layout="horizontal">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" />
                      <YAxis dataKey="name" type="category" width={150} />
                      <Tooltip formatter={(value) => [`£${value.toLocaleString()}`, 'Total GBP']} />
                      <Bar dataKey="totalGBP" fill="#0088FE" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* University Statistics Table */}
              <Card>
                <CardHeader>
                  <CardTitle>Detailed University Statistics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">University</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Country</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Payments</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total GBP</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total PKR</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Avg per Payment</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {analytics.universityPerformance.map((university: any, index: number) => (
                          <tr key={index}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">{university.name}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-500">{university.country}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <Badge variant="secondary">{university.count}</Badge>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">
                                {formatCurrency(university.totalGBP, "GBP")}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {formatCurrency(university.totalPKR, "PKR")}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {formatCurrency(university.totalGBP / university.count, "GBP")}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Banks Tab */}
            <TabsContent value="banks" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Bank Usage Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <PieChart>
                      <Pie
                        data={analytics.bankAnalysis}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={120}
                        fill="#8884d8"
                        dataKey="totalGBP"
                      >
                        {analytics.bankAnalysis.map((_: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`£${value.toLocaleString()}`, 'Total Volume']} />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Bank Statistics */}
              <Card>
                <CardHeader>
                  <CardTitle>Bank Performance Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Bank</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Transactions</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total GBP</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total PKR</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Market Share</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {analytics.bankAnalysis.map((bank: any, index: number) => (
                          <tr key={index}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">{bank.name}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <Badge variant="secondary">{bank.count}</Badge>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">
                                {formatCurrency(bank.totalGBP, "GBP")}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {formatCurrency(bank.totalPKR, "PKR")}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {((bank.totalGBP / analytics.totalCommissionGBP) * 100).toFixed(1)}%
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Invoice Analysis Tab */}
            <TabsContent value="invoices" className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Invoice Status Chart */}
                <Card>
                  <CardHeader>
                    <CardTitle>Invoice Status Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={analytics.invoiceBreakdown}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="count" fill="#8884d8" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>

                {/* Invoice Value Distribution */}
                <Card>
                  <CardHeader>
                    <CardTitle>Invoice Value by Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={analytics.invoiceBreakdown}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, value }) => `${name}: ${formatCurrency(value, "GBP")}`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="totalAmount"
                        >
                          {analytics.invoiceBreakdown.map((_: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value) => [formatCurrency(value, "GBP"), 'Total Value']} />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

              {/* Invoice Summary Stats */}
              <Card>
                <CardHeader>
                  <CardTitle>Invoice Summary Statistics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {analytics.invoiceBreakdown.map((status: any, index: number) => (
                      <div key={index} className="text-center p-4 bg-gray-50 rounded-lg">
                        <div className="text-2xl font-bold text-gray-900 mb-1">
                          {status.count}
                        </div>
                        <div className="text-sm text-gray-500 mb-2">{status.name} Invoices</div>
                        <div className="text-lg font-semibold text-gray-700">
                          {formatCurrency(status.totalAmount, "GBP")}
                        </div>
                      </div>
                    ))}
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