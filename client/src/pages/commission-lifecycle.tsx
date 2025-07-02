import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  XCircle,
  ArrowRight,
  Building2,
  DollarSign,
  Calendar,
  FileText,
  CreditCard,
  Users,
  TrendingUp,
  Activity
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

const STATUS_COLORS = {
  pending: "bg-yellow-100 text-yellow-800",
  in_progress: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  delayed: "bg-red-100 text-red-800",
  adjusted: "bg-purple-100 text-purple-800"
};

const STATUS_ICONS = {
  pending: Clock,
  in_progress: Activity,
  completed: CheckCircle,
  delayed: AlertTriangle,
  adjusted: TrendingUp
};

const LIFECYCLE_STAGES = [
  {
    key: "invoice_sent",
    label: "Invoice Sent to University",
    description: "Invoice has been sent to the university for processing"
  },
  {
    key: "payment_expected",
    label: "Payment Expected",
    description: "Payment is due from the university based on invoice terms"
  },
  {
    key: "payment_received",
    label: "Payment Received",
    description: "Commission payment has been received from university"
  },
  {
    key: "payment_distributed",
    label: "Payment Distributed",
    description: "Funds distributed between head office and branches"
  },
  {
    key: "final_adjustment",
    label: "Final Ledger Adjustment",
    description: "All adjustments and reconciliations completed"
  }
];

