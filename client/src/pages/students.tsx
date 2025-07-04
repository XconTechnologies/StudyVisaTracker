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
  Camera
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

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
  secondPaymentReceivedGBP: z.string().optional(),
  secondPaymentPoundRate: z.string().optional(),
  secondPaymentCommissionPKR: z.string().optional(),
  secondPaymentDate: z.string().optional(),
  secondPaymentPending: z.string().optional(),
  thirdPaymentReceivedGBP: z.string().optional(),
  thirdPaymentPoundRate: z.string().optional(),
  thirdPaymentCommissionPKR: z.string().optional(),
  thirdPaymentDate: z.string().optional(),
  thirdPaymentPending: z.string().optional(),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  passportNumber: z.string().optional(),
  counselorId: z.number().optional(),
  remarks: z.string().optional(),
});

type StudentFormData = z.infer<typeof studentSchema>;

const BRANCH_OPTIONS = [
  // Pakistan Branches
  "Lahore – DHA Phase 1",
  "Lahore – Johar Town",
  "Sargodha",
  "Mian Channu",
  "Mandi Bahauddin",
  "Sheikhupura",
  "Multan",
  "Jehlum",
  "Peshawar",
  "Mardan",
  "Islamabad",
  "Karachi",
  "Gujranwala",
  "Faisalabad",
  "Sialkot",
  // International Branches
  "Jeddah – Saudi Arabia",
  "Istanbul – Turkey",
  "Edinburgh – United Kingdom"
];

const PORTAL_OPTIONS = [
  "ADVENTUS",
  "CRIZAC",
  "DIRECT"
];

// Vendor to Portal mapping
const VENDOR_TO_PORTAL = {
  "ADVENTUS": "ADVENTUS",
  "CRIZAC": "CRIZAC", 
  "DIRECT": "DIRECT"
};

const PORTAL_UNIVERSITIES = {
  ADVENTUS: [
    "London Metropolitan University",
    "Glasgow Caledonian University (GCU)",
    "Ulster University (QA)",
    "Leeds Beckett University",
    "Northumbria University",
    "University of Salford",
    "University of Sunderland",
    "London South Bank University (LSBU)",
    "University of Suffolk",
    "UWE Bristol",
    "University of Chester",
    "Edge Hill University",
    "Robert Gordon University",
    "Royal Holloway, University of London",
    "University of Surrey",
  ],
  CRIZAC: [
    "Lincoln University",
    "Buckinghamshire New University",
    "Coventry University",
    "De Montfort University",
    "Hertfordshire University",
    "Essex University",
    "University of Greenwich",
    "University of Stirling",
    "Middlesex University",
    "Nottingham Trent University",
    "Liverpool John Moores University",
    "University of West London",
    "Aston University",
    "University of Hull - London",
    "University of East London",
    "Brunel University London",
    "Anglia Ruskin University",
    "Roehampton University",
    "University of Derby",
    "Bedfordshire University",
    "Staffordshire University",
    "Birmingham City University",
  ],
  DIRECT: [
    "University of Northampton",
    "Canterbury Christ Church University (CCCU)",
    "University of Gloucestershire (UOG)",
    "University for the Creative Arts (UCA)",
    "University of Law (ULAW)",
    "Bangor University",
    "Leeds Trinity University",
    "Heriot-Watt University",
    "Ulster University (Belfast)",
    "Teesside University",
    "University of Huddersfield",
    "University of East Anglia",
    "Anglia Ruskin University",
    "QA Northumbria",
  ],
};

// Format currency helper
const formatCurrency = (amount: number | string | null, currency: string) => {
  if (!amount) return `${currency} 0.00`;
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
  }).format(num);
};

// Format date helper
const formatDate = (dateString: string | null) => {
  if (!dateString) return '';
  return new Date(dateString).toLocaleDateString();
};

