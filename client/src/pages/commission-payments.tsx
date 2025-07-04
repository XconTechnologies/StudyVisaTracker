import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import LedgerAdjustmentInfo from "@/components/ledger-adjustment-info";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import PaymentModal from "@/components/modals/payment-modal";
import PaymentSummaryModal from "@/components/modals/payment-summary-modal";
import BranchPaymentModal from "@/components/modals/branch-payment-modal";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, Filter, FileText } from "lucide-react";

export default function CommissionPayments() {
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isBranchPaymentModalOpen, setIsBranchPaymentModalOpen] = useState(false);
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [universityFilter, setUniversityFilter] = useState("all");

  const { data: payments = [], isLoading } = useQuery({
    queryKey: ["/api/commission-payments"],
  });

  const { data: universities = [] } = useQuery({
    queryKey: ["/api/universities"],
  });

  const { data: banks = [] } = useQuery({
    queryKey: ["/api/banks"],
  });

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

  // Filter payments based on search term and university
  const filteredPayments = payments.filter((payment: any) => {
    const university = universities.find((u: any) => u.id === payment.universityId);
    const bank = banks.find((b: any) => b.id === payment.bankId);
    
    const matchesSearch = !searchTerm || 
      university?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      bank?.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesUniversity = universityFilter === "all" || payment.universityId.toString() === universityFilter;
    
    return matchesSearch && matchesUniversity;
  });

  return (
    <div className="min-h-screen flex bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header 
          title="Commission Payments" 
          subtitle="Record and manage commission payments from universities"
          onPaymentClick={() => setIsPaymentModalOpen(true)}
        />

        <div className="p-6">
          {/* Ledger Adjustment Information */}
          <LedgerAdjustmentInfo />
          
          {/* Controls */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by university or bank..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-80"
                />
              </div>
              <Select value={universityFilter} onValueChange={setUniversityFilter}>
                <SelectTrigger className="w-48">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Universities</SelectItem>
                  {universities.map((university: any) => (
                    <SelectItem key={university.id} value={university.id.toString()}>
                      {university.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex space-x-3">
              <Button onClick={() => setIsPaymentModalOpen(true)} className="bg-primary hover:bg-primary/90">
                <Plus className="w-4 h-4 mr-2" />
                Record New Payment
              </Button>
              <Button onClick={() => setIsBranchPaymentModalOpen(true)} variant="outline" className="border-blue-200 text-blue-700 hover:bg-blue-50">
                <Plus className="w-4 h-4 mr-2" />
                Payment to Branch
              </Button>
            </div>
          </div>

          {/* Payments Table */}
          <Card>
            <CardContent className="p-0">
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
                        Exchange Rate
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Bank
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Tax
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Receipt
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {isLoading ? (
                      <tr>
                        <td colSpan={8} className="px-6 py-4 text-center text-gray-500">
                          Loading commission payments...
                        </td>
                      </tr>
                    ) : filteredPayments.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="px-6 py-4 text-center text-gray-500">
                          No commission payments found matching your criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredPayments.map((payment: any) => {
                        const university = universities.find((u: any) => u.id === payment.universityId);
                        const bank = banks.find((b: any) => b.id === payment.bankId);
                        return (
                          <tr key={payment.id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">
                                {university?.name || 'Unknown University'}
                              </div>
                              <div className="text-sm text-gray-500">{university?.country}</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">
                                {formatCurrency(payment.totalAmountGBP, "GBP")}
                              </div>
                              <div className="text-xs text-gray-500">
                                {formatCurrency(payment.netAmountPKR, "PKR")} (net)
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                ₨{parseFloat(payment.exchangeRate).toFixed(2)}
                              </div>
                              <div className="text-xs text-gray-500">per GBP</div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {bank?.name || 'Unknown Bank'}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {formatDate(payment.paymentDate)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {parseFloat(payment.taxPercentage).toFixed(2)}%
                              </div>
                              <div className="text-xs text-gray-500">
                                {formatCurrency(payment.taxAmountPKR, "PKR")}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-center">
                              {payment.receiptUrl ? (
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => {
                                    if (payment.receiptUrl.startsWith('data:')) {
                                      // Handle data URL (base64)
                                      const link = document.createElement('a');
                                      link.href = payment.receiptUrl;
                                      link.download = `receipt-${payment.id}.${payment.receiptUrl.includes('pdf') ? 'pdf' : 'jpg'}`;
                                      link.click();
                                    } else {
                                      // Handle regular URL
                                      window.open(payment.receiptUrl, '_blank');
                                    }
                                  }}
                                  className="text-blue-600 hover:text-blue-800"
                                >
                                  <FileText className="w-4 h-4" />
                                </Button>
                              ) : (
                                <span className="text-gray-400 text-xs">No receipt</span>
                              )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <div className="flex items-center space-x-2">
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={() => {
                                    setSelectedPayment(payment);
                                    setIsSummaryModalOpen(true);
                                  }}
                                >
                                  <FileText className="w-4 h-4 mr-1" />
                                  Summary
                                </Button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      <PaymentModal 
        isOpen={isPaymentModalOpen} 
        onClose={() => setIsPaymentModalOpen(false)} 
      />
      
      <PaymentSummaryModal
        isOpen={isSummaryModalOpen}
        onClose={() => {
          setIsSummaryModalOpen(false);
          setSelectedPayment(null);
        }}
        payment={selectedPayment}
      />
      
      <BranchPaymentModal
        isOpen={isBranchPaymentModalOpen}
        onClose={() => setIsBranchPaymentModalOpen(false)}
      />
    </div>
  );
}
