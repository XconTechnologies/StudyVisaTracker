import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useQuery } from "@tanstack/react-query";
import { format as formatDate } from "date-fns";
import { Building2, CreditCard, Users, Calculator, ArrowRight, Download, FileText, Table } from "lucide-react";
import { exportToExcel, exportToPDF } from "@/lib/export-utils";

interface PaymentSummaryModalProps {
  isOpen: boolean;
  onClose: () => void;
  payment: any;
}

export default function PaymentSummaryModal({ isOpen, onClose, payment }: PaymentSummaryModalProps) {
  const { data: students = [] } = useQuery({
    queryKey: ["/api/students"],
  });

  const { data: universities = [] } = useQuery({
    queryKey: ["/api/universities"],
  });

  const { data: banks = [] } = useQuery({
    queryKey: ["/api/banks"],
  });

  const { data: studentCommissions = [] } = useQuery({
    queryKey: ["/api/student-commissions", payment?.id],
    enabled: !!payment?.id,
  });

  const { data: ledgerEntries = [] } = useQuery({
    queryKey: ["/api/ledger-entries"],
  });

  if (!payment) return null;

  const university = (universities as any[]).find(u => u.id === payment.universityId);
  const bank = (banks as any[]).find(b => b.id === payment.bankId);
  
  // Filter ledger entries related to this payment
  const relatedLedgerEntries = (ledgerEntries as any[]).filter(
    entry => entry.referenceType === "commission_payment" && entry.referenceId === payment.id
  );

  // Group ledger entries by entity type
  const universityEntries = relatedLedgerEntries.filter(e => e.entityType === "university");
  const studentEntries = relatedLedgerEntries.filter(e => e.entityType === "student");
  const bankEntries = relatedLedgerEntries.filter(e => e.entityType === "bank");

  const getStudentName = (studentId: number) => {
    return (students as any[]).find(s => s.id === studentId)?.name || `Student ${studentId}`;
  };

  const handleExport = (exportFormat: 'pdf' | 'excel') => {
    // Prepare comprehensive payment summary data
    const paymentData = {
      id: payment.id,
      paymentDate: formatDate(new Date(payment.paymentDate), 'PPP'),
      university: university?.name || 'Unknown University',
      bank: bank?.name || 'Unknown Bank',
      totalAmountGBP: `£${payment.totalAmountGBP}`,
      totalAmountPKR: `PKR ${parseFloat(payment.totalAmountPKR).toLocaleString()}`,
      exchangeRate: `1 GBP = ${payment.exchangeRate} PKR`,
      taxPercentage: `${payment.taxPercentage}%`,
      taxAmountPKR: `PKR ${parseFloat(payment.taxAmountPKR).toLocaleString()}`,
      netAmountPKR: `PKR ${parseFloat(payment.netAmountPKR).toLocaleString()}`,
      remarks: payment.remarks || 'N/A',
      createdAt: formatDate(new Date(payment.createdAt), 'PPp')
    };

    // Student commissions data
    const studentCommissionsData = (studentCommissions as any[]).map((commission) => ({
      studentName: getStudentName(commission.studentId),
      intake: commission.intake || 'N/A',
      amountGBP: `£${commission.amountGBP}`,
      amountPKR: `PKR ${parseFloat(commission.amountPKR).toLocaleString()}`
    }));

    // Ledger entries data
    const ledgerData = relatedLedgerEntries.map((entry) => ({
      entityType: entry.entityType,
      entityName: entry.entityType === 'university' ? university?.name : 
                  entry.entityType === 'bank' ? bank?.name :
                  entry.entityType === 'student' ? getStudentName(entry.entityId) : 'Unknown',
      type: entry.type,
      amountPKR: `PKR ${parseFloat(entry.amountPKR || "0").toLocaleString()}`,
      description: entry.description,
      date: formatDate(new Date(entry.createdAt), 'PPp')
    }));

    const fileName = `payment-summary-${payment.id}-${formatDate(new Date(), 'yyyy-MM-dd')}`;
    const title = `Payment Summary - ${university?.name || 'Unknown'} - ${formatDate(new Date(payment.paymentDate), 'PPP')}`;

    if (exportFormat === 'excel') {
      // Create Excel workbook with multiple sheets
      const workbookData = [
        {
          sheetName: 'Payment Details',
          data: [paymentData]
        },
        {
          sheetName: 'Student Commissions',
          data: studentCommissionsData
        },
        {
          sheetName: 'Ledger Entries',
          data: ledgerData
        }
      ];

      // For Excel, we'll create a comprehensive single sheet for now
      const combinedData = [
        { section: 'PAYMENT DETAILS', ...paymentData },
        { section: '', '': '' }, // Empty row
        { section: 'STUDENT COMMISSIONS', '': '' },
        ...studentCommissionsData.map(item => ({ section: 'Student Commission', ...item })),
        { section: '', '': '' }, // Empty row
        { section: 'LEDGER ENTRIES', '': '' },
        ...ledgerData.map(item => ({ section: 'Ledger Entry', ...item }))
      ];

      exportToExcel(combinedData, fileName);
    } else if (exportFormat === 'pdf') {
      // Create PDF with structured data
      const pdfData = [
        { section: 'Payment Details', ...paymentData },
        ...studentCommissionsData.map(item => ({ section: 'Student Commission', ...item })),
        ...ledgerData.map(item => ({ section: 'Ledger Entry', ...item }))
      ];

      exportToPDF(pdfData, fileName, title);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Payment Summary & Ledger Impact
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Payment Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Payment Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-gray-500">University</label>
                    <p className="font-medium">{university?.name || 'Unknown'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Bank Account</label>
                    <p className="font-medium">{bank?.name || 'Unknown'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Payment Date</label>
                    <p className="font-medium">{formatDate(new Date(payment.paymentDate), 'PPP')}</p>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Total Amount</label>
                    <div className="space-y-1">
                      <p className="font-bold text-lg">£{payment.totalAmountGBP}</p>
                      <p className="text-sm text-gray-600">PKR {parseFloat(payment.totalAmountPKR).toLocaleString()}</p>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Exchange Rate</label>
                    <p className="font-medium">1 GBP = {payment.exchangeRate} PKR</p>
                  </div>
                </div>
              </div>

              {payment.remarks && (
                <div className="mt-4">
                  <label className="text-sm font-medium text-gray-500">Remarks</label>
                  <p className="mt-1 text-sm bg-gray-50 p-3 rounded-md">{payment.remarks}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Financial Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Financial Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                  <span className="font-medium">Gross Amount (GBP)</span>
                  <span className="font-bold">£{payment.totalAmountGBP}</span>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-red-50 rounded-lg">
                  <span className="font-medium">Tax Deduction ({payment.taxPercentage}%)</span>
                  <span className="font-bold text-red-600">PKR {parseFloat(payment.taxAmountPKR).toLocaleString()}</span>
                </div>
                
                <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                  <span className="font-medium">Net Amount Received</span>
                  <span className="font-bold text-green-600">PKR {parseFloat(payment.netAmountPKR).toLocaleString()}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Student Commission Distribution */}
          {studentCommissions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Student Commission Distribution
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {(studentCommissions as any[]).map((commission) => (
                    <div key={commission.id} className="flex justify-between items-center p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div>
                          <p className="font-medium">{getStudentName(commission.studentId)}</p>
                          {commission.intake && (
                            <p className="text-sm text-gray-500">Intake: {commission.intake}</p>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">£{commission.amountGBP}</p>
                        <p className="text-sm text-gray-600">PKR {parseFloat(commission.amountPKR).toLocaleString()}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Automatic Ledger Adjustments */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ArrowRight className="h-5 w-5" />
                Automatic Ledger Adjustments
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* University Ledger Impact */}
                {universityEntries.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Building2 className="h-4 w-4 text-blue-600" />
                      <h4 className="font-medium">University Ledger</h4>
                      <Badge variant="destructive" className="text-xs">Debit Entry</Badge>
                    </div>
                    {universityEntries.map((entry) => (
                      <div key={entry.id} className="flex justify-between items-center p-3 border-l-4 border-red-500 bg-red-50 rounded">
                        <div>
                          <p className="font-medium">{university?.name}</p>
                          <p className="text-sm text-gray-600">{entry.description}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-red-600">-PKR {parseFloat(entry.amountPKR || "0").toLocaleString()}</p>
                          <p className="text-xs text-gray-500">{formatDate(new Date(entry.createdAt), 'PPp')}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Student Ledger Impact */}
                {studentEntries.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Users className="h-4 w-4 text-green-600" />
                      <h4 className="font-medium">Student Ledgers</h4>
                      <Badge variant="default" className="text-xs">Credit Entries</Badge>
                    </div>
                    <div className="space-y-2">
                      {studentEntries.map((entry) => (
                        <div key={entry.id} className="flex justify-between items-center p-3 border-l-4 border-green-500 bg-green-50 rounded">
                          <div>
                            <p className="font-medium">{getStudentName(entry.entityId)}</p>
                            <p className="text-sm text-gray-600">{entry.description}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-green-600">+PKR {parseFloat(entry.amountPKR || "0").toLocaleString()}</p>
                            <p className="text-xs text-gray-500">{formatDate(new Date(entry.createdAt), 'PPp')}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bank Ledger Impact */}
                {bankEntries.length > 0 && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <CreditCard className="h-4 w-4 text-blue-600" />
                      <h4 className="font-medium">Bank Ledger</h4>
                      <Badge variant="default" className="text-xs">Credit Entry</Badge>
                    </div>
                    {bankEntries.map((entry) => (
                      <div key={entry.id} className="flex justify-between items-center p-3 border-l-4 border-blue-500 bg-blue-50 rounded">
                        <div>
                          <p className="font-medium">{bank?.name}</p>
                          <p className="text-sm text-gray-600">{entry.description}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-blue-600">+PKR {parseFloat(entry.amountPKR || "0").toLocaleString()}</p>
                          <p className="text-xs text-gray-500">{formatDate(new Date(entry.createdAt), 'PPp')}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {relatedLedgerEntries.length === 0 && (
                  <div className="text-center p-6 text-gray-500">
                    <p>No ledger entries found for this payment.</p>
                    <p className="text-sm mt-1">Ledger adjustments may still be processing.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Separator />

          {/* Actions */}
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-500">
              Payment ID: {payment.id} • Created: {formatDate(new Date(payment.createdAt), 'PPp')}
            </div>
            <div className="flex gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Export Summary
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => handleExport('pdf')}>
                    <FileText className="h-4 w-4 mr-2" />
                    Export as PDF
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleExport('excel')}>
                    <Table className="h-4 w-4 mr-2" />
                    Export as Excel
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button onClick={onClose}>Close</Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}