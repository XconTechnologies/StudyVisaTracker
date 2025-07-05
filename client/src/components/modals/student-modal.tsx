import React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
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
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

// Portal to Universities mapping
const PORTAL_UNIVERSITIES = {
  "ADVENTUS": [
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
    "University of Surrey"
  ],
  "CRIZAC": [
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
    "Birmingham City University"
  ],
  "DIRECT": [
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
    "QA Northumbria"
  ]
};

const studentSchema = z.object({
  intake: z.string().min(1, "Intake is required"),
  name: z.string().min(1, "Student name is required"),
  branch: z.string().min(1, "Branch is required"),
  portal: z.string().min(1, "Portal is required"),
  universityId: z.string().min(1, "University is required"),
  course: z.string().optional(),
  studentId: z.string().optional(),
  portalId: z.string().optional(),
  dcId: z.string().optional(),
  courseFee: z.string().optional(),
  netFee: z.string().optional(),
  commissionPercentage: z.string().optional(),
  totalCommissionGbp: z.string().optional(),
  commissionReceivedGbp: z.string().optional(),
  poundRate: z.string().optional(),
  commissionReceivedPkr: z.string().optional(),
  date: z.string().optional(),
  pending: z.string().optional(),
  secondPaymentReceivedGbp: z.string().optional(),
  secondPoundRate: z.string().optional(),
  secondCommissionReceivedPkr: z.string().optional(),
  secondDate: z.string().optional(),
  secondPending: z.string().optional(),
  scholarshipAmount: z.string().optional(),
  headOfficePercentage: z.string().optional(),
  branchPercentage: z.string().optional(),
  remarks: z.string().optional(),
});

type StudentFormData = z.infer<typeof studentSchema>;

interface StudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  student?: any; // Student data for editing
  mode?: 'create' | 'edit';
}

