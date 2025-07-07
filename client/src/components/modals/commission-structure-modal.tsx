import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Calculator, TrendingUp, Layers, Plus, Trash2, Settings } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const commissionSchema = z.object({
  universityId: z.string().min(1, "University is required"),
  commissionStructure: z.enum(["fixed", "volume_based", "tiered"]),
  baseRate: z.string().min(1, "Base rate is required"),
  branchSplit: z.string().min(1, "Branch split is required"),
  headOfficeSplit: z.string().min(1, "Head office split is required"),
  volumeThreshold: z.string().optional(),
  bonusRate: z.string().optional(),
});

const tierSchema = z.object({
  minStudents: z.string().min(1, "Min students required"),
  maxStudents: z.string().min(1, "Max students required"),
  commissionRate: z.string().min(1, "Commission rate required"),
  branchSplit: z.string().min(1, "Branch split required"),
  headOfficeSplit: z.string().min(1, "Head office split required"),
});

interface CommissionStructureModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface TierData {
  minStudents: string;
  maxStudents: string;
  commissionRate: string;
  branchSplit: string;
  headOfficeSplit: string;
}

export default function CommissionStructureModal({ isOpen, onClose }: CommissionStructureModalProps) {
  const [tiers, setTiers] = useState<TierData[]>([]);
  const [activeTab, setActiveTab] = useState("fixed");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<z.infer<typeof commissionSchema>>({
    resolver: zodResolver(commissionSchema),
    defaultValues: {
      universityId: "",
      commissionStructure: "fixed",
      baseRate: "10.00",
      branchSplit: "75.00",
      headOfficeSplit: "25.00",
      volumeThreshold: "10",
      bonusRate: "5.00",
    },
  });

  const { data: universities = [] } = useQuery({
    queryKey: ["/api/universities"],
  });

  const updateCommissionMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest(`/api/universities/${data.universityId}`, "PUT", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Commission structure updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/universities"] });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update commission structure",
        variant: "destructive",
      });
    },
  });

  const addTier = () => {
    setTiers([...tiers, {
      minStudents: "",
      maxStudents: "",
      commissionRate: "10.00",
      branchSplit: "75.00",
      headOfficeSplit: "25.00",
    }]);
  };

  const removeTier = (index: number) => {
    setTiers(tiers.filter((_, i) => i !== index));
  };

  const updateTier = (index: number, field: keyof TierData, value: string) => {
    const updated = [...tiers];
    updated[index] = { ...updated[index], [field]: value };
    setTiers(updated);
  };

  const onSubmit = (data: z.infer<typeof commissionSchema>) => {
    const commissionData = {
      ...data,
      universityId: parseInt(data.universityId),
      baseRate: parseFloat(data.baseRate),
      branchSplit: parseFloat(data.branchSplit),
      headOfficeSplit: parseFloat(data.headOfficeSplit),
      volumeThreshold: data.volumeThreshold ? parseInt(data.volumeThreshold) : undefined,
      bonusRate: data.bonusRate ? parseFloat(data.bonusRate) : undefined,
      tiers: data.commissionStructure === "tiered" ? tiers.map(tier => ({
        ...tier,
        minStudents: parseInt(tier.minStudents),
        maxStudents: parseInt(tier.maxStudents),
        commissionRate: parseFloat(tier.commissionRate),
        branchSplit: parseFloat(tier.branchSplit),
        headOfficeSplit: parseFloat(tier.headOfficeSplit),
      })) : [],
    };

    updateCommissionMutation.mutate(commissionData);
  };

  const watchedStructure = form.watch("commissionStructure");

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Adjust Commission Structure
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* University Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">University & Structure Type</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                    name="commissionStructure"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Commission Structure</FormLabel>
                        <Select onValueChange={(value) => {
                          field.onChange(value);
                          setActiveTab(value);
                        }} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select structure type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="fixed">Fixed Rate</SelectItem>
                            <SelectItem value="volume_based">Volume-Based Bonus</SelectItem>
                            <SelectItem value="tiered">Tiered Commission</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Commission Structure Tabs */}
            <Tabs value={watchedStructure} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="fixed" className="flex items-center gap-2">
                  <Calculator className="h-4 w-4" />
                  Fixed Rate
                </TabsTrigger>
                <TabsTrigger value="volume_based" className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Volume-Based
                </TabsTrigger>
                <TabsTrigger value="tiered" className="flex items-center gap-2">
                  <Layers className="h-4 w-4" />
                  Tiered
                </TabsTrigger>
              </TabsList>

              {/* Fixed Rate Tab */}
              <TabsContent value="fixed">
                <Card>
                  <CardHeader>
                    <CardTitle>Fixed Commission Rate</CardTitle>
                    <p className="text-sm text-gray-600">Set a single commission rate for all students</p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <FormField
                        control={form.control}
                        name="baseRate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Commission Rate (%)</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Input 
                                  type="number" 
                                  step="0.01" 
                                  placeholder="10.00" 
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

                      <FormField
                        control={form.control}
                        name="branchSplit"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Branch Share (%)</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Input 
                                  type="number" 
                                  step="0.01" 
                                  placeholder="75.00" 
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

                      <FormField
                        control={form.control}
                        name="headOfficeSplit"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Head Office Share (%)</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Input 
                                  type="number" 
                                  step="0.01" 
                                  placeholder="25.00" 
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
                    </div>

                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h4 className="font-medium text-blue-900 mb-2">Example Calculation</h4>
                      <div className="text-sm text-blue-800">
                        <p>Student Fee: £5,000 | Commission: {form.watch("baseRate")}% = £{((5000 * parseFloat(form.watch("baseRate") || "0")) / 100).toFixed(2)}</p>
                        <p>Branch Share: {form.watch("branchSplit")}% = £{((5000 * parseFloat(form.watch("baseRate") || "0") * parseFloat(form.watch("branchSplit") || "0")) / 10000).toFixed(2)}</p>
                        <p>Head Office: {form.watch("headOfficeSplit")}% = £{((5000 * parseFloat(form.watch("baseRate") || "0") * parseFloat(form.watch("headOfficeSplit") || "0")) / 10000).toFixed(2)}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Volume-Based Tab */}
              <TabsContent value="volume_based">
                <Card>
                  <CardHeader>
                    <CardTitle>Volume-Based Commission</CardTitle>
                    <p className="text-sm text-gray-600">Base rate with bonus for high volume</p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="baseRate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Base Rate (%)</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Input 
                                  type="number" 
                                  step="0.01" 
                                  placeholder="10.00" 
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

                      <FormField
                        control={form.control}
                        name="volumeThreshold"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Volume Threshold (Students)</FormLabel>
                            <FormControl>
                              <Input 
                                type="number" 
                                placeholder="10" 
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="bonusRate"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Bonus Rate (%)</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Input 
                                  type="number" 
                                  step="0.01" 
                                  placeholder="5.00" 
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
                    </div>

                    <Separator />

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="branchSplit"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Branch Share (%)</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Input 
                                  type="number" 
                                  step="0.01" 
                                  placeholder="75.00" 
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

                      <FormField
                        control={form.control}
                        name="headOfficeSplit"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Head Office Share (%)</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Input 
                                  type="number" 
                                  step="0.01" 
                                  placeholder="25.00" 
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
                    </div>

                    <div className="bg-green-50 p-4 rounded-lg">
                      <h4 className="font-medium text-green-900 mb-2">Volume Bonus Logic</h4>
                      <div className="text-sm text-green-800">
                        <p>Below {form.watch("volumeThreshold")} students: {form.watch("baseRate")}% commission</p>
                        <p>Above {form.watch("volumeThreshold")} students: {form.watch("baseRate")}% + {form.watch("bonusRate")}% bonus</p>
                        <p>Note: Bonus goes 100% to Head Office</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* Tiered Tab */}
              <TabsContent value="tiered">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      Tiered Commission Structure
                      <Button type="button" onClick={addTier} size="sm">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Tier
                      </Button>
                    </CardTitle>
                    <p className="text-sm text-gray-600">Different rates based on student count ranges</p>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {tiers.length === 0 ? (
                      <div className="text-center py-8 text-gray-500">
                        <Layers className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                        <p>No tiers defined. Click "Add Tier" to create commission tiers.</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {tiers.map((tier, index) => (
                          <Card key={index} className="border-l-4 border-l-blue-500">
                            <CardHeader className="pb-3">
                              <div className="flex items-center justify-between">
                                <Badge variant="secondary">Tier {index + 1}</Badge>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => removeTier(index)}
                                  className="text-red-600 hover:text-red-800"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Min Students
                                  </label>
                                  <Input
                                    type="number"
                                    placeholder="1"
                                    value={tier.minStudents}
                                    onChange={(e) => updateTier(index, "minStudents", e.target.value)}
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Max Students
                                  </label>
                                  <Input
                                    type="number"
                                    placeholder="10"
                                    value={tier.maxStudents}
                                    onChange={(e) => updateTier(index, "maxStudents", e.target.value)}
                                  />
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Rate (%)
                                  </label>
                                  <div className="relative">
                                    <Input
                                      type="number"
                                      step="0.01"
                                      placeholder="10.00"
                                      className="pr-8"
                                      value={tier.commissionRate}
                                      onChange={(e) => updateTier(index, "commissionRate", e.target.value)}
                                    />
                                    <span className="absolute right-3 top-2.5 text-gray-500">%</span>
                                  </div>
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Branch (%)
                                  </label>
                                  <div className="relative">
                                    <Input
                                      type="number"
                                      step="0.01"
                                      placeholder="75.00"
                                      className="pr-8"
                                      value={tier.branchSplit}
                                      onChange={(e) => updateTier(index, "branchSplit", e.target.value)}
                                    />
                                    <span className="absolute right-3 top-2.5 text-gray-500">%</span>
                                  </div>
                                </div>
                                <div>
                                  <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Head Office (%)
                                  </label>
                                  <div className="relative">
                                    <Input
                                      type="number"
                                      step="0.01"
                                      placeholder="25.00"
                                      className="pr-8"
                                      value={tier.headOfficeSplit}
                                      onChange={(e) => updateTier(index, "headOfficeSplit", e.target.value)}
                                    />
                                    <span className="absolute right-3 top-2.5 text-gray-500">%</span>
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-3 pt-6 border-t">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={updateCommissionMutation.isPending}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {updateCommissionMutation.isPending ? "Updating..." : "Update Commission Structure"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}