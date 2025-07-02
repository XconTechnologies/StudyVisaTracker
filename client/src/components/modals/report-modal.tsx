import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Download, Calendar, TrendingUp, TrendingDown, PieChart } from "lucide-react";
import { format } from "date-fns";
import { exportLedgerEntries } from "@/lib/export-utils";
import type { LedgerEntry, Student, University, Branch, Vendor, HeadOffice } from "@shared/schema";

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ReportModal({ isOpen, onClose }: ReportModalProps) {
  const [reportType, setReportType] = useState<string>("entity-summary");
  const [selectedEntity, setSelectedEntity] = useState<string>("all");
  const [selectedPeriod, setSelectedPeriod] = useState<string>("all");
  const [exportFormat, setExportFormat] = useState<'csv' | 'json' | 'excel' | 'pdf'>('pdf');

  // Fetch all data
  const { data: ledgerEntries = [], isLoading } = useQuery({
    queryKey: ["/api/ledger-entries"],
  });

  const { data: students = [] } = useQuery({
    queryKey: ["/api/students"],
  });

  const { data: universities = [] } = useQuery({
    queryKey: ["/api/universities"],
  });

  const { data: branches = [] } = useQuery({
    queryKey: ["/api/branches"],
  });

  const { data: vendors = [] } = useQuery({
    queryKey: ["/api/vendors"],
  });

  const { data: headOffice = [] } = useQuery({
    queryKey: ["/api/head-office"],
  });

  // Helper function to get entity name
  const getEntityName = (entityType: string, entityId: number) => {
    switch (entityType) {
      case "student":
        return (students as Student[]).find(s => s.id === entityId)?.name || `Student ${entityId}`;
      case "university":
        return (universities as University[]).find(u => u.id === entityId)?.name || `University ${entityId}`;
      case "branch":
        return (branches as Branch[]).find(b => b.id === entityId)?.name || `Branch ${entityId}`;
      case "vendor":
        return (vendors as Vendor[]).find(v => v.id === entityId)?.name || `Vendor ${entityId}`;
      case "head_office":
        return (headOffice as HeadOffice[]).find(h => h.id === entityId)?.name || `Head Office ${entityId}`;
      default:
        return `${entityType} ${entityId}`;
    }
  };

  // Filter entries based on selected criteria
  const filteredEntries = (ledgerEntries as LedgerEntry[]).filter(entry => {
    const matchesEntity = selectedEntity === "all" || entry.entityType === selectedEntity;
    
    // Simple period filtering - can be enhanced with actual date ranges
    const matchesPeriod = selectedPeriod === "all" || 
      (selectedPeriod === "recent" && new Date(entry.createdAt) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
    
    return matchesEntity && matchesPeriod;
  });

  // Calculate summary statistics
  const totalCredits = filteredEntries
    .filter(entry => entry.type === "credit")
    .reduce((sum, entry) => sum + parseFloat(entry.amountPKR || "0"), 0);

  const totalDebits = filteredEntries
    .filter(entry => entry.type === "debit")
    .reduce((sum, entry) => sum + parseFloat(entry.amountPKR || "0"), 0);

  const netBalance = totalCredits - totalDebits;

  // Entity type summaries
  const entityTypeSummary = filteredEntries.reduce((acc, entry) => {
    if (!acc[entry.entityType]) {
      acc[entry.entityType] = { credits: 0, debits: 0, count: 0, entities: new Set() };
    }
    acc[entry.entityType].count++;
    acc[entry.entityType].entities.add(entry.entityId);
    if (entry.type === "credit") {
      acc[entry.entityType].credits += parseFloat(entry.amountPKR || "0");
    } else {
      acc[entry.entityType].debits += parseFloat(entry.amountPKR || "0");
    }
    return acc;
  }, {} as Record<string, { credits: number; debits: number; count: number; entities: Set<number> }>);

  // Branch-wise summary
  const branchSummary = filteredEntries.reduce((acc, entry) => {
    if (!entry.branchId) return acc;
    
    const branchName = (branches as Branch[]).find(b => b.id === entry.branchId)?.name || `Branch ${entry.branchId}`;
    
    if (!acc[branchName]) {
      acc[branchName] = { credits: 0, debits: 0, count: 0 };
    }
    acc[branchName].count++;
    if (entry.type === "credit") {
      acc[branchName].credits += parseFloat(entry.amountPKR || "0");
    } else {
      acc[branchName].debits += parseFloat(entry.amountPKR || "0");
    }
    return acc;
  }, {} as Record<string, { credits: number; debits: number; count: number }>);

  // Transaction type summary
  const transactionTypeSummary = filteredEntries.reduce((acc, entry) => {
    if (!acc[entry.referenceType]) {
      acc[entry.referenceType] = { credits: 0, debits: 0, count: 0 };
    }
    acc[entry.referenceType].count++;
    if (entry.type === "credit") {
      acc[entry.referenceType].credits += parseFloat(entry.amountPKR || "0");
    } else {
      acc[entry.referenceType].debits += parseFloat(entry.amountPKR || "0");
    }
    return acc;
  }, {} as Record<string, { credits: number; debits: number; count: number }>);

  const exportReport = () => {
    const reportData = {
      reportType,
      selectedEntity,
      selectedPeriod,
      generatedAt: new Date().toISOString(),
      summary: {
        totalCredits,
        totalDebits,
        netBalance,
        transactionCount: filteredEntries.length
      },
      entityTypeSummary: Object.entries(entityTypeSummary).map(([type, data]) => ({
        entityType: type,
        ...data,
        uniqueEntities: data.entities.size
      })),
      branchSummary,
      transactionTypeSummary,
      transactions: filteredEntries.map(entry => ({
        ...entry,
        entityName: getEntityName(entry.entityType, entry.entityId)
      }))
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `financial-report-${format(new Date(), 'yyyy-MM-dd')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <PieChart className="h-5 w-5" />
            Financial Reports
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Report Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Report Configuration</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Report Type</label>
                  <Select value={reportType} onValueChange={setReportType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="entity-summary">Entity Summary</SelectItem>
                      <SelectItem value="branch-analysis">Branch Analysis</SelectItem>
                      <SelectItem value="transaction-types">Transaction Types</SelectItem>
                      <SelectItem value="detailed">Detailed Report</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Entity Filter</label>
                  <Select value={selectedEntity} onValueChange={setSelectedEntity}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Entities</SelectItem>
                      <SelectItem value="student">Students</SelectItem>
                      <SelectItem value="university">Universities</SelectItem>
                      <SelectItem value="branch">Branches</SelectItem>
                      <SelectItem value="vendor">Vendors</SelectItem>
                      <SelectItem value="head_office">Head Office</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Period</label>
                  <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Time</SelectItem>
                      <SelectItem value="recent">Last 30 Days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Summary Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Credits</CardTitle>
                <TrendingUp className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  PKR {totalCredits.toLocaleString()}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Debits</CardTitle>
                <TrendingDown className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">
                  PKR {totalDebits.toLocaleString()}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Net Balance</CardTitle>
                <Calendar className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className={`text-2xl font-bold ${netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  PKR {netBalance.toLocaleString()}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Transactions</CardTitle>
                <PieChart className="h-4 w-4 text-gray-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {filteredEntries.length}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Dynamic Report Content */}
          {reportType === "entity-summary" && (
            <Card>
              <CardHeader>
                <CardTitle>Entity Type Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(entityTypeSummary).map(([entityType, summary]) => {
                    const netBalance = summary.credits - summary.debits;
                    return (
                      <div key={entityType} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <Badge variant="outline">
                            {entityType.replace("_", " ").toUpperCase()}
                          </Badge>
                          <div className="text-sm text-gray-500">
                            {summary.entities.size} entities, {summary.count} transactions
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <div className="text-sm text-green-600">
                              Credits: PKR {summary.credits.toLocaleString()}
                            </div>
                            <div className="text-sm text-red-600">
                              Debits: PKR {summary.debits.toLocaleString()}
                            </div>
                          </div>
                          <div className={`font-bold ${netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            PKR {netBalance.toLocaleString()}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {reportType === "branch-analysis" && (
            <Card>
              <CardHeader>
                <CardTitle>Branch-wise Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(branchSummary).map(([branchName, summary]) => {
                    const netBalance = summary.credits - summary.debits;
                    return (
                      <div key={branchName} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <Badge variant="secondary">{branchName}</Badge>
                          <div className="text-sm text-gray-500">
                            {summary.count} transactions
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <div className="text-sm text-green-600">
                              Credits: PKR {summary.credits.toLocaleString()}
                            </div>
                            <div className="text-sm text-red-600">
                              Debits: PKR {summary.debits.toLocaleString()}
                            </div>
                          </div>
                          <div className={`font-bold ${netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            PKR {netBalance.toLocaleString()}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          {reportType === "transaction-types" && (
            <Card>
              <CardHeader>
                <CardTitle>Transaction Type Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {Object.entries(transactionTypeSummary).map(([type, summary]) => {
                    const netBalance = summary.credits - summary.debits;
                    return (
                      <div key={type} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center gap-3">
                          <Badge variant="outline">
                            {type.replace("_", " ").toUpperCase()}
                          </Badge>
                          <div className="text-sm text-gray-500">
                            {summary.count} transactions
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <div className="text-sm text-green-600">
                              Credits: PKR {summary.credits.toLocaleString()}
                            </div>
                            <div className="text-sm text-red-600">
                              Debits: PKR {summary.debits.toLocaleString()}
                            </div>
                          </div>
                          <div className={`font-bold ${netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            PKR {netBalance.toLocaleString()}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          )}

          <Separator />

          {/* Export Actions */}
          <div className="flex justify-between items-center">
            <div className="text-sm text-gray-500">
              Report generated on {format(new Date(), "PPP")}
            </div>
            <div className="flex gap-2">
              <Select value={exportFormat} onValueChange={(value: 'csv' | 'json' | 'excel' | 'pdf') => setExportFormat(value)}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="csv">CSV</SelectItem>
                  <SelectItem value="excel">Excel</SelectItem>
                  <SelectItem value="pdf">PDF</SelectItem>
                  <SelectItem value="json">JSON</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" onClick={exportReport}>
                <Download className="h-4 w-4 mr-2" />
                Export Report
              </Button>
              <Button onClick={onClose}>Close</Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}