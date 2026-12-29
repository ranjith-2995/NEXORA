
import {
  LayoutDashboard,
  Users,
  CalendarCheck,
  LogOut,
  Settings,
  BriefcaseBusiness,
  MessageSquare,
} from "lucide-react";

import { NavLink, Outlet, useNavigate } from "react-router-dom";
import "./AdminLayout.css";

function AdminLayout() {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("nexoraToken");
    localStorage.removeItem("nexoraUser");
    navigate("/login");
  };

  const navigationLinks = [
    {
      path: "/admin",
      label: "Dashboard",
      icon: LayoutDashboard,
      end: true,
    },
    {
      path: "/admin/reviews",
      label: "Reviews",
      icon: MessageSquare,
    },
    {
      path: "/admin/providers",
      label: "Providers",
      icon: BriefcaseBusiness,
    },
    {
      path: "/admin/customers",
      label: "Customers",
      icon: Users,
    },
    {
      path: "/admin/bookings",
      label: "Bookings",
      icon: CalendarCheck,
    },
    {
      path: "/admin/analytics",
      label: "Analytics",
      icon: LayoutDashboard,
    },
    {
      path: "/admin/settings",
      label: "Settings",
      icon: Settings,
    },
  ];

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <h2 className="admin-logo">
          NEXORA<span>.</span>
        </h2>

        <p className="sidebar-label">MAIN MENU</p>

        <nav className="admin-navigation">
          {navigationLinks.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <button
          type="button"
          className="admin-logout"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          Logout
        </button>
      </aside>

      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}

export default AdminLayout;
