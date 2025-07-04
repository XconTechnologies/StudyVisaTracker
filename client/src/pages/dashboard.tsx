import React, { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Plus, 
  FileText, 
  Clock, 
  AlertTriangle, 
  Info, 
  Users, 
  BookOpen, 
  Download,
  Building,
  DollarSign,
  Activity,
  BarChart3,
  User,
  Settings
} from "lucide-react";
import { Link } from "wouter";
import InvoiceModal from "@/components/modals/invoice-modal";
import PaymentModal from "@/components/modals/payment-modal";
import VendorModal from "@/components/modals/vendor-modal";
import UniversityModal from "@/components/modals/university-modal";
import BranchPaymentModal from "@/components/modals/branch-payment-modal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Dashboard() {
  const queryClient = useQueryClient();
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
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
                <p className="text-gray-600 mt-1">Overview of your study visa accounting system</p>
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
                    className="w-full bg-blue-600 hover:bg-blue-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    New Invoice
                  </Button>
                </CardContent>
              </Card>

              {/* Commission Payment */}
              <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 transform hover:scale-105 transition-transform duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
                      <DollarSign className="text-white" size={20} />
                    </div>
                    <Badge variant="secondary" className="bg-green-100 text-green-800">Payment</Badge>
                  </div>
                  <h3 className="text-lg font-semibold text-green-900 mb-2">Commission Payment</h3>
                  <p className="text-sm text-green-700 mb-4">Record payment from university</p>
                  <Button 
                    onClick={() => setIsPaymentModalOpen(true)}
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    New Payment
                  </Button>
                </CardContent>
              </Card>

              {/* Branch Payment */}
              <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 transform hover:scale-105 transition-transform duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
                      <Building className="text-white" size={20} />
                    </div>
                    <Badge variant="secondary" className="bg-purple-100 text-purple-800">Branch</Badge>
                  </div>
                  <h3 className="text-lg font-semibold text-purple-900 mb-2">Branch Payment</h3>
                  <p className="text-sm text-purple-700 mb-4">Record branch payment distribution</p>
                  <Button 
                    onClick={() => setIsBranchPaymentModalOpen(true)}
                    className="w-full bg-purple-600 hover:bg-purple-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    New Branch Payment
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* ======================= ENHANCED SYSTEM REMINDERS SECTION ======================= */}
          <div className="mb-8">
            {/* Ultra-Prominent Header Banner */}
            <div className="bg-gradient-to-r from-red-500 via-red-600 to-orange-500 rounded-2xl p-10 mb-8 shadow-2xl border-4 border-red-300 relative overflow-hidden">
              {/* Background Pattern */}
              <div className="absolute inset-0 bg-gradient-to-br from-red-400/20 to-orange-400/20"></div>
              <div className="absolute top-0 left-0 w-32 h-32 bg-white/10 rounded-full -translate-x-16 -translate-y-16"></div>
              <div className="absolute bottom-0 right-0 w-40 h-40 bg-white/10 rounded-full translate-x-20 translate-y-20"></div>
              
              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center space-x-6">
                  <div className="w-20 h-20 bg-white/25 rounded-3xl flex items-center justify-center shadow-2xl border-2 border-white/30">
                    <AlertTriangle className="text-white" size={40} />
                  </div>
                  <div>
                    <h2 className="text-5xl font-black text-white mb-3 drop-shadow-lg">
                      SYSTEM REMINDERS
                    </h2>
                    <p className="text-white/95 text-xl font-medium">
                      🚨 Critical operational alerts requiring immediate attention
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="bg-white/25 backdrop-blur-sm rounded-2xl p-4 border border-white/30 shadow-xl">
                    <Badge className="bg-white/30 text-white border-white/40 text-2xl px-6 py-3 mb-3 shadow-lg font-bold">
                      {(remindersData.bankReceipts?.length || 0) + 
                       (remindersData.unpaidBranches?.length || 0) + 
                       (remindersData.overdueInvoices?.length || 0) + 
                       (remindersData.vendorConflicts?.length || 0)} TOTAL ALERTS
                    </Badge>
                    <div className="flex items-center justify-center space-x-2 text-white/95 text-lg font-semibold">
                      <Activity className="w-6 h-6 animate-pulse" />
                      <span>LIVE MONITORING</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Highly Emphasized Reminder Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {/* Bank Receipts */}
              <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-l-8 border-blue-500 hover:shadow-2xl transition-all duration-300 transform hover:scale-110 hover:-translate-y-2 border-4 border-blue-200">
                <CardContent className="p-8">
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-16 h-16 bg-blue-500 rounded-3xl flex items-center justify-center shadow-2xl">
                      <FileText className="text-white" size={28} />
                    </div>
                    <Badge variant="secondary" className="bg-blue-100 text-blue-800 text-xl px-5 py-2 shadow-lg font-bold border-2 border-blue-300">
                      {remindersData.bankReceipts?.length || 0}
                    </Badge>
                  </div>
                  <h3 className="text-2xl font-black text-blue-900 mb-3">BANK RECEIPTS</h3>
                  <p className="text-blue-700 text-lg font-semibold">⏳ Pending bank receipt processing</p>
                </CardContent>
              </Card>

              {/* Unpaid Branches */}
              <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-l-8 border-orange-500 hover:shadow-2xl transition-all duration-300 transform hover:scale-110 hover:-translate-y-2 border-4 border-orange-200">
                <CardContent className="p-8">
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-16 h-16 bg-orange-500 rounded-3xl flex items-center justify-center shadow-2xl">
                      <Clock className="text-white" size={28} />
                    </div>
                    <Badge variant="secondary" className="bg-orange-100 text-orange-800 text-xl px-5 py-2 shadow-lg font-bold border-2 border-orange-300">
                      {remindersData.unpaidBranches?.length || 0}
                    </Badge>
                  </div>
                  <h3 className="text-2xl font-black text-orange-900 mb-3">UNPAID BRANCHES</h3>
                  <p className="text-orange-700 text-lg font-semibold">💰 Branches with pending payments</p>
                </CardContent>
              </Card>

              {/* Overdue Invoices */}
              <Card className="bg-gradient-to-br from-red-50 to-red-100 border-l-8 border-red-500 hover:shadow-2xl transition-all duration-300 transform hover:scale-110 hover:-translate-y-2 border-4 border-red-200">
                <CardContent className="p-8">
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-16 h-16 bg-red-500 rounded-3xl flex items-center justify-center shadow-2xl">
                      <AlertTriangle className="text-white" size={28} />
                    </div>
                    <Badge variant="secondary" className="bg-red-100 text-red-800 text-xl px-5 py-2 shadow-lg font-bold border-2 border-red-300">
                      {remindersData.overdueInvoices?.length || 0}
                    </Badge>
                  </div>
                  <h3 className="text-2xl font-black text-red-900 mb-3">OVERDUE INVOICES</h3>
                  <p className="text-red-700 text-lg font-semibold">🔴 Invoices past due date</p>
                </CardContent>
              </Card>

              {/* Vendor Conflicts */}
              <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-l-8 border-purple-500 hover:shadow-2xl transition-all duration-300 transform hover:scale-110 hover:-translate-y-2 border-4 border-purple-200">
                <CardContent className="p-8">
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-16 h-16 bg-purple-500 rounded-3xl flex items-center justify-center shadow-2xl">
                      <Info className="text-white" size={28} />
                    </div>
                    <Badge variant="secondary" className="bg-purple-100 text-purple-800 text-xl px-5 py-2 shadow-lg font-bold border-2 border-purple-300">
                      {remindersData.vendorConflicts?.length || 0}
                    </Badge>
                  </div>
                  <h3 className="text-2xl font-black text-purple-900 mb-3">VENDOR CONFLICTS</h3>
                  <p className="text-purple-700 text-lg font-semibold">⚠️ Vendor issues requiring attention</p>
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
                      <p className="text-sm text-purple-700">Manage student records and data</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <Link href="/students">
                      <Button className="w-full bg-purple-600 hover:bg-purple-700">
                        View Students
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Invoice Management */}
              <Card className="bg-gradient-to-br from-blue-50 to-sky-100 border-blue-200 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                        <FileText className="text-white" size={20} />
                      </div>
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-semibold text-blue-900">Invoice Management</h3>
                      <p className="text-sm text-blue-700">Track and manage invoices</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <Link href="/invoices">
                      <Button className="w-full bg-blue-600 hover:bg-blue-700">
                        View Invoices
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Commission Payments */}
              <Card className="bg-gradient-to-br from-green-50 to-emerald-100 border-green-200 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
                        <DollarSign className="text-white" size={20} />
                      </div>
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-semibold text-green-900">Commission Payments</h3>
                      <p className="text-sm text-green-700">Process commission payments</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <Link href="/commission-payments">
                      <Button className="w-full bg-green-600 hover:bg-green-700">
                        View Payments
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Reports & Analytics */}
              <Card className="bg-gradient-to-br from-amber-50 to-orange-100 border-amber-200 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-amber-500 rounded-lg flex items-center justify-center">
                        <BarChart3 className="text-white" size={20} />
                      </div>
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-semibold text-amber-900">Reports & Analytics</h3>
                      <p className="text-sm text-amber-700">View detailed reports and analytics</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <Link href="/reports">
                      <Button className="w-full bg-amber-600 hover:bg-amber-700">
                        View Reports
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Ledger Entries */}
              <Card className="bg-gradient-to-br from-red-50 to-pink-100 border-red-200 hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-red-500 rounded-lg flex items-center justify-center">
                        <BookOpen className="text-white" size={20} />
                      </div>
                    </div>
                    <div className="ml-4">
                      <h3 className="text-lg font-semibold text-red-900">Ledger Entries</h3>
                      <p className="text-sm text-red-700">View financial ledger entries</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <Link href="/ledger">
                      <Button className="w-full bg-red-600 hover:bg-red-700">
                        View Ledger
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>

      {/* Modals */}
      <InvoiceModal
        isOpen={isInvoiceModalOpen}
        onClose={() => setIsInvoiceModalOpen(false)}
      />

      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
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