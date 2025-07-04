import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import PaymentModal from "@/components/modals/payment-modal";
import InvoiceModal from "@/components/modals/invoice-modal";
import ExchangeRateModal from "@/components/modals/exchange-rate-modal";
import VendorModal from "@/components/modals/vendor-modal";
import UniversityModal from "@/components/modals/university-modal";
import BranchPaymentModal from "@/components/modals/branch-payment-modal";
import CurrencyConverter from "@/components/currency-converter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  FileText, 
  DollarSign, 
  Clock, 
  Users, 
  AlertTriangle, 
  Info,
  Plus,
  FolderOutput,
  CreditCard,
  ArrowUp,
  TrendingUp,
  Download
} from "lucide-react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { exportDashboardStats } from "@/lib/export-utils";

export default function Dashboard() {
  const [, setLocation] = useLocation();
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [isExchangeRateModalOpen, setIsExchangeRateModalOpen] = useState(false);
  const [isVendorModalOpen, setIsVendorModalOpen] = useState(false);
  const [isUniversityModalOpen, setIsUniversityModalOpen] = useState(false);
  const [isBranchPaymentModalOpen, setIsBranchPaymentModalOpen] = useState(false);

  const { data: stats } = useQuery({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ["/api/invoices"],
  });

  const { data: universities = [] } = useQuery({
    queryKey: ["/api/universities"],
  });

  const { data: currentExchangeRate } = useQuery({
    queryKey: ['/api/exchange-rates/current'],
    queryFn: async () => {
      const response = await fetch('/api/exchange-rates/current?from=GBP&to=PKR');
      if (!response.ok) throw new Error('Failed to fetch current rate');
      return response.json();
    },
  });

  const { data: reminders, isLoading: isRemindersLoading } = useQuery({
    queryKey: ['/api/reminders']
  });

  // Get recent invoices (first 5)
  const recentInvoices = invoices.slice(0, 5);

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

  const formatCurrency = (amount: string, currency: "GBP" | "PKR") => {
    const num = parseFloat(amount);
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

  return (
    <div className="min-h-screen flex bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header 
          title="Dashboard" 
          subtitle="Welcome back, manage your study visa accounting system"
          onPaymentClick={() => setIsPaymentModalOpen(true)}
          onExchangeRateClick={() => setIsExchangeRateModalOpen(true)}
          showExchangeRateButton={true}
        />

        <div className="p-6">
          {/* Quick Actions - Prominent at the top */}
          <div className="mb-8">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <Button 
                className="h-16 text-base font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl transition-all duration-200"
                onClick={() => setIsPaymentModalOpen(true)}
              >
                <CreditCard className="w-5 h-5 mr-2" />
                Payment Received From University
              </Button>
              <Button 
                variant="outline" 
                className="h-16 text-base font-semibold border-2 border-gray-300 hover:border-blue-500 hover:bg-blue-50 transition-all duration-200"
                onClick={() => setLocation('/vendor-management')}
              >
                <Plus className="w-5 h-5 mr-2" />
                Manage Vendors
              </Button>
              <Button 
                variant="outline" 
                className="h-16 text-base font-semibold border-2 border-gray-300 hover:border-green-500 hover:bg-green-50 transition-all duration-200"
                onClick={() => setLocation('/university-management')}
              >
                <Plus className="w-5 h-5 mr-2" />
                Manage Universities
              </Button>
              <Button 
                variant="outline" 
                className="h-16 text-base font-semibold border-2 border-gray-300 hover:border-purple-500 hover:bg-purple-50 transition-all duration-200"
                onClick={() => setLocation('/students')}
              >
                <Users className="w-5 h-5 mr-2" />
                Add Student
              </Button>
              <Button 
                variant="outline" 
                className="h-16 text-base font-semibold border-2 border-gray-300 hover:border-orange-500 hover:bg-orange-50 transition-all duration-200"
                onClick={() => setIsBranchPaymentModalOpen(true)}
              >
                <DollarSign className="w-5 h-5 mr-2" />
                Payment Sent To Branch
              </Button>
            </div>
          </div>

          {/* Alert Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
            <Card className="border-red-200 bg-red-50">
              <CardContent className="p-4">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <AlertTriangle className="text-red-500" size={20} />
                  </div>
                  <div className="ml-3 flex-1">
                    <h3 className="text-sm font-medium text-red-800">Unpaid Invoices Alert</h3>
                    <p className="mt-1 text-sm text-red-700">
                      You have <span className="font-semibold">{stats?.unpaidInvoicesCount || 0} unpaid invoices</span>. Confirm if payments are received.
                    </p>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="ml-3 text-red-800 hover:text-red-900"
                    onClick={() => setLocation('/invoices')}
                  >
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-blue-200 bg-blue-50">
              <CardContent className="p-4">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <Info className="text-blue-500" size={20} />
                  </div>
                  <div className="ml-3 flex-1">
                    <h3 className="text-sm font-medium text-blue-800">Pending Tax Calculations</h3>
                    <p className="mt-1 text-sm text-blue-700">
                      <span className="font-semibold">2 commission payments</span> require tax deduction verification.
                    </p>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="ml-3 text-blue-800 hover:text-blue-900"
                  >
                    Review
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                      <FileText className="text-blue-600" size={20} />
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Total Invoices</p>
                    <p className="text-2xl font-bold text-gray-900">{stats?.totalInvoices || 0}</p>
                    <p className="text-sm text-gray-500 mt-1">This month</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <DollarSign className="text-green-600" size={20} />
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Commission Received</p>
                    <p className="text-2xl font-bold text-gray-900">
                      £{parseFloat(stats?.commissionReceived || '0').toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      PKR {(parseFloat(stats?.commissionReceived || '0') * 350).toLocaleString()}
                    </p>
                    <p className="text-sm text-green-600 mt-1 flex items-center">
                      <ArrowUp size={12} className="mr-1" />
                      +12.5% from last month
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                      <Clock className="text-yellow-600" size={20} />
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Pending Payments</p>
                    <p className="text-2xl font-bold text-gray-900">
                      ₨{parseFloat(stats?.pendingPayments || '0').toLocaleString()}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      £{(parseFloat(stats?.pendingPayments || '0') / 350).toLocaleString()}
                    </p>
                    <p className="text-sm text-yellow-600 mt-1">3 universities</p>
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
                    <p className="text-sm font-medium text-gray-500">Active Students</p>
                    <p className="text-2xl font-bold text-gray-900">{stats?.activeStudents || 0}</p>
                    <p className="text-sm text-purple-600 mt-1">+23 this week</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Dashboard Content */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Recent Invoices */}
            <div className="lg:col-span-2">
              <Card>
                <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">Recent Invoices</h3>
                  <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">
                    View All
                  </Button>
                </div>
                <div className="overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          University
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Amount
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Action
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {recentInvoices.map((invoice: any) => {
                        const university = universities.find((u: any) => u.id === invoice.universityId);
                        return (
                          <tr key={invoice.id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">
                                {university?.name || 'Unknown University'}
                              </div>
                              <div className="text-sm text-gray-500">{invoice.invoiceNumber}</div>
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
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              {invoice.status === "pending" ? (
                                <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">
                                  Mark Paid
                                </Button>
                              ) : (
                                <span className="text-gray-400">Completed</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>

            {/* Quick Actions & Information */}
            <div className="space-y-6">
              


              {/* Exchange Rate Card */}
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Current Exchange Rate</h3>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-gray-900">
                      ₨{currentExchangeRate?.rate ? parseFloat(currentExchangeRate.rate).toFixed(2) : '356.75'}
                    </div>
                    <div className="text-sm text-gray-500">per 1 GBP</div>
                    <div className="mt-2 text-xs text-blue-600 flex items-center justify-center">
                      <TrendingUp size={12} className="mr-1" />
                      {currentExchangeRate?.isActive ? 'Active Rate' : 'No Active Rate'}
                    </div>
                    <div className="mt-4 text-xs text-gray-500">
                      Last updated: {currentExchangeRate?.createdAt ? new Date(currentExchangeRate.createdAt).toLocaleString() : 'Not available'}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Currency Converter Widget */}
              <CurrencyConverter />

              {/* Upcoming Payments */}
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Upcoming Payments</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between py-2 border-b border-gray-100">
                      <div>
                        <div className="text-sm font-medium text-gray-900">University of Glasgow</div>
                        <div className="text-xs text-gray-500">Due: Dec 20, 2024</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-900">£9,500</div>
                        <div className="text-xs text-gray-500">12 students</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between py-2">
                      <div>
                        <div className="text-sm font-medium text-gray-900">University of Birmingham</div>
                        <div className="text-xs text-gray-500">Due: Dec 22, 2024</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-900">£14,200</div>
                        <div className="text-xs text-gray-500">18 students</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* System Reminders Section */}
          <div className="mt-8">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-2">System Reminders</h2>
              <p className="text-sm text-gray-600">Important alerts and notifications for your accounting system</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Bank Receipts */}
              <Card className="border-blue-200 bg-blue-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-blue-900">Bank Receipts</h3>
                    <Badge variant="outline" className="text-blue-700 border-blue-300">
                      {reminders?.bankReceipts?.length || 0}
                    </Badge>
                  </div>
                  <p className="text-xs text-blue-700 mb-3">
                    Payments requiring bank confirmations
                  </p>
                  <div className="space-y-2">
                    {reminders?.bankReceipts?.slice(0, 2).map((item: any) => (
                      <div key={item.id} className="text-xs text-blue-600">
                        • {item.title.split(' - ')[1] || item.title} - {item.amount}
                      </div>
                    )) || (
                      <div className="text-xs text-blue-600">
                        No pending receipts
                      </div>
                    )}
                  </div>
                  <Button size="sm" className="w-full mt-3 bg-blue-600 hover:bg-blue-700">
                    View Details
                  </Button>
                </CardContent>
              </Card>

              {/* Unpaid Branches */}
              <Card className="border-orange-200 bg-orange-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-orange-900">Unpaid Branches</h3>
                    <Badge variant="outline" className="text-orange-700 border-orange-300">
                      {reminders?.unpaidBranches?.length || 0}
                    </Badge>
                  </div>
                  <p className="text-xs text-orange-700 mb-3">
                    Commission payments pending
                  </p>
                  <div className="space-y-2">
                    {reminders?.unpaidBranches?.slice(0, 2).map((item: any) => (
                      <div key={item.id} className="text-xs text-orange-600">
                        • {item.entity} - {item.daysOverdue} days
                      </div>
                    )) || (
                      <div className="text-xs text-orange-600">
                        No pending payments
                      </div>
                    )}
                  </div>
                  <Button size="sm" className="w-full mt-3 bg-orange-600 hover:bg-orange-700">
                    Process Payments
                  </Button>
                </CardContent>
              </Card>

              {/* Overdue Invoices */}
              <Card className="border-red-200 bg-red-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-red-900">Overdue Invoices</h3>
                    <Badge variant="outline" className="text-red-700 border-red-300">
                      {reminders?.overdueInvoices?.length || 0}
                    </Badge>
                  </div>
                  <p className="text-xs text-red-700 mb-3">
                    Invoices past due date
                  </p>
                  <div className="space-y-2">
                    {reminders?.overdueInvoices?.slice(0, 2).map((item: any) => (
                      <div key={item.id} className="text-xs text-red-600">
                        • {item.title.split(' - ')[1] || item.entity} - {item.daysOverdue} days overdue
                      </div>
                    )) || (
                      <div className="text-xs text-red-600">
                        No overdue invoices
                      </div>
                    )}
                  </div>
                  <Button size="sm" className="w-full mt-3 bg-red-600 hover:bg-red-700">
                    Send Reminders
                  </Button>
                </CardContent>
              </Card>

              {/* Vendor Conflicts */}
              <Card className="border-purple-200 bg-purple-50">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-purple-900">Vendor Conflicts</h3>
                    <Badge variant="outline" className="text-purple-700 border-purple-300">
                      {reminders?.vendorConflicts?.length || 0}
                    </Badge>
                  </div>
                  <p className="text-xs text-purple-700 mb-3">
                    Assignment conflicts to resolve
                  </p>
                  <div className="space-y-2">
                    {reminders?.vendorConflicts?.slice(0, 2).map((item: any) => (
                      <div key={item.id} className="text-xs text-purple-600">
                        • {item.entity}
                      </div>
                    )) || (
                      <div className="text-xs text-purple-600">
                        No conflicts detected
                      </div>
                    )}
                  </div>
                  <Button size="sm" className="w-full mt-3 bg-purple-600 hover:bg-purple-700">
                    Resolve Conflicts
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <PaymentModal 
        isOpen={isPaymentModalOpen} 
        onClose={() => setIsPaymentModalOpen(false)} 
      />
      
      <InvoiceModal 
        isOpen={isInvoiceModalOpen} 
        onClose={() => setIsInvoiceModalOpen(false)} 
      />

      <ExchangeRateModal 
        isOpen={isExchangeRateModalOpen} 
        onClose={() => setIsExchangeRateModalOpen(false)} 
      />

      <VendorModal 
        isOpen={isVendorModalOpen} 
        onClose={() => setIsVendorModalOpen(false)} 
      />

      <UniversityModal 
        isOpen={isUniversityModalOpen} 
        onClose={() => setIsUniversityModalOpen(false)} 
      />

      <BranchPaymentModal 
        isOpen={isBranchPaymentModalOpen} 
        onClose={() => setIsBranchPaymentModalOpen(false)} 
      />
    </div>
  );
}
