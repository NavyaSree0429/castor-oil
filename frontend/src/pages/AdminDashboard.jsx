import { useState, useEffect, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/authContext";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { toast } from "react-toastify";
import { Shield, DollarSign, ShoppingBag, FolderKanban, MessageSquare, ArrowRight, Settings, UserX, UserCheck, AlertTriangle, BarChart2 } from "lucide-react";

function AdminDashboard() {
  const { user, loading: authLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  // Metrics state
  const [stats, setStats] = useState({ totalOrders: 0, totalRevenue: 0 });
  const [productsCount, setProductsCount] = useState(0);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [complaintsCount, setComplaintsCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Banner states
  const [activeBanner, setActiveBanner] = useState(localStorage.getItem("activeBanner") || "welcome_promo");
  const [teluguSlider, setTeluguSlider] = useState(localStorage.getItem("teluguSlider") === "true");

  const fetchDashboardData = async () => {
    try {
      const [statsRes, prodRes, compRes, usersRes] = await Promise.all([
        API.get("/orders/admin/dashboard"),
        API.get("/products"),
        API.get("/complaints/all"),
        API.get("/auth/admin/users"),
      ]);

      if (statsRes.data.success) {
        setStats({
          totalOrders: statsRes.data.totalOrders || 0,
          totalRevenue: statsRes.data.totalRevenue || 0,
        });
      }
      if (prodRes.data.success) {
        const prodList = prodRes.data.products || [];
        setProducts(prodList);
        setProductsCount(prodRes.data.count || prodList.length);
      }
      if (compRes.data.success) {
        setComplaintsCount(compRes.data.complaints?.length || 0);
      }
      if (usersRes.data.success) {
        setUsers(usersRes.data.users || []);
      }
    } catch (error) {
      console.error("Error fetching dashboard statistics:", error);
      toast.error("Failed to load dashboard metrics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (!user || user.role !== "admin") {
        toast.error("Access denied. Admin authorization required.");
        navigate("/");
        return;
      }
      fetchDashboardData();
    }
  }, [user, authLoading]);

  const handleToggleBlock = async (userId) => {
    try {
      const res = await API.put(`/auth/admin/users/toggle-block/${userId}`);
      if (res.data.success) {
        toast.success(res.data.message);
        setUsers((prev) =>
          prev.map((u) => (u._id === userId ? { ...u, isBlocked: !u.isBlocked } : u))
        );
      }
    } catch (error) {
      console.error(error);
      toast.error("Could not modify user blocking status.");
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <p className="text-gray-400">Loading console statistics...</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg transition-colors duration-300">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        {/* Title */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-2xl bg-primary text-cream flex items-center justify-center">
            <Shield className="w-5.5 h-5.5" />
          </div>
          <div>
            <h1 className="text-3xl font-serif font-extrabold text-secondary-dark dark:text-cream">
              Admin Console
            </h1>
            <p className="text-xs text-gray-400 mt-0.5">
              Welcome back, master lab administrator.
            </p>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {/* Revenue */}
          <div className="bg-white dark:bg-dark-card border border-cream-dark/60 dark:border-dark-border/60 p-6 rounded-3xl shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                Total Revenue
              </p>
              <p className="font-serif font-extrabold text-2xl text-secondary dark:text-accent">
                ${stats.totalRevenue?.toFixed(2)}
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-green-50 dark:bg-green-950/20 text-green-600 flex items-center justify-center">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>

          {/* Orders */}
          <div className="bg-white dark:bg-dark-card border border-cream-dark/60 dark:border-dark-border/60 p-6 rounded-3xl shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                Orders Volume
              </p>
              <p className="font-serif font-extrabold text-2xl text-secondary dark:text-cream">
                {stats.totalOrders}
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/20 text-blue-600 flex items-center justify-center">
              <ShoppingBag className="w-6 h-6" />
            </div>
          </div>

          {/* Products Count */}
          <div className="bg-white dark:bg-dark-card border border-cream-dark/60 dark:border-dark-border/60 p-6 rounded-3xl shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                Active Products
              </p>
              <p className="font-serif font-extrabold text-2xl text-secondary dark:text-cream">
                {productsCount}
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/20 text-amber-600 flex items-center justify-center">
              <FolderKanban className="w-6 h-6" />
            </div>
          </div>

          {/* Logged Tickets */}
          <Link
            to="/admin/complaints"
            className="bg-white dark:bg-dark-card border border-cream-dark/60 dark:border-dark-border/60 p-6 rounded-3xl shadow-sm flex items-center justify-between hover:border-primary transition-colors duration-250 cursor-pointer"
          >
            <div className="space-y-1">
              <p className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                Logged Tickets
              </p>
              <p className="font-serif font-extrabold text-2xl text-secondary dark:text-cream">
                {complaintsCount}
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-955/20 text-red-655 flex items-center justify-center">
              <MessageSquare className="w-6 h-6" />
            </div>
          </Link>
        </div>

        {/* Administrative Quick Actions */}
        <div className="space-y-6 mb-12">
          <h2 className="text-xl font-serif font-bold text-secondary-dark dark:text-cream">
            Quick Actions Console
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Products Action */}
            <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 rounded-3xl shadow-sm space-y-4 hover:border-primary transition-colors flex flex-col justify-between">
              <div className="space-y-2">
                <h3 className="font-serif font-extrabold text-lg text-secondary-dark dark:text-cream">
                  Extracts & Category CRUD
                </h3>
                <p className="text-xs text-gray-500 leading-relaxed font-sans">
                  Create new castor extracts, modify description/stock sizes, or update the list of public categories.
                </p>
              </div>
              <Link
                to="/admin/products"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-primary dark:text-accent hover:underline pt-4 border-t border-cream-dark/35"
              >
                Go to Products CRUD <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Orders Action */}
            <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 rounded-3xl shadow-sm space-y-4 hover:border-primary transition-colors flex flex-col justify-between">
              <div className="space-y-2">
                <h3 className="font-serif font-extrabold text-lg text-secondary-dark dark:text-cream">
                  Orders & Status Center
                </h3>
                <p className="text-xs text-gray-500 leading-relaxed font-sans">
                  Monitor user invoices, check payment records, and update shipping phases (e.g. Processing, Shipped, Delivered).
                </p>
              </div>
              <Link
                to="/admin/orders"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-primary dark:text-accent hover:underline pt-4 border-t border-cream-dark/35"
              >
                Manage Client Orders <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Support Tickets Action */}
            <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 rounded-3xl shadow-sm space-y-4 hover:border-primary transition-colors flex flex-col justify-between">
              <div className="space-y-2">
                <h3 className="font-serif font-extrabold text-lg text-secondary-dark dark:text-cream">
                  Support Ticket Center
                </h3>
                <p className="text-xs text-gray-500 leading-relaxed font-sans">
                  Manage client complaints, resolve system bugs, view feedback tickets, and change ticket progress status.
                </p>
              </div>
              <Link
                to="/admin/complaints"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-primary dark:text-accent hover:underline pt-4 border-t border-cream-dark/35"
              >
                Go to Ticket Desk <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Analytics SVG Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12 font-sans">
          {/* Monthly sales */}
          <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 rounded-3xl shadow-sm space-y-4">
            <h3 className="text-lg font-serif font-bold text-secondary-dark dark:text-cream flex items-center gap-2">
              <BarChart2 className="w-5 h-5 text-primary" /> Monthly Revenue Analytics ($)
            </h3>
            <div className="h-64 flex items-end justify-between pt-6 border-b border-cream-dark/30 pb-2 relative">
              {/* Grid lines */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[8px] text-gray-405">
                <div className="border-b border-cream-dark/10 w-full pt-1.5">$5,000</div>
                <div className="border-b border-cream-dark/10 w-full pt-1.5">$3,000</div>
                <div className="border-b border-cream-dark/10 w-full pt-1.5">$1,000</div>
                <div>$0</div>
              </div>

              {/* Chart bars */}
              {[
                { m: "Jan", v: 1200, h: "24%" },
                { m: "Feb", v: 2400, h: "48%" },
                { m: "Mar", v: 1800, h: "36%" },
                { m: "Apr", v: 3500, h: "70%" },
                { m: "May", v: 4200, h: "84%" },
                { m: "Jun", v: 5120, h: "98%" },
              ].map((item, idx) => (
                <div key={idx} className="flex flex-col items-center gap-2 w-10 relative group z-10">
                  <div className="absolute -top-8 bg-secondary-dark text-cream text-[9px] font-bold py-1 px-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-md">
                    ${item.v}
                  </div>
                  <div 
                    className="w-full bg-primary/75 group-hover:bg-primary rounded-t-lg transition-all" 
                    style={{ height: item.h }}
                  ></div>
                  <span className="text-[10px] font-bold text-gray-450">{item.m}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Banner Settings */}
          <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 rounded-3xl shadow-sm space-y-4">
            <h3 className="text-lg font-serif font-bold text-secondary-dark dark:text-cream flex items-center gap-2">
              <Settings className="w-5 h-5 text-accent" /> Homepage Banners & Promos
            </h3>
            <p className="text-xs text-gray-400">Configure layout promos and multi-language slideshows dynamically.</p>
            <div className="space-y-3.5 pt-2">
              <div className="flex justify-between items-center bg-cream-light/35 dark:bg-dark-bg p-3.5 rounded-2xl border border-cream-dark/15">
                <div>
                  <h5 className="text-xs font-bold text-secondary-dark dark:text-cream">Welcome Discount Promo Banner</h5>
                  <p className="text-[10px] text-gray-400">Render standard 10% coupon popups for visitors</p>
                </div>
                <button
                  onClick={() => {
                    const newBanner = activeBanner === "welcome_promo" ? "none" : "welcome_promo";
                    setActiveBanner(newBanner);
                    localStorage.setItem("activeBanner", newBanner);
                    toast.success("Welcome Banner status updated!");
                  }}
                  className={`px-3 py-1 text-[10px] font-bold uppercase rounded-lg border transition-all cursor-pointer ${
                    activeBanner === "welcome_promo" 
                      ? "bg-green-50 border-green-200 text-green-700 dark:bg-green-950/20" 
                      : "bg-cream dark:bg-dark-bg border-cream-dark text-gray-400"
                  }`}
                >
                  {activeBanner === "welcome_promo" ? "Active" : "Disabled"}
                </button>
              </div>

              <div className="flex justify-between items-center bg-cream-light/35 dark:bg-dark-bg p-3.5 rounded-2xl border border-cream-dark/15">
                <div>
                  <h5 className="text-xs font-bold text-secondary-dark dark:text-cream">Multi-language Telugu Slider</h5>
                  <p className="text-[10px] text-gray-400">Translate hero texts to Telugu dynamically for localized users</p>
                </div>
                <button
                  onClick={() => {
                    const newSlider = !teluguSlider;
                    setTeluguSlider(newSlider);
                    localStorage.setItem("teluguSlider", newSlider ? "true" : "false");
                    toast.success("Telugu Slider preferences modified!");
                  }}
                  className={`px-3 py-1 text-[10px] font-bold uppercase rounded-lg border transition-all cursor-pointer ${
                    teluguSlider 
                      ? "bg-green-50 border-green-200 text-green-700 dark:bg-green-950/20" 
                      : "bg-cream dark:bg-dark-bg border-cream-dark text-gray-450"
                  }`}
                >
                  {teluguSlider ? "Active" : "Disabled"}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Low Stock Alerts & User Management */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12 font-sans">
          {/* Low Stock List */}
          <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 rounded-3xl shadow-sm space-y-4">
            <h3 className="text-lg font-serif font-bold text-secondary-dark dark:text-cream flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-500 animate-pulse" /> Low Stock Alerts ({"<"} 10 units)
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-cream-dark/20 text-gray-400 font-bold">
                    <th className="py-2.5">Extract Product</th>
                    <th className="py-2.5 text-center">Current Stock</th>
                    <th className="py-2.5 text-right">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-light dark:divide-dark-border/10 font-medium text-secondary-dark dark:text-cream">
                  {products.filter(p => p.stock < 10).length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-gray-400">
                        Excellent! No inventory depletion warnings.
                      </td>
                    </tr>
                  ) : (
                    products.filter(p => p.stock < 10).map((p) => (
                      <tr key={p._id} className="hover:bg-cream-light/20">
                        <td className="py-3 font-semibold line-clamp-1 max-w-[200px]">{p.name}</td>
                        <td className="py-3 text-center">
                          <span className={`px-2 py-0.5 rounded font-bold ${p.stock === 0 ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}`}>
                            {p.stock === 0 ? "OUT OF STOCK" : `${p.stock} units`}
                          </span>
                        </td>
                        <td className="py-3 text-right font-bold">${p.price?.toFixed(2)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* User Block Panel */}
          <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 rounded-3xl shadow-sm space-y-4">
            <h3 className="text-lg font-serif font-bold text-secondary-dark dark:text-cream flex items-center gap-2">
              <Shield className="w-5 h-5 text-accent" /> Registered Users Management
            </h3>
            <div className="overflow-x-auto max-h-60">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-cream-dark/20 text-gray-400 font-bold">
                    <th className="py-2.5">User name</th>
                    <th className="py-2.5">Email</th>
                    <th className="py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-cream-light dark:divide-dark-border/10 font-medium text-secondary-dark dark:text-cream">
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-8 text-center text-gray-400">No users found.</td>
                    </tr>
                  ) : (
                    users.map((u) => (
                      <tr key={u._id} className="hover:bg-cream-light/20">
                        <td className="py-3 font-bold">{u.name} {u.role === "admin" && "(Admin)"}</td>
                        <td className="py-3 text-gray-450">{u.email}</td>
                        <td className="py-3 text-right">
                          {u.role !== "admin" ? (
                            <button
                              onClick={() => handleToggleBlock(u._id)}
                              className={`px-2 py-1 text-[10px] font-bold rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer ${
                                u.isBlocked 
                                  ? "bg-green-55 text-green-750 border border-green-250" 
                                  : "bg-red-55 text-red-750 border border-red-255"
                              }`}
                            >
                              {u.isBlocked ? (
                                <>
                                  <UserCheck className="w-3 h-3" /> Unblock
                                </>
                              ) : (
                                <>
                                  <UserX className="w-3 h-3" /> Block User
                                </>
                              )}
                            </button>
                          ) : (
                            <span className="text-[10px] text-gray-400 italic">System Owner</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default AdminDashboard;