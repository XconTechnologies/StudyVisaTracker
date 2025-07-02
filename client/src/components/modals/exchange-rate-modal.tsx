import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { queryClient, apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { PlusCircle, TrendingUp, Calendar } from 'lucide-react';

const exchangeRateSchema = z.object({
  fromCurrency: z.string().min(1, 'From currency is required'),
  toCurrency: z.string().min(1, 'To currency is required'),
  rate: z.string().min(1, 'Rate is required').transform(val => val.toString()),
  effectiveDate: z.string().min(1, 'Effective date is required'),
  createdBy: z.number().default(1),
});

type ExchangeRateForm = z.infer<typeof exchangeRateSchema>;

interface ExchangeRateModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ExchangeRateModal({ isOpen, onClose }: ExchangeRateModalProps) {
  const { toast } = useToast();
  const [isCreating, setIsCreating] = useState(false);

  const { data: exchangeRates, isLoading } = useQuery({
    queryKey: ['/api/exchange-rates'],
    enabled: isOpen,
  });

  const { data: currentRate } = useQuery({
    queryKey: ['/api/exchange-rates/current'],
    queryFn: async () => {
      const response = await fetch('/api/exchange-rates/current?from=GBP&to=PKR');
      if (!response.ok) throw new Error('Failed to fetch current rate');
      return response.json();
    },
    enabled: isOpen,
  });

  const form = useForm<ExchangeRateForm>({
    resolver: zodResolver(exchangeRateSchema),
    defaultValues: {
      fromCurrency: 'GBP',
      toCurrency: 'PKR',
      rate: '',
      effectiveDate: new Date().toISOString().split('T')[0],
      createdBy: 1,
    },
  });

  const createExchangeRateMutation = useMutation({
    mutationFn: async (data: ExchangeRateForm) => {
      return await apiRequest('POST', '/api/exchange-rates', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/exchange-rates'] });
      queryClient.invalidateQueries({ queryKey: ['/api/exchange-rates/current'] });
      toast({
        title: 'Success',
        description: 'Exchange rate created successfully',
      });
      form.reset();
      setIsCreating(false);
    },
    onError: (error: any) => {
      console.error('Exchange rate creation error:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to create exchange rate',
        variant: 'destructive',
      });
      setIsCreating(false);
    },
  });

  const onSubmit = (data: ExchangeRateForm) => {
    console.log('Form data being submitted:', data);
    console.log('Form errors:', form.formState.errors);
    setIsCreating(true);
    createExchangeRateMutation.mutate(data);
  };

  const formatCurrency = (amount: string) => {
    return parseFloat(amount).toFixed(4);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Exchange Rate Management
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Current Rate Display */}
          {currentRate && (
            <div className="bg-muted/50 p-4 rounded-lg">
              <h3 className="font-semibold mb-2 flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Current Exchange Rate
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Rate</p>
                  <p className="text-2xl font-bold">
                    1 {currentRate.fromCurrency} = {formatCurrency(currentRate.rate)} {currentRate.toCurrency}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Effective Date</p>
                  <p className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    {format(new Date(currentRate.effectiveDate), 'PPP')}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Add New Rate Form */}
          <div className="border rounded-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Add New Exchange Rate</h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsCreating(!isCreating)}
              >
                <PlusCircle className="h-4 w-4 mr-2" />
                {isCreating ? 'Cancel' : 'Add Rate'}
              </Button>
            </div>

            {isCreating && (
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="fromCurrency">From Currency</Label>
                    <Select 
                      value={form.watch('fromCurrency')} 
                      onValueChange={(value) => {
                        form.setValue('fromCurrency', value);
                        form.trigger('fromCurrency');
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select currency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="GBP">GBP - British Pound</SelectItem>
                        <SelectItem value="USD">USD - US Dollar</SelectItem>
                        <SelectItem value="EUR">EUR - Euro</SelectItem>
                      </SelectContent>
                    </Select>
                    {form.formState.errors.fromCurrency && (
                      <p className="text-sm text-destructive mt-1">
                        {form.formState.errors.fromCurrency.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="toCurrency">To Currency</Label>
                    <Select 
                      value={form.watch('toCurrency')} 
                      onValueChange={(value) => {
                        form.setValue('toCurrency', value);
                        form.trigger('toCurrency');
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select currency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PKR">PKR - Pakistani Rupee</SelectItem>
                        <SelectItem value="USD">USD - US Dollar</SelectItem>
                        <SelectItem value="EUR">EUR - Euro</SelectItem>
                      </SelectContent>
                    </Select>
                    {form.formState.errors.toCurrency && (
                      <p className="text-sm text-destructive mt-1">
                        {form.formState.errors.toCurrency.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="rate">Exchange Rate</Label>
                    <Input
                      id="rate"
                      type="number"
                      step="0.0001"
                      placeholder="e.g., 355.75"
                      {...form.register('rate')}
                    />
                    {form.formState.errors.rate && (
                      <p className="text-sm text-destructive mt-1">
                        {form.formState.errors.rate.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="effectiveDate">Effective Date</Label>
                    <Input
                      id="effectiveDate"
                      type="date"
                      {...form.register('effectiveDate')}
                    />
                    {form.formState.errors.effectiveDate && (
                      <p className="text-sm text-destructive mt-1">
                        {form.formState.errors.effectiveDate.message}
                      </p>
                    )}
                  </div>
                </div>

                <Button 
                  type="submit" 
                  disabled={createExchangeRateMutation.isPending}
                  className="w-full"
                >
                  {createExchangeRateMutation.isPending ? 'Creating...' : 'Create Exchange Rate'}
                </Button>
              </form>
            )}
          </div>

          <Separator />

          {/* Exchange Rate History */}
          <div>
            <h3 className="font-semibold mb-4">Exchange Rate History</h3>
            
            {isLoading ? (
              <div className="text-center py-8">Loading exchange rates...</div>
            ) : (
              <div className="border rounded-lg">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Currency Pair</TableHead>
                      <TableHead>Rate</TableHead>
                      <TableHead>Effective Date</TableHead>
                      <TableHead>Created</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Array.isArray(exchangeRates) && exchangeRates.length > 0 ? (
                      exchangeRates.map((rate: any) => (
                        <TableRow key={rate.id}>
                          <TableCell>
                            <span className="font-medium">
                              {rate.fromCurrency} → {rate.toCurrency}
                            </span>
                          </TableCell>
                          <TableCell>
                            <span className="font-mono">
                              {formatCurrency(rate.rate)}
                            </span>
                          </TableCell>
                          <TableCell>
                            {format(new Date(rate.effectiveDate), 'PPP')}
                          </TableCell>
                          <TableCell>
                            {format(new Date(rate.createdAt), 'PPP')}
                          </TableCell>
                          <TableCell>
                            <Badge variant={rate.isActive ? 'default' : 'secondary'}>
                              {rate.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-8">
                          No exchange rates found
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}