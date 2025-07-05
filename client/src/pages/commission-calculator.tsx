import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Calculator, TrendingUp, Building2, University } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function CommissionCalculator() {
  const [selectedUniversity, setSelectedUniversity] = useState<string>("");
  const [studentCount, setStudentCount] = useState<string>("1");
  const [feePerStudent, setFeePerStudent] = useState<string>("6000");
  const [calculation, setCalculation] = useState<any>(null);

  // Fetch universities
  const { data: universities = [] } = useQuery({
    queryKey: ["/api/universities"],
  });

  // Commission calculation mutation
  const calculateCommission = useMutation({
    mutationFn: async (params: { universityId: number, studentCount: number, feePerStudent: number }) => {
      return await apiRequest("POST", "/api/calculate-commission", params);
    },
    onSuccess: (data) => {
      setCalculation(data);
    },
  });

  const handleCalculate = () => {
    if (!selectedUniversity || !studentCount || !feePerStudent) {
      return;
    }

    calculateCommission.mutate({
      universityId: parseInt(selectedUniversity),
      studentCount: parseInt(studentCount),
      feePerStudent: parseFloat(feePerStudent)
    });
  };

  const getScenarioBadge = (scenario: string) => {
    switch (scenario) {
      case 'fixed':
        return <Badge className="bg-blue-100 text-blue-800">Scenario A - Fixed</Badge>;
      case 'volume_based':
        return <Badge className="bg-green-100 text-green-800">Scenario B - Volume-Based</Badge>;
      case 'tiered':
        return <Badge className="bg-purple-100 text-purple-800">Scenario C - Tiered</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-800">Unknown</Badge>;
    }
  };

  const formatCurrency = (amount: number) => {
    return `£${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const selectedUniversityData = universities.find((u: any) => u.id === parseInt(selectedUniversity));

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Commission Calculator</h1>
          <p className="text-sm text-gray-500 mt-1">Calculate dynamic commission structures for universities</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-5 w-5" />
              Commission Parameters
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="university">University</Label>
              <Select value={selectedUniversity} onValueChange={setSelectedUniversity}>
                <SelectTrigger>
                  <SelectValue placeholder="Select university" />
                </SelectTrigger>
                <SelectContent>
                  {universities.map((university: any) => (
                    <SelectItem key={university.id} value={university.id.toString()}>
                      {university.name}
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
                min="1"
                value={studentCount}
                onChange={(e) => setStudentCount(e.target.value)}
                placeholder="Enter student count"
              />
            </div>

            <div>
              <Label htmlFor="feePerStudent">Fee per Student (£)</Label>
              <Input
                id="feePerStudent"
                type="number"
                min="0"
                step="0.01"
                value={feePerStudent}
                onChange={(e) => setFeePerStudent(e.target.value)}
                placeholder="Enter fee amount"
              />
            </div>

            {selectedUniversityData && (
              <div className="p-3 bg-gray-50 rounded-md">
                <div className="text-sm font-medium text-gray-700">University Settings</div>
                <div className="text-xs text-gray-500 mt-1 space-y-1">
                  <div>Structure: {selectedUniversityData.commissionStructure || 'fixed'}</div>
                  <div>Base Rate: {selectedUniversityData.baseRate || selectedUniversityData.commissionRate || '10.00'}%</div>
                  {selectedUniversityData.bonusRate && (
                    <div>Bonus Rate: {selectedUniversityData.bonusRate}%</div>
                  )}
                  {selectedUniversityData.volumeThreshold && (
                    <div>Volume Threshold: {selectedUniversityData.volumeThreshold} students</div>
                  )}
                </div>
              </div>
            )}

            <Button 
              onClick={handleCalculate} 
              className="w-full"
              disabled={!selectedUniversity || !studentCount || !feePerStudent || calculateCommission.isPending}
            >
              {calculateCommission.isPending ? "Calculating..." : "Calculate Commission"}
            </Button>
          </CardContent>
        </Card>

        {/* Results Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Commission Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!calculation ? (
              <div className="text-center text-gray-500 py-8">
                <Calculator className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Enter parameters and calculate to see commission breakdown</p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Scenario Badge */}
                <div className="flex items-center justify-between">
                  {getScenarioBadge(calculation.scenario)}
                  <div className="text-sm text-gray-500">
                    {studentCount} students × £{feePerStudent} = {formatCurrency(parseInt(studentCount) * parseFloat(feePerStudent))}
                  </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="p-4 bg-blue-50 rounded-lg text-center">
                    <div className="text-lg font-semibold text-blue-900">
                      {formatCurrency(calculation.totalCommission)}
                    </div>
                    <div className="text-xs text-blue-600">Total Commission</div>
                  </div>
                  
                  <div className="p-4 bg-green-50 rounded-lg text-center">
                    <div className="text-lg font-semibold text-green-900 flex items-center justify-center gap-1">
                      <Building2 className="h-4 w-4" />
                      {formatCurrency(calculation.branchAmount)}
                    </div>
                    <div className="text-xs text-green-600">Branch Share</div>
                  </div>
                  
                  <div className="p-4 bg-orange-50 rounded-lg text-center">
                    <div className="text-lg font-semibold text-orange-900 flex items-center justify-center gap-1">
                      <University className="h-4 w-4" />
                      {formatCurrency(calculation.headOfficeAmount)}
                    </div>
                    <div className="text-xs text-orange-600">Head Office Share</div>
                  </div>
                </div>

                <Separator />

                {/* Detailed Breakdown */}
                <div>
                  <h4 className="text-sm font-medium text-gray-900 mb-3">Detailed Breakdown</h4>
                  <div className="space-y-3">
                    {calculation.breakdown.map((item: any, index: number) => (
                      <div key={index} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <div className="text-sm font-medium text-gray-900">
                            {item.description}
                          </div>
                          <div className="text-sm text-gray-500">
                            {item.students} students × {item.rate}%
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-3 gap-4 text-xs">
                          <div>
                            <div className="font-medium text-blue-900">
                              {formatCurrency(item.commission)}
                            </div>
                            <div className="text-blue-600">Commission</div>
                          </div>
                          <div>
                            <div className="font-medium text-green-900">
                              {formatCurrency(item.branchShare)}
                            </div>
                            <div className="text-green-600">Branch</div>
                          </div>
                          <div>
                            <div className="font-medium text-orange-900">
                              {formatCurrency(item.headOfficeShare)}
                            </div>
                            <div className="text-orange-600">Head Office</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Scenario Explanation */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="text-sm font-medium text-gray-900 mb-2">How This Works</div>
                  <div className="text-xs text-gray-600">
                    {calculation.scenario === 'fixed' && (
                      "Fixed commission rate applied to all students with standard 75%/25% split between branch and head office."
                    )}
                    {calculation.scenario === 'volume_based' && (
                      "Volume-based bonus applies when student count exceeds threshold. Base commission splits normally, but bonus goes entirely to head office."
                    )}
                    {calculation.scenario === 'tiered' && (
                      "Tiered commission with different rates for different student ranges. Each tier has its own rate and split percentages."
                    )}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Scenario Examples */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Badge className="bg-blue-100 text-blue-800">A</Badge>
              Fixed Commission
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-gray-600">
            <p className="mb-2"><strong>Rule:</strong> University provides 10% commission on all students</p>
            <p className="mb-2"><strong>Split:</strong> Branch 75%, Head Office 25%</p>
            <p><strong>Example:</strong> 50 students × £6,000 = £300,000 total fees</p>
            <p className="text-xs text-blue-600 mt-2">Commission: £30,000 → Branch: £22,500, HO: £7,500</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Badge className="bg-green-100 text-green-800">B</Badge>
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
            <CardTitle className="text-lg flex items-center gap-2">
              <Badge className="bg-purple-100 text-purple-800">C</Badge>
              Tiered Commission
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-gray-600">
            <p className="mb-2"><strong>Rule:</strong> Students 1-10: 10%, Students 11-50: 15%</p>
            <p className="mb-2"><strong>Split:</strong> Both tiers split 75%/25%</p>
            <p><strong>Example:</strong> 50 students × £6,000 = £300,000 total fees</p>
            <p className="text-xs text-purple-600 mt-2">Commission: £42,000 → Branch: £31,500, HO: £10,500</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}