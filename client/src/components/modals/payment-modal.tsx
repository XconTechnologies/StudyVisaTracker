import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Plus, Trash2, Check, ChevronsUpDown, Upload, FileText, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const paymentSchema = z.object({
  vendorId: z.string().optional(),
  universityId: z.string().min(1, "University is required"),
  totalAmountPKR: z.string().min(1, "Total amount is required"),
  taxPercentage: z.string().min(1, "Tax percentage is required"),
  totalAmountGBP: z.string().min(1, "GBP amount is required"),
  exchangeRate: z.string().min(1, "Exchange rate is required"),
  bankId: z.string().min(1, "Bank is required"),
  paymentDate: z.string().min(1, "Payment date is required"),
  remarks: z.string().optional(),
  receiptUrl: z.string().optional(),
});

interface StudentMapping {
  studentId: string;
  studentName: string;
  amountGBP: string;
  intake: string;
}

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PaymentModal({ isOpen, onClose }: PaymentModalProps) {
  const [studentMappings, setStudentMappings] = useState<StudentMapping[]>([]);
  const [openStudentCombobox, setOpenStudentCombobox] = useState<{ [key: number]: boolean }>({});
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string>("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<z.infer<typeof paymentSchema>>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      vendorId: "",
      universityId: "",
      totalAmountPKR: "",
      taxPercentage: "1.00",
      totalAmountGBP: "",
      exchangeRate: "",
      bankId: "",
      paymentDate: new Date().toISOString().split('T')[0],
      remarks: "",
      receiptUrl: "",
    },
  });

  // Fetch data first
  const { data: universities = [] } = useQuery({
    queryKey: ["/api/universities"],
  });

  const { data: banks = [] } = useQuery({
    queryKey: ["/api/banks"],
  });

  const { data: students = [] } = useQuery({
    queryKey: ["/api/students"],
  });

  const { data: vendors = [] } = useQuery({
    queryKey: ["/api/vendors"],
  });

  const { data: exchangeRate } = useQuery({
    queryKey: ["/api/exchange-rates/current"],
  });



  // Watch form values for calculations
  const vendorId = form.watch("vendorId");
  const totalAmountPKR = form.watch("totalAmountPKR");
  const taxPercentage = form.watch("taxPercentage");
  const totalAmountGBP = form.watch("totalAmountGBP");

  // Filter universities based on selected vendor
  const selectedVendor = vendors.find((v: any) => v.id.toString() === vendorId);
  const availableUniversities = selectedVendor
    ? universities.filter((u: any) => 
        selectedVendor.universities?.includes(u.name) || !selectedVendor.universities?.length
      )
    : universities;

  // Auto-populate exchange rate when vendor is selected
  useEffect(() => {
    if (exchangeRate?.rate && !form.getValues("exchangeRate")) {
      form.setValue("exchangeRate", exchangeRate.rate.toString());
    }
  }, [exchangeRate, form]);

  // Auto-calculate PKR amount when GBP amount and exchange rate change
  useEffect(() => {
    const gbpAmount = parseFloat(totalAmountGBP || "0");
    const rate = parseFloat(form.watch("exchangeRate") || "0");
    
    if (gbpAmount > 0 && rate > 0) {
      const pkrAmount = (gbpAmount * rate).toFixed(2);
      form.setValue("totalAmountPKR", pkrAmount);
    }
  }, [totalAmountGBP, form.watch("exchangeRate"), form]);

  // Calculate derived values
  const taxAmount = totalAmountPKR && taxPercentage 
    ? (parseFloat(totalAmountPKR) * parseFloat(taxPercentage)) / 100 
    : 0;
  const netAmountPKR = totalAmountPKR ? parseFloat(totalAmountPKR) - taxAmount : 0;
  




  // Create payment mutation
  const createPaymentMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/commission-payments", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Commission payment recorded successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/commission-payments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/ledger-entries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/student-commissions"] });
      onClose();
      form.reset();
      setStudentMappings([]);
      setSelectedFile(null);
      setUploadedFileUrl("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to record commission payment",
        variant: "destructive",
      });
    },
  });

  // File upload handler
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      
      // Create a data URL for preview/storage
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setUploadedFileUrl(result);
        form.setValue("receiptUrl", result);
      };
      reader.readAsDataURL(file);
      
      toast({
        title: "File Selected",
        description: `${file.name} selected for upload`,
      });
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    setUploadedFileUrl("");
    form.setValue("receiptUrl", "");
  };

  const addStudentMapping = () => {
    setStudentMappings([
      ...studentMappings,
      {
        studentId: "",
        studentName: "",
        amountGBP: "",
        intake: "",
      },
    ]);
  };

  const removeStudentMapping = (index: number) => {
    setStudentMappings(studentMappings.filter((_, i) => i !== index));
  };

  const updateStudentMapping = (index: number, field: keyof StudentMapping, value: string) => {
    const updated = [...studentMappings];
    updated[index] = { ...updated[index], [field]: value };
    
    if (field === "studentId") {
      const student = students.find((s: any) => s.id.toString() === value);
      if (student) {
        updated[index].studentName = student.name;
      }
    }
    
    setStudentMappings(updated);
  };

  // Calculate totals for validation
  const totalMappedGBP = studentMappings.reduce((sum, mapping) => 
    sum + (parseFloat(mapping.amountGBP) || 0), 0
  );
  const expectedGBP = parseFloat(totalAmountGBP) || 0;
  const difference = expectedGBP - totalMappedGBP;

  const onSubmit = (data: z.infer<typeof paymentSchema>) => {
    if (Math.abs(difference) > 0.01) {
      toast({
        title: "Validation Error",
        description: "Student mapping total must match the total GBP amount",
        variant: "destructive",
      });
      return;
    }

    if (studentMappings.length === 0) {
      toast({
        title: "Validation Error",
        description: "At least one student mapping is required",
        variant: "destructive",
      });
      return;
    }

    const paymentData = {
      universityId: parseInt(data.universityId),
      bankId: parseInt(data.bankId),
      totalAmountPKR: data.totalAmountPKR,
      taxPercentage: data.taxPercentage,
      taxAmountPKR: taxAmount.toString(),
      netAmountPKR: netAmountPKR.toString(),
      totalAmountGBP: data.totalAmountGBP,
      exchangeRate: data.exchangeRate,
      paymentDate: data.paymentDate,
      remarks: data.remarks,
      receiptUrl: data.receiptUrl || uploadedFileUrl,
    };

    const studentCommissions = studentMappings.map(mapping => ({
      studentId: parseInt(mapping.studentId),
      amountGBP: mapping.amountGBP,
      amountPKR: (parseFloat(mapping.amountGBP) * parseFloat(data.exchangeRate)).toString(),
      intake: mapping.intake,
    }));

    createPaymentMutation.mutate({
      payment: paymentData,
      studentCommissions,
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Record Commission Payment from University</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">


            {/* Payment Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="vendorId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Vendor (Optional)</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select vendor (optional)" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {vendors.map((vendor: any) => (
                          <SelectItem key={vendor.id} value={vendor.id.toString()}>
                            {vendor.name} ({vendor.type})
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
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>University</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select university" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {availableUniversities.map((university: any) => (
                          <SelectItem key={university.id} value={university.id.toString()}>
                            {university.name}
                            {selectedVendor && (
                              <span className="ml-2 text-xs text-gray-500">
                                ({selectedVendor.name})
                              </span>
                            )}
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
                name="paymentDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Payment Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="totalAmountPKR"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total Amount Received (PKR)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-gray-500">₨</span>
                        <Input 
                          type="number" 
                          placeholder="2,000,000" 
                          className="pl-8"
                          {...field} 
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="taxPercentage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tax Deduction (%)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input 
                          type="number" 
                          step="0.01" 
                          placeholder="1.00" 
                          className="pr-8"
                          {...field} 
                        />
                        <span className="absolute right-3 top-2.5 text-gray-500">%</span>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Net Amount (PKR) After Tax
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-gray-500">₨</span>
                  <Input 
                    type="number" 
                    value={netAmountPKR.toFixed(2)}
                    className="pl-8 bg-gray-100" 
                    readOnly 
                  />
                </div>
                <p className="mt-1 text-xs text-gray-500">Auto-calculated based on tax deduction</p>
              </div>

              <FormField
                control={form.control}
                name="totalAmountGBP"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total Amount in GBP</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-gray-500">£</span>
                        <Input 
                          type="number" 
                          step="0.01" 
                          placeholder="5,000" 
                          className="pl-8"
                          {...field} 
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="exchangeRate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Exchange Rate</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Input 
                          type="number" 
                          step="0.01" 
                          placeholder="300.00" 
                          className="pr-16"
                          {...field} 
                        />
                        <span className="absolute right-3 top-2.5 text-gray-500 text-sm">PKR/GBP</span>
                      </div>
                    </FormControl>
                    <FormMessage />
                    {exchangeRate?.rate && (
                      <p className="text-sm text-blue-600">
                        Current rate: £1 = ₨{exchangeRate.rate}
                      </p>
                    )}
                  </FormItem>
                )}
              />

              {/* Calculation Display */}
              {totalAmountGBP && form.watch("exchangeRate") && (
                <div className="col-span-2 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h4 className="font-medium text-blue-900 mb-2">Automatic Calculation</h4>
                  <div className="text-sm text-blue-800">
                    £{totalAmountGBP} × {form.watch("exchangeRate")} = ₨{(parseFloat(totalAmountGBP) * parseFloat(form.watch("exchangeRate") || "0")).toLocaleString()}
                  </div>
                  <div className="text-xs text-blue-600 mt-1">
                    {selectedVendor && `Using ${selectedVendor.name} portal exchange rate`}
                  </div>
                </div>
              )}

              <FormField
                control={form.control}
                name="bankId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Select Bank</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose a bank" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {banks.map((bank: any) => (
                          <SelectItem key={bank.id} value={bank.id.toString()}>
                            {bank.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Receipt Upload Section */}
              <div className="col-span-2">
                <FormField
                  control={form.control}
                  name="receiptUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Upload Receipt (Optional)</FormLabel>
                      <FormControl>
                        <div className="space-y-3">
                          {!selectedFile && !uploadedFileUrl && (
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                              <input
                                type="file"
                                accept="image/*,.pdf"
                                onChange={handleFileUpload}
                                className="hidden"
                                id="receipt-upload"
                              />
                              <label
                                htmlFor="receipt-upload"
                                className="cursor-pointer inline-flex flex-col items-center"
                              >
                                <Upload className="h-8 w-8 text-gray-400 mb-2" />
                                <span className="text-sm font-medium text-gray-900">
                                  Click to upload receipt
                                </span>
                                <span className="text-xs text-gray-500 mt-1">
                                  PNG, JPG, PDF up to 10MB
                                </span>
                              </label>
                            </div>
                          )}
                          
                          {(selectedFile || uploadedFileUrl) && (
                            <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                  <FileText className="h-8 w-8 text-blue-500" />
                                  <div>
                                    <p className="text-sm font-medium text-gray-900">
                                      {selectedFile?.name || "Receipt uploaded"}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                      {selectedFile ? 
                                        `${(selectedFile.size / 1024 / 1024).toFixed(2)} MB` : 
                                        "File ready"
                                      }
                                    </p>
                                  </div>
                                </div>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={removeFile}
                                  className="text-red-600 hover:text-red-800"
                                >
                                  <X className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>
                      </FormControl>
                      <FormMessage />
                      <p className="text-xs text-gray-500 mt-1">
                        Upload a receipt or bank confirmation for this payment
                      </p>
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Student Mapping */}
            <div className="border-t border-gray-200 pt-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-medium text-gray-900">Student Commission Mapping</h4>
                <Button type="button" onClick={addStudentMapping}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Student
                </Button>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <div className="space-y-4">
                  {studentMappings.map((mapping, index) => (
                    <div key={index} className="flex items-center space-x-4 bg-white p-4 rounded-lg shadow-sm">
                      <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Student Name
                        </label>
                        <Popover 
                          open={openStudentCombobox[index] || false} 
                          onOpenChange={(open) => 
                            setOpenStudentCombobox(prev => ({...prev, [index]: open}))
                          }
                        >
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              role="combobox"
                              aria-expanded={openStudentCombobox[index] || false}
                              className="w-full justify-between"
                            >
                              {mapping.studentId
                                ? students.find((student: any) => student.id.toString() === mapping.studentId)?.name
                                : "Search and select student..."}
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-full p-0">
                            <Command>
                              <CommandInput placeholder="Search students..." />
                              <CommandList>
                                <CommandEmpty>No student found.</CommandEmpty>
                                <CommandGroup>
                                  {students.map((student: any) => (
                                    <CommandItem
                                      key={student.id}
                                      value={student.name}
                                      onSelect={() => {
                                        updateStudentMapping(index, "studentId", student.id.toString());
                                        setOpenStudentCombobox(prev => ({...prev, [index]: false}));
                                      }}
                                    >
                                      <Check
                                        className={cn(
                                          "mr-2 h-4 w-4",
                                          mapping.studentId === student.id.toString() ? "opacity-100" : "opacity-0"
                                        )}
                                      />
                                      <div className="flex flex-col">
                                        <span className="font-medium">{student.name}</span>
                                        <span className="text-xs text-gray-500">{student.email}</span>
                                      </div>
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                      </div>
                      <div className="w-32">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Amount (GBP)
                        </label>
                        <div className="relative">
                          <span className="absolute left-3 top-2.5 text-gray-500">£</span>
                          <Input
                            type="number"
                            step="0.01"
                            placeholder="500"
                            className="pl-6"
                            value={mapping.amountGBP}
                            onChange={(e) => updateStudentMapping(index, "amountGBP", e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Intake/Term
                        </label>
                        <Input
                          placeholder="Spring 2024"
                          value={mapping.intake}
                          onChange={(e) => updateStudentMapping(index, "intake", e.target.value)}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeStudentMapping(index)}
                        className="text-red-600 hover:text-red-800 p-2"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Total Validation */}
                <div className="mt-4 flex justify-between items-center bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <div className="text-sm">
                    <span className="text-gray-700">Total Mapped: </span>
                    <span className="font-semibold text-gray-900">£{totalMappedGBP.toFixed(2)}</span>
                  </div>
                  <div className="text-sm">
                    <span className="text-gray-700">Total Expected: </span>
                    <span className="font-semibold text-gray-900">£{expectedGBP.toFixed(2)}</span>
                  </div>
                  <div className="text-sm">
                    <span className={difference === 0 ? "text-green-600 font-medium" : "text-red-600 font-medium"}>
                      Difference: £{difference.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex items-center justify-end space-x-4 pt-6 border-t border-gray-200">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={createPaymentMutation.isPending}
                className="bg-primary hover:bg-primary/90"
              >
                {createPaymentMutation.isPending ? "Processing..." : "Process Payment & Generate Summary"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