export default function CommissionLifecycle() {
  const [activeTab, setActiveTab] = useState("overview");
  const [selectedInvoice, setSelectedInvoice] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<string>("all");

  const queryClient = useQueryClient();

  // Fetch data
  const { data: invoices = [] } = useQuery({
    queryKey: ["/api/invoices"],
  });

  const { data: payments = [] } = useQuery({
    queryKey: ["/api/commission-payments"],
  });

  const { data: universities = [] } = useQuery({
    queryKey: ["/api/universities"],
  });

  const { data: lifecycle = [] } = useQuery({
    queryKey: ["/api/commission-lifecycle"],
  });

  const formatCurrency = (amount: string | number, currency: "GBP" | "PKR") => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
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

  const getStatusBadge = (status: string) => {
    const colorClass = STATUS_COLORS[status as keyof typeof STATUS_COLORS] || "bg-gray-100 text-gray-800";
    const Icon = STATUS_ICONS[status as keyof typeof STATUS_ICONS] || Clock;
    
    return (
      <Badge className={`${colorClass} flex items-center gap-1`}>
        <Icon className="w-3 h-3" />
        {status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, ' ')}
      </Badge>
    );
  };

  const getInvoiceStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <Badge className="bg-green-100 text-green-800">Paid</Badge>;
      case "partially_paid":
        return <Badge className="bg-yellow-100 text-yellow-800">Partially Paid</Badge>;
      case "overdue":
        return <Badge className="bg-red-100 text-red-800">Overdue</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">Pending</Badge>;
    }
  };

  const getPaymentStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <Badge className="bg-green-100 text-green-800">Paid</Badge>;
      case "delayed":
        return <Badge className="bg-red-100 text-red-800">Delayed</Badge>;
      case "adjusted":
        return <Badge className="bg-purple-100 text-purple-800">Adjusted</Badge>;
      default:
        return <Badge className="bg-blue-100 text-blue-800">Pending</Badge>;
    }
  };

  // Update status mutations
  const updateLifecycleStatus = useMutation({
    mutationFn: async ({ id, status, actualDate }: { id: number, status: string, actualDate?: string }) => {
      return await apiRequest(`/api/commission-lifecycle/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status, actualDate }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/commission-lifecycle"] });
    },
  });

  const updateInvoiceStatus = useMutation({
    mutationFn: async ({ id, status, paymentStatus }: { id: number, status: string, paymentStatus?: string }) => {
      return await apiRequest(`/api/invoices/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status, paymentStatus }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invoices"] });
    },
  });

  const updatePaymentStatus = useMutation({
    mutationFn: async ({ id, status, distributionStatus }: { id: number, status: string, distributionStatus?: string }) => {
      return await apiRequest(`/api/commission-payments/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status, distributionStatus }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/commission-payments"] });
    },
  });

  // Calculate statistics
  const stats = {
    totalInvoices: invoices.length,
    paidInvoices: invoices.filter((inv: any) => inv.status === 'paid').length,
    pendingPayments: payments.filter((pay: any) => pay.status === 'pending').length,
    delayedPayments: payments.filter((pay: any) => pay.status === 'delayed').length
  };

  return (
    <div className="min-h-screen flex bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header 
          title="Commission Lifecycle Automation" 
          subtitle="Track full commission journey from university to agent"
          showPaymentButton={false}
        />

        <div className="p-6">
          {/* Summary Cards */}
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
                    <p className="text-2xl font-bold text-gray-900">{stats.totalInvoices}</p>
                    <p className="text-xs text-blue-600 mt-1">
                      {stats.paidInvoices} paid
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <CheckCircle className="text-green-600" size={20} />
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Completion Rate</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {stats.totalInvoices > 0 ? Math.round((stats.paidInvoices / stats.totalInvoices) * 100) : 0}%
                    </p>
                    <p className="text-xs text-green-600 mt-1">
                      Invoices paid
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
                    <p className="text-2xl font-bold text-gray-900">{stats.pendingPayments}</p>
                    <p className="text-xs text-yellow-600 mt-1">
                      Awaiting processing
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                      <AlertTriangle className="text-red-600" size={20} />
                    </div>
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Delayed Payments</p>
                    <p className="text-2xl font-bold text-gray-900">{stats.delayedPayments}</p>
                    <p className="text-xs text-red-600 mt-1">
                      Require attention
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Lifecycle Tracking */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="invoices">Invoice Tracking</TabsTrigger>
              <TabsTrigger value="payments">Payment Status</TabsTrigger>
              <TabsTrigger value="timeline">Full Timeline</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Commission Lifecycle Stages</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {LIFECYCLE_STAGES.map((stage, index) => (
                      <div key={stage.key} className="flex items-center space-x-4 p-4 border rounded-lg">
                        <div className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-600 rounded-full font-semibold">
                          {index + 1}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{stage.label}</h4>
                          <p className="text-sm text-gray-500">{stage.description}</p>
                        </div>
                        <div className="flex items-center">
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        </div>
                        {index < LIFECYCLE_STAGES.length - 1 && (
                          <ArrowRight className="w-4 h-4 text-gray-400" />
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Invoice Tracking Tab */}
            <TabsContent value="invoices" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Invoice Status Tracking</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Invoice
                          </th>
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
                            Payment Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {invoices.map((invoice: any) => {
                          const university = universities.find((u: any) => u.id === invoice.universityId);
                          return (
                            <tr key={invoice.id}>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-gray-900">
                                  {invoice.invoiceNumber || `INV-${invoice.id}`}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900">{university?.name}</div>
                                <div className="text-sm text-gray-500">{university?.country}</div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-gray-900">
                                  {formatCurrency(invoice.amountGBP || 0, "GBP")}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {formatCurrency(invoice.amountPKR || 0, "PKR")}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900">
                                  {formatDate(invoice.invoiceDate)}
                                </div>
                                {invoice.dueDate && (
                                  <div className="text-sm text-gray-500">
                                    Due: {formatDate(invoice.dueDate)}
                                  </div>
                                )}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                {getInvoiceStatusBadge(invoice.status)}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                {getStatusBadge(invoice.paymentStatus || 'awaiting')}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <Select
                                  onValueChange={(status) => {
                                    updateInvoiceStatus.mutate({
                                      id: invoice.id,
                                      status: status,
                                      paymentStatus: status === 'paid' ? 'received' : 'awaiting'
                                    });
                                  }}
                                >
                                  <SelectTrigger className="w-32">
                                    <SelectValue placeholder="Update" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="partially_paid">Partially Paid</SelectItem>
                                    <SelectItem value="paid">Paid</SelectItem>
                                    <SelectItem value="overdue">Overdue</SelectItem>
                                  </SelectContent>
                                </Select>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Payment Status Tab */}
            <TabsContent value="payments" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Payment Status Management</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Payment ID
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            University
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Amount
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Distribution
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {payments.map((payment: any) => {
                          const university = universities.find((u: any) => u.id === payment.universityId);
                          return (
                            <tr key={payment.id}>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-gray-900">#{payment.id}</div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm text-gray-900">{university?.name}</div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                <div className="text-sm font-medium text-gray-900">
                                  {formatCurrency(payment.totalAmountGBP || 0, "GBP")}
                                </div>
                                <div className="text-sm text-gray-500">
                                  Net: {formatCurrency(payment.netAmountPKR || 0, "PKR")}
                                </div>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                {getPaymentStatusBadge(payment.status || 'pending')}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap">
                                {getStatusBadge(payment.distributionStatus || 'not_distributed')}
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap space-x-2">
                                <Select
                                  onValueChange={(status) => {
                                    updatePaymentStatus.mutate({
                                      id: payment.id,
                                      status: status
                                    });
                                  }}
                                >
                                  <SelectTrigger className="w-32">
                                    <SelectValue placeholder="Status" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="pending">Pending</SelectItem>
                                    <SelectItem value="paid">Paid</SelectItem>
                                    <SelectItem value="delayed">Delayed</SelectItem>
                                    <SelectItem value="adjusted">Adjusted</SelectItem>
                                  </SelectContent>
                                </Select>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Timeline Tab */}
            <TabsContent value="timeline" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Commission Lifecycle Timeline</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {invoices.map((invoice: any) => {
                      const university = universities.find((u: any) => u.id === invoice.universityId);
                      const relatedPayments = payments.filter((p: any) => p.universityId === invoice.universityId);
                      
                      return (
                        <div key={invoice.id} className="border rounded-lg p-6">
                          <div className="flex items-center justify-between mb-4">
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900">
                                {invoice.invoiceNumber || `Invoice #${invoice.id}`}
                              </h3>
                              <p className="text-sm text-gray-500">
                                {university?.name} • {formatCurrency(invoice.amountGBP || 0, "GBP")}
                              </p>
                            </div>
                            <div className="flex items-center space-x-2">
                              {getInvoiceStatusBadge(invoice.status)}
                              {getStatusBadge(invoice.paymentStatus || 'awaiting')}
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-8">
                            {LIFECYCLE_STAGES.map((stage, index) => {
                              const isCompleted = invoice.status === 'paid' && index <= 2;
                              const isCurrent = !isCompleted && index === 0;
                              
                              return (
                                <div key={stage.key} className="flex items-center">
                                  <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                                    isCompleted ? 'bg-green-100 text-green-600' : 
                                    isCurrent ? 'bg-blue-100 text-blue-600' : 
                                    'bg-gray-100 text-gray-400'
                                  }`}>
                                    {isCompleted ? (
                                      <CheckCircle className="w-5 h-5" />
                                    ) : (
                                      <span className="text-sm font-semibold">{index + 1}</span>
                                    )}
                                  </div>
                                  {index < LIFECYCLE_STAGES.length - 1 && (
                                    <div className={`w-16 h-1 ml-2 ${
                                      isCompleted ? 'bg-green-200' : 'bg-gray-200'
                                    }`} />
                                  )}
                                </div>
                              );
                            })}
                          </div>
                          
                          {relatedPayments.length > 0 && (
                            <div className="mt-4 pt-4 border-t">
                              <h4 className="text-sm font-medium text-gray-700 mb-2">Related Payments:</h4>
                              <div className="flex flex-wrap gap-2">
                                {relatedPayments.map((payment: any) => (
                                  <div key={payment.id} className="flex items-center space-x-2 bg-gray-50 px-3 py-1 rounded">
                                    <span className="text-sm">#{payment.id}</span>
                                    {getPaymentStatusBadge(payment.status || 'pending')}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </div>
  );
}