export default function StudentModal({ isOpen, onClose, student, mode = 'create' }: StudentModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = React.useState("basic");

  // Fetch universities and vendors
  const { data: universities = [] } = useQuery({
    queryKey: ["/api/universities"],
  });

  const { data: branches = [] } = useQuery({
    queryKey: ["/api/branches"],
  });

  const { data: vendors = [] } = useQuery({
    queryKey: ["/api/vendors"],
  });

  // Get universities filtered by selected portal
  const getFilteredUniversities = (portal: string | null | undefined) => {
    if (!portal) return universities as any[];
    
    const portalUniversityNames = PORTAL_UNIVERSITIES[portal as keyof typeof PORTAL_UNIVERSITIES];
    if (!portalUniversityNames) return universities as any[];
    
    return (universities as any[]).filter((u: any) => portalUniversityNames.includes(u.name));
  };

  // Form setup
  const form = useForm<StudentFormData>({
    resolver: zodResolver(studentSchema),
    defaultValues: React.useMemo(() => {
      if (mode === 'edit' && student) {
        return {
          intake: student.intake || "",
          name: student.name || "",
          branch: student.branch || "",
          portal: student.portal || "",
          universityId: student.universityId?.toString() || "",
          studentId: student.studentId || "",
          portalId: student.portalId || "",
          dcId: student.dcId || "",
          courseFee: student.courseFee?.toString() || "",
          netFee: student.netFee?.toString() || "",
          commissionPercentage: student.commissionPercentage?.toString() || "",
          totalCommissionGbp: student.totalCommissionGBP?.toString() || "",
          commissionReceivedGbp: student.commissionReceivedGBP?.toString() || "",
          poundRate: student.firstPaymentPoundRate?.toString() || "",
          commissionReceivedPkr: student.firstPaymentCommissionPKR?.toString() || "",
          date: student.firstPaymentDate || "",
          pending: student.firstPaymentPending?.toString() || "",
          remarks: student.remarks || "",
          course: student.course || "",
          scholarshipAmount: student.scholarshipAmount?.toString() || "",
          headOfficePercentage: student.headOfficePercentage?.toString() || "",
          branchPercentage: student.branchPercentage?.toString() || "",
        };
      }
      return {
        intake: "",
        name: "",
        branch: "",
        portal: "",
        universityId: "",
        studentId: "",
        portalId: "",
        dcId: "",
        courseFee: "",
        netFee: "",
        commissionPercentage: "",
        totalCommissionGbp: "",
        commissionReceivedGbp: "",
        poundRate: "",
        commissionReceivedPkr: "",
        date: "",
        pending: "",
        remarks: "",
        course: "",
        scholarshipAmount: "",
        headOfficePercentage: "",
        branchPercentage: "",
      };
    }, [mode, student]),
  });

  // Reset form when student changes
  React.useEffect(() => {
    if (mode === 'edit' && student) {
      form.reset({
        intake: student.intake || "",
        name: student.name || "",
        branch: student.branch || "",
        portal: student.portal || "",
        universityId: student.universityId?.toString() || "",
        studentId: student.studentId || "",
        portalId: student.portalId || "",
        dcId: student.dcId || "",
        courseFee: student.courseFee?.toString() || "",
        netFee: student.netFee?.toString() || "",
        commissionPercentage: student.commissionPercentage?.toString() || "",
        totalCommissionGbp: student.totalCommissionGBP?.toString() || "",
        commissionReceivedGbp: student.commissionReceivedGBP?.toString() || "",
        poundRate: student.firstPaymentPoundRate?.toString() || "",
        commissionReceivedPkr: student.firstPaymentCommissionPKR?.toString() || "",
        date: student.firstPaymentDate || "",
        pending: student.firstPaymentPending?.toString() || "",
        remarks: student.remarks || "",
        course: student.course || "",
        scholarshipAmount: student.scholarshipAmount?.toString() || "",
        headOfficePercentage: student.headOfficePercentage?.toString() || "",
        branchPercentage: student.branchPercentage?.toString() || "",
      });
    }
  }, [mode, student, form]);

  // Create student mutation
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
      onClose();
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

  // Update student mutation
  const updateStudentMutation = useMutation({
    mutationFn: async (data: StudentFormData) => {
      const response = await apiRequest("PUT", `/api/students/${student.id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/students"] });
      toast({
        title: "Success",
        description: "Student updated successfully",
      });
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update student",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: StudentFormData) => {
    // Transform the data to match server expectations
    const transformedData = {
      ...data,
      universityId: data.universityId ? parseInt(data.universityId) : undefined,
    };
    
    if (mode === 'edit') {
      updateStudentMutation.mutate(transformedData);
    } else {
      createStudentMutation.mutate(transformedData);
    }
  };

  const selectedPortal = form.watch("portal");
  const filteredUniversities = getFilteredUniversities(selectedPortal);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{mode === 'edit' ? 'Edit Student' : 'Add New Student'}</DialogTitle>
          <DialogDescription>
            {mode === 'edit' ? 'Update student information including academic and financial details' : 'Enter student details manually'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="basic">Basic Info</TabsTrigger>
                <TabsTrigger value="financial">Financial</TabsTrigger>
              </TabsList>
              
              <TabsContent value="basic" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium leading-none">Sr No.</label>
                    <div className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-muted-foreground">
                      Auto-generated by system
                    </div>
                  </div>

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
                    name="branch"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Branch *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select branch" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {(branches as any[]).map((branch: any) => (
                              <SelectItem key={branch.id} value={branch.name}>
                                {branch.name} - {branch.location}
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
                    name="intake"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Intake *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select intake" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Spring 2024">Spring 2024</SelectItem>
                            <SelectItem value="Summer 2024">Summer 2024</SelectItem>
                            <SelectItem value="Fall 2024">Fall 2024</SelectItem>
                            <SelectItem value="Spring 2025">Spring 2025</SelectItem>
                            <SelectItem value="Summer 2025">Summer 2025</SelectItem>
                            <SelectItem value="Fall 2025">Fall 2025</SelectItem>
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
                        <FormLabel>Portal *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select portal" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="ADVENTUS">🟩 ADVENTUS Portal</SelectItem>
                            <SelectItem value="CRIZAC">🟦 CRIZAC Portal</SelectItem>
                            <SelectItem value="DIRECT">🟧 DIRECT Portal</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="universityId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>University *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select university" />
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
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="course"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Course Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter course name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="studentId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Student ID</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter student ID" {...field} />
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
                          <Input placeholder="Enter portal ID" {...field} />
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
                          <Input placeholder="Enter DC ID" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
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

              <TabsContent value="financial" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="courseFee"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Course Fee</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter amount in GBP" {...field} />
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
                          <Input placeholder="Enter net fee in GBP" {...field} />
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
                          <Input placeholder="Enter percentage (e.g., 10)" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="totalCommissionGbp"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Total Commission in GBP</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter total commission" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="commissionReceivedGbp"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Commission Received in GBP</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter received commission" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="poundRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Pound Rate</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter exchange rate" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="commissionReceivedPkr"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Commission Received in PKR</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter PKR amount" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="date"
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
                    name="pending"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Pending</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter pending amount" {...field} />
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
                        <FormLabel>Scholarship Amount</FormLabel>
                        <FormControl>
                          <Input 
                            type="number"
                            step="0.01"
                            placeholder="Enter scholarship amount" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="headOfficePercentage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Head Office % Share</FormLabel>
                        <FormControl>
                          <Input 
                            type="number"
                            step="0.01"
                            placeholder="Enter percentage (e.g., 25)" 
                            {...field} 
                          />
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
                          <Input 
                            type="number"
                            step="0.01"
                            placeholder="Enter percentage (e.g., 75)" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </TabsContent>


            </Tabs>

            <div className="flex justify-end space-x-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={onClose}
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
  );
}