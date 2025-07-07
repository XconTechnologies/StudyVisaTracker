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
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { 
  Calculator, 
  GraduationCap, 
  University, 
  CreditCard, 
  FileText, 
  Send, 
  Download,
  Check,
  X,
  Filter,
  Search,
  Users
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";


interface Student {
  id: number;
  name: string;
  passportNumber: string;
  country?: string;
  universityId: number;
  course?: string;
  courseFee: string;
  commissionPercentage: string;
  branch: string;
  status: string;
  intake: string;
  university?: {
    id: number;
    name: string;
    portal: string;
  };
}

interface CommissionPreview {
  studentId: number;
  studentName: string;
  university: string;
  fee: number;
  rate: number;
  totalCommission: number;
  branchShare: number;
  headOfficeShare: number;
  bonusHO: number;
  status: 'pending' | 'paid';
}

interface PaymentSummary {
  totalStudents: number;
  totalFees: number;
  totalCommission: number;
  branchTotal: number;
  headOfficeTotal: number;
  bonusTotal: number;
}

export default function CommissionProcessing() {
  const [selectedStudents, setSelectedStudents] = useState<number[]>([]);
  const [filterUniversity, setFilterUniversity] = useState<string>("all");
  const [filterBranch, setFilterBranch] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [commissionPreviews, setCommissionPreviews] = useState<CommissionPreview[]>([]);
  const [paymentReceived, setPaymentReceived] = useState<boolean>(false);
  const [paymentNotes, setPaymentNotes] = useState<string>("");
  const [step, setStep] = useState<number>(1);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch data
  const { data: students = [] } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  const { data: universities = [] } = useQuery<any[]>({
    queryKey: ["/api/universities"],
  });

  // Calculate commission previews when students are selected
  useEffect(() => {
    if (selectedStudents.length > 0) {
      const previews = selectedStudents.map(studentId => {
        const student = students.find(s => s.id === studentId);
        if (!student) return null;

        const fee = parseFloat(student.courseFee || "0");
        const university = universities.find(u => u.id === student.universityId);
        
        // Get commission structure from university or use defaults
        const commissionStructure = university?.commissionStructure || 'fixed';
        const baseRate = parseFloat(university?.baseRate || university?.commissionRate || student.commissionPercentage || "10");
        const branchSplit = parseFloat(university?.branchSplit || "75") / 100;
        const headOfficeSplit = parseFloat(university?.headOfficeSplit || "25") / 100;
        
        let rate = baseRate;
        let bonusHO = 0;
        let totalCommission = 0;
        let branchShare = 0;
        let headOfficeShare = 0;

        // Apply commission structure logic
        if (commissionStructure === 'volume_based') {
          const volumeThreshold = university?.volumeThreshold || 10;
          const bonusRate = parseFloat(university?.bonusRate || "5");
          
          if (selectedStudents.length > volumeThreshold) {
            rate = baseRate + bonusRate; // Upgrade rate for volume
            bonusHO = (fee * bonusRate) / 100; // Bonus to head office
          }
          
          totalCommission = (fee * rate) / 100;
          const baseCommission = (fee * baseRate) / 100;
          branchShare = baseCommission * branchSplit;
          headOfficeShare = (baseCommission * headOfficeSplit) + bonusHO;
        } else if (commissionStructure === 'tiered') {
          // For tiered, use base calculation for now (would need tier lookup)
          totalCommission = (fee * rate) / 100;
          branchShare = totalCommission * branchSplit;
          headOfficeShare = totalCommission * headOfficeSplit;
        } else {
          // Fixed commission structure
          totalCommission = (fee * rate) / 100;
          branchShare = totalCommission * branchSplit;
          headOfficeShare = totalCommission * headOfficeSplit;
        }

        return {
          studentId: student.id,
          studentName: student.name,
          university: university?.name || "Unknown",
          fee,
          rate,
          totalCommission,
          branchShare,
          headOfficeShare,
          bonusHO,
          status: 'pending' as const
        };
      }).filter(Boolean) as CommissionPreview[];
      
      setCommissionPreviews(previews);
      if (previews.length > 0) {
        setStep(2);
      }
    } else {
      setCommissionPreviews([]);
      setStep(1);
    }
  }, [selectedStudents, students, universities]);

  // Filter students
  const filteredStudents = students.filter(student => {
    const matchesSearch = (student.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (student.passportNumber || "").toLowerCase().includes(searchTerm.toLowerCase());
    const matchesUniversity = filterUniversity === "all" || student.universityId.toString() === filterUniversity;
    const matchesBranch = filterBranch === "all" || (student.branch || "") === filterBranch;
    const matchesStatus = filterStatus === "all" || (student.status || "") === filterStatus;
    
    return matchesSearch && matchesUniversity && matchesBranch && matchesStatus;
  });

  // Calculate payment summary
  const paymentSummary: PaymentSummary = {
    totalStudents: commissionPreviews.length,
    totalFees: commissionPreviews.reduce((sum, p) => sum + p.fee, 0),
    totalCommission: commissionPreviews.reduce((sum, p) => sum + p.totalCommission, 0),
    branchTotal: commissionPreviews.reduce((sum, p) => sum + p.branchShare, 0),
    headOfficeTotal: commissionPreviews.reduce((sum, p) => sum + p.headOfficeShare, 0),
    bonusTotal: commissionPreviews.reduce((sum, p) => sum + p.bonusHO, 0)
  };

  const handleStudentSelect = (studentId: number, checked: boolean) => {
    if (checked) {
      setSelectedStudents(prev => [...prev, studentId]);
    } else {
      setSelectedStudents(prev => prev.filter(id => id !== studentId));
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedStudents(filteredStudents.map(s => s.id));
    } else {
      setSelectedStudents([]);
    }
  };

  const handleMarkAsReceived = () => {
    setPaymentReceived(true);
    setStep(3);
    toast({
      title: "Payment marked as received",
      description: "You can now generate invoice and process payments",
    });
  };

  const handleGenerateInvoice = async () => {
    try {
      // Here you would implement PDF generation
      toast({
        title: "Invoice generated",
        description: "Invoice has been created and is ready for download",
      });
      setStep(4);
    } catch (error) {
      toast({
        title: "Error generating invoice",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  const handleSplitPayment = async () => {
    try {
      // Here you would implement the actual payment splitting logic
      const updatedPreviews = commissionPreviews.map(p => ({
        ...p,
        status: 'paid' as const
      }));
      setCommissionPreviews(updatedPreviews);
      
      toast({
        title: "Payment split completed",
        description: "Commissions have been distributed to branch and head office",
      });
      setStep(5);
    } catch (error) {
      toast({
        title: "Error processing payment",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  const getPortalColor = (portal: string) => {
    switch (portal) {
      case "CRIZAC": return "bg-blue-100 text-blue-800";
      case "ADVENTUS": return "bg-green-100 text-green-800";
      case "DIRECT": return "bg-orange-100 text-orange-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusColor = (status: string | undefined | null) => {
    if (!status) return "text-gray-600";
    switch (status.toLowerCase()) {
      case 'paid': return "text-green-600";
      case 'pending': return "text-yellow-600";
      default: return "text-gray-600";
    }
  };

  return (
    <div className="space-y-6">
        {/* Progress Indicator */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              {[1, 2, 3, 4, 5].map((stepNumber) => (
                <div key={stepNumber} className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    step >= stepNumber ? 'bg-primary text-white' : 'bg-gray-200 text-gray-600'
                  }`}>
                    {stepNumber}
                  </div>
                  {stepNumber < 5 && (
                    <div className={`w-16 h-1 mx-2 ${
                      step > stepNumber ? 'bg-primary' : 'bg-gray-200'
                    }`} />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-2 text-xs text-gray-600">
              <span>Select Students</span>
              <span>Preview Commission</span>
              <span>Mark Received</span>
              <span>Generate Invoice</span>
              <span>Split Payment</span>
            </div>
          </CardContent>
        </Card>

        {/* Step 1: Student Selection Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Step 1: Student Selection Panel
              {selectedStudents.length > 0 && (
                <Badge variant="secondary">{selectedStudents.length} selected</Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Filters */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search students..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              <Select value={filterUniversity} onValueChange={setFilterUniversity}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by University" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Universities</SelectItem>
                  {universities.map((uni: any) => (
                    <SelectItem key={uni.id} value={uni.id.toString()}>
                      {uni.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={filterBranch} onValueChange={setFilterBranch}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by Branch" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Branches</SelectItem>
                  <SelectItem value="Lahore">Lahore</SelectItem>
                  <SelectItem value="Karachi">Karachi</SelectItem>
                  <SelectItem value="Islamabad">Islamabad</SelectItem>
                  <SelectItem value="Faisalabad">Faisalabad</SelectItem>
                  <SelectItem value="Rawalpindi">Rawalpindi</SelectItem>
                </SelectContent>
              </Select>

              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Filter by Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                </SelectContent>
              </Select>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="select-all"
                  checked={selectedStudents.length === filteredStudents.length && filteredStudents.length > 0}
                  onCheckedChange={handleSelectAll}
                />
                <label htmlFor="select-all" className="text-sm font-medium">
                  Select All
                </label>
              </div>
            </div>

            {/* Student Table */}
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">Select</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Passport #</TableHead>
                    <TableHead>Country</TableHead>
                    <TableHead>University</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead>Fee (GBP)</TableHead>
                    <TableHead>Commission Rate</TableHead>
                    <TableHead>Branch</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map((student) => {
                    const university = universities.find(u => u.id === student.universityId);
                    return (
                      <TableRow key={student.id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedStudents.includes(student.id)}
                            onCheckedChange={(checked) => 
                              handleStudentSelect(student.id, checked as boolean)
                            }
                          />
                        </TableCell>
                        <TableCell className="font-medium">{student.name}</TableCell>
                        <TableCell>{student.passportNumber || "N/A"}</TableCell>
                        <TableCell>{student.country || "N/A"}</TableCell>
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
                        <TableCell>{student.course || "N/A"}</TableCell>
                        <TableCell>£{parseFloat(student.courseFee || "0").toFixed(2)}</TableCell>
                        <TableCell>{student.commissionPercentage || "0"}%</TableCell>
                        <TableCell>{student.branch || "N/A"}</TableCell>
                        <TableCell className={getStatusColor(student.status)}>
                          {student.status || "Pending"}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Step 2: Commission Preview Section */}
        {step >= 2 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Step 2: Commission Preview Section
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <p className="text-sm text-gray-600">Total Students</p>
                    <p className="text-2xl font-bold">{paymentSummary.totalStudents}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <p className="text-sm text-gray-600">Total Fees</p>
                    <p className="text-2xl font-bold text-blue-600">£{paymentSummary.totalFees.toFixed(2)}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <p className="text-sm text-gray-600">Total Commission</p>
                    <p className="text-2xl font-bold text-green-600">£{paymentSummary.totalCommission.toFixed(2)}</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <p className="text-sm text-gray-600">Commission Rate</p>
                    <p className="text-2xl font-bold text-orange-600">
                      {selectedStudents.length > 10 ? "15%" : "10%"}
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Commission Preview Table */}
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>University</TableHead>
                      <TableHead>Fee</TableHead>
                      <TableHead>Rate</TableHead>
                      <TableHead>Total Commission</TableHead>
                      <TableHead>Branch Share</TableHead>
                      <TableHead>Head Office</TableHead>
                      <TableHead>Bonus HO</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {commissionPreviews.map((preview) => (
                      <TableRow key={preview.studentId}>
                        <TableCell className="font-medium">{preview.studentName}</TableCell>
                        <TableCell>{preview.university}</TableCell>
                        <TableCell>£{preview.fee.toFixed(2)}</TableCell>
                        <TableCell>{preview.rate}%</TableCell>
                        <TableCell className="font-medium text-green-600">
                          £{preview.totalCommission.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-blue-600">
                          £{preview.branchShare.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-orange-600">
                          £{preview.headOfficeShare.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-purple-600">
                          £{preview.bonusHO.toFixed(2)}
                        </TableCell>
                        <TableCell>
                          {preview.status === 'paid' ? (
                            <Badge className="bg-green-100 text-green-800">
                              <Check className="w-3 h-3 mr-1" />
                              Paid
                            </Badge>
                          ) : (
                            <Badge variant="outline">
                              <X className="w-3 h-3 mr-1" />
                              Not Paid
                            </Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Action Button */}
              {!paymentReceived && (
                <div className="flex justify-center pt-4">
                  <Button onClick={handleMarkAsReceived} size="lg">
                    <CreditCard className="w-4 h-4 mr-2" />
                    Mark Payment as Received from University
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Step 3: Payment Received Section */}
        {step >= 3 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Check className="h-5 w-5 text-green-600" />
                Step 3: Payment Received Confirmation
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-green-50">
                  <CardContent className="p-4 text-center">
                    <p className="text-sm text-gray-600">Branch Total</p>
                    <p className="text-2xl font-bold text-green-600">£{paymentSummary.branchTotal.toFixed(2)}</p>
                  </CardContent>
                </Card>
                <Card className="bg-blue-50">
                  <CardContent className="p-4 text-center">
                    <p className="text-sm text-gray-600">Head Office Total</p>
                    <p className="text-2xl font-bold text-blue-600">£{paymentSummary.headOfficeTotal.toFixed(2)}</p>
                  </CardContent>
                </Card>
                <Card className="bg-purple-50">
                  <CardContent className="p-4 text-center">
                    <p className="text-sm text-gray-600">Total Received</p>
                    <p className="text-2xl font-bold text-purple-600">£{paymentSummary.totalCommission.toFixed(2)}</p>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment-notes">Payment Notes</Label>
                <Textarea
                  id="payment-notes"
                  placeholder="Add any notes about the payment..."
                  value={paymentNotes}
                  onChange={(e) => setPaymentNotes(e.target.value)}
                />
              </div>

              <div className="flex gap-4">
                <Button onClick={handleGenerateInvoice}>
                  <FileText className="w-4 h-4 mr-2" />
                  Generate Invoice
                </Button>
                <Button variant="outline">
                  <Send className="w-4 h-4 mr-2" />
                  Email to University
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 4: Invoice Generated */}
        {step >= 4 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-blue-600" />
                Step 4: Invoice Generated
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-600">Invoice has been generated successfully with all commission details.</p>
              
              <div className="flex gap-4">
                <Button variant="outline">
                  <Download className="w-4 h-4 mr-2" />
                  Download PDF
                </Button>
                <Button onClick={handleSplitPayment}>
                  <CreditCard className="w-4 h-4 mr-2" />
                  Process Payment Split
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 5: Payment Split Complete */}
        {step >= 5 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Check className="h-5 w-5 text-green-600" />
                Step 5: Payment Split Complete
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Payment Processing Complete!</h3>
                <p className="text-gray-600">
                  All commissions have been successfully distributed to branches and head office.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card className="bg-blue-50">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-blue-600 font-medium">Sent to Branch</p>
                        <p className="text-2xl font-bold text-blue-700">£{paymentSummary.branchTotal.toFixed(2)}</p>
                      </div>
                      <Check className="w-8 h-8 text-blue-600" />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-green-50">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-green-600 font-medium">Retained by Head Office</p>
                        <p className="text-2xl font-bold text-green-700">£{paymentSummary.headOfficeTotal.toFixed(2)}</p>
                      </div>
                      <Check className="w-8 h-8 text-green-600" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Button 
                className="w-full" 
                onClick={() => {
                  setStep(1);
                  setSelectedStudents([]);
                  setCommissionPreviews([]);
                  setPaymentReceived(false);
                  setPaymentNotes("");
                }}
              >
                Process New Commission Payment
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
  );
}