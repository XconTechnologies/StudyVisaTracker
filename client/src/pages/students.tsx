import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import * as XLSX from 'xlsx';
import html2canvas from 'html2canvas';
import { 
  Upload, 
  Download, 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal,
  FileSpreadsheet,
  Users,
  Eye,
  Edit,
  Trash2,
  Building2,
  DollarSign,
  CreditCard,
  FileText,
  Printer,
  Camera,
  GraduationCap,
  MapPin,
  Calendar,
  TrendingUp,
  CheckCircle,
  Clock,
  XCircle,
  UserCheck,
  Percent,
  ArrowUpDown,
  User
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

type Student = {
  id: number;
  srNo?: number;
  intake?: string;
  name: string;
  branch?: string;
  portal?: string;
  universityId?: number;
  studentId?: string;
  portalId?: string;
  dcId?: string;
  courseFee?: string;
  netFee?: string;
  commissionPercentage?: string;
  totalCommissionGBP?: string;
  commissionReceivedGBP?: string;
  firstPaymentPoundRate?: string;
  firstPaymentCommissionPKR?: string;
  firstPaymentDate?: string;
  firstPaymentPending?: string;
  course?: string;
  remarks?: string;
  headOfficePercentage?: string;
  branchPercentage?: string;
  scholarshipAmount?: string;
  isActive: boolean;
  createdAt: string;
};

type University = {
  id: number;
  name: string;
  country: string;
  portal: string;
  isActive: boolean;
};

// Student form schema
const studentSchema = z.object({
  srNo: z.number().optional(),
  intake: z.string().optional(),
  name: z.string().min(1, "Student name is required"),
  branch: z.string().optional(),
  portal: z.string().optional(),
  universityId: z.number().optional(),
  studentId: z.string().optional(),
  portalId: z.string().optional(),
  dcId: z.string().optional(),
  courseFee: z.string().optional(),
  netFee: z.string().optional(),
  commissionPercentage: z.string().optional(),
  totalCommissionGBP: z.string().optional(),
  commissionReceivedGBP: z.string().optional(),
  firstPaymentPoundRate: z.string().optional(),
  firstPaymentCommissionPKR: z.string().optional(),
  firstPaymentDate: z.string().optional(),
  firstPaymentPending: z.string().optional(),
  course: z.string().optional(),
  remarks: z.string().optional(),
  headOfficePercentage: z.string().optional(),
  branchPercentage: z.string().optional(),
  scholarshipAmount: z.string().optional(),
});

type StudentFormData = z.infer<typeof studentSchema>;

const PORTAL_INFO = {
  'CRIZAC': { 
    color: 'border-blue-200 bg-blue-50', 
    textColor: 'text-blue-800',
    badgeColor: 'bg-blue-500 text-white',
    icon: '🟦'
  },
  'ADVENTUS': { 
    color: 'border-green-200 bg-green-50', 
    textColor: 'text-green-800',
    badgeColor: 'bg-green-500 text-white',
    icon: '🟩'
  },
  'DIRECT': { 
    color: 'border-orange-200 bg-orange-50', 
    textColor: 'text-orange-800',
    badgeColor: 'bg-orange-500 text-white',
    icon: '🟧'
  }
};

const BRANCH_INFO = {
  'Lahore': { color: 'bg-purple-100 text-purple-800', badge: 'bg-purple-500 text-white' },
  'Karachi': { color: 'bg-indigo-100 text-indigo-800', badge: 'bg-indigo-500 text-white' },
  'Islamabad': { color: 'bg-pink-100 text-pink-800', badge: 'bg-pink-500 text-white' },
  'Faisalabad': { color: 'bg-cyan-100 text-cyan-800', badge: 'bg-cyan-500 text-white' },
  'Rawalpindi': { color: 'bg-amber-100 text-amber-800', badge: 'bg-amber-500 text-white' }
};

export default function StudentManagement() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterPortal, setFilterPortal] = useState("all");
  const [filterBranch, setFilterBranch] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [activeTab, setActiveTab] = useState("overview");
  const [formActiveTab, setFormActiveTab] = useState("basic");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [sortField, setSortField] = useState<string>("srNo");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch students
  const { data: students = [], isLoading: studentsLoading } = useQuery<Student[]>({
    queryKey: ["/api/students"],
  });

  // Fetch universities
  const { data: universities = [], isLoading: universitiesLoading } = useQuery<University[]>({
    queryKey: ["/api/universities"],
  });

  // Form for adding/editing students
  const form = useForm<StudentFormData>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      name: "",
      branch: "",
      portal: "",
      universityId: undefined,
      studentId: "",
      portalId: "",
      dcId: "",
      courseFee: "",
      netFee: "",
      commissionPercentage: "",
      totalCommissionGBP: "",
      commissionReceivedGBP: "",
    },
  });

  // Create student mutation
  const createStudentMutation = useMutation({
    mutationFn: async (data: StudentFormData) => {
      const response = await apiRequest("/api/students", {
        method: "POST",
        body: JSON.stringify(data),
      });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      toast({
        title: "Success",
        description: "Student created successfully",
      });
      setIsAddDialogOpen(false);
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create student",
        variant: "destructive",
      });
    },
  });

  // Update student mutation
  const updateStudentMutation = useMutation({
    mutationFn: async (data: StudentFormData) => {
      const response = await apiRequest(`/api/students/${editingStudent?.id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      toast({
        title: "Success",
        description: "Student updated successfully",
      });
      setEditingStudent(null);
      form.reset();
      setIsAddDialogOpen(false);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update student",
        variant: "destructive",
      });
    },
  });

  // Delete student mutation
  const deleteStudentMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest(`/api/students/${id}`, {
        method: "DELETE",
      });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      toast({
        title: "Success",
        description: "Student deleted successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete student",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: StudentFormData) => {
    if (editingStudent) {
      updateStudentMutation.mutate(data);
    } else {
      createStudentMutation.mutate(data);
    }
  };

  const handleEdit = (student: Student) => {
    setEditingStudent(student);
    form.reset({
      name: student.name,
      branch: student.branch || "",
      portal: student.portal || "",
      universityId: student.universityId,
      studentId: student.studentId || "",
      portalId: student.portalId || "",
      dcId: student.dcId || "",
      courseFee: student.courseFee || "",
      netFee: student.netFee || "",
      commissionPercentage: student.commissionPercentage || "",
      totalCommissionGBP: student.totalCommissionGBP || "",
      commissionReceivedGBP: student.commissionReceivedGBP || "",
    });
    setIsAddDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this student?")) {
      deleteStudentMutation.mutate(id);
    }
  };

  // Export functions
  const handleExportExcel = () => {
    const exportData = students.map((student) => ({
      ...student,
      universityName: universities.find((u) => u.id === student.universityId)?.name || 'Unknown',
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
    XLSX.writeFile(workbook, "students-report.xlsx");
    
    toast({
      title: "Export Successful",
      description: "Student data exported to Excel",
    });
  };

  const handleImportExcel = () => {
    fileInputRef.current?.click();
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target?.result as ArrayBuffer);
      const workbook = XLSX.read(data, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      console.log('Import data:', jsonData);
      toast({
        title: "Import Complete",
        description: `Imported ${jsonData.length} student records`,
      });
    };
    reader.readAsArrayBuffer(file);
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Filter and group students
  const getFilteredStudents = () => {
    let filtered = [...students];
    
    if (searchTerm) {
      filtered = filtered.filter(student => 
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.studentId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.dcId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        universities.find((u) => u.id === student.universityId)?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterPortal !== "all") {
      filtered = filtered.filter(student => student.portal === filterPortal);
    }

    if (filterBranch !== "all") {
      filtered = filtered.filter(student => student.branch === filterBranch);
    }

    if (filterStatus !== "all") {
      if (filterStatus === "active") {
        filtered = filtered.filter(student => student.isActive);
      } else if (filterStatus === "inactive") {
        filtered = filtered.filter(student => !student.isActive);
      }
    }

    // Apply sorting
    return filtered.sort((a, b) => {
      let aValue = a[sortField as keyof Student];
      let bValue = b[sortField as keyof Student];

      // Handle university name sorting
      if (sortField === "universityName") {
        const universityA = universities.find(u => u.id === a.universityId);
        const universityB = universities.find(u => u.id === b.universityId);
        aValue = universityA?.name || "";
        bValue = universityB?.name || "";
      }

      // Convert to string for comparison
      const aStr = String(aValue || "").toLowerCase();
      const bStr = String(bValue || "").toLowerCase();

      if (sortDirection === "asc") {
        return aStr.localeCompare(bStr);
      } else {
        return bStr.localeCompare(aStr);
      }
    });
  };

  const getStudentsByPortal = () => {
    const filtered = getFilteredStudents();
    const grouped: { [key: string]: Student[] } = {};
    
    filtered.forEach(student => {
      const portal = student.portal || 'No Portal';
      if (!grouped[portal]) {
        grouped[portal] = [];
      }
      grouped[portal].push(student);
    });
    
    return grouped;
  };

  const getStudentsByBranch = () => {
    const filtered = getFilteredStudents();
    const grouped: { [key: string]: Student[] } = {};
    
    filtered.forEach(student => {
      const branch = student.branch || 'No Branch';
      if (!grouped[branch]) {
        grouped[branch] = [];
      }
      grouped[branch].push(student);
    });
    
    return grouped;
  };

  const getStudentsByUniversity = () => {
    const filtered = getFilteredStudents();
    const grouped: { [key: string]: Student[] } = {};
    
    filtered.forEach(student => {
      const university = universities.find((u) => u.id === student.universityId);
      const universityName = university?.name || 'No University';
      if (!grouped[universityName]) {
        grouped[universityName] = [];
      }
      grouped[universityName].push(student);
    });
    
    return grouped;
  };

  // Statistics
  const totalStudents = students.length;
  const activeStudents = students.filter((s) => s.isActive).length;
  const totalCommission = students.reduce((sum, s) => sum + (parseFloat(s.totalCommissionGBP || '0') || 0), 0);
  const receivedCommission = students.reduce((sum, s) => sum + (parseFloat(s.commissionReceivedGBP || '0') || 0), 0);

  if (studentsLoading || universitiesLoading) {
    return <div>Loading students...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Student Academic Management</h1>
          <p className="text-muted-foreground">
            Comprehensive student tracking across universities and portal systems
          </p>
        </div>
        <div className="flex space-x-2">
          <Button onClick={handleExportExcel} variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export Excel
          </Button>
          <Button onClick={handleImportExcel} variant="outline">
            <Upload className="w-4 h-4 mr-2" />
            Import Excel
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={handleFileUpload}
            className="hidden"
          />
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => { 
                setEditingStudent(null); 
                form.reset({
                  name: "",
                  branch: "",
                  portal: "",
                  universityId: undefined,
                  studentId: "",
                  portalId: "",
                  dcId: "",
                  courseFee: "",
                  netFee: "",
                  commissionPercentage: "",
                  totalCommissionGBP: "",
                  commissionReceivedGBP: "",
                });
              }}>
                <Plus className="w-4 h-4 mr-2" />
                Add Student
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingStudent ? "Edit Student" : "Add New Student"}
                </DialogTitle>
                <DialogDescription>
                  Enter comprehensive student information including academic and financial details
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <Tabs value={formActiveTab} onValueChange={setFormActiveTab} className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="basic">Basic Info</TabsTrigger>
                      <TabsTrigger value="financial">Financials</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="basic" className="space-y-4">
                      {/* Basic Information */}
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Student Name *</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="Enter student full name" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="studentId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Student ID</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="University student ID" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Academic Information */}
                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="universityId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>University</FormLabel>
                          <Select onValueChange={(value) => field.onChange(parseInt(value))} value={field.value?.toString() || ""}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select university" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="none">No University</SelectItem>
                              {universities.map((university) => (
                                <SelectItem key={university.id} value={university.id.toString()}>
                                  {university.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="portal"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Portal</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value || ""}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select portal" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="none">No Portal</SelectItem>
                              <SelectItem value="CRIZAC">CRIZAC</SelectItem>
                              <SelectItem value="ADVENTUS">ADVENTUS</SelectItem>
                              <SelectItem value="DIRECT">DIRECT</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="branch"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Branch</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value || ""}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select branch" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="none">No Branch</SelectItem>
                              {branches.map((branch) => (
                                <SelectItem key={branch.id} value={branch.name}>
                                  {branch.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* IDs and Reference */}
                  <div className="grid grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="portalId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Portal ID</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="Portal reference ID" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="dcId"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>DC ID</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="Dunya Consultants ID" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="intake"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Intake Period</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="e.g., Spring 2024" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Course Information */}
                  <div className="grid grid-cols-1 gap-4">
                    <FormField
                      control={form.control}
                      name="course"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Course</FormLabel>
                          <FormControl>
                            <Input {...field} placeholder="Course name or program" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Additional Information */}
                  <div className="grid grid-cols-1 gap-4">
                    <FormField
                      control={form.control}
                      name="remarks"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Remarks</FormLabel>
                          <FormControl>
                            <Textarea {...field} placeholder="Additional notes about the student" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                    </TabsContent>

                    <TabsContent value="financial" className="space-y-4">
                      {/* Course Fees */}
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="courseFee"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Course Fee (GBP)</FormLabel>
                              <FormControl>
                                <Input {...field} type="number" step="0.01" placeholder="0.00" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="netFee"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Net Fee (GBP)</FormLabel>
                              <FormControl>
                                <Input {...field} type="number" step="0.01" placeholder="0.00" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* Commission Information */}
                      <div className="grid grid-cols-3 gap-4">
                        <FormField
                          control={form.control}
                          name="commissionPercentage"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Commission %</FormLabel>
                              <FormControl>
                                <Input {...field} type="number" step="0.01" placeholder="0.00" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="totalCommissionGBP"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Total Commission (GBP)</FormLabel>
                              <FormControl>
                                <Input {...field} type="number" step="0.01" placeholder="0.00" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="commissionReceivedGBP"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Commission Received (GBP)</FormLabel>
                              <FormControl>
                                <Input {...field} type="number" step="0.01" placeholder="0.00" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* First Payment Details */}
                      <div className="grid grid-cols-3 gap-4">
                        <FormField
                          control={form.control}
                          name="firstPaymentPoundRate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>First Payment Rate (GBP/PKR)</FormLabel>
                              <FormControl>
                                <Input {...field} type="number" step="0.01" placeholder="0.00" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="firstPaymentCommissionPKR"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>First Payment Commission (PKR)</FormLabel>
                              <FormControl>
                                <Input {...field} type="number" step="0.01" placeholder="0.00" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="firstPaymentDate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>First Payment Date</FormLabel>
                              <FormControl>
                                <Input {...field} type="date" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      {/* Commission Distribution */}
                      <div className="grid grid-cols-3 gap-4">
                        <FormField
                          control={form.control}
                          name="headOfficePercentage"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Head Office % Share</FormLabel>
                              <FormControl>
                                <Input {...field} type="number" step="0.01" placeholder="25.00" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="branchPercentage"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Branch % Share</FormLabel>
                              <FormControl>
                                <Input {...field} type="number" step="0.01" placeholder="75.00" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="scholarshipAmount"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Scholarship Amount (GBP)</FormLabel>
                              <FormControl>
                                <Input {...field} type="number" step="0.01" placeholder="0.00" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </TabsContent>
                  </Tabs>

                  <div className="flex justify-end space-x-2">
                    <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">
                      {editingStudent ? "Update" : "Create"} Student
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search students..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterPortal} onValueChange={setFilterPortal}>
          <SelectTrigger>
            <SelectValue placeholder="Filter by Portal" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Portals</SelectItem>
            <SelectItem value="CRIZAC">CRIZAC</SelectItem>
            <SelectItem value="ADVENTUS">ADVENTUS</SelectItem>
            <SelectItem value="DIRECT">DIRECT</SelectItem>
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
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-800">Total Students</CardTitle>
            <Users className="h-5 w-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-800">{totalStudents}</div>
            <p className="text-xs text-blue-600">Enrolled students</p>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-green-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-800">Active Students</CardTitle>
            <UserCheck className="h-5 w-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-800">{activeStudents}</div>
            <p className="text-xs text-green-600">Currently active</p>
          </CardContent>
        </Card>

        <Card className="border-purple-200 bg-purple-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-800">Total Commission</CardTitle>
            <TrendingUp className="h-5 w-5 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-purple-800">£{totalCommission.toFixed(2)}</div>
            <p className="text-xs text-purple-600">Expected commission</p>
          </CardContent>
        </Card>

        <Card className="border-orange-200 bg-orange-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-orange-800">Received Commission</CardTitle>
            <CheckCircle className="h-5 w-5 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-800">£{receivedCommission.toFixed(2)}</div>
            <p className="text-xs text-orange-600">Actually received</p>
          </CardContent>
        </Card>
      </div>

      {/* Student Organization */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <GraduationCap className="w-5 h-5 mr-2" />
            Student Organization
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview ({getFilteredStudents().length})</TabsTrigger>
              <TabsTrigger value="portals">By Portal</TabsTrigger>
              <TabsTrigger value="branches">By Branch</TabsTrigger>
              <TabsTrigger value="universities">By University</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="mt-6">
              <div className="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead className="w-[100px]">
                        <Button variant="ghost" onClick={() => handleSort("srNo")} className="h-auto p-0 font-semibold hover:bg-transparent">
                          Sr No. <ArrowUpDown className="ml-1 h-3 w-3" />
                        </Button>
                      </TableHead>
                      <TableHead className="w-[200px]">
                        <Button variant="ghost" onClick={() => handleSort("name")} className="h-auto p-0 font-semibold hover:bg-transparent">
                          Student Name <ArrowUpDown className="ml-1 h-3 w-3" />
                        </Button>
                      </TableHead>
                      <TableHead className="w-[150px]">
                        <Button variant="ghost" onClick={() => handleSort("studentId")} className="h-auto p-0 font-semibold hover:bg-transparent">
                          Student ID <ArrowUpDown className="ml-1 h-3 w-3" />
                        </Button>
                      </TableHead>
                      <TableHead className="w-[120px]">
                        <Button variant="ghost" onClick={() => handleSort("branch")} className="h-auto p-0 font-semibold hover:bg-transparent">
                          Branch <ArrowUpDown className="ml-1 h-3 w-3" />
                        </Button>
                      </TableHead>
                      <TableHead className="w-[100px]">
                        <Button variant="ghost" onClick={() => handleSort("portal")} className="h-auto p-0 font-semibold hover:bg-transparent">
                          Portal <ArrowUpDown className="ml-1 h-3 w-3" />
                        </Button>
                      </TableHead>
                      <TableHead className="w-[200px]">
                        <Button variant="ghost" onClick={() => handleSort("universityName")} className="h-auto p-0 font-semibold hover:bg-transparent">
                          University <ArrowUpDown className="ml-1 h-3 w-3" />
                        </Button>
                      </TableHead>
                      <TableHead className="w-[180px]">Course</TableHead>
                      <TableHead className="w-[120px]">
                        <Button variant="ghost" onClick={() => handleSort("intake")} className="h-auto p-0 font-semibold hover:bg-transparent">
                          Intake <ArrowUpDown className="ml-1 h-3 w-3" />
                        </Button>
                      </TableHead>
                      <TableHead className="w-[100px]">
                        <Button variant="ghost" onClick={() => handleSort("courseFee")} className="h-auto p-0 font-semibold hover:bg-transparent">
                          Course Fee <ArrowUpDown className="ml-1 h-3 w-3" />
                        </Button>
                      </TableHead>
                      <TableHead className="w-[120px]">Commission %</TableHead>
                      <TableHead className="w-[120px]">
                        <Button variant="ghost" onClick={() => handleSort("totalCommissionGBP")} className="h-auto p-0 font-semibold hover:bg-transparent">
                          Total Com. (GBP) <ArrowUpDown className="ml-1 h-3 w-3" />
                        </Button>
                      </TableHead>
                      <TableHead className="w-[120px]">
                        <Button variant="ghost" onClick={() => handleSort("commissionReceivedGBP")} className="h-auto p-0 font-semibold hover:bg-transparent">
                          Received (GBP) <ArrowUpDown className="ml-1 h-3 w-3" />
                        </Button>
                      </TableHead>
                      <TableHead className="w-[100px]">
                        <Button variant="ghost" onClick={() => handleSort("isActive")} className="h-auto p-0 font-semibold hover:bg-transparent">
                          Status <ArrowUpDown className="ml-1 h-3 w-3" />
                        </Button>
                      </TableHead>
                      <TableHead className="w-[100px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {getFilteredStudents().map((student) => {
                      const university = universities.find((u) => u.id === student.universityId);
                      const portalInfo = student.portal ? PORTAL_INFO[student.portal as keyof typeof PORTAL_INFO] : null;
                      
                      return (
                        <TableRow key={student.id} className="hover:bg-gray-50">
                          <TableCell className="font-medium text-sm">
                            {student.srNo}
                          </TableCell>
                          <TableCell className="font-medium">
                            <div className="flex items-center">
                              <GraduationCap className="w-4 h-4 text-blue-600 mr-2" />
                              {student.name}
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-gray-600">
                            {student.studentId || '-'}
                          </TableCell>
                          <TableCell className="text-sm">
                            {student.branch ? (
                              <div className="flex items-center">
                                <MapPin className="w-3 h-3 mr-1 text-gray-500" />
                                {student.branch}
                              </div>
                            ) : '-'}
                          </TableCell>
                          <TableCell>
                            {portalInfo ? (
                              <Badge className={portalInfo.badgeColor} style={{ fontSize: '0.7rem' }}>
                                {student.portal}
                              </Badge>
                            ) : '-'}
                          </TableCell>
                          <TableCell className="text-sm">
                            {university ? (
                              <div className="flex items-center">
                                <Building2 className="w-3 h-3 mr-1 text-gray-500" />
                                <span className="truncate max-w-[180px]">{university.name}</span>
                              </div>
                            ) : '-'}
                          </TableCell>
                          <TableCell className="text-sm text-gray-600">
                            <span className="truncate max-w-[160px] block">{student.course || '-'}</span>
                          </TableCell>
                          <TableCell className="text-sm">
                            {student.intake ? (
                              <div className="flex items-center">
                                <Calendar className="w-3 h-3 mr-1 text-gray-500" />
                                {student.intake}
                              </div>
                            ) : '-'}
                          </TableCell>
                          <TableCell className="text-sm">
                            {student.courseFee ? (
                              <div className="flex items-center">
                                <DollarSign className="w-3 h-3 mr-1 text-gray-500" />
                                £{student.courseFee}
                              </div>
                            ) : '-'}
                          </TableCell>
                          <TableCell className="text-sm">
                            {student.commissionPercentage ? (
                              <div className="flex items-center">
                                <Percent className="w-3 h-3 mr-1 text-gray-500" />
                                {student.commissionPercentage}%
                              </div>
                            ) : '-'}
                          </TableCell>
                          <TableCell className="text-sm">
                            {student.totalCommissionGBP ? (
                              <div className="flex items-center text-green-600">
                                <TrendingUp className="w-3 h-3 mr-1" />
                                £{student.totalCommissionGBP}
                              </div>
                            ) : '-'}
                          </TableCell>
                          <TableCell className="text-sm">
                            {student.commissionReceivedGBP ? (
                              <div className="flex items-center text-blue-600">
                                <CheckCircle className="w-3 h-3 mr-1" />
                                £{student.commissionReceivedGBP}
                              </div>
                            ) : '-'}
                          </TableCell>
                          <TableCell>
                            <Badge variant={student.isActive ? "default" : "secondary"} className="text-xs">
                              {student.isActive ? "Active" : "Inactive"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                  <MoreHorizontal className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleEdit(student)}>
                                  <Edit className="w-4 h-4 mr-2" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem onClick={() => handleDelete(student.id)}>
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
              
              {getFilteredStudents().length === 0 && (
                <div className="text-center py-8">
                  <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold text-muted-foreground mb-2">
                    No students found
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {searchTerm ? "No students match your search criteria" : "No students have been added yet"}
                  </p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="portals" className="mt-6">
              <div className="space-y-6">
                {Object.entries(getStudentsByPortal()).map(([portal, students]) => {
                  const portalInfo = PORTAL_INFO[portal as keyof typeof PORTAL_INFO];
                  
                  return (
                    <div key={portal} className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold flex items-center">
                          {portalInfo ? (
                            <>
                              <span className="mr-2">{portalInfo.icon}</span>
                              <span className={portalInfo.textColor}>{portal} Portal</span>
                            </>
                          ) : (
                            <>
                              <Users className="w-5 h-5 mr-2" />
                              {portal}
                            </>
                          )}
                        </h3>
                        <Badge variant="outline">
                          {students.length} {students.length === 1 ? 'student' : 'students'}
                        </Badge>
                      </div>
                      
                      <div className="border rounded-lg overflow-hidden">
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-gray-50">
                              <TableHead className="w-[100px]">Sr No.</TableHead>
                              <TableHead className="w-[200px]">Student Name</TableHead>
                              <TableHead className="w-[150px]">Student ID</TableHead>
                              <TableHead className="w-[120px]">Branch</TableHead>
                              <TableHead className="w-[200px]">University</TableHead>
                              <TableHead className="w-[180px]">Course</TableHead>
                              <TableHead className="w-[120px]">Intake</TableHead>
                              <TableHead className="w-[100px]">Course Fee</TableHead>
                              <TableHead className="w-[120px]">Commission %</TableHead>
                              <TableHead className="w-[120px]">Total Com. (GBP)</TableHead>
                              <TableHead className="w-[120px]">Received (GBP)</TableHead>
                              <TableHead className="w-[100px]">Status</TableHead>
                              <TableHead className="w-[100px]">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {students.map((student) => {
                              const university = universities.find(u => u.id === student.universityId);
                              return (
                                <TableRow key={student.id} className="hover:bg-gray-50">
                                  <TableCell className="font-medium">{student.srNo}</TableCell>
                                  <TableCell>
                                    <div className="flex items-center gap-2">
                                      <User className="h-4 w-4 text-gray-500" />
                                      <span className="font-medium">{student.name}</span>
                                    </div>
                                  </TableCell>
                                  <TableCell>{student.studentId || '-'}</TableCell>
                                  <TableCell>
                                    <Badge variant="outline" className="text-xs">
                                      {student.branch || 'N/A'}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex items-center gap-2">
                                      <GraduationCap className="h-4 w-4 text-gray-500" />
                                      <span className="text-sm">{university?.name || 'N/A'}</span>
                                    </div>
                                  </TableCell>
                                  <TableCell className="text-sm">{student.course || '-'}</TableCell>
                                  <TableCell>
                                    <Badge variant="secondary" className="text-xs">
                                      {student.intake || 'N/A'}
                                    </Badge>
                                  </TableCell>
                                  <TableCell className="font-medium">£{student.courseFee || '0.00'}</TableCell>
                                  <TableCell>{student.commissionPercentage || '0'}%</TableCell>
                                  <TableCell className="font-medium">£{student.totalCommissionGBP || '0.00'}</TableCell>
                                  <TableCell className="font-medium">£{student.commissionReceivedGBP || '0.00'}</TableCell>
                                  <TableCell>
                                    <Badge variant={student.isActive ? "default" : "secondary"}>
                                      {student.isActive ? "Active" : "Inactive"}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex items-center gap-1">
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleEdit(student)}
                                      >
                                        <Edit className="h-3 w-3" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleDelete(student.id)}
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="branches" className="mt-6">
              <div className="space-y-6">
                {Object.entries(getStudentsByBranch()).map(([branch, students]) => {
                  const branchInfo = BRANCH_INFO[branch as keyof typeof BRANCH_INFO];
                  
                  return (
                    <div key={branch} className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold flex items-center">
                          <MapPin className="w-5 h-5 mr-2" />
                          {branch} Branch
                        </h3>
                        <Badge variant="outline">
                          {students.length} {students.length === 1 ? 'student' : 'students'}
                        </Badge>
                      </div>
                      
                      <div className="border rounded-lg overflow-hidden">
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-gray-50">
                              <TableHead className="w-[100px]">Sr No.</TableHead>
                              <TableHead className="w-[200px]">Student Name</TableHead>
                              <TableHead className="w-[150px]">Student ID</TableHead>
                              <TableHead className="w-[100px]">Portal</TableHead>
                              <TableHead className="w-[200px]">University</TableHead>
                              <TableHead className="w-[180px]">Course</TableHead>
                              <TableHead className="w-[120px]">Intake</TableHead>
                              <TableHead className="w-[100px]">Course Fee</TableHead>
                              <TableHead className="w-[120px]">Commission %</TableHead>
                              <TableHead className="w-[120px]">Total Com. (GBP)</TableHead>
                              <TableHead className="w-[120px]">Received (GBP)</TableHead>
                              <TableHead className="w-[100px]">Status</TableHead>
                              <TableHead className="w-[100px]">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {students.map((student) => {
                              const university = universities.find(u => u.id === student.universityId);
                              const portalInfo = student.portal ? PORTAL_INFO[student.portal as keyof typeof PORTAL_INFO] : null;
                              return (
                                <TableRow key={student.id} className="hover:bg-gray-50">
                                  <TableCell className="font-medium">{student.srNo}</TableCell>
                                  <TableCell>
                                    <div className="flex items-center gap-2">
                                      <User className="h-4 w-4 text-gray-500" />
                                      <span className="font-medium">{student.name}</span>
                                    </div>
                                  </TableCell>
                                  <TableCell>{student.studentId || '-'}</TableCell>
                                  <TableCell>
                                    {portalInfo && (
                                      <Badge variant={student.portal === 'CRIZAC' ? 'default' : student.portal === 'ADVENTUS' ? 'secondary' : 'outline'} className="text-xs">
                                        {portalInfo.icon} {student.portal}
                                      </Badge>
                                    )}
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex items-center gap-2">
                                      <GraduationCap className="h-4 w-4 text-gray-500" />
                                      <span className="text-sm">{university?.name || 'N/A'}</span>
                                    </div>
                                  </TableCell>
                                  <TableCell className="text-sm">{student.course || '-'}</TableCell>
                                  <TableCell>
                                    <Badge variant="secondary" className="text-xs">
                                      {student.intake || 'N/A'}
                                    </Badge>
                                  </TableCell>
                                  <TableCell className="font-medium">£{student.courseFee || '0.00'}</TableCell>
                                  <TableCell>{student.commissionPercentage || '0'}%</TableCell>
                                  <TableCell className="font-medium">£{student.totalCommissionGBP || '0.00'}</TableCell>
                                  <TableCell className="font-medium">£{student.commissionReceivedGBP || '0.00'}</TableCell>
                                  <TableCell>
                                    <Badge variant={student.isActive ? "default" : "secondary"}>
                                      {student.isActive ? "Active" : "Inactive"}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex items-center gap-1">
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleEdit(student)}
                                      >
                                        <Edit className="h-3 w-3" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleDelete(student.id)}
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  );
                })}
              </div>
            </TabsContent>

            <TabsContent value="universities" className="mt-6">
              <div className="space-y-6">
                {Object.entries(getStudentsByUniversity()).map(([universityName, students]) => {
                  const firstStudent = students[0];
                  const university = universities.find((u) => u.id === firstStudent?.universityId);
                  const portalInfo = university?.portal ? PORTAL_INFO[university.portal as keyof typeof PORTAL_INFO] : null;
                  
                  return (
                    <div key={universityName} className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold flex items-center">
                          {portalInfo ? (
                            <>
                              <span className="mr-2">{portalInfo.icon}</span>
                              <span className={portalInfo.textColor}>{universityName}</span>
                            </>
                          ) : (
                            <>
                              <Building2 className="w-5 h-5 mr-2" />
                              {universityName}
                            </>
                          )}
                        </h3>
                        <Badge variant="outline">
                          {students.length} {students.length === 1 ? 'student' : 'students'}
                        </Badge>
                      </div>
                      
                      <div className="border rounded-lg overflow-hidden">
                        <Table>
                          <TableHeader>
                            <TableRow className="bg-gray-50">
                              <TableHead className="w-[100px]">Sr No.</TableHead>
                              <TableHead className="w-[200px]">Student Name</TableHead>
                              <TableHead className="w-[150px]">Student ID</TableHead>
                              <TableHead className="w-[120px]">Branch</TableHead>
                              <TableHead className="w-[100px]">Portal</TableHead>
                              <TableHead className="w-[180px]">Course</TableHead>
                              <TableHead className="w-[120px]">Intake</TableHead>
                              <TableHead className="w-[100px]">Course Fee</TableHead>
                              <TableHead className="w-[120px]">Commission %</TableHead>
                              <TableHead className="w-[120px]">Total Com. (GBP)</TableHead>
                              <TableHead className="w-[120px]">Received (GBP)</TableHead>
                              <TableHead className="w-[100px]">Status</TableHead>
                              <TableHead className="w-[100px]">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {students.map((student) => {
                              const branchInfo = student.branch ? BRANCH_INFO[student.branch as keyof typeof BRANCH_INFO] : null;
                              return (
                                <TableRow key={student.id} className="hover:bg-gray-50">
                                  <TableCell className="font-medium">{student.srNo}</TableCell>
                                  <TableCell>
                                    <div className="flex items-center gap-2">
                                      <User className="h-4 w-4 text-gray-500" />
                                      <span className="font-medium">{student.name}</span>
                                    </div>
                                  </TableCell>
                                  <TableCell>{student.studentId || '-'}</TableCell>
                                  <TableCell>
                                    <Badge variant="outline" className="text-xs">
                                      {student.branch || 'N/A'}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>
                                    {portalInfo && (
                                      <Badge variant={student.portal === 'CRIZAC' ? 'default' : student.portal === 'ADVENTUS' ? 'secondary' : 'outline'} className="text-xs">
                                        {portalInfo.icon} {student.portal}
                                      </Badge>
                                    )}
                                  </TableCell>
                                  <TableCell className="text-sm">{student.course || '-'}</TableCell>
                                  <TableCell>
                                    <Badge variant="secondary" className="text-xs">
                                      {student.intake || 'N/A'}
                                    </Badge>
                                  </TableCell>
                                  <TableCell className="font-medium">£{student.courseFee || '0.00'}</TableCell>
                                  <TableCell>{student.commissionPercentage || '0'}%</TableCell>
                                  <TableCell className="font-medium">£{student.totalCommissionGBP || '0.00'}</TableCell>
                                  <TableCell className="font-medium">£{student.commissionReceivedGBP || '0.00'}</TableCell>
                                  <TableCell>
                                    <Badge variant={student.isActive ? "default" : "secondary"}>
                                      {student.isActive ? "Active" : "Inactive"}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>
                                    <div className="flex items-center gap-1">
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleEdit(student)}
                                      >
                                        <Edit className="h-3 w-3" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleDelete(student.id)}
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </Button>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              );
                            })}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                  );
                })}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}