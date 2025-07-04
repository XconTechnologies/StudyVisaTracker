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
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-800 mb-6">Quick Actions</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
              {/* Payment Received from University */}
              <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="text-center">
                    <div className="w-14 h-14 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <DollarSign className="text-white" size={24} />
                    </div>
                    <h3 className="text-sm font-medium text-gray-700 mb-4">Payment Received from University</h3>
                    <Button 
                      onClick={() => setIsPaymentModalOpen(true)}
                      className="w-full bg-emerald-500 hover:bg-emerald-600 text-white"
                    >
                      Record Payment
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Payment Sent to Branch */}
              <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="text-center">
                    <div className="w-14 h-14 bg-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Building className="text-white" size={24} />
                    </div>
                    <h3 className="text-sm font-medium text-gray-700 mb-4">Payment Sent to Branch</h3>
                    <Button 
                      onClick={() => setIsBranchPaymentModalOpen(true)}
                      className="w-full bg-purple-500 hover:bg-purple-600 text-white"
                    >
                      Send Payment
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Manage Students */}
              <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="text-center">
                    <div className="w-14 h-14 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Users className="text-white" size={24} />
                    </div>
                    <h3 className="text-sm font-medium text-gray-700 mb-4">Manage Students</h3>
                    <Link href="/students">
                      <Button className="w-full bg-blue-500 hover:bg-blue-600 text-white">
                        View Students
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Manage Vendors */}
              <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="text-center">
                    <div className="w-14 h-14 bg-orange-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <User className="text-white" size={24} />
                    </div>
                    <h3 className="text-sm font-medium text-gray-700 mb-4">Manage Vendors</h3>
                    <Link href="/vendors">
                      <Button className="w-full bg-orange-500 hover:bg-orange-600 text-white">
                        View Vendors
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>

              {/* Manage University */}
              <Card className="bg-white border border-gray-200 shadow-sm hover:shadow-md transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="text-center">
                    <div className="w-14 h-14 bg-indigo-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <BookOpen className="text-white" size={24} />
                    </div>
                    <h3 className="text-sm font-medium text-gray-700 mb-4">Manage University</h3>
                    <Link href="/universities">
                      <Button className="w-full bg-indigo-500 hover:bg-indigo-600 text-white">
                        View Universities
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