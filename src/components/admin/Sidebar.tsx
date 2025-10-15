import { NavLink, useNavigate } from "react-router-dom";
import { Home, Package, MessageSquare, LogOut, ClipboardList } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";

const AdminSidebar = () => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login', { replace: true });
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cn(
      "flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary",
      isActive && "bg-muted text-primary"
    );

  return (
    <aside className="hidden md:flex w-64 border-r bg-background p-4 flex-col">
      <div className="flex items-center gap-2 mb-8">
        <h2 className="text-2xl font-bold">Admin Panel</h2>
      </div>
      <nav className="flex flex-col gap-2 flex-grow">
        <NavLink to="/admin/dashboard" className={navLinkClass}>
          <Home className="h-4 w-4" />
          Dashboard
        </NavLink>
        <NavLink to="/admin/products" className={navLinkClass}>
          <Package className="h-4 w-4" />
          Produk
        </NavLink>
        <NavLink to="/admin/orders" className={navLinkClass}>
          <ClipboardList className="h-4 w-4" />
          Pesanan
        </NavLink>
        <NavLink to="/admin/reviews" className={navLinkClass}>
          <MessageSquare className="h-4 w-4" />
          Review
        </NavLink>
      </nav>
      <div className="mt-auto">
        <Button variant="outline" className="w-full" onClick={handleLogout}>
          <LogOut className="mr-2 h-4 w-4" />
          Logout
        </Button>
      </div>
    </aside>
  );
};

export default AdminSidebar;