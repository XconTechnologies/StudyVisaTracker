import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Dashboard from "@/pages/dashboard";
import Invoices from "@/pages/invoices";
import CommissionPayments from "@/pages/commission-payments";
import CommissionLifecycle from "@/pages/commission-lifecycle";
import Students from "@/pages/students";
import Reports from "@/pages/reports";
import EntityMapping from "@/pages/entity-mapping";
import Ledger from "@/pages/ledger";
import VendorManagement from "@/pages/vendor-management";
import UniversityManagement from "@/pages/university-management";
import Reminders from "@/pages/reminders";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/invoices" component={Invoices} />
      <Route path="/commission-payments" component={CommissionPayments} />
      <Route path="/commission-lifecycle" component={CommissionLifecycle} />
      <Route path="/students" component={Students} />
      <Route path="/entity-mapping" component={EntityMapping} />
      <Route path="/ledger" component={Ledger} />
      <Route path="/reports" component={Reports} />
      <Route path="/vendor-management" component={VendorManagement} />
      <Route path="/university-management" component={UniversityManagement} />
      <Route path="/reminders" component={Reminders} />
      <Route component={NotFound} />
    </Switch>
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
