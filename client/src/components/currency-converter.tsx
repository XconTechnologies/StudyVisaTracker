import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, RefreshCw } from 'lucide-react';

export default function CurrencyConverter() {
  const [amount, setAmount] = useState('');
  const [fromCurrency, setFromCurrency] = useState<'GBP' | 'PKR'>('GBP');
  const [toCurrency, setToCurrency] = useState<'GBP' | 'PKR'>('PKR');
  const [convertedAmount, setConvertedAmount] = useState('');

  const { data: currentExchangeRate } = useQuery({
    queryKey: ['/api/exchange-rates/current'],
    queryFn: async () => {
      const response = await fetch('/api/exchange-rates/current?from=GBP&to=PKR');
      if (!response.ok) throw new Error('Failed to fetch current rate');
      return response.json();
    },
  });

  const convertCurrency = () => {
    if (!amount || !currentExchangeRate) {
      setConvertedAmount('');
      return;
    }

    const rate = parseFloat(currentExchangeRate.rate);
    const inputAmount = parseFloat(amount);

    if (isNaN(inputAmount) || isNaN(rate)) {
      setConvertedAmount('');
      return;
    }

    let result: number;
    if (fromCurrency === 'GBP' && toCurrency === 'PKR') {
      result = inputAmount * rate;
    } else if (fromCurrency === 'PKR' && toCurrency === 'GBP') {
      result = inputAmount / rate;
    } else {
      // Same currency
      result = inputAmount;
    }

    setConvertedAmount(result.toFixed(2));
  };

  const swapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    setAmount(convertedAmount);
    setConvertedAmount(amount);
  };

  const clearAll = () => {
    setAmount('');
    setConvertedAmount('');
  };

  useEffect(() => {
    convertCurrency();
  }, [amount, fromCurrency, toCurrency, currentExchangeRate]);

  const formatCurrency = (value: string, currency: 'GBP' | 'PKR') => {
    if (!value) return '';
    const num = parseFloat(value);
    if (isNaN(num)) return value;
    
    if (currency === 'GBP') {
      return `£${num.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    } else {
      return `₨${num.toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Currency Converter</span>
          <div className="text-xs text-gray-500">
            Rate: 1 GBP = ₨{currentExchangeRate?.rate ? parseFloat(currentExchangeRate.rate).toFixed(2) : '0.00'}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* From Currency */}
        <div className="space-y-2">
          <Label htmlFor="fromAmount">From ({fromCurrency})</Label>
          <div className="flex items-center space-x-2">
            <div className="flex-1">
              <Input
                id="fromAmount"
                type="number"
                placeholder="Enter amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="text-right"
              />
            </div>
            <div className="text-sm font-medium text-gray-600 min-w-[60px]">
              {fromCurrency}
            </div>
          </div>
          {amount && (
            <div className="text-xs text-gray-500 text-right">
              {formatCurrency(amount, fromCurrency)}
            </div>
          )}
        </div>

        {/* Swap Button */}
        <div className="flex justify-center">
          <Button
            variant="outline"
            size="sm"
            onClick={swapCurrencies}
            className="rounded-full p-2"
          >
            <ArrowUpDown className="h-4 w-4" />
          </Button>
        </div>

        {/* To Currency */}
        <div className="space-y-2">
          <Label htmlFor="toAmount">To ({toCurrency})</Label>
          <div className="flex items-center space-x-2">
            <div className="flex-1">
              <Input
                id="toAmount"
                type="text"
                value={convertedAmount}
                readOnly
                className="text-right bg-gray-50 font-medium"
                placeholder="Converted amount"
              />
            </div>
            <div className="text-sm font-medium text-gray-600 min-w-[60px]">
              {toCurrency}
            </div>
          </div>
          {convertedAmount && (
            <div className="text-xs text-gray-500 text-right">
              {formatCurrency(convertedAmount, toCurrency)}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={clearAll}
            className="flex-1"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Clear
          </Button>
        </div>

        {/* Quick Conversion Buttons */}
        <div className="border-t pt-4">
          <Label className="text-xs text-gray-500 mb-2 block">Quick Convert</Label>
          <div className="grid grid-cols-3 gap-2">
            {[100, 500, 1000].map((quickAmount) => (
              <Button
                key={quickAmount}
                variant="outline"
                size="sm"
                onClick={() => setAmount(quickAmount.toString())}
                className="text-xs"
              >
                {fromCurrency === 'GBP' ? '£' : '₨'}{quickAmount}
              </Button>
            ))}
          </div>
        </div>

        {/* Exchange Rate Info */}
        {currentExchangeRate && (
          <div className="text-xs text-gray-500 text-center pt-2 border-t">
            Last updated: {new Date(currentExchangeRate.createdAt).toLocaleString()}
          </div>
        )}
      </CardContent>
    </Card>
  );
}