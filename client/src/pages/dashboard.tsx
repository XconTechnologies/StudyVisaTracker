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
          <div className="mb-6">
            <div className="flex items-center mb-4">
              <h2 className="text-xl font-semibold text-slate-800">Quick Actions</h2>
              <div className="ml-4 flex-1 h-px bg-gradient-to-r from-slate-200 to-transparent"></div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              {/* Payment Received from University */}
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-md hover:shadow-lg transition-all duration-200 group">
                <CardContent className="p-4">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center shadow-md mx-auto mb-3">
                      <DollarSign className="text-white" size={20} />
                    </div>
                    <h3 className="text-sm font-semibold text-slate-800 mb-2">Payment Received from University</h3>
                    <Button 
                      onClick={() => setIsPaymentModalOpen(true)}
                      size="sm"
                      className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white border-0 shadow-md hover:shadow-lg transition-all duration-200"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Record Payment
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Sent to Branch */}
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-md hover:shadow-lg transition-all duration-200 group">
                <CardContent className="p-4">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center shadow-md mx-auto mb-3">
                      <Building className="text-white" size={20} />
                    </div>
                    <h3 className="text-sm font-semibold text-slate-800 mb-2">Payment Sent to Branch</h3>
                    <Button 
                      onClick={() => setIsBranchPaymentModalOpen(true)}
                      size="sm"
                      className="w-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white border-0 shadow-md hover:shadow-lg transition-all duration-200"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Send Payment
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Manage Students */}
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-md hover:shadow-lg transition-all duration-200 group">
                <CardContent className="p-4">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-md mx-auto mb-3">
                      <Users className="text-white" size={20} />
                    </div>
                    <h3 className="text-sm font-semibold text-slate-800 mb-2">Manage Students</h3>
                    <Link href="/students">
                      <Button 
                        size="sm"
                        className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white border-0 shadow-md hover:shadow-lg transition-all duration-200"
                      >
                        <Users className="h-4 w-4 mr-1" />
                        View Students
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Manage Vendors */}
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-md hover:shadow-lg transition-all duration-200 group">
                <CardContent className="p-4">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-md mx-auto mb-3">
                      <User className="text-white" size={20} />
                    </div>
                    <h3 className="text-sm font-semibold text-slate-800 mb-2">Manage Vendors</h3>
                    <Button 
                      onClick={() => setIsVendorModalOpen(true)}
                      size="sm"
                      className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white border-0 shadow-md hover:shadow-lg transition-all duration-200"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add Vendor
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Manage University */}
              <Card className="bg-white/90 backdrop-blur-sm border-0 shadow-md hover:shadow-lg transition-all duration-200 group">
                <CardContent className="p-4">
                  <div className="text-center">
                    <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-md mx-auto mb-3">
                      <BookOpen className="text-white" size={20} />
                    </div>
                    <h3 className="text-sm font-semibold text-slate-800 mb-2">Manage University</h3>
                    <Button 
                      onClick={() => setIsUniversityModalOpen(true)}
                      size="sm"
                      className="w-full bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white border-0 shadow-md hover:shadow-lg transition-all duration-200"
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Add University
                    </Button>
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