import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Building2, MapPin, Users, Banknote, Upload, X, FileText, Eye } from "lucide-react";
import { z } from "zod";

const branchPaymentSchema = z.object({
  branchId: z.string().min(1, "Branch is required"),
  totalAmountPKR: z.string().min(1, "PKR amount is required"),
  totalAmountGBP: z.string().min(1, "GBP amount is required"),
  exchangeRate: z.string().min(1, "Exchange rate is required"),
  taxPercentage: z.string().min(1, "Tax percentage is required"),
  bankId: z.string().min(1, "Bank is required"),
  paymentDate: z.string().min(1, "Payment date is required"),
  receiptUrl: z.string().optional(),
  remarks: z.string().optional(),
  studentCommissions: z.array(z.object({
    studentId: z.number(),
    amountGBP: z.string(),
    amountPKR: z.string(),
    intake: z.string().optional(),
  })).optional(),
});

interface BranchPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface Branch {
  id: number;
  name: string;
  location: string;
  managerName?: string;
  isActive: boolean;
}

interface Bank {
  id: number;
  name: string;
  code: string;
}

interface ExchangeRate {
  rate: string;
}

interface Student {
  id: number;
  name: string;
  university?: string;
  intake?: string;
}

export default function BranchPaymentModal({ isOpen, onClose }: BranchPaymentModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);
  const [studentCommissions, setStudentCommissions] = useState<{
    studentId: number;
    amountGBP: string;
    amountPKR: string;
    intake?: string;
  }[]>([]);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<string | null>(null);

  const form = useForm({
    resolver: zodResolver(branchPaymentSchema),
    defaultValues: {
      branchId: "",
      totalAmountPKR: "",
      totalAmountGBP: "",
      exchangeRate: "",
      taxPercentage: "1.00",
      bankId: "",
      paymentDate: new Date().toISOString().split('T')[0],
      receiptUrl: "",
      remarks: "",
    },
  });

  // Watch form values for calculations
  const totalAmountPKR = form.watch("totalAmountPKR");
  const taxPercentage = form.watch("taxPercentage");
  const totalAmountGBP = form.watch("totalAmountGBP");
  const watchedExchangeRate = form.watch("exchangeRate");

  // Calculate net amount after tax
  const netAmountPKR = totalAmountPKR && taxPercentage
    ? (parseFloat(totalAmountPKR) * (1 - parseFloat(taxPercentage) / 100)).toFixed(2)
    : "0.00";

  // Fetch data
  const { data: branches } = useQuery<Branch[]>({
    queryKey: ["/api/branches"],
    enabled: isOpen,
  });

  const { data: banks } = useQuery<Bank[]>({
    queryKey: ["/api/banks"],
    enabled: isOpen,
  });

  const { data: currentRate } = useQuery<ExchangeRate>({
    queryKey: ["/api/exchange-rates/current"],
    enabled: isOpen,
  });

  const { data: students } = useQuery<Student[]>({
    queryKey: ["/api/students"],
    enabled: isOpen,
  });

  // Auto-populate exchange rate
  useEffect(() => {
    if (currentRate?.rate && !form.getValues("exchangeRate")) {
      form.setValue("exchangeRate", currentRate.rate);
    }
  }, [currentRate, form]);

  // Auto-calculate PKR amount when GBP amount or exchange rate changes
  useEffect(() => {
    if (totalAmountGBP && watchedExchangeRate) {
      const calculatedPKR = (parseFloat(totalAmountGBP) * parseFloat(watchedExchangeRate)).toFixed(2);
      if (calculatedPKR !== totalAmountPKR) {
        form.setValue("totalAmountPKR", calculatedPKR);
      }
    }
  }, [totalAmountGBP, watchedExchangeRate, form, totalAmountPKR]);

  // Auto-distribute payment among students when total amount or student count changes
  useEffect(() => {
    if (studentCommissions.length > 0) {
      const totalGBP = parseFloat(form.watch("totalAmountGBP") || "0");
      const totalPKR = parseFloat(form.watch("totalAmountPKR") || "0");
      
      if (totalGBP > 0 && totalPKR > 0) {
        const gbpPerStudent = totalGBP / studentCommissions.length;
        const pkrPerStudent = totalPKR / studentCommissions.length;
        
        const updatedCommissions = studentCommissions.map(commission => ({
          ...commission,
          amountGBP: gbpPerStudent.toFixed(2),
          amountPKR: pkrPerStudent.toFixed(2),
        }));
        
        setStudentCommissions(updatedCommissions);
      }
    }
  }, [studentCommissions.length, form.watch("totalAmountGBP"), form.watch("totalAmountPKR")]);

  // File handling functions
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Invalid file type",
          description: "Please upload a JPG, PNG, or PDF file",
          variant: "destructive",
        });
        return;
      }

      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please upload a file smaller than 5MB",
          variant: "destructive",
        });
        return;
      }

      setReceiptFile(file);

      // Create preview URL
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        setReceiptPreview(result);
        form.setValue("receiptUrl", result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveReceipt = () => {
    setReceiptFile(null);
    setReceiptPreview(null);
    form.setValue("receiptUrl", "");
  };

  const handleClose = () => {
    form.reset();
    setStudentCommissions([]);
    setReceiptFile(null);
    setReceiptPreview(null);
    onClose();
  };

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/branch-payments", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/branch-payments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      setIsLoading(false);
      toast({
        title: "Success",
        description: "Branch payment recorded successfully",
      });
      form.reset();
      setStudentCommissions([]);
      setReceiptFile(null);
      setReceiptPreview(null);
      onClose();
    },
    onError: (error: any) => {
      setIsLoading(false);
      toast({
        title: "Error",
        description: error.message || "Failed to record payment",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    
    const paymentData = {
      payment: {
        ...data,
        branchId: parseInt(data.branchId),
        bankId: parseInt(data.bankId),
        paymentDate: new Date(data.paymentDate),
        totalAmountPKR: data.totalAmountPKR,
        totalAmountGBP: data.totalAmountGBP,
        exchangeRate: data.exchangeRate,
        taxPercentage: data.taxPercentage,
        netAmountPKR: netAmountPKR,
        status: "completed",
        type: "branch_payment",
      },
      studentCommissions: studentCommissions,
    };

    mutation.mutate(paymentData);
  };

  // Helper functions for student commissions
  const addStudentCommission = () => {
    const totalGBP = parseFloat(form.watch("totalAmountGBP") || "0");
    const totalPKR = parseFloat(form.watch("totalAmountPKR") || "0");
    const newCount = studentCommissions.length + 1;
    
    // Calculate equal distribution for all students
    const gbpPerStudent = totalGBP > 0 ? (totalGBP / newCount).toFixed(2) : "0.00";
    const pkrPerStudent = totalPKR > 0 ? (totalPKR / newCount).toFixed(2) : "0.00";
    
    setStudentCommissions([...studentCommissions, {
      studentId: 0,
      amountGBP: gbpPerStudent,
      amountPKR: pkrPerStudent,
      intake: "",
    }]);
  };

  const removeStudentCommission = (index: number) => {
    const updatedCommissions = studentCommissions.filter((_, i) => i !== index);
    const totalGBP = parseFloat(form.watch("totalAmountGBP") || "0");
    const totalPKR = parseFloat(form.watch("totalAmountPKR") || "0");
    
    // Redistribute amounts among remaining students
    if (updatedCommissions.length > 0 && totalGBP > 0 && totalPKR > 0) {
      const gbpPerStudent = (totalGBP / updatedCommissions.length).toFixed(2);
      const pkrPerStudent = (totalPKR / updatedCommissions.length).toFixed(2);
      
      const redistributed = updatedCommissions.map(commission => ({
        ...commission,
        amountGBP: gbpPerStudent,
        amountPKR: pkrPerStudent,
      }));
      
      setStudentCommissions(redistributed);
    } else {
      setStudentCommissions(updatedCommissions);
    }
  };

  const updateStudentCommission = (index: number, field: string, value: any) => {
    const updated = [...studentCommissions];
    updated[index] = { ...updated[index], [field]: value };
    
    // Auto-calculate PKR when GBP amount changes
    if (field === 'amountGBP' && watchedExchangeRate) {
      const calculatedPKR = (parseFloat(value || '0') * parseFloat(watchedExchangeRate)).toFixed(2);
      updated[index].amountPKR = calculatedPKR;
    }
    
    setStudentCommissions(updated);
  };

  const selectedBranch = branches?.find((branch) => branch.id.toString() === form.watch("branchId"));

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-blue-600" />
            Record Payment to Branch
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            
            {/* Branch Selection */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="branchId"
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
                        {branches?.map((branch: any) => (
                          <SelectItem key={branch.id} value={branch.id.toString()}>
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4 text-gray-500" />
                              {branch.name} - {branch.location}
                            </div>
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
            </div>

            {/* Branch Info Display */}
            {selectedBranch && (
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-2 mb-2">
                  <Building2 className="w-5 h-5 text-blue-600" />
                  <h4 className="font-medium text-blue-900">{selectedBranch.name}</h4>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-blue-700">
                  <div className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {selectedBranch.location}
                  </div>
                  <div className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    Manager: {selectedBranch.managerName || "Not assigned"}
                  </div>
                  <div className="flex items-center gap-1">
                    <Banknote className="w-4 h-4" />
                    Status: {selectedBranch.isActive ? "Active" : "Inactive"}
                  </div>
                </div>
              </div>
            )}

            {/* Payment Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="totalAmountPKR"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total Amount Sent (PKR)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-gray-500">₨</span>
                        <Input 
                          type="number" 
                          placeholder="500,000" 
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
                    value={netAmountPKR ? parseFloat(netAmountPKR).toLocaleString() : "0.00"}
                    disabled 
                    className="pl-8 bg-gray-50"
                  />
                </div>
              </div>

              <FormField
                control={form.control}
                name="totalAmountGBP"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Equivalent Amount (GBP)</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-gray-500">£</span>
                        <Input 
                          type="number" 
                          step="0.01" 
                          placeholder="1,500" 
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
                    {currentRate?.rate && (
                      <p className="text-sm text-blue-600">
                        Current rate: £1 = ₨{currentRate.rate}
                      </p>
                    )}
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="bankId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bank Account</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select bank" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {banks?.map((bank: any) => (
                          <SelectItem key={bank.id} value={bank.id.toString()}>
                            {bank.name} ({bank.code})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Calculation Display */}
            {totalAmountGBP && watchedExchangeRate && (
              <div className="col-span-2 p-4 bg-green-50 rounded-lg border border-green-200">
                <h4 className="font-medium text-green-900 mb-2">Payment Calculation</h4>
                <div className="text-sm text-green-800">
                  £{totalAmountGBP} × {watchedExchangeRate} = ₨{(parseFloat(totalAmountGBP) * parseFloat(watchedExchangeRate)).toLocaleString()}
                </div>
                <div className="text-xs text-green-600 mt-1">
                  Net amount after {taxPercentage}% tax deduction: ₨{parseFloat(netAmountPKR).toLocaleString()}
                </div>
              </div>
            )}

            {/* Student Commissions */}
            <div className="col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
                  <Users className="h-5 w-5" />
                  Student Commissions
                </h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={addStudentCommission}
                  className="text-blue-600 border-blue-200 hover:bg-blue-50"
                >
                  Add Student
                </Button>
              </div>

              {studentCommissions.length === 0 ? (
                <div className="text-center py-8 text-gray-500 border-2 border-dashed border-gray-200 rounded-lg">
                  <Users className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                  <p>No students added to this payment</p>
                  <p className="text-sm">Click "Add Student" to assign commission amounts</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Payment Distribution Summary */}
                  {studentCommissions.length > 0 && totalAmountGBP && (
                    <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <h4 className="font-medium text-blue-900 mb-2">Payment Distribution Summary</h4>
                      <div className="text-sm text-blue-800">
                        <div>Total Payment: £{totalAmountGBP} (₨{totalAmountPKR})</div>
                        <div>Students: {studentCommissions.length}</div>
                        <div>Amount per Student: £{studentCommissions.length > 0 ? (parseFloat(totalAmountGBP) / studentCommissions.length).toFixed(2) : '0.00'} (₨{studentCommissions.length > 0 ? (parseFloat(totalAmountPKR || '0') / studentCommissions.length).toFixed(2) : '0.00'})</div>
                      </div>
                    </div>
                  )}

                  {/* Payment Tracking Summary */}
                  <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                    <h4 className="font-medium text-green-900 mb-2">Payment Tracking</h4>
                    <div className="grid grid-cols-3 gap-4 text-sm text-green-800">
                      <div>
                        <div className="font-medium">Total Mapped</div>
                        <div>£{studentCommissions.length > 0 && totalAmountGBP ? (parseFloat(totalAmountGBP)).toFixed(2) : '0.00'}</div>
                      </div>
                      <div>
                        <div className="font-medium">Total Expected</div>
                        <div>£{studentCommissions.length > 0 && totalAmountGBP ? (parseFloat(totalAmountGBP)).toFixed(2) : '0.00'}</div>
                      </div>
                      <div>
                        <div className="font-medium">Difference</div>
                        <div>£0.00</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    {studentCommissions.map((commission, index) => (
                      <div key={index} className="p-4 border border-gray-200 rounded-lg bg-gray-50">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Student
                            </label>
                            <Select
                              value={commission.studentId.toString()}
                              onValueChange={(value) => updateStudentCommission(index, 'studentId', parseInt(value))}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select student" />
                              </SelectTrigger>
                              <SelectContent>
                                {students?.map((student: any) => (
                                  <SelectItem key={student.id} value={student.id.toString()}>
                                    {student.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Amount (GBP) - Auto-calculated
                            </label>
                            <Input
                              type="number"
                              step="0.01"
                              placeholder="0.00"
                              value={commission.amountGBP}
                              readOnly
                              className="bg-green-50 border-green-200 text-green-800"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Amount (PKR) - Auto-calculated
                            </label>
                            <Input
                              type="number"
                              step="0.01"
                              placeholder="0.00"
                              value={commission.amountPKR}
                              readOnly
                              className="bg-green-50 border-green-200 text-green-800"
                            />
                          </div>

                          <div className="flex items-end">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => removeStudentCommission(index)}
                              className="text-red-600 border-red-200 hover:bg-red-50"
                            >
                              Remove
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Receipt Upload Field */}
            <FormField
              control={form.control}
              name="receiptUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Payment Receipt</FormLabel>
                  <FormControl>
                    <div className="space-y-4">
                      {!receiptPreview ? (
                        <div className="relative">
                          <input
                            type="file"
                            accept="image/*,application/pdf"
                            onChange={handleFileUpload}
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          />
                          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                            <Upload className="h-8 w-8 mx-auto mb-2 text-gray-400" />
                            <p className="text-sm text-gray-600">
                              Click to upload or drag and drop
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              PNG, JPG, or PDF (max 5MB)
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="relative border rounded-lg p-4 bg-gray-50">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              <FileText className="h-5 w-5 text-gray-400" />
                              <div>
                                <p className="text-sm font-medium text-gray-700">
                                  {receiptFile?.name || 'Receipt uploaded'}
                                </p>
                                <p className="text-xs text-gray-500">
                                  {receiptFile ? `${(receiptFile.size / 1024 / 1024).toFixed(2)} MB` : 'File uploaded'}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-2">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  if (receiptPreview) {
                                    const link = document.createElement('a');
                                    link.href = receiptPreview;
                                    link.download = receiptFile?.name || 'receipt';
                                    link.click();
                                  }
                                }}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleRemoveReceipt}
                              >
                                <X className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Remarks */}
            <FormField
              control={form.control}
              name="remarks"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Remarks (Optional)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Additional notes about this payment..."
                      className="min-h-[80px]"
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Actions */}
            <div className="flex justify-end space-x-4 pt-4">
              <Button type="button" variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? "Recording..." : "Record Payment"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}