// Portal badge helper
const getPortalBadge = (portal: string) => {
  switch (portal) {
    case 'ADVENTUS':
      return <Badge className="bg-green-100 text-green-800 border-green-200">🟩 ADVENTUS</Badge>;
    case 'CRIZAC':
      return <Badge className="bg-blue-100 text-blue-800 border-blue-200">🟦 CRIZAC</Badge>;
    case 'DIRECT':
      return <Badge className="bg-orange-100 text-orange-800 border-orange-200">🟧 DIRECT</Badge>;
    default:
      return <Badge variant="outline">{portal}</Badge>;
  }
};

export default function Students() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterBranch, setFilterBranch] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isImportDialogOpen, setIsImportDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const modalContentRef = useRef<HTMLDivElement>(null);

  // Export and Print functions
  const handleExportJPG = async () => {
    if (!modalContentRef.current || !selectedStudent) return;
    
    try {
      const canvas = await html2canvas(modalContentRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
        useCORS: true,
      });
      
      const link = document.createElement('a');
      link.download = `student-${selectedStudent.name}-details.jpg`;
      link.href = canvas.toDataURL('image/jpeg', 0.8);
      link.click();
      
      toast({
        title: "Export Successful",
        description: "Student details exported as JPG",
      });
    } catch (error) {
      toast({
        title: "Export Failed",
        description: "Could not export student details",
        variant: "destructive",
      });
    }
  };

  const handlePrint = () => {
    if (!modalContentRef.current) return;
    
    const printContent = modalContentRef.current.cloneNode(true) as HTMLElement;
    const printWindow = window.open('', '_blank');
    
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Student Details - ${selectedStudent?.name || 'Unknown'}</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .bg-gray-50 { background-color: #f9fafb !important; }
              .bg-blue-50 { background-color: #eff6ff !important; }
              .bg-green-50 { background-color: #f0fdf4 !important; }
              .bg-purple-50 { background-color: #faf5ff !important; }
              .bg-yellow-50 { background-color: #fefce8 !important; }
              .text-lg { font-size: 1.125rem; }
              .text-sm { font-size: 0.875rem; }
              .font-semibold { font-weight: 600; }
              .font-medium { font-weight: 500; }
              .p-6 { padding: 1.5rem; }
              .p-4 { padding: 1rem; }
              .mb-4 { margin-bottom: 1rem; }
              .mt-1 { margin-top: 0.25rem; }
              .space-y-8 > * + * { margin-top: 2rem; }
              .space-y-3 > * + * { margin-top: 0.75rem; }
              .grid { display: grid; }
              .grid-cols-3 { grid-template-columns: repeat(3, 1fr); }
              .gap-4 { gap: 1rem; }
              .gap-6 { gap: 1.5rem; }
              .rounded-lg { border-radius: 0.5rem; }
              .border { border: 1px solid #e5e7eb; }
              .flex { display: flex; }
              .items-center { align-items: center; }
              .w-5 { width: 1.25rem; }
              .h-5 { height: 1.25rem; }
              .mr-2 { margin-right: 0.5rem; }
              @media print {
                body { margin: 0; }
                .space-y-8 > * + * { margin-top: 1rem; }
              }
            </style>
          </head>
          <body>
            ${printContent.innerHTML}
          </body>
        </html>
      `);
      
      printWindow.document.close();
      printWindow.print();
      printWindow.close();
      
      toast({
        title: "Print Initiated",
        description: "Student details sent to printer",
      });
    }
  };

  // Fetch data
  const { data: students = [], isLoading: studentsLoading } = useQuery({
    queryKey: ["/api/students"],
  });

  const { data: universities = [] } = useQuery({
    queryKey: ["/api/universities"],
  });

  const { data: users = [] } = useQuery({
    queryKey: ["/api/users"],
  });

  const { data: vendors = [] } = useQuery({
    queryKey: ["/api/vendors"],
  });

  // Get universities filtered by selected portal
  const getFilteredUniversities = (portal: string | null | undefined) => {
    if (!portal) return universities;
    
    // Get university names for this portal
    const portalUniversityNames = PORTAL_UNIVERSITIES[portal as keyof typeof PORTAL_UNIVERSITIES];
    if (!portalUniversityNames) return universities;
    
    // Filter universities by matching names
    const filtered = universities.filter((u: any) => portalUniversityNames.includes(u.name));
    console.log(`Portal: ${portal}, Available universities: ${universities.length}, Filtered: ${filtered.length}`);
    return filtered;
  };

  // Form for adding/editing students
  const form = useForm<StudentFormData>({
    resolver: zodResolver(studentSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      branch: "",
      portal: "",
      intake: "",
      remarks: "",
    },
  });

  // Mutations
  const createStudentMutation = useMutation({
    mutationFn: async (data: StudentFormData) => {
      const response = await apiRequest("POST", "/api/students", data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      toast({
        title: "Success",
        description: "Student added successfully",
      });
      setIsAddDialogOpen(false);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add student",
        variant: "destructive",
      });
    },
  });

  const bulkImportMutation = useMutation({
    mutationFn: async (students: any[]) => {
      const response = await apiRequest("POST", "/api/students/bulk-import", { students });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      toast({
        title: "Success",
        description: `${data.imported} students imported successfully`,
      });
      setIsImportDialogOpen(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to import students",
        variant: "destructive",
      });
    },
  });

  // Filter students
  const filteredStudents = students.filter((student: any) => {
    const matchesSearch = student.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.studentId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBranch = !filterBranch || filterBranch === "all" || student.branch === filterBranch;
    return matchesSearch && matchesBranch;
  });

  // Handle form submission
  const onSubmit = (data: StudentFormData) => {
    createStudentMutation.mutate(data);
  };

  // Handle Excel file import
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);

        // Map Excel columns to database fields
        const mappedStudents = jsonData.map((row: any) => ({
          srNo: row['Sr No.'] || row['Sr No'] || null,
          intake: row['Intake'] || null,
          name: row['Student Name'] || row['Name'] || '',
          branch: row['Branch'] || row['Branche'] || null,
          portal: row['Portal'] || null,
          universityId: null, // Will need to map by university name
          studentId: row['Student ID'] || null,
          portalId: row['Portal ID'] || null,
          dcId: row['DC ID'] || null,
          courseFee: row['Course Fee'] ? row['Course Fee'].toString() : null,
          netFee: row['Net Fee'] ? row['Net Fee'].toString() : null,
          commissionPercentage: row['Commission %'] ? row['Commission %'].toString() : null,
          totalCommissionGBP: row['Total Commission  in GBP'] || row['Total Commission GBP'] ? 
            (row['Total Commission  in GBP'] || row['Total Commission GBP']).toString() : null,
          commissionReceivedGBP: row['Commission Received in GPB'] || row['Commission Received GBP'] ?
            (row['Commission Received in GPB'] || row['Commission Received GBP']).toString() : null,
          firstPaymentPoundRate: row['Pound Rate'] ? row['Pound Rate'].toString() : null,
          firstPaymentCommissionPKR: row['Commission Received in PKR'] ?
            row['Commission Received in PKR'].toString() : null,
          firstPaymentDate: row['Date'] || null,
          firstPaymentPending: row['Pending'] ? row['Pending'].toString() : null,
          secondPaymentReceivedGBP: row['2nd Payment Received'] ?
            row['2nd Payment Received'].toString() : null,
        }));

        bulkImportMutation.mutate(mappedStudents);
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to parse Excel file",
          variant: "destructive",
        });
      }
    };
    reader.readAsArrayBuffer(file);
  };

  // Export to Excel
  const handleExport = () => {
    const exportData = filteredStudents.map((student: any) => ({
      'Sr No.': student.srNo || '',
      'Intake': student.intake || '',
      'Student Name': student.name || '',
      'Branch': student.branch || '',
      'Portal': student.portal || '',
      'University': universities.find((u: any) => u.id === student.universityId)?.name || '',
      'Student ID': student.studentId || '',
      'Portal ID': student.portalId || '',
      'DC ID': student.dcId || '',
      'Course Fee': student.courseFee || '',
      'Net Fee': student.netFee || '',
      'Commission %': student.commissionPercentage || '',
      'Total Commission GBP': student.totalCommissionGBP || '',
      'Commission Received GPB': student.commissionReceivedGBP || '',
      'Pound Rate': student.firstPaymentPoundRate || '',
      'Commission Received PKR': student.firstPaymentCommissionPKR || '',
      'Date': formatDate(student.firstPaymentDate),
      'Pending': student.firstPaymentPending || '',
      '2nd Payment Received': student.secondPaymentReceivedGBP || '',
      '2nd Payment Pound Rate': student.secondPaymentPoundRate || '',
      '2nd Payment Commission PKR': student.secondPaymentCommissionPKR || '',
      '2nd Payment Date': formatDate(student.secondPaymentDate),
      '2nd Payment Pending': student.secondPaymentPending || '',
      '3rd Payment Received': student.thirdPaymentReceivedGBP || '',
      '3rd Payment Pound Rate': student.thirdPaymentPoundRate || '',
      '3rd Payment Commission PKR': student.thirdPaymentCommissionPKR || '',
      '3rd Payment Date': formatDate(student.thirdPaymentDate),
      '3rd Payment Pending': student.thirdPaymentPending || '',
    }));

    const ws = XLSX.utils.json_to_sheet(exportData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Students');
    XLSX.writeFile(wb, `students_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Student Management</h1>
          <p className="text-muted-foreground">
            Manage student records with Excel import and manual entry
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            Export Excel
          </Button>
          <Dialog open={isImportDialogOpen} onOpenChange={setIsImportDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Upload className="w-4 h-4 mr-2" />
                Import Excel
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Import Students from Excel</DialogTitle>
                <DialogDescription>
                  Upload an Excel file with student data. The file should contain columns matching the student fields.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="file-upload">Select Excel File</Label>
                  <Input
                    id="file-upload"
                    type="file"
                    accept=".xlsx,.xls,.csv"
                    onChange={handleFileUpload}
                  />
                </div>
                <div className="text-sm text-gray-500">
                  <p className="font-medium mb-2">Expected columns:</p>
                  <div className="grid grid-cols-2 gap-1 text-xs">
                    <span>• Sr No.</span>
                    <span>• Intake</span>
                    <span>• Student Name</span>
                    <span>• Branch</span>
                    <span>• Portal</span>
                    <span>• University</span>
                    <span>• Student ID</span>
                    <span>• Portal ID</span>
                    <span>• DC ID</span>
                    <span>• Course Fee</span>
                    <span>• Net Fee</span>
                    <span>• Commission %</span>
                    <span>• Total Commission GBP</span>
                    <span>• Commission Received GPB</span>
                    <span>• Pound Rate</span>
                    <span>• Commission Received PKR</span>
                    <span>• Date</span>
                    <span>• Pending</span>
                    <span>• 2nd Payment...</span>
                    <span>• 3rd Payment...</span>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Student
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Student</DialogTitle>
                <DialogDescription>
                  Enter student details manually
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <Tabs defaultValue="basic" className="w-full">
                    <TabsList className="grid w-full grid-cols-4">
                      <TabsTrigger value="basic">Basic Info</TabsTrigger>
                      <TabsTrigger value="academic">Academic</TabsTrigger>
                      <TabsTrigger value="financial">Financial</TabsTrigger>
                      <TabsTrigger value="payments">Payments</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="basic" className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="srNo"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Sr No.</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  {...field} 
                                  onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Student Name *</FormLabel>
                              <FormControl>
                                <Input placeholder="Enter student name" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email</FormLabel>
                              <FormControl>
                                <Input placeholder="student@example.com" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="phone"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Phone</FormLabel>
                              <FormControl>
                                <Input placeholder="+92 300 1234567" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="passportNumber"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Passport Number</FormLabel>
                              <FormControl>
                                <Input placeholder="Enter passport number" {...field} />
                              </FormControl>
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
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select branch" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {BRANCH_OPTIONS.map((branch) => (
                                    <SelectItem key={branch} value={branch}>
                                      {branch}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </TabsContent>

                    <TabsContent value="academic" className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="intake"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Intake</FormLabel>
                              <FormControl>
                                <Input placeholder="e.g., Fall 2024" {...field} />
                              </FormControl>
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
                              <Select onValueChange={(value) => {
                                field.onChange(value);
                                // Clear university selection when portal changes
                                form.setValue('universityId', undefined);
                              }} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select portal" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {PORTAL_OPTIONS.map((portal) => (
                                    <SelectItem key={portal} value={portal}>
                                      {portal}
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
                          name="universityId"
                          render={({ field }) => {
                            const selectedPortal = form.watch('portal');
                            const filteredUniversities = getFilteredUniversities(selectedPortal);
                            
                            return (
                              <FormItem>
                                <FormLabel>University</FormLabel>
                                <Select onValueChange={(value) => field.onChange(parseInt(value))} 
                                        value={field.value?.toString() || ""}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder={selectedPortal ? `Select ${selectedPortal} university` : "Select university"} />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {filteredUniversities.map((university: any) => (
                                      <SelectItem key={university.id} value={university.id.toString()}>
                                        {university.name}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            );
                          }}
                        />

                        <FormField
                          control={form.control}
                          name="studentId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Student ID</FormLabel>
                              <FormControl>
                                <Input placeholder="University assigned ID" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="portalId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Portal ID</FormLabel>
                              <FormControl>
                                <Input placeholder="Portal system ID" {...field} />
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
                                <Input placeholder="DC system ID" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </TabsContent>

                    <TabsContent value="financial" className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="courseFee"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Course Fee</FormLabel>
                              <FormControl>
                                <Input placeholder="0.00" {...field} />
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
                              <FormLabel>Net Fee</FormLabel>
                              <FormControl>
                                <Input placeholder="0.00" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="commissionPercentage"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Commission %</FormLabel>
                              <FormControl>
                                <Input placeholder="0.00" {...field} />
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
                              <FormLabel>Total Commission GBP</FormLabel>
                              <FormControl>
                                <Input placeholder="0.00" {...field} />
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
                              <FormLabel>Commission Received GBP</FormLabel>
                              <FormControl>
                                <Input placeholder="0.00" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </TabsContent>

                    <TabsContent value="payments" className="space-y-6">
                      {/* First Payment */}
                      <div>
                        <h4 className="font-medium mb-3">First Payment</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="firstPaymentPoundRate"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Pound Rate</FormLabel>
                                <FormControl>
                                  <Input placeholder="0.00" {...field} />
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
                                <FormLabel>Commission Received PKR</FormLabel>
                                <FormControl>
                                  <Input placeholder="0.00" {...field} />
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
                                <FormLabel>Date</FormLabel>
                                <FormControl>
                                  <Input type="date" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="firstPaymentPending"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Pending</FormLabel>
                                <FormControl>
                                  <Input placeholder="0.00" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>

                      {/* Second Payment */}
                      <div>
                        <h4 className="font-medium mb-3">Second Payment</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="secondPaymentReceivedGBP"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Payment Received GBP</FormLabel>
                                <FormControl>
                                  <Input placeholder="0.00" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="secondPaymentPoundRate"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Pound Rate</FormLabel>
                                <FormControl>
                                  <Input placeholder="0.00" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="secondPaymentCommissionPKR"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Commission Received PKR</FormLabel>
                                <FormControl>
                                  <Input placeholder="0.00" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="secondPaymentDate"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Date</FormLabel>
                                <FormControl>
                                  <Input type="date" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="secondPaymentPending"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Pending</FormLabel>
                                <FormControl>
                                  <Input placeholder="0.00" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>

                      {/* Third Payment */}
                      <div>
                        <h4 className="font-medium mb-3">Third Payment</h4>
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="thirdPaymentReceivedGBP"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Payment Received GBP</FormLabel>
                                <FormControl>
                                  <Input placeholder="0.00" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="thirdPaymentPoundRate"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Pound Rate</FormLabel>
                                <FormControl>
                                  <Input placeholder="0.00" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="thirdPaymentCommissionPKR"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Commission Received PKR</FormLabel>
                                <FormControl>
                                  <Input placeholder="0.00" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="thirdPaymentDate"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Date</FormLabel>
                                <FormControl>
                                  <Input type="date" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="thirdPaymentPending"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Pending</FormLabel>
                                <FormControl>
                                  <Input placeholder="0.00" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>

                      <FormField
                        control={form.control}
                        name="remarks"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Remarks</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Additional notes or comments" 
                                className="resize-none" 
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </TabsContent>
                  </Tabs>

                  <div className="flex justify-end space-x-2">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsAddDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={createStudentMutation.isPending}
                    >
                      {createStudentMutation.isPending ? "Adding..." : "Add Student"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{students.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {students.filter((s: any) => s.isActive).length}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Commission</CardTitle>
            <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(
                students.reduce((sum: number, s: any) => 
                  sum + parseFloat(s.totalCommissionGBP || '0'), 0
                ), 
                'GBP'
              )}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Commission Received</CardTitle>
            <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(
                students.reduce((sum: number, s: any) => 
                  sum + parseFloat(s.commissionReceivedGBP || '0'), 0
                ), 
                'GBP'
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle>Students List</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center space-x-4 mb-6">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search students..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <Select value={filterBranch} onValueChange={setFilterBranch}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by branch" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Branches</SelectItem>
                {BRANCH_OPTIONS.map((branch) => (
                  <SelectItem key={branch} value={branch}>
                    {branch}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Students Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sr No.</TableHead>
                  <TableHead>Student Name</TableHead>
                  <TableHead>Branch</TableHead>
                  <TableHead>Portal</TableHead>
                  <TableHead>University</TableHead>
                  <TableHead>Student ID</TableHead>
                  <TableHead>Commission %</TableHead>
                  <TableHead>Total Commission</TableHead>
                  <TableHead>Commission Received</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {studentsLoading ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8">
                      Loading students...
                    </TableCell>
                  </TableRow>
                ) : filteredStudents.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8">
                      No students found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredStudents.map((student: any) => {
                    const university = universities.find((u: any) => u.id === student.universityId);
                    return (
                      <TableRow key={student.id}>
                        <TableCell>{student.srNo || '-'}</TableCell>
                        <TableCell className="font-medium">{student.name}</TableCell>
                        <TableCell>{student.branch || '-'}</TableCell>
                        <TableCell>{student.portal ? getPortalBadge(student.portal) : '-'}</TableCell>
                        <TableCell>{university?.name || '-'}</TableCell>
                        <TableCell>{student.studentId || '-'}</TableCell>
                        <TableCell>{student.commissionPercentage ? `${student.commissionPercentage}%` : '-'}</TableCell>
                        <TableCell>{formatCurrency(student.totalCommissionGBP || 0, 'GBP')}</TableCell>
                        <TableCell>{formatCurrency(student.commissionReceivedGBP || 0, 'GBP')}</TableCell>
                        <TableCell>
                          <Badge variant={student.isActive ? "default" : "secondary"}>
                            {student.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem 
                                onClick={() => {
                                  setSelectedStudent(student);
                                  setIsViewDialogOpen(true);
                                }}
                              >
                                <Eye className="mr-2 h-4 w-4" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem className="text-red-600">
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Student Details Modal */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="flex flex-row items-center justify-between">
            <DialogTitle className="text-xl font-semibold">Student Details</DialogTitle>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportJPG}
                className="flex items-center"
              >
                <Camera className="w-4 h-4 mr-2" />
                Export JPG
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrint}
                className="flex items-center"
              >
                <Printer className="w-4 h-4 mr-2" />
                Print
              </Button>
            </div>
          </DialogHeader>
          {selectedStudent && (
            <div ref={modalContentRef} className="space-y-8">
              {/* Basic Information Section */}
              <div className="bg-gray-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Basic Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-gray-600">Sr No.</Label>
                    <p className="text-sm font-medium mt-1">{selectedStudent.srNo || '-'}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Student Name</Label>
                    <p className="text-sm font-medium mt-1">{selectedStudent.name}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Email</Label>
                    <p className="text-sm font-medium mt-1">{selectedStudent.email || '-'}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Phone</Label>
                    <p className="text-sm font-medium mt-1">{selectedStudent.phone || '-'}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Passport Number</Label>
                    <p className="text-sm font-medium mt-1">{selectedStudent.passportNumber || '-'}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Branch</Label>
                    <p className="text-sm font-medium mt-1">{selectedStudent.branch || '-'}</p>
                  </div>
                </div>
              </div>

              {/* Academic Information Section */}
              <div className="bg-blue-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <Building2 className="w-5 h-5 mr-2" />
                  Academic Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-gray-600">Intake</Label>
                    <p className="text-sm font-medium mt-1">{selectedStudent.intake || '-'}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Portal</Label>
                    <div className="mt-1">
                      {selectedStudent.portal ? getPortalBadge(selectedStudent.portal) : '-'}
                    </div>
                  </div>
                  <div>
                    <Label className="text-gray-600">University</Label>
                    <p className="text-sm font-medium mt-1">
                      {universities.find((u: any) => u.id === selectedStudent.universityId)?.name || '-'}
                    </p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Student ID</Label>
                    <p className="text-sm font-medium mt-1">{selectedStudent.studentId || '-'}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Portal ID</Label>
                    <p className="text-sm font-medium mt-1">{selectedStudent.portalId || '-'}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">DC ID</Label>
                    <p className="text-sm font-medium mt-1">{selectedStudent.dcId || '-'}</p>
                  </div>
                </div>
              </div>

              {/* Financial Information Section */}
              <div className="bg-green-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <DollarSign className="w-5 h-5 mr-2" />
                  Financial Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <Label className="text-gray-600">Course Fee</Label>
                    <p className="text-sm font-medium mt-1">{formatCurrency(selectedStudent.courseFee || 0, 'GBP')}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Net Fee</Label>
                    <p className="text-sm font-medium mt-1">{formatCurrency(selectedStudent.netFee || 0, 'GBP')}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Commission %</Label>
                    <p className="text-sm font-medium mt-1">{selectedStudent.commissionPercentage ? `${selectedStudent.commissionPercentage}%` : '-'}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Total Commission GBP</Label>
                    <p className="text-sm font-medium mt-1">{formatCurrency(selectedStudent.totalCommissionGBP || 0, 'GBP')}</p>
                  </div>
                  <div>
                    <Label className="text-gray-600">Commission Received GBP</Label>
                    <p className="text-sm font-medium mt-1">{formatCurrency(selectedStudent.commissionReceivedGBP || 0, 'GBP')}</p>
                  </div>
                </div>
              </div>

              {/* Payment History Section */}
              <div className="bg-purple-50 p-6 rounded-lg">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <CreditCard className="w-5 h-5 mr-2" />
                  Payment History
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* First Payment */}
                  <div className="border border-purple-200 rounded-lg p-4 bg-white">
                    <h4 className="font-medium mb-3 text-purple-700">First Payment</h4>
                    <div className="space-y-3">
                      <div>
                        <Label className="text-gray-600 text-xs">Pound Rate</Label>
                        <p className="text-sm font-medium">{selectedStudent.firstPaymentPoundRate || '-'}</p>
                      </div>
                      <div>
                        <Label className="text-gray-600 text-xs">Commission PKR</Label>
                        <p className="text-sm font-medium">{formatCurrency(selectedStudent.firstPaymentCommissionPKR || 0, 'PKR')}</p>
                      </div>
                      <div>
                        <Label className="text-gray-600 text-xs">Date</Label>
                        <p className="text-sm font-medium">{formatDate(selectedStudent.firstPaymentDate)}</p>
                      </div>
                      <div>
                        <Label className="text-gray-600 text-xs">Pending</Label>
                        <p className="text-sm font-medium">{formatCurrency(selectedStudent.firstPaymentPending || 0, 'GBP')}</p>
                      </div>
                    </div>
                  </div>

                  {/* Second Payment */}
                  <div className="border border-purple-200 rounded-lg p-4 bg-white">
                    <h4 className="font-medium mb-3 text-purple-700">Second Payment</h4>
                    <div className="space-y-3">
                      <div>
                        <Label className="text-gray-600 text-xs">Received GBP</Label>
                        <p className="text-sm font-medium">{formatCurrency(selectedStudent.secondPaymentReceivedGBP || 0, 'GBP')}</p>
                      </div>
                      <div>
                        <Label className="text-gray-600 text-xs">Pound Rate</Label>
                        <p className="text-sm font-medium">{selectedStudent.secondPaymentPoundRate || '-'}</p>
                      </div>
                      <div>
                        <Label className="text-gray-600 text-xs">Commission PKR</Label>
                        <p className="text-sm font-medium">{formatCurrency(selectedStudent.secondPaymentCommissionPKR || 0, 'PKR')}</p>
                      </div>
                      <div>
                        <Label className="text-gray-600 text-xs">Date</Label>
                        <p className="text-sm font-medium">{formatDate(selectedStudent.secondPaymentDate)}</p>
                      </div>
                      <div>
                        <Label className="text-gray-600 text-xs">Pending</Label>
                        <p className="text-sm font-medium">{formatCurrency(selectedStudent.secondPaymentPending || 0, 'GBP')}</p>
                      </div>
                    </div>
                  </div>

                  {/* Third Payment */}
                  <div className="border border-purple-200 rounded-lg p-4 bg-white">
                    <h4 className="font-medium mb-3 text-purple-700">Third Payment</h4>
                    <div className="space-y-3">
                      <div>
                        <Label className="text-gray-600 text-xs">Received GBP</Label>
                        <p className="text-sm font-medium">{formatCurrency(selectedStudent.thirdPaymentReceivedGBP || 0, 'GBP')}</p>
                      </div>
                      <div>
                        <Label className="text-gray-600 text-xs">Pound Rate</Label>
                        <p className="text-sm font-medium">{selectedStudent.thirdPaymentPoundRate || '-'}</p>
                      </div>
                      <div>
                        <Label className="text-gray-600 text-xs">Commission PKR</Label>
                        <p className="text-sm font-medium">{formatCurrency(selectedStudent.thirdPaymentCommissionPKR || 0, 'PKR')}</p>
                      </div>
                      <div>
                        <Label className="text-gray-600 text-xs">Date</Label>
                        <p className="text-sm font-medium">{formatDate(selectedStudent.thirdPaymentDate)}</p>
                      </div>
                      <div>
                        <Label className="text-gray-600 text-xs">Pending</Label>
                        <p className="text-sm font-medium">{formatCurrency(selectedStudent.thirdPaymentPending || 0, 'GBP')}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Remarks Section */}
              {selectedStudent.remarks && (
                <div className="bg-yellow-50 p-6 rounded-lg">
                  <h3 className="text-lg font-semibold mb-4 flex items-center">
                    <FileText className="w-5 h-5 mr-2" />
                    Remarks
                  </h3>
                  <p className="text-sm p-4 bg-white rounded border border-yellow-200">{selectedStudent.remarks}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}