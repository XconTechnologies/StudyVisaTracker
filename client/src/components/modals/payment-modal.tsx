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
import { Plus, Trash2, Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

const paymentSchema = z.object({
  universityId: z.string().min(1, "University is required"),
  totalAmountPKR: z.string().min(1, "Total amount is required"),
  taxPercentage: z.string().min(1, "Tax percentage is required"),
  totalAmountGBP: z.string().min(1, "GBP amount is required"),
  bankId: z.string().min(1, "Bank is required"),
  paymentDate: z.string().min(1, "Payment date is required"),
  remarks: z.string().optional(),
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
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<z.infer<typeof paymentSchema>>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      universityId: "",
      totalAmountPKR: "",
      taxPercentage: "1.00",
      totalAmountGBP: "",
      bankId: "",
      paymentDate: new Date().toISOString().split('T')[0],
      remarks: "",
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

  const { data: currentExchangeRate } = useQuery({
    queryKey: ['/api/exchange-rates/current'],
    queryFn: async () => {
      const response = await fetch('/api/exchange-rates/current?from=GBP&to=PKR');
      if (!response.ok) throw new Error('Failed to fetch current rate');
      return response.json();
    },
  });

  // Watch form values for calculations
  const totalAmountPKR = form.watch("totalAmountPKR");
  const taxPercentage = form.watch("taxPercentage");
  const totalAmountGBP = form.watch("totalAmountGBP");

  // Calculate derived values
  const taxAmount = totalAmountPKR && taxPercentage 
    ? (parseFloat(totalAmountPKR) * parseFloat(taxPercentage)) / 100 
    : 0;
  const netAmountPKR = totalAmountPKR ? parseFloat(totalAmountPKR) - taxAmount : 0;
  
  // Use current exchange rate from system or calculate from entered amounts
  const systemExchangeRate = currentExchangeRate?.rate ? parseFloat(currentExchangeRate.rate) : null;
  const calculatedExchangeRate = netAmountPKR && totalAmountGBP && parseFloat(totalAmountGBP) > 0
    ? netAmountPKR / parseFloat(totalAmountGBP)
    : 0;
  const exchangeRate = systemExchangeRate || calculatedExchangeRate;

  // Auto-calculate GBP amount when PKR amount changes and system exchange rate is available
  useEffect(() => {
    if (systemExchangeRate && totalAmountPKR && !totalAmountGBP) {
      const pkr = parseFloat(totalAmountPKR);
      const tax = (pkr * parseFloat(taxPercentage || "0")) / 100;
      const netPKR = pkr - tax;
      const calculatedGBP = netPKR / systemExchangeRate;
      
      if (!isNaN(calculatedGBP) && calculatedGBP > 0) {
        form.setValue("totalAmountGBP", calculatedGBP.toFixed(2));
      }
    }
  }, [totalAmountPKR, taxPercentage, systemExchangeRate, totalAmountGBP, form]);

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
      onClose();
      form.reset();
      setStudentMappings([]);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to record commission payment",
        variant: "destructive",
      });
    },
  });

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
      exchangeRate: exchangeRate.toString(),
      paymentDate: data.paymentDate,
      remarks: data.remarks,
    };

    const studentCommissions = studentMappings.map(mapping => ({
      studentId: parseInt(mapping.studentId),
      amountGBP: mapping.amountGBP,
      amountPKR: (parseFloat(mapping.amountGBP) * exchangeRate).toString(),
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
            {/* Current Exchange Rate Info */}
            {currentExchangeRate && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium text-blue-800">
                    Current System Exchange Rate: {parseFloat(currentExchangeRate.rate).toFixed(2)} PKR per GBP
                  </span>
                </div>
                <p className="text-xs text-blue-600 mt-1">
                  This rate will be used for automatic GBP calculations when you enter PKR amounts
                </p>
              </div>
            )}

            {/* Payment Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
                        {universities.map((university: any) => (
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

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Exchange Rate
                </label>
                <div className="relative">
                  <Input 
                    type="number" 
                    value={exchangeRate.toFixed(2)}
                    className="pr-16 bg-gray-100" 
                    readOnly 
                  />
                  <span className="absolute right-3 top-2.5 text-gray-500 text-sm">PKR/GBP</span>
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  {systemExchangeRate 
                    ? "Auto-detected from current system rate" 
                    : "Auto-calculated: Net PKR ÷ GBP Amount"
                  }
                </p>
              </div>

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
