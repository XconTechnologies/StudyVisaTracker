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
  Download,
  BookOpen,
  Settings,
  HelpCircle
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

  const { data: reminders = {} } = useQuery({
    queryKey: ["/api/reminders"],
  });

  // Type-safe access to reminders data
  const remindersData = reminders as {
    bankReceipts?: any[];
    unpaidBranches?: any[];
    overdueInvoices?: any[];
    vendorConflicts?: any[];
  };

  const handleExportStats = async () => {
    try {
      // Export functionality temporarily disabled for security
      console.log("Export functionality available in full version");
    } catch (error) {
      console.error("Failed to export stats:", error);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      
      <div className="flex-1 overflow-hidden">
        <Header title="Dashboard" />
        
        <main className="flex-1 overflow-auto p-6">
          {/* Dashboard Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
                <p className="text-gray-600 mt-1">Welcome to Dunya Consultants Management System</p>
              </div>
              <div className="flex items-center space-x-4">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      Export
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={handleExportStats}>
                      <Download className="h-4 w-4 mr-2" />
                      Export Dashboard Stats
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </div>

          {/* Quick Actions Section */}
          <div className="mb-8">
            <div className="flex items-center mb-6">
              <h2 className="text-xl font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Quick Actions
              </h2>
              <div className="ml-4 flex-1 h-px bg-gradient-to-r from-blue-200 to-purple-200"></div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Primary Action - Invoice Management */}
              <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 transform hover:scale-105 transition-transform duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                      <FileText className="text-white" size={20} />
                    </div>
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">Primary</Badge>
                  </div>
                  <h3 className="text-lg font-semibold text-blue-900 mb-2">Create Invoice</h3>
                  <p className="text-sm text-blue-700 mb-4">Add new university invoice</p>
                  <Button 
                    onClick={() => setIsInvoiceModalOpen(true)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    New Invoice
                  </Button>
                </CardContent>
              </Card>

              {/* Secondary Actions */}
              <Card className="hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
                      <CreditCard className="text-white" size={20} />
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Record Payment</h3>
                  <p className="text-sm text-gray-600 mb-4">Log commission payment</p>
                  <Button 
                    onClick={() => setIsPaymentModalOpen(true)}
                    variant="outline" 
                    className="w-full"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    New Payment
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
                      <FolderOutput className="text-white" size={20} />
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Branch Payment</h3>
                  <p className="text-sm text-gray-600 mb-4">Record branch payment</p>
                  <Button 
                    onClick={() => setIsBranchPaymentModalOpen(true)}
                    variant="outline" 
                    className="w-full"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    New Branch Payment
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-yellow-500 rounded-lg flex items-center justify-center">
                      <TrendingUp className="text-white" size={20} />
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Exchange Rate</h3>
                  <p className="text-sm text-gray-600 mb-4">Update current rate</p>
                  <Button 
                    onClick={() => setIsExchangeRateModalOpen(true)}
                    variant="outline" 
                    className="w-full"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Set Rate
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center">
                      <Users className="text-white" size={20} />
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Add Vendor</h3>
                  <p className="text-sm text-gray-600 mb-4">Register new vendor</p>
                  <Button 
                    onClick={() => setIsVendorModalOpen(true)}
                    variant="outline" 
                    className="w-full"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    New Vendor
                  </Button>
                </CardContent>
              </Card>

              <Card className="hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-indigo-500 rounded-lg flex items-center justify-center">
                      <FileText className="text-white" size={20} />
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Add University</h3>
                  <p className="text-sm text-gray-600 mb-4">Register new university</p>
                  <Button 
                    onClick={() => setIsUniversityModalOpen(true)}
                    variant="outline" 
                    className="w-full"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    New University
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* System Reminders Section */}
          <div className="mb-8">
            <div className="flex items-center mb-6">
              <h2 className="text-xl font-semibold bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                System Reminders
              </h2>
              <div className="ml-4 flex-1 h-px bg-gradient-to-r from-red-200 to-orange-200"></div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Bank Receipts */}
              <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-l-4 border-blue-500 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                      <FileText className="text-white" size={16} />
                    </div>
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                      {remindersData.bankReceipts?.length || 0}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-semibold text-blue-900 mb-2">Bank Receipts</h3>
                  <p className="text-sm text-blue-700">Pending bank receipt processing</p>
                </CardContent>
              </Card>

              {/* Unpaid Branches */}
              <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-l-4 border-orange-500 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
                      <Clock className="text-white" size={16} />
                    </div>
                    <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                      {remindersData.unpaidBranches?.length || 0}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-semibold text-orange-900 mb-2">Unpaid Branches</h3>
                  <p className="text-sm text-orange-700">Branches with pending payments</p>
                </CardContent>
              </Card>

              {/* Overdue Invoices */}
              <Card className="bg-gradient-to-br from-red-50 to-red-100 border-l-4 border-red-500 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center">
                      <AlertTriangle className="text-white" size={16} />
                    </div>
                    <Badge variant="secondary" className="bg-red-100 text-red-800">
                      {remindersData.overdueInvoices?.length || 0}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-semibold text-red-900 mb-2">Overdue Invoices</h3>
                  <p className="text-sm text-red-700">Invoices past due date</p>
                </CardContent>
              </Card>

              {/* Vendor Conflicts */}
              <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-l-4 border-purple-500 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                      <Info className="text-white" size={16} />
                    </div>
                    <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                      {remindersData.vendorConflicts?.length || 0}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-semibold text-purple-900 mb-2">Vendor Conflicts</h3>
                  <p className="text-sm text-purple-700">Vendor issues requiring attention</p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* System Reminders Section */}
          <div className="mb-8">
            <div className="flex items-center mb-6">
              <h2 className="text-xl font-semibold bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                System Reminders
              </h2>
              <div className="ml-4 flex-1 h-px bg-gradient-to-r from-red-200 to-orange-200"></div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Bank Receipts */}
              <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-l-4 border-blue-500 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                      <FileText className="text-white" size={16} />
                    </div>
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                      {remindersData.bankReceipts?.length || 0}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-semibold text-blue-900 mb-2">Bank Receipts</h3>
                  <p className="text-sm text-blue-700">Pending bank receipt processing</p>
                </CardContent>
              </Card>

              {/* Unpaid Branches */}
              <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-l-4 border-orange-500 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
                      <Clock className="text-white" size={16} />
                    </div>
                    <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                      {remindersData.unpaidBranches?.length || 0}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-semibold text-orange-900 mb-2">Unpaid Branches</h3>
                  <p className="text-sm text-orange-700">Branches with pending payments</p>
                </CardContent>
              </Card>

              {/* Overdue Invoices */}
              <Card className="bg-gradient-to-br from-red-50 to-red-100 border-l-4 border-red-500 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center">
                      <AlertTriangle className="text-white" size={16} />
                    </div>
                    <Badge variant="secondary" className="bg-red-100 text-red-800">
                      {remindersData.overdueInvoices?.length || 0}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-semibold text-red-900 mb-2">Overdue Invoices</h3>
                  <p className="text-sm text-red-700">Invoices past due date</p>
                </CardContent>
              </Card>

              {/* Vendor Conflicts */}
              <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-l-4 border-purple-500 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                      <Info className="text-white" size={16} />
                    </div>
                    <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                      {remindersData.vendorConflicts?.length || 0}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-semibold text-purple-900 mb-2">Vendor Conflicts</h3>
                  <p className="text-sm text-purple-700">Vendor issues requiring attention</p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Main Features Navigation */}
          <div className="mb-8">
            <div className="flex items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">System Features</h2>
              <div className="ml-4 flex-1 h-px bg-gray-200"></div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Student Management */}
              <Card className="bg-gradient-to-br from-purple-50 to-violet-100 border-purple-200 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
                        <Users className="text-white" size={20} />
                      </div>
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-semibold text-purple-900">Student Management</h3>
                      <p className="text-sm text-purple-700 mt-1">Manage student records and applications</p>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="ml-auto text-purple-800 hover:text-purple-900"
                      onClick={() => setLocation('/students')}
                    >
                      Open →
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Reports & Analytics */}
              <Card className="bg-gradient-to-br from-orange-50 to-red-100 border-orange-200 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center">
                        <TrendingUp className="text-white" size={20} />
                      </div>
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-semibold text-orange-900">Reports & Analytics</h3>
                      <p className="text-sm text-orange-700 mt-1">View comprehensive reports and insights</p>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="ml-auto text-orange-800 hover:text-orange-900"
                      onClick={() => setLocation('/reports')}
                    >
                      Open →
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Entity Mapping */}
              <Card className="bg-gradient-to-br from-teal-50 to-cyan-100 border-teal-200 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-teal-500 rounded-lg flex items-center justify-center">
                        <Users className="text-white" size={20} />
                      </div>
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-semibold text-teal-900">Entity Mapping</h3>
                      <p className="text-sm text-teal-700 mt-1">Manage relationships and mappings</p>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="ml-auto text-teal-800 hover:text-teal-900"
                      onClick={() => setLocation('/entity-mapping')}
                    >
                      Open →
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Ledger */}
              <Card className="bg-gradient-to-br from-gray-50 to-slate-100 border-gray-200 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-gray-500 rounded-lg flex items-center justify-center">
                        <BookOpen className="text-white" size={20} />
                      </div>
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-semibold text-gray-900">Financial Ledger</h3>
                      <p className="text-sm text-gray-700 mt-1">View detailed financial records</p>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="ml-auto text-gray-800 hover:text-gray-900"
                      onClick={() => setLocation('/ledger')}
                    >
                      Open →
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Settings */}
              <Card className="bg-gradient-to-br from-slate-50 to-gray-100 border-slate-200 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-slate-500 rounded-lg flex items-center justify-center">
                        <Settings className="text-white" size={20} />
                      </div>
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-semibold text-slate-900">System Settings</h3>
                      <p className="text-sm text-slate-700 mt-1">Configure system preferences</p>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="ml-auto text-slate-800 hover:text-slate-900"
                      onClick={() => setLocation('/settings')}
                    >
                      Open →
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Help & Support */}
              <Card className="bg-gradient-to-br from-blue-50 to-indigo-100 border-blue-200 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                        <HelpCircle className="text-white" size={20} />
                      </div>
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-semibold text-blue-900">Help & Support</h3>
                      <p className="text-sm text-blue-700 mt-1">Get help and system documentation</p>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="ml-auto text-blue-800 hover:text-blue-900"
                      onClick={() => setLocation('/help')}
                    >
                      Open →
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>

      {/* Modals */}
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