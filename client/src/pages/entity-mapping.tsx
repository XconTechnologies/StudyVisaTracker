import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Building2, Users, University, Package, Home, CreditCard } from "lucide-react";

export default function EntityMapping() {
  const [selectedEntity, setSelectedEntity] = useState<string | null>(null);

  // Fetch all entity types
  const { data: students = [] } = useQuery({
    queryKey: ['/api/students'],
  });

  const { data: branches = [] } = useQuery({
    queryKey: ['/api/branches'],
  });

  const { data: universities = [] } = useQuery({
    queryKey: ['/api/universities'],
  });

  const { data: vendors = [] } = useQuery({
    queryKey: ['/api/vendors'],
  });

  const { data: headOffice = [] } = useQuery({
    queryKey: ['/api/head-office'],
  });

  const { data: ledgerEntries = [] } = useQuery({
    queryKey: ['/api/ledger-entries'],
  });

  const entityTypes = [
    {
      name: "Students",
      icon: Users,
      color: "bg-blue-100 text-blue-800",
      count: students.length,
      data: students,
      type: "student"
    },
    {
      name: "Branches",
      icon: Building2,
      color: "bg-green-100 text-green-800",
      count: branches.length,
      data: branches,
      type: "branch"
    },
    {
      name: "Universities",
      icon: University,
      color: "bg-purple-100 text-purple-800",
      count: universities.length,
      data: universities,
      type: "university"
    },
    {
      name: "Vendors",
      icon: Package,
      color: "bg-orange-100 text-orange-800",
      count: vendors.length,
      data: vendors,
      type: "vendor"
    },
    {
      name: "Head Office",
      icon: Home,
      color: "bg-gray-100 text-gray-800",
      count: headOffice.length,
      data: headOffice,
      type: "head_office"
    }
  ];

  const getEntityTransactions = (entityType: string, entityId?: number) => {
    return ledgerEntries.filter((entry: any) => 
      entry.entityType === entityType && 
      (entityId ? entry.entityId === entityId : true)
    );
  };

  const formatAmount = (amountPKR: string, amountGBP?: string) => {
    const pkr = parseFloat(amountPKR || "0");
    const gbp = parseFloat(amountGBP || "0");
    
    if (gbp > 0) {
      return `£${gbp.toLocaleString()} (₨${pkr.toLocaleString()})`;
    }
    return `₨${pkr.toLocaleString()}`;
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <Header 
          title="Entity Mapping & Ledger System" 
          subtitle="Comprehensive view of business entities and their financial relationships"
        />
        
        <main className="flex-1 p-6">
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Entity Overview</TabsTrigger>
              <TabsTrigger value="transactions">Ledger Transactions</TabsTrigger>
              <TabsTrigger value="mapping">Relationship Mapping</TabsTrigger>
            </TabsList>

            <TabsContent value="overview">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {entityTypes.map((entity) => {
                  const Icon = entity.icon;
                  const transactions = getEntityTransactions(entity.type);
                  const totalDebit = transactions
                    .filter((t: any) => t.type === 'debit')
                    .reduce((sum: number, t: any) => sum + parseFloat(t.amountPKR || "0"), 0);
                  const totalCredit = transactions
                    .filter((t: any) => t.type === 'credit')
                    .reduce((sum: number, t: any) => sum + parseFloat(t.amountPKR || "0"), 0);

                  return (
                    <Card key={entity.type} className="hover:shadow-lg transition-shadow">
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <div className="p-2 rounded-lg bg-gray-100">
                              <Icon className="w-6 h-6 text-gray-600" />
                            </div>
                            <div>
                              <CardTitle className="text-lg">{entity.name}</CardTitle>
                              <CardDescription>Active entities: {entity.count}</CardDescription>
                            </div>
                          </div>
                          <Badge className={entity.color}>{entity.count}</Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div className="flex justify-between text-sm">
                            <span className="text-green-600">Total Credit:</span>
                            <span className="font-medium">₨{totalCredit.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-red-600">Total Debit:</span>
                            <span className="font-medium">₨{totalDebit.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between text-sm font-semibold border-t pt-2">
                            <span>Net Balance:</span>
                            <span className={totalCredit - totalDebit >= 0 ? "text-green-600" : "text-red-600"}>
                              ₨{(totalCredit - totalDebit).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="transactions">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <CreditCard className="w-5 h-5" />
                    <span>Recent Ledger Transactions</span>
                  </CardTitle>
                  <CardDescription>
                    All financial transactions across entities
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {ledgerEntries
                      .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                      .slice(0, 20)
                      .map((entry: any) => (
                      <div key={entry.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <Badge 
                              variant={entry.type === 'debit' ? 'destructive' : 'default'}
                              className="capitalize"
                            >
                              {entry.type}
                            </Badge>
                            <span className="font-medium capitalize">
                              {entry.entityType.replace('_', ' ')} #{entry.entityId}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mt-1">{entry.description}</p>
                          <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                            <span>Reference: {entry.referenceType || 'N/A'}</span>
                            {entry.branchId && <span>Branch: #{entry.branchId}</span>}
                            <span>{new Date(entry.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold">
                            {formatAmount(entry.amountPKR, entry.amountGBP)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="mapping">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Entity Relationships</CardTitle>
                    <CardDescription>
                      How different entities interact in the system
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2">Student → University Flow</h4>
                        <p className="text-sm text-gray-600">
                          Students are assigned to universities and generate commission payments when enrolled
                        </p>
                      </div>
                      <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2">Branch Operations</h4>
                        <p className="text-sm text-gray-600">
                          Each branch manages local students and handles operational expenses through vendors
                        </p>
                      </div>
                      <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2">Head Office Oversight</h4>
                        <p className="text-sm text-gray-600">
                          Head office coordinates with all branches and manages vendor relationships
                        </p>
                      </div>
                      <div className="p-4 border rounded-lg">
                        <h4 className="font-semibold mb-2">Vendor Services</h4>
                        <p className="text-sm text-gray-600">
                          Vendors provide services to branches and head office (legal, IT, marketing, etc.)
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Transaction Flow Summary</CardTitle>
                    <CardDescription>
                      Financial transaction patterns by entity type
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {entityTypes.map((entity) => {
                        const transactions = getEntityTransactions(entity.type);
                        const recentTransactions = transactions.slice(0, 3);
                        
                        return (
                          <div key={entity.type} className="p-4 border rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-semibold">{entity.name}</h4>
                              <Badge className={entity.color}>{transactions.length} transactions</Badge>
                            </div>
                            <div className="space-y-1">
                              {recentTransactions.length > 0 ? (
                                recentTransactions.map((transaction: any) => (
                                  <p key={transaction.id} className="text-xs text-gray-600 truncate">
                                    {transaction.description}
                                  </p>
                                ))
                              ) : (
                                <p className="text-xs text-gray-400">No recent transactions</p>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  );
}