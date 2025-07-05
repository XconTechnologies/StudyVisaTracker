import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { useAuth } from "@/hooks/use-auth";
import { 
  GraduationCap, 
  Home, 
  FileText, 
  CreditCard, 
  Users, 
  TrendingUp, 
  BookOpen,
  Building2,
  Landmark,
  UserCog,
  LogOut,
  Activity,
  Receipt,
  User,
  Calculator,
  Settings
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: Home },
  { name: "Reports & Analytics", href: "/reports", icon: TrendingUp },
  { name: "Entity Mapping", href: "/entity-mapping", icon: Users },
  { name: "Ledger", href: "/ledger", icon: BookOpen },
  { name: "Commission Calculator", href: "/commission-calculator", icon: Calculator },
  { name: "Commission Processing", href: "/commission-processing", icon: Settings },
  { name: "Commission Lifecycle", href: "/commission-lifecycle", icon: Activity },
];

const management = [
  { name: "Manage Students", href: "/students", icon: GraduationCap },
  { name: "Manage Vendors", href: "/manage-vendors", icon: User },
  { name: "Manage Universities", href: "/manage-universities", icon: Building2 },
  { name: "Manage Banks", href: "/manage-banks", icon: Landmark },
  { name: "Manage Users", href: "/manage-users", icon: UserCog },
  { name: "Invoice Management", href: "/invoice-management", icon: FileText },
  { name: "Receipt Management", href: "/receipt-management", icon: Receipt },
];

export default function Sidebar() {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <aside className="w-64 bg-white shadow-sm border-r border-gray-200 flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <GraduationCap className="text-white" size={20} />
          </div>
          <div>
            <h1 className="font-bold text-gray-900">Dunya Consultants</h1>
            <p className="text-sm text-gray-500">Accounting System</p>
          </div>
        </div>
      </div>
      
      <nav className="mt-6 flex-1">
        <div className="px-4 space-y-2">
          {navigation.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.name} href={item.href}>
                <div className={cn(
                  "flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer",
                  isActive 
                    ? "text-primary bg-primary/10" 
                    : "text-gray-700 hover:text-gray-900 hover:bg-gray-100"
                )}>
                  <item.icon className="w-5 h-5 mr-3" />
                  {item.name}
                </div>
              </Link>
            );
          })}
        </div>
        
        <div className="px-4 mt-8">
          <h3 className="px-3 text-xs font-semibold text-gray-500 uppercase tracking-wider">Management</h3>
          <div className="mt-2 space-y-1">
            {management.map((item) => {
              const isActive = location === item.href;
              return (
                <Link key={item.name} href={item.href}>
                  <div className={cn(
                    "flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer",
                    isActive 
                      ? "text-primary bg-primary/10" 
                      : "text-gray-700 hover:text-gray-900 hover:bg-gray-100"
                  )}>
                    <item.icon className="w-5 h-5 mr-3" />
                    {item.name}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
      
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
            <UserCog className="text-gray-600" size={16} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900">{user?.name}</p>
            <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
          </div>
          <button 
            onClick={logout}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}
