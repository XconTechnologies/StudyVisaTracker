import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  AlertTriangle, 
  FileText, 
  Clock, 
  Info, 
  CreditCard, 
  Users, 
  Building, 
  MapPin, 
  TrendingUp, 
  Zap, 
  Settings, 
  Menu
} from "lucide-react";

interface RemindersData {
  bankReceipts: any[];
  unpaidBranches: any[];
  overdueInvoices: any[];
  vendorConflicts: any[];
}

export default function Dashboard() {
  const { data: remindersData } = useQuery<RemindersData>({
    queryKey: ['/api/reminders'],
    initialData: {
      bankReceipts: [],
      unpaidBranches: [],
      overdueInvoices: [],
      vendorConflicts: []
    }
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      {/* Header */}
      <div className="mb-4">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Dunya Consultants Dashboard
        </h1>
        <p className="text-gray-600 text-sm">Complete management system overview</p>
      </div>

      {/* Main Grid Layout - 3 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-full">
        
        {/* LEFT COLUMN - Quick Actions */}
        <div className="space-y-4">
          <Card className="bg-white/80 backdrop-blur-sm border border-blue-200 shadow-lg">
            <CardContent className="p-4">
              <h2 className="text-lg font-bold text-gray-800 mb-3 flex items-center">
                <Zap className="mr-2 text-blue-600" size={20} />
                Quick Actions
              </h2>
              <div className="space-y-2">
                <div className="flex items-center p-3 bg-blue-50 rounded-lg hover:bg-blue-100 cursor-pointer transition-colors">
                  <FileText className="text-blue-600 mr-3" size={16} />
                  <span className="text-sm font-medium">Record Invoice</span>
                </div>
                <div className="flex items-center p-3 bg-green-50 rounded-lg hover:bg-green-100 cursor-pointer transition-colors">
                  <CreditCard className="text-green-600 mr-3" size={16} />
                  <span className="text-sm font-medium">Record Payment</span>
                </div>
                <div className="flex items-center p-3 bg-purple-50 rounded-lg hover:bg-purple-100 cursor-pointer transition-colors">
                  <Users className="text-purple-600 mr-3" size={16} />
                  <span className="text-sm font-medium">Add Student</span>
                </div>
                <div className="flex items-center p-3 bg-orange-50 rounded-lg hover:bg-orange-100 cursor-pointer transition-colors">
                  <Building className="text-orange-600 mr-3" size={16} />
                  <span className="text-sm font-medium">Add University</span>
                </div>
                <div className="flex items-center p-3 bg-red-50 rounded-lg hover:bg-red-100 cursor-pointer transition-colors">
                  <MapPin className="text-red-600 mr-3" size={16} />
                  <span className="text-sm font-medium">Branch Payment</span>
                </div>
                <div className="flex items-center p-3 bg-indigo-50 rounded-lg hover:bg-indigo-100 cursor-pointer transition-colors">
                  <TrendingUp className="text-indigo-600 mr-3" size={16} />
                  <span className="text-sm font-medium">View Reports</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* System Features */}
          <Card className="bg-white/80 backdrop-blur-sm border border-green-200 shadow-lg">
            <CardContent className="p-4">
              <h2 className="text-lg font-bold text-gray-800 mb-3 flex items-center">
                <Settings className="mr-2 text-green-600" size={20} />
                System Features
              </h2>
              <div className="space-y-2">
                <div className="flex items-center p-2 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors">
                  <span className="text-sm font-medium">Invoice Management</span>
                </div>
                <div className="flex items-center p-2 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors">
                  <span className="text-sm font-medium">Commission Tracking</span>
                </div>
                <div className="flex items-center p-2 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors">
                  <span className="text-sm font-medium">Student Database</span>
                </div>
                <div className="flex items-center p-2 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors">
                  <span className="text-sm font-medium">Financial Reports</span>
                </div>
                <div className="flex items-center p-2 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors">
                  <span className="text-sm font-medium">Entity Mapping</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* MIDDLE COLUMN - System Reminders */}
        <div className="space-y-4">
          {/* Reminders Header */}
          <Card className="bg-gradient-to-r from-red-500 via-red-600 to-orange-500 text-white shadow-xl">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <AlertTriangle size={24} />
                  <div>
                    <h2 className="text-xl font-bold">SYSTEM REMINDERS</h2>
                    <p className="text-sm opacity-90">Live operational alerts</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold">LIVE</div>
                  <div className="text-xs opacity-90">Real-time</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Reminder Cards */}
          <div className="grid grid-cols-1 gap-3">
            {/* Bank Receipts */}
            <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-l-4 border-blue-500 hover:shadow-lg transition-all">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
                      <FileText className="text-white" size={16} />
                    </div>
                    <div>
                      <h3 className="font-bold text-blue-900">BANK RECEIPTS</h3>
                      <p className="text-xs text-blue-700">Pending processing</p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="bg-blue-100 text-blue-800 font-bold">
                    {remindersData.bankReceipts?.length || 0}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Unpaid Branches */}
            <Card className="bg-gradient-to-r from-orange-50 to-orange-100 border-l-4 border-orange-500 hover:shadow-lg transition-all">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
                      <Clock className="text-white" size={16} />
                    </div>
                    <div>
                      <h3 className="font-bold text-orange-900">UNPAID BRANCHES</h3>
                      <p className="text-xs text-orange-700">Pending payments</p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="bg-orange-100 text-orange-800 font-bold">
                    {remindersData.unpaidBranches?.length || 0}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Overdue Invoices */}
            <Card className="bg-gradient-to-r from-red-50 to-red-100 border-l-4 border-red-500 hover:shadow-lg transition-all">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-red-500 rounded-lg flex items-center justify-center">
                      <AlertTriangle className="text-white" size={16} />
                    </div>
                    <div>
                      <h3 className="font-bold text-red-900">OVERDUE INVOICES</h3>
                      <p className="text-xs text-red-700">Past due date</p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="bg-red-100 text-red-800 font-bold">
                    {remindersData.overdueInvoices?.length || 0}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Vendor Conflicts */}
            <Card className="bg-gradient-to-r from-purple-50 to-purple-100 border-l-4 border-purple-500 hover:shadow-lg transition-all">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                      <Info className="text-white" size={16} />
                    </div>
                    <div>
                      <h3 className="font-bold text-purple-900">VENDOR CONFLICTS</h3>
                      <p className="text-xs text-purple-700">Need attention</p>
                    </div>
                  </div>
                  <Badge variant="secondary" className="bg-purple-100 text-purple-800 font-bold">
                    {remindersData.vendorConflicts?.length || 0}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* RIGHT COLUMN - Navigation Menu */}
        <div className="space-y-4">
          <Card className="bg-white/80 backdrop-blur-sm border border-purple-200 shadow-lg">
            <CardContent className="p-4">
              <h2 className="text-lg font-bold text-gray-800 mb-3 flex items-center">
                <Menu className="mr-2 text-purple-600" size={20} />
                Navigation Menu
              </h2>
              <div className="space-y-2">
                <div className="p-3 bg-slate-50 rounded-lg hover:bg-slate-100 cursor-pointer transition-colors">
                  <div className="font-medium text-sm">📋 Invoice Management</div>
                  <div className="text-xs text-gray-600">Track university invoices</div>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg hover:bg-slate-100 cursor-pointer transition-colors">
                  <div className="font-medium text-sm">💰 Commission Payments</div>
                  <div className="text-xs text-gray-600">Process payments</div>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg hover:bg-slate-100 cursor-pointer transition-colors">
                  <div className="font-medium text-sm">👥 Student Management</div>
                  <div className="text-xs text-gray-600">Manage student records</div>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg hover:bg-slate-100 cursor-pointer transition-colors">
                  <div className="font-medium text-sm">📊 Financial Reports</div>
                  <div className="text-xs text-gray-600">View analytics</div>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg hover:bg-slate-100 cursor-pointer transition-colors">
                  <div className="font-medium text-sm">🏦 Entity Mapping</div>
                  <div className="text-xs text-gray-600">Manage relationships</div>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg hover:bg-slate-100 cursor-pointer transition-colors">
                  <div className="font-medium text-sm">🎓 Universities</div>
                  <div className="text-xs text-gray-600">Partner institutions</div>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg hover:bg-slate-100 cursor-pointer transition-colors">
                  <div className="font-medium text-sm">⚙️ System Settings</div>
                  <div className="text-xs text-gray-600">Configure system</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}