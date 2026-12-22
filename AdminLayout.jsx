import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  BarChart3,
  Bell,
  ChevronDown,
  ClipboardList,
  Grid2X2,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Users,
  Utensils,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { Avatar, Brand, PageMotion } from "../components/common/UI";
import { useStore } from "../context/Store";
import { formValues } from "../utils/format";
const links = [
  ["Dashboard", "/admin/dashboard", LayoutDashboard],
  ["Riders", "/admin/riders", Users],
  ["Deliveries", "/admin/deliveries", ClipboardList],
  ["Orders", "/admin/orders", ClipboardList],
  ["Food Menu", "/admin/foods", Utensils],
  ["Categories", "/admin/categories", Grid2X2],
  ["Customers", "/admin/customers", Users],
  ["Sales Reports", "/admin/reports", BarChart3],
  ["Settings", "/admin/settings", Settings],
];
export function AdminLayout() {
  const { user, logout, data, workflow } = useStore();
  const [collapsed, setCollapsed] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [popup, setPopup] = useState("");
  const navigate = useNavigate();
  const deliveryUpdates=data.notifications.filter(n=>n.to===user.id);
  const location = useLocation();
  const title =
    links.find(([, path]) => path === location.pathname)?.[0] || "Dashboard";
  const signOut = () => {
    logout();
    navigate("/login");
  };
  useEffect(() => {
    setPopup("");
    setMobile(false);
    window.scrollTo(0, 0);
  }, [location.pathname, location.search]);
  const alerts = data.orders.filter((o) => o.status === "Pending").slice(0, 5);
  return (
    <div className={"admin-shell " + (collapsed ? "collapsed" : "")}>
      <a className="skip-link" href="#admin-content">
        Skip to content
      </a>
      {mobile && (
        <button
          className="side-overlay"
          aria-label="Close sidebar"
          onClick={() => setMobile(false)}
        />
      )}
      <aside className={"admin-side " + (mobile ? "mobile-open" : "")}>
        <div className="side-head">
          <Brand to="/admin" />
          <button
            className="icon-btn desktop-toggle"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? (
              <PanelLeftOpen size={19} />
            ) : (
              <PanelLeftClose size={19} />
            )}
          </button>
          <button
            className="icon-btn mobile-toggle"
            aria-label="Close navigation"
            onClick={() => setMobile(false)}
          >
            <X size={20} />
          </button>
        </div>
        <nav aria-label="Admin navigation">
          {links.map(([label, path, Icon]) => (
            <NavLink title={label} aria-label={label} key={path} end to={path}>
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <button
          className="side-logout"
          aria-label="Logout"
          title="Logout"
          onClick={signOut}
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </aside>
      <div className="admin-main">
        <header className="admin-top">
          <div className="actions">
            <button
              className="icon-btn mobile-toggle"
              aria-label="Open navigation"
              onClick={() => setMobile(true)}
            >
              <Menu size={22} />
            </button>
            <strong>{title}</strong>
          </div>
          <div className="actions admin-top-actions">
            <form
              className="inline-search admin-search"
              onSubmit={(e) => {
                e.preventDefault();
                navigate(
                  "/admin/orders?q=" + encodeURIComponent(formValues(e).q),
                );
              }}
            >
              <input
                name="q"
                type="search"
                aria-label="Search orders from admin toolbar"
                placeholder="Search orders"
              />
              <button className="icon-btn" aria-label="Search orders">
                <Search size={19} />
              </button>
            </form>
            <button
              className="icon-btn notification-toggle"
              aria-label="Notifications"
              aria-expanded={popup === "alerts"}
              onClick={() => setPopup(popup === "alerts" ? "" : "alerts")}
            >
              <Bell size={20} />
              {(alerts.length > 0 || deliveryUpdates.some(n=>!n.read)) && data.settings.notifications && <i />}
            </button>
            <button
              className="profile-toggle"
              aria-label="Admin account menu"
              aria-expanded={popup === "profile"}
              onClick={() => setPopup(popup === "profile" ? "" : "profile")}
            >
              <Avatar user={user} />
              <span className="profile-name">{user.name}</span>
              <ChevronDown size={15} />
            </button>
            <AnimatePresence>
              {popup && (
                <motion.div
                  className="nav-popover"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                >
                  {popup === "alerts" ? (
                    <>
                      <b>Incoming orders</b>
                      {data.settings.notifications&&deliveryUpdates.length>0&&<><b>Delivery updates</b>{deliveryUpdates.slice(0,6).map(n=><Link key={n.id} to={"/admin/deliveries?q="+n.orderId}>{n.body}</Link>)}{deliveryUpdates.some(n=>!n.read)&&<button onClick={()=>workflow({type:'read'})}>Mark delivery updates as read</button>}</>}
                      {!data.settings.notifications ? (
                        <p>Order alerts are paused.</p>
                      ) : alerts.length ? (
                        alerts.map((o) => (
                          <Link key={o.id} to={"/admin/orders?q=" + o.id}>
                            {o.id} · {o.name}
                          </Link>
                        ))
                      ) : (
                        <p>No pending orders.</p>
                      )}
                    </>
                  ) : (
                    <>
                      <b>{user.name}</b>
                      <Link to="/admin/settings">Account Settings</Link>
                      <button onClick={signOut}>Logout</button>
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </header>
        <main className="admin-content" id="admin-content">
          <PageMotion route={location.pathname}>
            <Outlet />
          </PageMotion>
        </main>
      </div>
    </div>
  );
}
