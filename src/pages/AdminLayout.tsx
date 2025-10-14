import { Outlet } from "react-router-dom";
import AdminSidebar from "@/components/admin/Sidebar";

const AdminLayout = () => {
  return (
    <div className="flex min-h-screen bg-muted/40">
      <AdminSidebar />
      <main className="flex-1 p-4 sm:p-6 md:p-8">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;