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
  srNo: z.string().optional(),
  intake: z.string().min(1, "Intake is required"),
  name: z.string().min(1, "Student name is required"),
  branch: z.string().min(1, "Branch is required"),
  portal: z.string().min(1, "Portal is required"),
  universityId: z.string().min(1, "University is required"),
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
  remarks: z.string().optional(),
  // Academic fields
  course: z.string().optional(),
  ieltsScore: z.string().optional(),
  academicPercentage: z.string().optional(),
  submissionDate: z.string().optional(),
  offerDate: z.string().optional(),
  visaDate: z.string().optional(),
  departureDate: z.string().optional(),
  applicationFee: z.string().optional(),
  visaFee: z.string().optional(),
  // Scholarship fields
  scholarshipType: z.string().optional(),
  scholarshipAmount: z.string().optional(),
  scholarshipCurrency: z.string().optional(),
  scholarshipPercentage: z.string().optional(),
});

type StudentFormData = z.infer<typeof studentSchema>;

interface StudentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function StudentModal({ isOpen, onClose }: StudentModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch universities and vendors
  const { data: universities = [] } = useQuery({
    queryKey: ["/api/universities"],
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
    defaultValues: {
      srNo: "",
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
      applicationFee: "",
      visaFee: "",
      ieltsScore: "",
      academicPercentage: "",
      submissionDate: "",
      offerDate: "",
      visaDate: "",
      departureDate: "",
      scholarshipType: "",
      scholarshipAmount: "",
      scholarshipCurrency: "GBP",
      scholarshipPercentage: "",
    },
  });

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

  const onSubmit = (data: StudentFormData) => {
    createStudentMutation.mutate(data);
  };

  const selectedPortal = form.watch("portal");
  const filteredUniversities = getFilteredUniversities(selectedPortal);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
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
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="basic">Basic Info</TabsTrigger>
                <TabsTrigger value="academic">Academic</TabsTrigger>
                <TabsTrigger value="financial">Financial</TabsTrigger>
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
                          <Input placeholder="Enter serial number" {...field} />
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
                            <SelectItem value="Lahore Main Branch">Lahore Main Branch</SelectItem>
                            <SelectItem value="Karachi Branch">Karachi Branch</SelectItem>
                            <SelectItem value="Islamabad Branch">Islamabad Branch</SelectItem>
                            <SelectItem value="Faisalabad Branch">Faisalabad Branch</SelectItem>
                            <SelectItem value="Rawalpindi Branch">Rawalpindi Branch</SelectItem>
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

              <TabsContent value="academic" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="course"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Course</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter course name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="ieltsScore"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>IELTS Score</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 6.5" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="academicPercentage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Academic Percentage</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 75%" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="submissionDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Application Submission Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="offerDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Offer Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="visaDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Visa Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="departureDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Departure Date</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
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
                    name="applicationFee"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Application Fee</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter amount in GBP" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="visaFee"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Visa Fee</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter amount in GBP" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Scholarship Section */}
                <div className="mt-6">
                  <h3 className="text-lg font-medium text-slate-900 mb-4 border-b border-slate-200 pb-2">
                    🎓 Scholarship Information
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="scholarshipType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Scholarship Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select scholarship type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Merit">Merit-based</SelectItem>
                              <SelectItem value="Need-based">Need-based</SelectItem>
                              <SelectItem value="Sports">Sports Scholarship</SelectItem>
                              <SelectItem value="Academic Excellence">Academic Excellence</SelectItem>
                              <SelectItem value="Partial">Partial Scholarship</SelectItem>
                              <SelectItem value="Full">Full Scholarship</SelectItem>
                              <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="scholarshipCurrency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Currency</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select currency" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="GBP">GBP (£)</SelectItem>
                              <SelectItem value="PKR">PKR (₨)</SelectItem>
                              <SelectItem value="USD">USD ($)</SelectItem>
                            </SelectContent>
                          </Select>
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
                              placeholder="Enter amount" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="scholarshipPercentage"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Scholarship % (Off Total Fees)</FormLabel>
                          <FormControl>
                            <Input 
                              type="number"
                              step="0.01"
                              placeholder="Enter percentage (e.g., 10)" 
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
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