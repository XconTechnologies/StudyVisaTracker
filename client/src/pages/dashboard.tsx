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
        
        <main className="flex-1 overflow-auto p-3">
          {/* Dashboard Header */}
          <div className="mb-3">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Dashboard
                </h1>
                <p className="text-slate-600 text-sm font-medium">Study visa accounting system</p>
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
          <div className="mb-3">
            <div className="flex items-center mb-2">
              <h2 className="text-lg font-semibold text-slate-800">Quick Actions</h2>
              <div className="ml-3 flex-1 h-px bg-gradient-to-r from-slate-200 to-transparent"></div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {/* Primary Action - Invoice Management */}
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-md hover:shadow-lg transition-all duration-200 group">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-md">
                      <FileText className="text-white" size={18} />
                    </div>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs">Primary</Badge>
                  </div>
                  <h3 className="text-base font-semibold text-slate-800 mb-1">Create Invoice</h3>
                  <p className="text-xs text-slate-600 mb-2">Add new university invoice</p>
                  <Button 
                    onClick={() => setIsInvoiceModalOpen(true)}
                    size="sm"
                    className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-0 shadow-md hover:shadow-lg transition-all duration-200"
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    New Invoice
                  </Button>
                </CardContent>
              </Card>

              {/* Commission Payment */}
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-md hover:shadow-lg transition-all duration-200 group">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-center shadow-md">
                      <DollarSign className="text-white" size={18} />
                    </div>
                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs">Payment</Badge>
                  </div>
                  <h3 className="text-base font-semibold text-slate-800 mb-1">Commission Payment</h3>
                  <p className="text-xs text-slate-600 mb-2">Record payment from university</p>
                  <Button 
                    onClick={() => setIsPaymentModalOpen(true)}
                    size="sm"
                    className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white border-0 shadow-md hover:shadow-lg transition-all duration-200"
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    New Payment
                  </Button>
                </CardContent>
              </Card>

              {/* Branch Payment */}
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-md hover:shadow-lg transition-all duration-200 group">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center shadow-md">
                      <Building className="text-white" size={18} />
                    </div>
                    <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200 text-xs">Branch</Badge>
                  </div>
                  <h3 className="text-base font-semibold text-slate-800 mb-1">Branch Payment</h3>
                  <p className="text-xs text-slate-600 mb-2">Record branch payment distribution</p>
                  <Button 
                    onClick={() => setIsBranchPaymentModalOpen(true)}
                    size="sm"
                    className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white border-0 shadow-md hover:shadow-lg transition-all duration-200"
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    New Branch Payment
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* System Reminders Section */}
          <div className="mb-3">
            {/* Compact Header Banner */}
            <div className="bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 rounded-xl p-4 mb-3 shadow-lg border-0 relative overflow-hidden">
              {/* Subtle Background Pattern */}
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent"></div>
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full translate-x-16 -translate-y-16"></div>
              <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full -translate-x-12 translate-y-12"></div>
              
              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-lg border border-white/30">
                    <AlertTriangle className="text-white" size={20} />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white drop-shadow-lg">
                      System Reminders
                    </h2>
                    <p className="text-white/90 text-sm font-medium">
                      Critical operational alerts
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="bg-white/20 backdrop-blur-sm rounded-xl p-3 border border-white/30 shadow-lg">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-white mb-1">
                        {(remindersData.bankReceipts?.length || 0) + 
                         (remindersData.unpaidBranches?.length || 0) + 
                         (remindersData.overdueInvoices?.length || 0) + 
                         (remindersData.vendorConflicts?.length || 0)}
                      </div>
                      <div className="text-white/80 text-xs font-medium">Active Alerts</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Compact Reminder Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {/* Bank Receipts */}
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-md hover:shadow-lg transition-all duration-200 group border-l-4 border-blue-500">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-md">
                      <FileText className="text-white" size={14} />
                    </div>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs font-semibold px-2 py-1">
                      {remindersData.bankReceipts?.length || 0}
                    </Badge>
                  </div>
                  <h3 className="text-sm font-bold text-slate-800 mb-1">Bank Receipts</h3>
                  <p className="text-slate-600 text-xs">Pending processing</p>
                </CardContent>
              </Card>

              {/* Unpaid Branches */}
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-md hover:shadow-lg transition-all duration-200 group border-l-4 border-orange-500">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-orange-600 rounded-lg flex items-center justify-center shadow-md">
                      <Clock className="text-white" size={14} />
                    </div>
                    <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200 text-xs font-semibold px-2 py-1">
                      {remindersData.unpaidBranches?.length || 0}
                    </Badge>
                  </div>
                  <h3 className="text-sm font-bold text-slate-800 mb-1">Unpaid Branches</h3>
                  <p className="text-slate-600 text-xs">Pending payments</p>
                </CardContent>
              </Card>

              {/* Overdue Invoices */}
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-md hover:shadow-lg transition-all duration-200 group border-l-4 border-red-500">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-red-600 rounded-lg flex items-center justify-center shadow-md">
                      <AlertTriangle className="text-white" size={14} />
                    </div>
                    <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 text-xs font-semibold px-2 py-1">
                      {remindersData.overdueInvoices?.length || 0}
                    </Badge>
                  </div>
                  <h3 className="text-sm font-bold text-slate-800 mb-1">Overdue Invoices</h3>
                  <p className="text-slate-600 text-xs">Past due date</p>
                </CardContent>
              </Card>

              {/* Vendor Conflicts */}
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-md hover:shadow-lg transition-all duration-200 group border-l-4 border-purple-500">
                <CardContent className="p-3">
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center shadow-md">
                      <Info className="text-white" size={14} />
                    </div>
                    <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200 text-xs font-semibold px-2 py-1">
                      {remindersData.vendorConflicts?.length || 0}
                    </Badge>
                  </div>
                  <h3 className="text-sm font-bold text-slate-800 mb-1">Vendor Conflicts</h3>
                  <p className="text-slate-600 text-xs">Issues needing attention</p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* System Features Navigation */}
          <div className="mb-2">
            <div className="flex items-center mb-2">
              <h2 className="text-lg font-semibold text-slate-800">System Features</h2>
              <div className="ml-3 flex-1 h-px bg-gradient-to-r from-slate-200 to-transparent"></div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {/* Student Management */}
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-md hover:shadow-lg transition-all duration-200 group">
                <CardContent className="p-2">
                  <div className="text-center">
                    <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center shadow-md mx-auto mb-2">
                      <Users className="text-white" size={14} />
                    </div>
                    <h3 className="text-xs font-semibold text-slate-800 mb-1">Students</h3>
                    <Link href="/students">
                      <Button size="sm" className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white border-0 shadow-md hover:shadow-lg transition-all duration-200 text-xs py-1">
                        View
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Invoice Management */}
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-md hover:shadow-lg transition-all duration-200 group">
                <CardContent className="p-2">
                  <div className="text-center">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center shadow-md mx-auto mb-2">
                      <FileText className="text-white" size={14} />
                    </div>
                    <h3 className="text-xs font-semibold text-slate-800 mb-1">Invoices</h3>
                    <Link href="/invoices">
                      <Button size="sm" className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-0 shadow-md hover:shadow-lg transition-all duration-200 text-xs py-1">
                        View
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Commission Payments */}
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-md hover:shadow-lg transition-all duration-200 group">
                <CardContent className="p-2">
                  <div className="text-center">
                    <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-center shadow-md mx-auto mb-2">
                      <DollarSign className="text-white" size={14} />
                    </div>
                    <h3 className="text-xs font-semibold text-slate-800 mb-1">Payments</h3>
                    <Link href="/commission-payments">
                      <Button size="sm" className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white border-0 shadow-md hover:shadow-lg transition-all duration-200 text-xs py-1">
                        View
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Reports & Analytics */}
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-md hover:shadow-lg transition-all duration-200 group">
                <CardContent className="p-2">
                  <div className="text-center">
                    <div className="w-8 h-8 bg-gradient-to-br from-amber-500 to-amber-600 rounded-lg flex items-center justify-center shadow-md mx-auto mb-2">
                      <BarChart3 className="text-white" size={14} />
                    </div>
                    <h3 className="text-xs font-semibold text-slate-800 mb-1">Reports</h3>
                    <Link href="/reports">
                      <Button size="sm" className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white border-0 shadow-md hover:shadow-lg transition-all duration-200 text-xs py-1">
                        View
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Ledger Entries */}
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-md hover:shadow-lg transition-all duration-200 group">
                <CardContent className="p-2">
                  <div className="text-center">
                    <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-red-600 rounded-lg flex items-center justify-center shadow-md mx-auto mb-2">
                      <BookOpen className="text-white" size={14} />
                    </div>
                    <h3 className="text-xs font-semibold text-slate-800 mb-1">Ledger</h3>
                    <Link href="/ledger">
                      <Button size="sm" className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white border-0 shadow-md hover:shadow-lg transition-all duration-200 text-xs py-1">
                        View
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Analytics */}
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-md hover:shadow-lg transition-all duration-200 group">
                <CardContent className="p-2">
                  <div className="text-center">
                    <div className="w-8 h-8 bg-gradient-to-br from-teal-500 to-teal-600 rounded-lg flex items-center justify-center shadow-md mx-auto mb-2">
                      <Activity className="text-white" size={14} />
                    </div>
                    <h3 className="text-xs font-semibold text-slate-800 mb-1">Analytics</h3>
                    <Link href="/analytics">
                      <Button size="sm" className="w-full bg-gradient-to-r from-teal-500 to-teal-600 hover:from-teal-600 hover:to-teal-700 text-white border-0 shadow-md hover:shadow-lg transition-all duration-200 text-xs py-1">
                        View
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Settings */}
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-md hover:shadow-lg transition-all duration-200 group">
                <CardContent className="p-2">
                  <div className="text-center">
                    <div className="w-8 h-8 bg-gradient-to-br from-gray-500 to-gray-600 rounded-lg flex items-center justify-center shadow-md mx-auto mb-2">
                      <Settings className="text-white" size={14} />
                    </div>
                    <h3 className="text-xs font-semibold text-slate-800 mb-1">Settings</h3>
                    <Link href="/settings">
                      <Button size="sm" className="w-full bg-gradient-to-r from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700 text-white border-0 shadow-md hover:shadow-lg transition-all duration-200 text-xs py-1">
                        View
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