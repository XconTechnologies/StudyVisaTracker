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
    <div className="flex h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <Sidebar />
      
      <div className="flex-1 overflow-hidden">
        <Header title="Dashboard" />
        
        <main className="flex-1 overflow-auto p-4">
          {/* Dashboard Header */}
          <div className="mb-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Dashboard Overview
                </h1>
                <p className="text-slate-600 mt-1 font-medium">Study visa accounting system command center</p>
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
          <div className="mb-4">
            <div className="flex items-center mb-3">
              <h2 className="text-xl font-semibold text-slate-800">Quick Actions</h2>
              <div className="ml-4 flex-1 h-px bg-gradient-to-r from-slate-200 to-transparent"></div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Primary Action - Invoice Management */}
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 group hover:-translate-y-1">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300">
                      <FileText className="text-white" size={20} />
                    </div>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Primary</Badge>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-800 mb-2">Create Invoice</h3>
                  <p className="text-sm text-slate-600 mb-3">Add new university invoice</p>
                  <Button 
                    onClick={() => setIsInvoiceModalOpen(true)}
                    className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    New Invoice
                  </Button>
                </CardContent>
              </Card>

              {/* Commission Payment */}
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 group hover:-translate-y-1">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300">
                      <DollarSign className="text-white" size={20} />
                    </div>
                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">Payment</Badge>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-800 mb-2">Commission Payment</h3>
                  <p className="text-sm text-slate-600 mb-3">Record payment from university</p>
                  <Button 
                    onClick={() => setIsPaymentModalOpen(true)}
                    className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    New Payment
                  </Button>
                </CardContent>
              </Card>

              {/* Branch Payment */}
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 group hover:-translate-y-1">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300">
                      <Building className="text-white" size={20} />
                    </div>
                    <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">Branch</Badge>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-800 mb-2">Branch Payment</h3>
                  <p className="text-sm text-slate-600 mb-3">Record branch payment distribution</p>
                  <Button 
                    onClick={() => setIsBranchPaymentModalOpen(true)}
                    className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    New Branch Payment
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* ======================= ENHANCED SYSTEM REMINDERS SECTION ======================= */}
          <div className="mb-4">
            {/* Ultra-Prominent Header Banner */}
            <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 rounded-2xl p-6 mb-4 shadow-xl border-0 relative overflow-hidden">
              {/* Subtle Background Pattern */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent"></div>
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full translate-x-16 -translate-y-16"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -translate-x-12 translate-y-12"></div>
              
              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-14 h-14 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-xl border border-white/30">
                    <AlertTriangle className="text-white" size={28} />
                  </div>
                  <div>
                    <h2 className="text-3xl font-bold text-white mb-1 drop-shadow-lg">
                      System Reminders
                    </h2>
                    <p className="text-white/90 text-base font-medium">
                      Critical operational alerts requiring attention
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 border border-white/30 shadow-xl">
                    <div className="text-center">
                      <div className="text-3xl font-bold text-white mb-1">
                        {(remindersData.bankReceipts?.length || 0) + 
                         (remindersData.unpaidBranches?.length || 0) + 
                         (remindersData.overdueInvoices?.length || 0) + 
                         (remindersData.vendorConflicts?.length || 0)}
                      </div>
                      <div className="text-white/80 text-sm font-medium">Active Alerts</div>
                    </div>
                    <div className="flex items-center justify-center space-x-2 text-white/90 text-sm font-medium mt-2">
                      <Activity className="w-4 h-4 animate-pulse" />
                      <span>Live Monitor</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Highly Emphasized Reminder Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Bank Receipts */}
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 group hover:-translate-y-1 border-l-4 border-blue-500">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300">
                      <FileText className="text-white" size={20} />
                    </div>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 font-semibold">
                      {remindersData.bankReceipts?.length || 0}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-2">Bank Receipts</h3>
                  <p className="text-slate-600 text-sm">Pending processing</p>
                </CardContent>
              </Card>

              {/* Unpaid Branches */}
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 group hover:-translate-y-1 border-l-4 border-orange-500">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300">
                      <Clock className="text-white" size={20} />
                    </div>
                    <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200 font-semibold">
                      {remindersData.unpaidBranches?.length || 0}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-2">Unpaid Branches</h3>
                  <p className="text-slate-600 text-sm">Pending payments</p>
                </CardContent>
              </Card>

              {/* Overdue Invoices */}
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 group hover:-translate-y-1 border-l-4 border-red-500">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300">
                      <AlertTriangle className="text-white" size={20} />
                    </div>
                    <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 font-semibold">
                      {remindersData.overdueInvoices?.length || 0}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-2">Overdue Invoices</h3>
                  <p className="text-slate-600 text-sm">Past due date</p>
                </CardContent>
              </Card>

              {/* Vendor Conflicts */}
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 group hover:-translate-y-1 border-l-4 border-purple-500">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300">
                      <Info className="text-white" size={20} />
                    </div>
                    <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200 font-semibold">
                      {remindersData.vendorConflicts?.length || 0}
                    </Badge>
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-2">Vendor Conflicts</h3>
                  <p className="text-slate-600 text-sm">Issues needing attention</p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Main Features Navigation */}
          <div className="mb-4">
            <div className="flex items-center mb-3">
              <h2 className="text-xl font-semibold text-slate-800">System Features</h2>
              <div className="ml-4 flex-1 h-px bg-gradient-to-r from-slate-200 to-transparent"></div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Student Management */}
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 group hover:-translate-y-1">
                <CardContent className="p-4">
                  <div className="flex items-center mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300">
                      <Users className="text-white" size={20} />
                    </div>
                    <div className="ml-3">
                      <h3 className="text-lg font-semibold text-slate-800">Student Management</h3>
                      <p className="text-sm text-slate-600">Manage student records and data</p>
                    </div>
                  </div>
                  <Link href="/students">
                    <Button className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                      View Students
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              {/* Invoice Management */}
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 group hover:-translate-y-1">
                <CardContent className="p-4">
                  <div className="flex items-center mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300">
                      <FileText className="text-white" size={20} />
                    </div>
                    <div className="ml-3">
                      <h3 className="text-lg font-semibold text-slate-800">Invoice Management</h3>
                      <p className="text-sm text-slate-600">Track and manage invoices</p>
                    </div>
                  </div>
                  <Link href="/invoices">
                    <Button className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                      View Invoices
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              {/* Commission Payments */}
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 group hover:-translate-y-1">
                <CardContent className="p-4">
                  <div className="flex items-center mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300">
                      <DollarSign className="text-white" size={20} />
                    </div>
                    <div className="ml-3">
                      <h3 className="text-lg font-semibold text-slate-800">Commission Payments</h3>
                      <p className="text-sm text-slate-600">Process commission payments</p>
                    </div>
                  </div>
                  <Link href="/commission-payments">
                    <Button className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                      View Payments
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              {/* Reports & Analytics */}
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 group hover:-translate-y-1">
                <CardContent className="p-4">
                  <div className="flex items-center mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300">
                      <BarChart3 className="text-white" size={20} />
                    </div>
                    <div className="ml-3">
                      <h3 className="text-lg font-semibold text-slate-800">Reports & Analytics</h3>
                      <p className="text-sm text-slate-600">View detailed reports and analytics</p>
                    </div>
                  </div>
                  <Link href="/reports">
                    <Button className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                      View Reports
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              {/* Ledger Entries */}
              <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-all duration-300 group hover:-translate-y-1">
                <CardContent className="p-4">
                  <div className="flex items-center mb-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300">
                      <BookOpen className="text-white" size={20} />
                    </div>
                    <div className="ml-3">
                      <h3 className="text-lg font-semibold text-slate-800">Ledger Entries</h3>
                      <p className="text-sm text-slate-600">View financial ledger entries</p>
                    </div>
                  </div>
                  <Link href="/ledger">
                    <Button className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white border-0 shadow-lg hover:shadow-xl transition-all duration-300">
                      View Ledger
                    </Button>
                  </Link>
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