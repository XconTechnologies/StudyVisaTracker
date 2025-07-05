import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import MainLayout from "@/components/layout/main-layout";
import Dashboard from "@/pages/dashboard";
import Invoices from "@/pages/invoices";
import CommissionPayments from "@/pages/commission-payments";
import CommissionLifecycle from "@/pages/commission-lifecycle";
import CommissionCalculator from "@/pages/commission-calculator";
import CommissionProcessing from "@/pages/commission-processing";
import Students from "@/pages/students";
import Reports from "@/pages/reports";
import EntityMapping from "@/pages/entity-mapping";
import Ledger from "@/pages/ledger";
import VendorManagement from "@/pages/vendor-management";
import UniversityManagement from "@/pages/university-management";

// New Management Pages
import ManageVendors from "@/pages/manage-vendors";
import ManageUniversities from "@/pages/manage-universities";
import ManageBanks from "@/pages/manage-banks";
import ManageUsers from "@/pages/manage-users";
import InvoiceManagement from "@/pages/invoice-management";
import ReceiptManagement from "@/pages/receipt-management";
import Reminders from "@/pages/reminders";

import NotFound from "@/pages/not-found";

function Router() {
  return (
    <MainLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/invoices" component={Invoices} />
        <Route path="/commission-payments" component={CommissionPayments} />
        <Route path="/commission-lifecycle" component={CommissionLifecycle} />
        <Route path="/commission-calculator" component={CommissionCalculator} />
        <Route path="/commission-processing" component={CommissionProcessing} />
        <Route path="/students" component={Students} />
        <Route path="/entity-mapping" component={EntityMapping} />
        <Route path="/ledger" component={Ledger} />
        <Route path="/reports" component={Reports} />
        <Route path="/vendor-management" component={VendorManagement} />
        <Route path="/university-management" component={UniversityManagement} />
        
        {/* Management Routes */}
        <Route path="/manage-vendors" component={ManageVendors} />
        <Route path="/manage-universities" component={ManageUniversities} />
        <Route path="/manage-banks" component={ManageBanks} />
        <Route path="/manage-users" component={ManageUsers} />
        <Route path="/invoice-management" component={InvoiceManagement} />
        <Route path="/receipt-management" component={ReceiptManagement} />
        <Route path="/reminders" component={Reminders} />

        <Route component={NotFound} />
      </Switch>
    </MainLayout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
