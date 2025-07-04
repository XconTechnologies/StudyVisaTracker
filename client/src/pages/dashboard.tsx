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
  Settings,
  Landmark,
  UserPlus
} from "lucide-react";
import { Link } from "wouter";
import InvoiceModal from "@/components/modals/invoice-modal";
import PaymentModal from "@/components/modals/payment-modal";
import VendorModal from "@/components/modals/vendor-modal";
import UniversityModal from "@/components/modals/university-modal";
import BranchPaymentModal from "@/components/modals/branch-payment-modal";
import StudentModal from "@/components/modals/student-modal";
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
  const [isStudentModalOpen, setIsStudentModalOpen] = useState(false);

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
        
        <main className="flex-1 overflow-x-auto overflow-y-auto p-3 w-full min-w-0" style={{ maxHeight: 'calc(100vh - 60px)' }}>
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

          {/* Reminders Section */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">Reminders</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 w-full min-w-0">
              {/* Payments Not Sent to Branches */}
              <Card className="bg-orange-50 border-l-4 border-orange-500 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
                          <Building className="text-white" size={18} />
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-orange-800">Unpaid Branches</h3>
                          <p className="text-xs text-orange-600">Commission payments pending</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="bg-orange-100 text-orange-700 border-orange-300">
                        {remindersData.unpaidBranches?.length || 0}
                      </Badge>
                    </div>
                    {remindersData.unpaidBranches?.length > 0 && (
                      <div className="text-xs text-orange-700 bg-orange-100 p-2 rounded">
                        <p className="font-medium">Latest pending:</p>
                        <p>{remindersData.unpaidBranches[0]?.title || 'Branch payment distribution required'}</p>
                        <p className="text-orange-600 mt-1">Amount: {remindersData.unpaidBranches[0]?.amount || 'Various amounts'}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Overdue Invoices */}
              <Card className="bg-red-50 border-l-4 border-red-500 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center">
                          <AlertTriangle className="text-white" size={18} />
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-red-800">Overdue Invoices</h3>
                          <p className="text-xs text-red-600">Past payment due dates</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="bg-red-100 text-red-700 border-red-300">
                        {remindersData.overdueInvoices?.length || 0}
                      </Badge>
                    </div>
                    {remindersData.overdueInvoices?.length > 0 && (
                      <div className="text-xs text-red-700 bg-red-100 p-2 rounded">
                        <p className="font-medium">Most overdue:</p>
                        <p>{remindersData.overdueInvoices[0]?.title || 'University payment overdue'}</p>
                        <p className="text-red-600 mt-1">
                          {remindersData.overdueInvoices[0]?.daysOverdue ? 
                            `${remindersData.overdueInvoices[0].daysOverdue} days overdue` : 
                            'Follow up required'
                          }
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Vendor Conflicts */}
              <Card className="bg-purple-50 border-l-4 border-purple-500 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                          <Info className="text-white" size={18} />
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-purple-800">Vendor Conflicts</h3>
                          <p className="text-xs text-purple-600">Portal & payment disputes</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="bg-purple-100 text-purple-700 border-purple-300">
                        {remindersData.vendorConflicts?.length || 0}
                      </Badge>
                    </div>
                    {remindersData.vendorConflicts?.length > 0 && (
                      <div className="text-xs text-purple-700 bg-purple-100 p-2 rounded">
                        <p className="font-medium">Active conflict:</p>
                        <p>{remindersData.vendorConflicts[0]?.title || 'Vendor issue requiring resolution'}</p>
                        <p className="text-purple-600 mt-1">
                          Status: {remindersData.vendorConflicts[0]?.status || 'Investigation needed'}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Bank Reminders */}
              <Card className="bg-blue-50 border-l-4 border-blue-500 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                          <Landmark className="text-white" size={18} />
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-blue-800">Bank Receipts</h3>
                          <p className="text-xs text-blue-600">Awaiting reconciliation</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-300">
                        {remindersData.bankReceipts?.length || 0}
                      </Badge>
                    </div>
                    {remindersData.bankReceipts?.length > 0 && (
                      <div className="text-xs text-blue-700 bg-blue-100 p-2 rounded">
                        <p className="font-medium">Recent receipt:</p>
                        <p>{remindersData.bankReceipts[0]?.title || 'Bank transaction pending'}</p>
                        <p className="text-blue-600 mt-1">
                          Entity: {remindersData.bankReceipts[0]?.entity || 'Various accounts'}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Quick Actions Section */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">Quick Actions</h2>
            
            <div className="overflow-x-auto w-full">
              <div className="flex flex-wrap gap-4 min-w-max"
                   style={{ minWidth: '1200px' }}>
              {/* Add Vendor */}
              <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200 min-w-0 flex-shrink-0 w-48">
                <CardContent className="p-4">
                  <div className="text-center min-w-0">
                    <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-3">
                      <User className="text-white" size={20} />
                    </div>
                    <h3 className="text-sm font-medium text-gray-700 mb-3 truncate">Add Vendor</h3>
                    <Button 
                      onClick={() => setIsVendorModalOpen(true)}
                      className="w-full bg-orange-500 hover:bg-orange-600 text-white text-xs"
                      size="sm"
                    >
                      Add Vendor
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Add Student */}
              <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-4">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Users className="text-white" size={20} />
                    </div>
                    <h3 className="text-sm font-medium text-gray-700 mb-3">Add Student</h3>
                    <Button 
                      onClick={() => setIsStudentModalOpen(true)}
                      className="w-full bg-blue-500 hover:bg-blue-600 text-white"
                      size="sm"
                    >
                      Add Student
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Add University */}
              <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-4">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center mx-auto mb-3">
                      <BookOpen className="text-white" size={20} />
                    </div>
                    <h3 className="text-sm font-medium text-gray-700 mb-3">Add University</h3>
                    <Button 
                      onClick={() => setIsUniversityModalOpen(true)}
                      className="w-full bg-indigo-500 hover:bg-indigo-600 text-white"
                      size="sm"
                    >
                      Add University
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Add Invoice */}
              <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-4">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
                      <FileText className="text-white" size={20} />
                    </div>
                    <h3 className="text-sm font-medium text-gray-700 mb-3">Add Invoice</h3>
                    <Button 
                      onClick={() => setIsInvoiceModalOpen(true)}
                      className="w-full bg-green-500 hover:bg-green-600 text-white"
                      size="sm"
                    >
                      Add Invoice
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Received from University */}
              <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-4">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-3">
                      <DollarSign className="text-white" size={20} />
                    </div>
                    <h3 className="text-sm font-medium text-gray-700 mb-3">Payment Received from University</h3>
                    <Button 
                      onClick={() => setIsPaymentModalOpen(true)}
                      className="w-full bg-emerald-500 hover:bg-emerald-600 text-white"
                      size="sm"
                    >
                      Record Payment
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Sent to Branch */}
              <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-4">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Building className="text-white" size={20} />
                    </div>
                    <h3 className="text-sm font-medium text-gray-700 mb-3">Payment Sent to Branch</h3>
                    <Button 
                      onClick={() => setIsBranchPaymentModalOpen(true)}
                      className="w-full bg-purple-500 hover:bg-purple-600 text-white"
                      size="sm"
                    >
                      Send Payment
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Add Bank */}
              <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-4">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-slate-500 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Landmark className="text-white" size={20} />
                    </div>
                    <h3 className="text-sm font-medium text-gray-700 mb-3">Add Bank</h3>
                    <Link href="/banks">
                      <Button 
                        className="w-full bg-slate-500 hover:bg-slate-600 text-white"
                        size="sm"
                      >
                        Add Bank
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Add User */}
              <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-4">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-3">
                      <UserPlus className="text-white" size={20} />
                    </div>
                    <h3 className="text-sm font-medium text-gray-700 mb-3">Add User</h3>
                    <Link href="/users">
                      <Button 
                        className="w-full bg-purple-500 hover:bg-purple-600 text-white"
                        size="sm"
                      >
                        Add User
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
              </div>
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

      <StudentModal
        isOpen={isStudentModalOpen}
        onClose={() => setIsStudentModalOpen(false)}
      />
    </div>
  );
}