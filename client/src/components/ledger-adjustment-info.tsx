import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, ArrowRight, Users, Building2, CreditCard } from "lucide-react";

export default function LedgerAdjustmentInfo() {
  return (
    <Card className="mb-6 bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-blue-900 dark:text-blue-100">
          <CheckCircle className="h-5 w-5" />
          Automatic Ledger Adjustments
        </CardTitle>
        <CardDescription className="text-blue-700 dark:text-blue-300">
          When you submit a commission payment, the system automatically updates all related ledgers
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium">University Ledger</span>
            </div>
            <ArrowRight className="h-4 w-4 text-gray-400" />
            <Badge variant="destructive" className="text-xs">Debit Entry</Badge>
            <span className="text-sm text-gray-600">Commission payment made (money out)</span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-green-600" />
              <span className="text-sm font-medium">Student Ledgers</span>
            </div>
            <ArrowRight className="h-4 w-4 text-gray-400" />
            <Badge variant="default" className="text-xs">Credit Entries</Badge>
            <span className="text-sm text-gray-600">Individual commission received (money in)</span>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-blue-600" />
              <span className="text-sm font-medium">Bank Ledger</span>
            </div>
            <ArrowRight className="h-4 w-4 text-gray-400" />
            <Badge variant="default" className="text-xs">Credit Entry</Badge>
            <span className="text-sm text-gray-600">Payment received in account (money in)</span>
          </div>
          
          <div className="mt-4 p-3 bg-white dark:bg-gray-800 rounded-lg border">
            <p className="text-xs text-gray-600 dark:text-gray-400">
              💡 <strong>Double-Entry Bookkeeping:</strong> All amounts are recorded in both PKR and GBP. 
              The system ensures that debits equal credits, maintaining accurate financial records across all entities.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}