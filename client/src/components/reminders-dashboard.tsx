import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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

  const { data: reminders, isLoading } = useQuery<RemindersData>({
    queryKey: ['/api/reminders']
  });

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
        <div>
          <h1 className="text-3xl font-bold text-gray-900">System Reminders</h1>
          <p className="text-gray-600 mt-1">Monitor and track important tasks and deadlines</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-red-600 border-red-200">
            {(reminders?.bankReceipts.length || 0) + (reminders?.unpaidBranches.length || 0) + 
             (reminders?.overdueInvoices.length || 0) + (reminders?.vendorConflicts.length || 0)} Total
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="bank-receipts" className="w-full">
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
            {reminders?.bankReceipts.map((item) => (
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
                      <Button variant="outline" size="sm">
                        <FileText className="h-4 w-4 mr-1" />
                        View Details
                      </Button>
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Mark Complete
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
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
                      <Button variant="outline" size="sm">
                        <Clock className="h-4 w-4 mr-1" />
                        View History
                      </Button>
                      <Button size="sm" className="bg-orange-600 hover:bg-orange-700">
                        <Send className="h-4 w-4 mr-1" />
                        Process Payment
                      </Button>
                    </div>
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
            {reminders?.overdueInvoices.map((item) => (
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
                      <Button variant="outline" size="sm">
                        <FileText className="h-4 w-4 mr-1" />
                        View Invoice
                      </Button>
                      <Button size="sm" className="bg-red-600 hover:bg-red-700">
                        <Send className="h-4 w-4 mr-1" />
                        Send Reminder
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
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
                      <Button variant="outline" size="sm">
                        <FileText className="h-4 w-4 mr-1" />
                        View Details
                      </Button>
                      <Button size="sm" className="bg-purple-600 hover:bg-purple-700">
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Resolve Conflict
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}