import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { insertUniversitySchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { X } from "lucide-react";

interface UniversityModalProps {
  isOpen: boolean;
  onClose: () => void;
  university?: any;
}



export default function UniversityModal({ isOpen, onClose, university }: UniversityModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm({
    resolver: zodResolver(insertUniversitySchema),
    defaultValues: {
      name: university?.name || "",
      code: "",
      country: "UK",
      city: "",
      portalCategory: university?.portalCategory || "",
      commissionRate: university?.commissionRate || "",
      contactEmail: "",
      contactPhone: "",
      website: "",
      description: university?.description || "",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: any) => {
      if (university?.id) {
        return await apiRequest("PUT", `/api/universities/${university.id}`, data);
      } else {
        return await apiRequest("POST", "/api/universities", data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/universities"] });
      toast({
        title: "Success",
        description: university?.id ? "University updated successfully" : "University added successfully",
      });
      form.reset();
      onClose();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add university",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: any) => {
    setIsLoading(true);
    try {
      await mutation.mutateAsync(data);
    } finally {
      setIsLoading(false);
    }
  };



  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            {university?.id ? "Edit University" : "Add New University"}
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>University Name *</FormLabel>
                  <FormControl>
                    <Input placeholder="University of Oxford" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="portalCategory"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Portal Category</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select portal" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="ADVENTUS">
                        <div className="flex items-center gap-2">
                          <Badge className="bg-green-100 text-green-800">ADVENTUS</Badge>
                        </div>
                      </SelectItem>
                      <SelectItem value="CRIZAC">
                        <div className="flex items-center gap-2">
                          <Badge className="bg-blue-100 text-blue-800">CRIZAC</Badge>
                        </div>
                      </SelectItem>
                      <SelectItem value="DIRECT">
                        <div className="flex items-center gap-2">
                          <Badge className="bg-orange-100 text-orange-800">DIRECT</Badge>
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="commissionRate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Commission Rate (%)</FormLabel>
                  <FormControl>
                    <Input type="number" step="0.01" placeholder="15.00" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="University details, programs offered, etc." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end space-x-3 pt-4">
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading 
                  ? (university?.id ? "Updating..." : "Adding...") 
                  : (university?.id ? "Update University" : "Add University")
                }
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}