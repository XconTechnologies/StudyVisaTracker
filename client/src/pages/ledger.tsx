import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import ReportModal from "@/components/modals/report-modal";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, Filter, Download, TrendingUp, TrendingDown, ArrowUpDown } from "lucide-react";
import { format } from "date-fns";
import type { LedgerEntry, Student, University, Branch, Vendor, HeadOffice } from "@shared/schema";

export default function Ledger() {
  const [searchTerm, setSearchTerm] = useState("");
  const [entityTypeFilter, setEntityTypeFilter] = useState<string>("all");
  const [transactionTypeFilter, setTransactionTypeFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);

  // Fetch all data
  const { data: ledgerEntries = [], isLoading: loadingLedger } = useQuery({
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

  // Helper function to get branch name
  const getBranchName = (branchId: number | null) => {
    if (!branchId) return "N/A";
    return (branches as Branch[]).find(b => b.id === branchId)?.name || `Branch ${branchId}`;
  };

  // Filter and sort entries
  const filteredEntries = (ledgerEntries as LedgerEntry[])
    .filter(entry => {
      const entityName = getEntityName(entry.entityType, entry.entityId);
      const matchesSearch = entityName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           entry.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesEntityType = entityTypeFilter === "all" || entry.entityType === entityTypeFilter;
      const matchesTransactionType = transactionTypeFilter === "all" || entry.type === transactionTypeFilter;
      
      return matchesSearch && matchesEntityType && matchesTransactionType;
    })
    .sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case "date":
          aValue = new Date(a.createdAt).getTime();
          bValue = new Date(b.createdAt).getTime();
          break;
        case "amount":
          aValue = parseFloat(a.amountPKR || "0");
          bValue = parseFloat(b.amountPKR || "0");
          break;
        case "entity":
          aValue = getEntityName(a.entityType, a.entityId);
          bValue = getEntityName(b.entityType, b.entityId);
          break;
        default:
          aValue = a.id;
          bValue = b.id;
      }
      
      if (sortOrder === "asc") {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

  // Calculate summary statistics
  const totalCredits = filteredEntries
    .filter(entry => entry.type === "credit")
    .reduce((sum, entry) => sum + parseFloat(entry.amountPKR || "0"), 0);

  const totalDebits = filteredEntries
    .filter(entry => entry.type === "debit")
    .reduce((sum, entry) => sum + parseFloat(entry.amountPKR || "0"), 0);

  const netBalance = totalCredits - totalDebits;

  // Group entries by entity type for summary
  const entitySummary = (ledgerEntries as LedgerEntry[]).reduce((acc, entry) => {
    if (!acc[entry.entityType]) {
      acc[entry.entityType] = { credits: 0, debits: 0, count: 0 };
    }
    acc[entry.entityType].count++;
    if (entry.type === "credit") {
      acc[entry.entityType].credits += parseFloat(entry.amountPKR || "0");
    } else {
      acc[entry.entityType].debits += parseFloat(entry.amountPKR || "0");
    }
    return acc;
  }, {} as Record<string, { credits: number; debits: number; count: number }>);

  const toggleSort = (field: string) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field);
      setSortOrder("desc");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Financial Ledger</h1>
          <p className="text-sm text-gray-500 mt-1">Complete transaction history and financial tracking</p>
        </div>
        <div className="flex items-center space-x-4">
          <Button onClick={() => setIsReportModalOpen(true)} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>
            
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Credits</CardTitle>
                  <TrendingUp className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    PKR {totalCredits.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    £{(totalCredits / 350).toLocaleString()}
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
                  <div className="text-sm text-gray-600 mt-1">
                    £{(totalDebits / 350).toLocaleString()}
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Net Balance</CardTitle>
                  <BookOpen className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    PKR {netBalance.toLocaleString()}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    £{(netBalance / 350).toLocaleString()}
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
                  <ArrowUpDown className="h-4 w-4 text-gray-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {filteredEntries.length}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Tabs defaultValue="transactions" className="space-y-6">
              <TabsList>
                <TabsTrigger value="transactions">All Transactions</TabsTrigger>
                <TabsTrigger value="summary">Entity Summary</TabsTrigger>
              </TabsList>

              <TabsContent value="transactions" className="space-y-6">
                {/* Filters */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Filter className="h-5 w-5" />
                      Filters & Search
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <Input
                          placeholder="Search transactions..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="w-full"
                        />
                      </div>
                      
                      <Select value={entityTypeFilter} onValueChange={setEntityTypeFilter}>
                        <SelectTrigger>
                          <SelectValue placeholder="Entity Type" />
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
                      
                      <Select value={transactionTypeFilter} onValueChange={setTransactionTypeFilter}>
                        <SelectTrigger>
                          <SelectValue placeholder="Transaction Type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Types</SelectItem>
                          <SelectItem value="credit">Credits</SelectItem>
                          <SelectItem value="debit">Debits</SelectItem>
                        </SelectContent>
                      </Select>
                      
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => setIsReportModalOpen(true)}
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Generate Report
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Transactions Table */}
                <Card>
                  <CardHeader>
                    <CardTitle>Transaction History</CardTitle>
                    <CardDescription>
                      {filteredEntries.length} transactions found
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {loadingLedger ? (
                      <div className="text-center py-8">Loading transactions...</div>
                    ) : (
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead 
                                className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800"
                                onClick={() => toggleSort("date")}
                              >
                                Date {sortBy === "date" && (sortOrder === "asc" ? "↑" : "↓")}
                              </TableHead>
                              <TableHead 
                                className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800"
                                onClick={() => toggleSort("entity")}
                              >
                                Entity {sortBy === "entity" && (sortOrder === "asc" ? "↑" : "↓")}
                              </TableHead>
                              <TableHead>Type</TableHead>
                              <TableHead>Description</TableHead>
                              <TableHead>Branch</TableHead>
                              <TableHead>Reference</TableHead>
                              <TableHead 
                                className="text-right cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800"
                                onClick={() => toggleSort("amount")}
                              >
                                Amount (PKR) {sortBy === "amount" && (sortOrder === "asc" ? "↑" : "↓")}
                              </TableHead>
                              <TableHead className="text-right">Amount (GBP)</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {filteredEntries.map((entry) => (
                              <TableRow key={entry.id}>
                                <TableCell className="font-medium">
                                  {format(new Date(entry.createdAt), "MMM dd, yyyy HH:mm")}
                                </TableCell>
                                <TableCell>
                                  <div className="flex flex-col">
                                    <span className="font-medium">
                                      {getEntityName(entry.entityType, entry.entityId)}
                                    </span>
                                    <Badge variant="outline" className="text-xs w-fit">
                                      {entry.entityType.replace("_", " ").toUpperCase()}
                                    </Badge>
                                  </div>
                                </TableCell>
                                <TableCell>
                                  <Badge variant={entry.type === "credit" ? "default" : "destructive"}>
                                    {entry.type.toUpperCase()}
                                  </Badge>
                                </TableCell>
                                <TableCell className="max-w-xs truncate">
                                  {entry.description}
                                </TableCell>
                                <TableCell>
                                  {getBranchName(entry.branchId)}
                                </TableCell>
                                <TableCell>
                                  <div className="text-xs text-gray-500">
                                    {entry.referenceType}
                                    {entry.referenceId && ` #${entry.referenceId}`}
                                  </div>
                                </TableCell>
                                <TableCell className="text-right font-mono">
                                  <span className={entry.type === "credit" ? "text-green-600" : "text-red-600"}>
                                    {entry.type === "credit" ? "+" : "-"}
                                    {parseFloat(entry.amountPKR || "0").toLocaleString()}
                                  </span>
                                </TableCell>
                                <TableCell className="text-right font-mono text-gray-500">
                                  {entry.amountGBP ? (
                                    <span className={entry.type === "credit" ? "text-green-600" : "text-red-600"}>
                                      {entry.type === "credit" ? "+" : "-"}
                                      {parseFloat(entry.amountGBP).toLocaleString()}
                                    </span>
                                  ) : "-"}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="summary" className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Entity Summary</CardTitle>
                    <CardDescription>
                      Financial summary by entity type
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Entity Type</TableHead>
                            <TableHead className="text-right">Total Credits</TableHead>
                            <TableHead className="text-right">Total Debits</TableHead>
                            <TableHead className="text-right">Net Balance</TableHead>
                            <TableHead className="text-right">Transactions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {Object.entries(entitySummary).map(([entityType, summary]) => {
                            const netBalance = summary.credits - summary.debits;
                            return (
                              <TableRow key={entityType}>
                                <TableCell className="font-medium">
                                  <Badge variant="outline">
                                    {entityType.replace("_", " ").toUpperCase()}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-right text-green-600 font-mono">
                                  PKR {summary.credits.toLocaleString()}
                                </TableCell>
                                <TableCell className="text-right text-red-600 font-mono">
                                  PKR {summary.debits.toLocaleString()}
                                </TableCell>
                                <TableCell className={`text-right font-mono ${netBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                  PKR {netBalance.toLocaleString()}
                                </TableCell>
                                <TableCell className="text-right">
                                  {summary.count}
                                </TableCell>
                              </TableRow>
                            );
                          })}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

      {/* Report Modal */}
      <ReportModal 
        isOpen={isReportModalOpen} 
        onClose={() => setIsReportModalOpen(false)} 
      />
    </div>
  );
}