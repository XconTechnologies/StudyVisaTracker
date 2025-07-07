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
import BankModal from "@/components/modals/bank-modal";
import BranchModal from "@/components/modals/branch-modal";
import CommissionStructureModal from "@/components/modals/commission-structure-modal";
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
  const [isBankModalOpen, setIsBankModalOpen] = useState(false);
  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
  const [isCommissionStructureModalOpen, setIsCommissionStructureModalOpen] = useState(false);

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
    <>
      <div className="space-y-6">
        {/* Dashboard Header */}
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

      {/* Reminders Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800 mb-6">Reminders</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8 w-full min-w-0">
              {/* Payments Not Sent to Branches */}
              <Link href="/reminders#unpaid-branches">
                <Card className="bg-orange-50 border-l-4 border-orange-500 shadow-sm hover:shadow-md transition-shadow duration-200 cursor-pointer">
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
              </Link>

              {/* Overdue Invoices */}
              <Link href="/reminders#overdue-invoices">
                <Card className="bg-red-50 border-l-4 border-red-500 shadow-sm hover:shadow-md transition-shadow duration-200 cursor-pointer">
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
              </Link>

              {/* Vendor Conflicts */}
              <Link href="/reminders#vendor-conflicts">
                <Card className="bg-purple-50 border-l-4 border-purple-500 shadow-sm hover:shadow-md transition-shadow duration-200 cursor-pointer">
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
              </Link>

              {/* Bank Reminders */}
              <Link href="/reminders#bank-receipts">
                <Card className="bg-blue-50 border-l-4 border-blue-500 shadow-sm hover:shadow-md transition-shadow duration-200 cursor-pointer">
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
              </Link>
            </div>
          </div>

          {/* Quick Actions Section */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">Quick Actions</h2>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {/* Add Vendor */}
              <button
                onClick={() => setIsVendorModalOpen(true)}
                className="group relative bg-gradient-to-br from-orange-50 to-orange-100 hover:from-orange-500 hover:to-orange-600 
                         border border-orange-200 hover:border-orange-500 rounded-xl p-4 transition-all duration-300 
                         hover:shadow-lg hover:scale-105 active:scale-95"
              >
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-8 h-8 flex items-center justify-center">
                    <User className="text-orange-600 group-hover:text-white transition-colors" size={20} />
                  </div>
                  <span className="text-sm font-medium text-orange-700 group-hover:text-white transition-colors">
                    Add Vendor
                  </span>
                </div>
              </button>

              {/* Add Student */}
              <button
                onClick={() => setIsStudentModalOpen(true)}
                className="group relative bg-gradient-to-br from-blue-50 to-blue-100 hover:from-blue-500 hover:to-blue-600 
                         border border-blue-200 hover:border-blue-500 rounded-xl p-4 transition-all duration-300 
                         hover:shadow-lg hover:scale-105 active:scale-95"
              >
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-8 h-8 flex items-center justify-center">
                    <Users className="text-blue-600 group-hover:text-white transition-colors" size={20} />
                  </div>
                  <span className="text-sm font-medium text-blue-700 group-hover:text-white transition-colors">
                    Add Student
                  </span>
                </div>
              </button>

              {/* Add University */}
              <button
                onClick={() => setIsUniversityModalOpen(true)}
                className="group relative bg-gradient-to-br from-indigo-50 to-indigo-100 hover:from-indigo-500 hover:to-indigo-600 
                         border border-indigo-200 hover:border-indigo-500 rounded-xl p-4 transition-all duration-300 
                         hover:shadow-lg hover:scale-105 active:scale-95"
              >
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-8 h-8 flex items-center justify-center">
                    <BookOpen className="text-indigo-600 group-hover:text-white transition-colors" size={20} />
                  </div>
                  <span className="text-sm font-medium text-indigo-700 group-hover:text-white transition-colors">
                    Add University
                  </span>
                </div>
              </button>

              {/* Add Invoice */}
              <button
                onClick={() => setIsInvoiceModalOpen(true)}
                className="group relative bg-gradient-to-br from-green-50 to-green-100 hover:from-green-500 hover:to-green-600 
                         border border-green-200 hover:border-green-500 rounded-xl p-4 transition-all duration-300 
                         hover:shadow-lg hover:scale-105 active:scale-95"
              >
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-8 h-8 flex items-center justify-center">
                    <FileText className="text-green-600 group-hover:text-white transition-colors" size={20} />
                  </div>
                  <span className="text-sm font-medium text-green-700 group-hover:text-white transition-colors">
                    Add Invoice
                  </span>
                </div>
              </button>

              {/* University Payment */}
              <button
                onClick={() => setIsPaymentModalOpen(true)}
                className="group relative bg-gradient-to-br from-emerald-50 to-emerald-100 hover:from-emerald-500 hover:to-emerald-600 
                         border border-emerald-200 hover:border-emerald-500 rounded-xl p-4 transition-all duration-300 
                         hover:shadow-lg hover:scale-105 active:scale-95"
              >
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-8 h-8 flex items-center justify-center">
                    <DollarSign className="text-emerald-600 group-hover:text-white transition-colors" size={20} />
                  </div>
                  <span className="text-sm font-medium text-emerald-700 group-hover:text-white transition-colors">
                    University Payment
                  </span>
                </div>
              </button>

              {/* Branch Payment */}
              <button
                onClick={() => setIsBranchPaymentModalOpen(true)}
                className="group relative bg-gradient-to-br from-purple-50 to-purple-100 hover:from-purple-500 hover:to-purple-600 
                         border border-purple-200 hover:border-purple-500 rounded-xl p-4 transition-all duration-300 
                         hover:shadow-lg hover:scale-105 active:scale-95"
              >
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-8 h-8 flex items-center justify-center">
                    <Building className="text-purple-600 group-hover:text-white transition-colors" size={20} />
                  </div>
                  <span className="text-sm font-medium text-purple-700 group-hover:text-white transition-colors">
                    Branch Payment
                  </span>
                </div>
              </button>

              {/* Add Bank */}
              <button
                onClick={() => setIsBankModalOpen(true)}
                className="group relative bg-gradient-to-br from-slate-50 to-slate-100 hover:from-slate-500 hover:to-slate-600 
                         border border-slate-200 hover:border-slate-500 rounded-xl p-4 transition-all duration-300 
                         hover:shadow-lg hover:scale-105 active:scale-95"
              >
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-8 h-8 flex items-center justify-center">
                    <Landmark className="text-slate-600 group-hover:text-white transition-colors" size={20} />
                  </div>
                  <span className="text-sm font-medium text-slate-700 group-hover:text-white transition-colors">
                    Add Bank
                  </span>
                </div>
              </button>

              {/* Add Branch */}
              <button
                onClick={() => setIsBranchModalOpen(true)}
                className="group relative bg-gradient-to-br from-cyan-50 to-cyan-100 hover:from-cyan-500 hover:to-cyan-600 
                         border border-cyan-200 hover:border-cyan-500 rounded-xl p-4 transition-all duration-300 
                         hover:shadow-lg hover:scale-105 active:scale-95"
              >
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-8 h-8 flex items-center justify-center">
                    <Building className="text-cyan-600 group-hover:text-white transition-colors" size={20} />
                  </div>
                  <span className="text-sm font-medium text-cyan-700 group-hover:text-white transition-colors">
                    Add Branch
                  </span>
                </div>
              </button>

              {/* Add User */}
              <Link href="/users">
                <button className="group relative bg-gradient-to-br from-teal-50 to-teal-100 hover:from-teal-500 hover:to-teal-600 
                         border border-teal-200 hover:border-teal-500 rounded-xl p-4 transition-all duration-300 
                         hover:shadow-lg hover:scale-105 active:scale-95 w-full">
                  <div className="flex flex-col items-center space-y-2">
                    <div className="w-8 h-8 flex items-center justify-center">
                      <UserPlus className="text-teal-600 group-hover:text-white transition-colors" size={20} />
                    </div>
                    <span className="text-sm font-medium text-teal-700 group-hover:text-white transition-colors">
                      Add User
                    </span>
                  </div>
                </button>
              </Link>

              {/* Commission Structure */}
              <button
                onClick={() => setIsCommissionStructureModalOpen(true)}
                className="group relative bg-gradient-to-br from-rose-50 to-rose-100 hover:from-rose-500 hover:to-rose-600 
                         border border-rose-200 hover:border-rose-500 rounded-xl p-4 transition-all duration-300 
                         hover:shadow-lg hover:scale-105 active:scale-95"
              >
                <div className="flex flex-col items-center space-y-2">
                  <div className="w-8 h-8 flex items-center justify-center">
                    <Settings className="text-rose-600 group-hover:text-white transition-colors" size={20} />
                  </div>
                  <span className="text-sm font-medium text-rose-700 group-hover:text-white transition-colors">
                    Commission Setup
                  </span>
                </div>
              </button>
            </div>
          </div>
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
      
      <BankModal
        isOpen={isBankModalOpen}
        onClose={() => setIsBankModalOpen(false)}
      />

      <BranchModal
        isOpen={isBranchModalOpen}
        onClose={() => setIsBranchModalOpen(false)}
      />

      <CommissionStructureModal
        isOpen={isCommissionStructureModalOpen}
        onClose={() => setIsCommissionStructureModalOpen(false)}
      />
    </>
  );
}