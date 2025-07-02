import { Button } from "@/components/ui/button";
import { Bell, Plus, TrendingUp } from "lucide-react";

interface HeaderProps {
  title: string;
  subtitle?: string;
  onPaymentClick?: () => void;
  showPaymentButton?: boolean;
  onExchangeRateClick?: () => void;
  showExchangeRateButton?: boolean;
}

export default function Header({ 
  title, 
  subtitle, 
  onPaymentClick, 
  showPaymentButton = true,
  onExchangeRateClick,
  showExchangeRateButton = false 
}: HeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          {subtitle && (
            <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
          )}
        </div>
        <div className="flex items-center space-x-4">
          {showExchangeRateButton && onExchangeRateClick && (
            <Button 
              onClick={onExchangeRateClick} 
              variant="outline"
              className="border-primary text-primary hover:bg-primary hover:text-white"
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Exchange Rates
            </Button>
          )}
          {showPaymentButton && onPaymentClick && (
            <Button onClick={onPaymentClick} className="bg-primary hover:bg-primary/90">
              <Plus className="w-4 h-4 mr-2" />
              Payment Received from University
            </Button>
          )}
          <div className="relative">
            <button className="p-2 text-gray-400 hover:text-gray-600 relative transition-colors">
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                3
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
