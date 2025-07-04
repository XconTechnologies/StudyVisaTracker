import React from "react";
import Sidebar from "./sidebar";
import Header from "./header";

interface MainLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  showPaymentButton?: boolean;
}

export default function MainLayout({ 
  children, 
  title = "Dunya Consultants", 
  subtitle = "Study Visa Accounting & Commission Management System",
  showPaymentButton = true 
}: MainLayoutProps) {
  return (
    <div className="min-h-screen flex bg-gray-50">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <Header 
          title={title} 
          subtitle={subtitle}
          showPaymentButton={showPaymentButton}
        />
        
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}