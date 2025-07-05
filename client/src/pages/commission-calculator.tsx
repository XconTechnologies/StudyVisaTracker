import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calculator, TrendingUp, Target, Users, GraduationCap, Building2, Percent, Save } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import MainLayout from "@/components/layout/main-layout";

interface Student {
  id: number;
  name: string;
  branch: string;
  universityId: number;
  courseFee: string;
  netFee: string;
  commissionPercentage: string;
  totalCommissionGBP: string;
  commissionReceivedGBP: string;
  intake: string;
  university?: {
    name: string;
    portal: string;
  };
}

interface CommissionCalculation {
  scenario: string;
  totalCommission: number;
  branchAmount: number;
  headOfficeAmount: number;
  breakdown: any[];
}

export default function CommissionCalculator() {
  const [selectedUniversity, setSelectedUniversity] = useState<string>("");
  const [studentCount, setStudentCount] = useState<string>("1");
  const [feePerStudent, setFeePerStudent] = useState<string>("6000");
  const [calculation, setCalculation] = useState<CommissionCalculation | null>(null);
  const [selectedStudents, setSelectedStudents] = useState<number[]>([]);
  const [commissionPercentages, setCommissionPercentages] = useState<Record<number, string>>({});
  const [activeTab, setActiveTab] = useState("calculator");
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch universities
  const { data: universities = [] } = useQuery<any[]>({
    queryKey: ["/api/universities"],
  });

  // Fetch students with university details
  const { data: students = [] } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  // Calculate commission mutation
  const calculateCommission = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/calculate-commission", data);
      return response.json();
    },
    onSuccess: (data) => {
      setCalculation(data);
    },
    onError: (error) => {
      toast({
        title: "Error calculating commission",
        description: "Please try again",
        variant: "destructive",
      });
    },
  });

  // Update student commission mutation
  const updateStudentCommission = useMutation({
    mutationFn: async (data: { studentId: number; commissionPercentage: number }) => {
      const response = await apiRequest("PATCH", `/api/students/${data.studentId}`, {
        commissionPercentage: data.commissionPercentage.toString(),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      toast({
        title: "Commission updated",
        description: "Student commission percentage has been updated successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error updating commission",
        description: "Please try again",
        variant: "destructive",
      });
    },
  });

  const handleCalculate = () => {
    if (!selectedUniversity || !studentCount || !feePerStudent) {
      toast({
        title: "Missing information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    calculateCommission.mutate({
      universityId: parseInt(selectedUniversity),
      studentCount: parseInt(studentCount),
      feePerStudent: parseFloat(feePerStudent),
    });
  };

  const handleUpdateCommission = (studentId: number, percentage: string) => {
    const numPercentage = parseFloat(percentage);
    if (isNaN(numPercentage) || numPercentage < 0 || numPercentage > 100) {
      toast({
        title: "Invalid percentage",
        description: "Please enter a valid percentage between 0 and 100",
        variant: "destructive",
      });
      return;
    }

    updateStudentCommission.mutate({
      studentId,
      commissionPercentage: numPercentage,
    });
  };

  const handleCommissionChange = (studentId: number, value: string) => {
    setCommissionPercentages(prev => ({
      ...prev,
      [studentId]: value
    }));
  };

  const calculateStudentCommission = (student: Student, percentage: number) => {
    const courseFee = parseFloat(student.courseFee || "0");
    const commission = (courseFee * percentage) / 100;
    return {
      totalCommission: commission,
      branchAmount: commission * 0.75, // 75% to branch
      headOfficeAmount: commission * 0.25, // 25% to head office
    };
  };

  const getPortalColor = (portal: string) => {
    switch (portal) {
      case "CRIZAC": return "bg-blue-100 text-blue-800";
      case "ADVENTUS": return "bg-green-100 text-green-800";
      case "DIRECT": return "bg-orange-100 text-orange-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <MainLayout title="Commission Calculator" subtitle="Calculate and manage student commissions">
      <div className="space-y-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="calculator">Commission Calculator</TabsTrigger>
            <TabsTrigger value="students">Student Management</TabsTrigger>
            <TabsTrigger value="scenarios">Scenarios Overview</TabsTrigger>
          </TabsList>

          <TabsContent value="calculator" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="h-5 w-5" />
                  Commission Calculator
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="university">Select University</Label>
                    <Select value={selectedUniversity} onValueChange={setSelectedUniversity}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose university" />
                      </SelectTrigger>
                      <SelectContent>
                        {universities.map((uni: any) => (
                          <SelectItem key={uni.id} value={uni.id.toString()}>
                            <div className="flex items-center gap-2">
                              <span>{uni.name}</span>
                              {uni.portal && (
                                <Badge className={`text-xs ${getPortalColor(uni.portal)}`}>
                                  {uni.portal}
                                </Badge>
                              )}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="studentCount">Number of Students</Label>
                    <Input
                      id="studentCount"
                      type="number"
                      value={studentCount}
                      onChange={(e) => setStudentCount(e.target.value)}
                      min="1"
                      placeholder="Enter student count"
                    />
                  </div>

                  <div>
                    <Label htmlFor="feePerStudent">Fee Per Student (GBP)</Label>
                    <Input
                      id="feePerStudent"
                      type="number"
                      value={feePerStudent}
                      onChange={(e) => setFeePerStudent(e.target.value)}
                      min="0"
                      step="0.01"
                      placeholder="Enter fee amount"
                    />
                  </div>
                </div>

                <Button 
                  onClick={handleCalculate}
                  disabled={calculateCommission.isPending}
                  className="w-full"
                >
                  {calculateCommission.isPending ? "Calculating..." : "Calculate Commission"}
                </Button>

                {calculation && (
                  <Card className="mt-4">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="h-5 w-5" />
                        Commission Breakdown
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="text-center">
                          <p className="text-sm text-gray-600">Total Commission</p>
                          <p className="text-2xl font-bold text-green-600">
                            £{calculation.totalCommission.toFixed(2)}
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-gray-600">Branch Amount (75%)</p>
                          <p className="text-2xl font-bold text-blue-600">
                            £{calculation.branchAmount.toFixed(2)}
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="text-sm text-gray-600">Head Office (25%)</p>
                          <p className="text-2xl font-bold text-orange-600">
                            £{calculation.headOfficeAmount.toFixed(2)}
                          </p>
                        </div>
                      </div>
                      <div className="mt-4">
                        <Badge variant="outline" className="mb-2">
                          {calculation.scenario.toUpperCase()} SCENARIO
                        </Badge>
                        {calculation.breakdown.length > 0 && (
                          <div className="mt-2 space-y-1">
                            {calculation.breakdown.map((item: any, index: number) => (
                              <div key={index} className="text-sm text-gray-600">
                                {item.description}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="students" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <GraduationCap className="h-5 w-5" />
                  Student Commission Management
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Student Name</TableHead>
                        <TableHead>Branch</TableHead>
                        <TableHead>University</TableHead>
                        <TableHead>Course Fee (GBP)</TableHead>
                        <TableHead>Commission %</TableHead>
                        <TableHead>Total Commission</TableHead>
                        <TableHead>Branch Share</TableHead>
                        <TableHead>Head Office Share</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {students.map((student: Student) => {
                        const currentPercentage = commissionPercentages[student.id] || 
                                               student.commissionPercentage || "0";
                        const percentage = parseFloat(currentPercentage);
                        const commission = calculateStudentCommission(student, percentage);
                        const university = universities.find((u: any) => u.id === student.universityId);
                        
                        return (
                          <TableRow key={student.id}>
                            <TableCell className="font-medium">{student.name}</TableCell>
                            <TableCell>{student.branch || "N/A"}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <span className="text-sm">{university?.name || "N/A"}</span>
                                {university?.portal && (
                                  <Badge className={`text-xs ${getPortalColor(university.portal)}`}>
                                    {university.portal}
                                  </Badge>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>£{parseFloat(student.courseFee || "0").toFixed(2)}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Input
                                  type="number"
                                  value={currentPercentage}
                                  onChange={(e) => handleCommissionChange(student.id, e.target.value)}
                                  min="0"
                                  max="100"
                                  step="0.01"
                                  className="w-20"
                                />
                                <Percent className="h-4 w-4 text-gray-500" />
                              </div>
                            </TableCell>
                            <TableCell className="font-medium text-green-600">
                              £{commission.totalCommission.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-blue-600">
                              £{commission.branchAmount.toFixed(2)}
                            </TableCell>
                            <TableCell className="text-orange-600">
                              £{commission.headOfficeAmount.toFixed(2)}
                            </TableCell>
                            <TableCell>
                              <Button
                                size="sm"
                                onClick={() => handleUpdateCommission(student.id, currentPercentage)}
                                disabled={updateStudentCommission.isPending}
                                className="flex items-center gap-1"
                              >
                                <Save className="h-3 w-3" />
                                Save
                              </Button>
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

          <TabsContent value="scenarios" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-green-600">
                    <Target className="h-5 w-5" />
                    Fixed Commission
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-gray-600">
                  <p className="mb-2"><strong>Rule:</strong> Standard 10% commission rate</p>
                  <p className="mb-2"><strong>Split:</strong> 75% Branch, 25% Head Office</p>
                  <p><strong>Example:</strong> 20 students × £6,000 = £120,000 total fees</p>
                  <p className="text-xs text-green-600 mt-2">Commission: £12,000 → Branch: £9,000, HO: £3,000</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-blue-600">
                    <TrendingUp className="h-5 w-5" />
                    Volume-Based Bonus
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-gray-600">
                  <p className="mb-2"><strong>Rule:</strong> 15% commission when &gt;10 students</p>
                  <p className="mb-2"><strong>Split:</strong> 10% splits normally, 5% bonus to Head Office</p>
                  <p><strong>Example:</strong> 50 students × £6,000 = £300,000 total fees</p>
                  <p className="text-xs text-green-600 mt-2">Commission: £45,000 → Branch: £22,500, HO: £22,500</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-orange-600">
                    <Users className="h-5 w-5" />
                    Tiered Commission
                  </CardTitle>
                </CardHeader>
                <CardContent className="text-sm text-gray-600">
                  <p className="mb-2"><strong>Rule:</strong> 1-10 students: 10%, 11-50: 15%, 51+: 20%</p>
                  <p className="mb-2"><strong>Split:</strong> 75% Branch, 25% Head Office</p>
                  <p><strong>Example:</strong> 30 students × £6,000 = £180,000 total fees</p>
                  <p className="text-xs text-green-600 mt-2">Commission: £21,000 → Branch: £15,750, HO: £5,250</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
}