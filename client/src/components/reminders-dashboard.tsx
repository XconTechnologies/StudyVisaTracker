import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { 
  Receipt, 
  Send, 
  AlertTriangle, 
  Users, 
  Calendar, 
  Building2, 
  DollarSign,
  Clock,
  FileText,
  AlertCircle,
  CheckCircle,
  XCircle
} from 'lucide-react';

interface ReminderItem {
  id: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  daysOverdue?: number;
  amount?: string;
  entity?: string;
  dueDate?: string;
  status?: string;
}

interface RemindersData {
  bankReceipts: ReminderItem[];
  unpaidBranches: ReminderItem[];
  overdueInvoices: ReminderItem[];
  vendorConflicts: ReminderItem[];
}

export default function RemindersDashboard() {
  const [selectedReminder, setSelectedReminder] = useState<ReminderItem | null>(null);
  const [activeTab, setActiveTab] = useState('bank-receipts');

  const { data: reminders, isLoading } = useQuery<RemindersData>({
    queryKey: ['/api/reminders']
  });

  // Handle URL hash fragment for direct navigation
  useEffect(() => {
    const hash = window.location.hash.replace('#', '');
    if (hash && ['bank-receipts', 'unpaid-branches', 'overdue-invoices', 'vendor-conflicts'].includes(hash)) {
      setActiveTab(hash);
    }
  }, []);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'high': return <AlertTriangle className="h-4 w-4" />;
      case 'medium': return <AlertCircle className="h-4 w-4" />;
      case 'low': return <CheckCircle className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-red-600 border-red-200">
            {(reminders?.bankReceipts.length || 0) + (reminders?.unpaidBranches.length || 0) + 
             (reminders?.overdueInvoices.length || 0) + (reminders?.vendorConflicts.length || 0)} Total
          </Badge>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="bank-receipts" className="flex items-center gap-2">
            <Receipt className="h-4 w-4" />
            Bank Receipts ({reminders?.bankReceipts.length || 0})
          </TabsTrigger>
          <TabsTrigger value="unpaid-branches" className="flex items-center gap-2">
            <Send className="h-4 w-4" />
            Unpaid Branches ({reminders?.unpaidBranches.length || 0})
          </TabsTrigger>
          <TabsTrigger value="overdue-invoices" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Overdue Invoices ({reminders?.overdueInvoices.length || 0})
          </TabsTrigger>
          <TabsTrigger value="vendor-conflicts" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Vendor Conflicts ({reminders?.vendorConflicts.length || 0})
          </TabsTrigger>
        </TabsList>

        {/* Bank Receipts Tab */}
        <TabsContent value="bank-receipts" className="space-y-4">
          <Alert className="border-blue-200 bg-blue-50">
            <Receipt className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-blue-800">
              Track payments that require bank receipts and transaction confirmations
            </AlertDescription>
          </Alert>
          
          <div className="grid gap-4">
            {reminders?.bankReceipts.length === 0 ? (
              <Card className="border-dashed border-2 border-gray-200">
                <CardContent className="p-8 text-center">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">All Bank Receipts Complete</h3>
                  <p className="text-gray-600">No pending bank receipts require attention at this time.</p>
                </CardContent>
              </Card>
            ) : (
              reminders?.bankReceipts.map((item) => (
              <Card key={item.id} className="border-l-4 border-l-blue-500 hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Receipt className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{item.title}</CardTitle>
                        <CardDescription className="flex items-center gap-2 mt-1">
                          <Building2 className="h-4 w-4" />
                          {item.entity}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={`${getPriorityColor(item.priority)} flex items-center gap-1`}>
                        {getPriorityIcon(item.priority)}
                        {item.priority.toUpperCase()}
                      </Badge>
                      <Badge variant="outline" className="text-blue-600 border-blue-200">
                        {item.amount}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">{item.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Calendar className="h-4 w-4" />
                      Due: {item.dueDate}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => setSelectedReminder(item)}>
                        <FileText className="h-4 w-4 mr-1" />
                        View Details
                      </Button>
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Mark Complete
                      </Button>
                    </div>
                  </div>

                  {/* Resolution Steps */}
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <h4 className="font-medium text-blue-800 mb-2">How to Resolve:</h4>
                    <ul className="text-sm text-blue-700 space-y-1">
                      <li>• Go to Receipt Management → Find pending receipt</li>
                      <li>• Upload bank receipt document or screenshot</li>
                      <li>• Verify transaction details match payment record</li>
                      <li>• Update receipt status to "processed"</li>
                      <li>• Notify accounts department of receipt completion</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Unpaid Branches Tab */}
        <TabsContent value="unpaid-branches" className="space-y-4">
          <Alert className="border-orange-200 bg-orange-50">
            <Send className="h-4 w-4 text-orange-600" />
            <AlertDescription className="text-orange-800">
              Monitor commission payments that haven't been sent to branches
            </AlertDescription>
          </Alert>
          
          <div className="grid gap-4">
            {reminders?.unpaidBranches.map((item) => (
              <Card key={item.id} className="border-l-4 border-l-orange-500 hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-100 rounded-lg">
                        <Send className="h-5 w-5 text-orange-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{item.title}</CardTitle>
                        <CardDescription className="flex items-center gap-2 mt-1">
                          <Building2 className="h-4 w-4" />
                          {item.entity}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={`${getPriorityColor(item.priority)} flex items-center gap-1`}>
                        {getPriorityIcon(item.priority)}
                        {item.priority.toUpperCase()}
                      </Badge>
                      <Badge variant="outline" className="text-orange-600 border-orange-200">
                        {item.daysOverdue} days overdue
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">{item.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <DollarSign className="h-4 w-4" />
                      Amount: {item.amount}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => setSelectedReminder(item)}>
                        <FileText className="h-4 w-4 mr-1" />
                        View Details
                      </Button>
                      <Button size="sm" className="bg-orange-600 hover:bg-orange-700">
                        <Send className="h-4 w-4 mr-1" />
                        Process Payment
                      </Button>
                    </div>
                  </div>

                  {/* Resolution Steps */}
                  <div className="mt-4 p-3 bg-orange-50 rounded-lg border border-orange-200">
                    <h4 className="font-medium text-orange-800 mb-2">How to Resolve:</h4>
                    <ul className="text-sm text-orange-700 space-y-1">
                      <li>• Go to Branch Payments → Find Payment ID {item.id.replace('branch_', '')}</li>
                      <li>• Update distribution status from "not_distributed" to "fully_distributed"</li>
                      <li>• Set distribution date and branch allocation amounts</li>
                      <li>• Generate payment vouchers for branch offices</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Overdue Invoices Tab */}
        <TabsContent value="overdue-invoices" className="space-y-4">
          <Alert className="border-red-200 bg-red-50">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">
              Critical: These invoices are past their due dates and require immediate attention
            </AlertDescription>
          </Alert>
          
          <div className="grid gap-4">
            {reminders?.overdueInvoices.length === 0 ? (
              <Card className="border-dashed border-2 border-gray-200">
                <CardContent className="p-8 text-center">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Overdue Invoices</h3>
                  <p className="text-gray-600">All invoices are current and up to date. Great work!</p>
                </CardContent>
              </Card>
            ) : (
              reminders?.overdueInvoices.map((item) => (
              <Card key={item.id} className="border-l-4 border-l-red-500 hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-red-100 rounded-lg">
                        <AlertTriangle className="h-5 w-5 text-red-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{item.title}</CardTitle>
                        <CardDescription className="flex items-center gap-2 mt-1">
                          <Building2 className="h-4 w-4" />
                          {item.entity}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className="bg-red-100 text-red-800 border-red-200 flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {item.daysOverdue} days overdue
                      </Badge>
                      <Badge variant="outline" className="text-red-600 border-red-200">
                        {item.amount}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">{item.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Calendar className="h-4 w-4" />
                      Original Due: {item.dueDate}
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => setSelectedReminder(item)}>
                        <FileText className="h-4 w-4 mr-1" />
                        View Invoice
                      </Button>
                      <Button size="sm" className="bg-red-600 hover:bg-red-700">
                        <Send className="h-4 w-4 mr-1" />
                        Send Reminder
                      </Button>
                    </div>
                  </div>

                  {/* Resolution Steps */}
                  <div className="mt-4 p-3 bg-red-50 rounded-lg border border-red-200">
                    <h4 className="font-medium text-red-800 mb-2">How to Resolve:</h4>
                    <ul className="text-sm text-red-700 space-y-1">
                      <li>• Go to Invoice Management → Find overdue invoice</li>
                      <li>• Contact university finance department immediately</li>
                      <li>• Send formal overdue notice via email</li>
                      <li>• Update payment status when payment received</li>
                      <li>• Consider applying late payment fees if applicable</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Vendor Conflicts Tab */}
        <TabsContent value="vendor-conflicts" className="space-y-4">
          <Alert className="border-purple-200 bg-purple-50">
            <Users className="h-4 w-4 text-purple-600" />
            <AlertDescription className="text-purple-800">
              Resolve vendor assignment conflicts and commission rate mismatches
            </AlertDescription>
          </Alert>
          
          <div className="grid gap-4">
            {reminders?.vendorConflicts.map((item) => (
              <Card key={item.id} className="border-l-4 border-l-purple-500 hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <Users className="h-5 w-5 text-purple-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">{item.title}</CardTitle>
                        <CardDescription className="flex items-center gap-2 mt-1">
                          <Building2 className="h-4 w-4" />
                          {item.entity}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={`${getPriorityColor(item.priority)} flex items-center gap-1`}>
                        {getPriorityIcon(item.priority)}
                        {item.priority.toUpperCase()}
                      </Badge>
                      <Badge variant="outline" className="text-purple-600 border-purple-200">
                        {item.status}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">{item.description}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <AlertCircle className="h-4 w-4" />
                      Requires manual resolution
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={() => setSelectedReminder(item)}>
                        <FileText className="h-4 w-4 mr-1" />
                        View Details
                      </Button>
                      <Button size="sm" className="bg-purple-600 hover:bg-purple-700">
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Resolve Conflict
                      </Button>
                    </div>
                  </div>

                  {/* Resolution Steps */}
                  <div className="mt-4 p-3 bg-purple-50 rounded-lg border border-purple-200">
                    <h4 className="font-medium text-purple-800 mb-2">How to Resolve:</h4>
                    <ul className="text-sm text-purple-700 space-y-1">
                      <li>• Go to Vendor Management → Review university assignments</li>
                      <li>• Identify duplicate vendor-university mappings</li>
                      <li>• Remove conflicting assignments (keep primary vendor only)</li>
                      <li>• Update commission rates to match primary vendor</li>
                      <li>• Verify no overlapping portal responsibilities</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Detailed View Modal */}
      <Dialog open={!!selectedReminder} onOpenChange={(open) => !open && setSelectedReminder(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedReminder && getPriorityIcon(selectedReminder.priority)}
              {selectedReminder?.title}
            </DialogTitle>
            <DialogDescription>
              Detailed information and resolution steps for this reminder
            </DialogDescription>
          </DialogHeader>

          {selectedReminder && (
            <div className="space-y-6">
              {/* Priority and Status */}
              <div className="flex items-center gap-4">
                <Badge className={`${getPriorityColor(selectedReminder.priority)} flex items-center gap-1`}>
                  {getPriorityIcon(selectedReminder.priority)}
                  {selectedReminder.priority.toUpperCase()} PRIORITY
                </Badge>
                {selectedReminder.amount && (
                  <Badge variant="outline" className="text-blue-600 border-blue-200">
                    Amount: {selectedReminder.amount}
                  </Badge>
                )}
                {selectedReminder.status && (
                  <Badge variant="outline">
                    Status: {selectedReminder.status}
                  </Badge>
                )}
              </div>

              {/* Description */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
                <p className="text-gray-600">{selectedReminder.description}</p>
              </div>

              {/* Timeline Information */}
              <div className="grid grid-cols-2 gap-4">
                {selectedReminder.dueDate && (
                  <div>
                    <h4 className="font-medium text-gray-700 mb-1">Due Date</h4>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Calendar className="h-4 w-4" />
                      {selectedReminder.dueDate}
                    </div>
                  </div>
                )}
                {selectedReminder.daysOverdue && (
                  <div>
                    <h4 className="font-medium text-gray-700 mb-1">Days Overdue</h4>
                    <div className="flex items-center gap-2 text-sm text-red-600">
                      <Clock className="h-4 w-4" />
                      {selectedReminder.daysOverdue} days
                    </div>
                  </div>
                )}
              </div>

              {/* Entity Information */}
              {selectedReminder.entity && (
                <div>
                  <h4 className="font-medium text-gray-700 mb-1">Related Entity</h4>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Building2 className="h-4 w-4" />
                    {selectedReminder.entity}
                  </div>
                </div>
              )}

              {/* Resolution Steps */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Resolution Steps</h3>
                {selectedReminder.id.startsWith('bank') && (
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <ul className="text-sm text-blue-700 space-y-2">
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                        Go to Receipt Management and locate the pending receipt
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                        Upload the bank receipt document or screenshot
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                        Verify transaction details match the payment record
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                        Update receipt status to "Processed"
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                        Notify accounts department of completion
                      </li>
                    </ul>
                  </div>
                )}

                {selectedReminder.id.startsWith('branch') && (
                  <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                    <ul className="text-sm text-orange-700 space-y-2">
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-orange-600 rounded-full mt-2 flex-shrink-0"></div>
                        Access Branch Payment Management system
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-orange-600 rounded-full mt-2 flex-shrink-0"></div>
                        Generate payment voucher for the branch
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-orange-600 rounded-full mt-2 flex-shrink-0"></div>
                        Process bank transfer to branch account
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-orange-600 rounded-full mt-2 flex-shrink-0"></div>
                        Update payment status to "Sent"
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-orange-600 rounded-full mt-2 flex-shrink-0"></div>
                        Send confirmation to branch manager
                      </li>
                    </ul>
                  </div>
                )}

                {selectedReminder.id.startsWith('invoice') && (
                  <div className="p-4 bg-red-50 rounded-lg border border-red-200">
                    <ul className="text-sm text-red-700 space-y-2">
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-red-600 rounded-full mt-2 flex-shrink-0"></div>
                        Review university payment terms and agreements
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-red-600 rounded-full mt-2 flex-shrink-0"></div>
                        Send payment reminder email to university
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-red-600 rounded-full mt-2 flex-shrink-0"></div>
                        Schedule follow-up call with accounts department
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-red-600 rounded-full mt-2 flex-shrink-0"></div>
                        Consider applying late payment penalties
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-red-600 rounded-full mt-2 flex-shrink-0"></div>
                        Update invoice status and add follow-up notes
                      </li>
                    </ul>
                  </div>
                )}

                {selectedReminder.id.startsWith('vendor') && (
                  <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                    <ul className="text-sm text-purple-700 space-y-2">
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-purple-600 rounded-full mt-2 flex-shrink-0"></div>
                        Review vendor-university assignment conflicts
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-purple-600 rounded-full mt-2 flex-shrink-0"></div>
                        Identify duplicate portal responsibilities
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-purple-600 rounded-full mt-2 flex-shrink-0"></div>
                        Remove conflicting assignments (keep primary vendor)
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-purple-600 rounded-full mt-2 flex-shrink-0"></div>
                        Update commission rates to match primary vendor
                      </li>
                      <li className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-purple-600 rounded-full mt-2 flex-shrink-0"></div>
                        Notify affected parties of changes
                      </li>
                    </ul>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t">
                <Button variant="outline" onClick={() => setSelectedReminder(null)}>
                  Close
                </Button>
                <Button className="bg-green-600 hover:bg-green-700">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Mark as Resolved
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}