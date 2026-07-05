import { useState, useEffect, useContext } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { AuthContext } from "../context/authContext";
import { CartContext } from "../context/cartContext";
import API from "../api/axios";
import {
  ShoppingBag,
  Heart,
  User,
  Search,
  Menu,
  X,
  LogOut,
  Shield,
  Sun,
  Moon,
  Leaf,
  Bell,
} from "lucide-react";

function Navbar() {
  const { user, logout, language, toggleLanguage, t } = useContext(AuthContext);
  const { totalItems, fetchCart } = useContext(CartContext);
  const [searchQuery, setSearchQuery] = useState("");
  const [wishlistCount, setWishlistCount] = useState(0);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Notifications State
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();

  const fetchWishlistCount = async () => {
    if (!user) {
      setWishlistCount(0);
      return;
    }
    try {
      const res = await API.get("/wishlist");
      if (res.data.success && res.data.wishlist) {
        setWishlistCount(res.data.wishlist.products?.length || 0);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const res = await API.get("/notifications");
      if (res.data.success) {
        const notifs = res.data.notifications || [];
        setNotifications(notifs);
        setUnreadCount(notifs.filter((n) => !n.isRead).length);
      }
    } catch (err) {
      console.error("Error fetching notifications:", err);
    }
  };

  useEffect(() => {
    fetchWishlistCount();
    fetchNotifications();

    // Listen for custom wishlist updates
    const handleWishlistUpdate = () => fetchWishlistCount();
    window.addEventListener("wishlistUpdated", handleWishlistUpdate);

    // Poll notifications every 30 seconds
    let interval;
    if (user) {
      interval = setInterval(fetchNotifications, 30000);
    }

    return () => {
      window.removeEventListener("wishlistUpdated", handleWishlistUpdate);
      if (interval) clearInterval(interval);
    };
  }, [user]);

  // Sync dark mode setting
  useEffect(() => {
    const saved = localStorage.getItem("darkMode") === "true";
    setIsDarkMode(saved);
    if (saved) {
      document.body.classList.add("dark-mode");
    } else {
      document.body.classList.remove("dark-mode");
    }
  }, []);

  const toggleDarkMode = () => {
    const nextMode = !isDarkMode;
    setIsDarkMode(nextMode);
    localStorage.setItem("darkMode", nextMode ? "true" : "false");
    if (nextMode) {
      document.body.classList.add("dark-mode");
    } else {
      document.body.classList.remove("dark-mode");
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsMobileMenuOpen(false);
    }
  };

  const handleLogoutClick = () => {
    logout();
    setIsDropdownOpen(false);
    setIsMobileMenuOpen(false);
    navigate("/login");
  };

  const handleMarkRead = async (id) => {
    try {
      const res = await API.put(`/notifications/${id}/read`);
      if (res.data.success) {
        setNotifications((prev) =>
          prev.map((n) => (n._id === id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const res = await API.put("/notifications/read-all");
      if (res.data.success) {
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
        setUnreadCount(0);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <nav className="sticky top-0 z-50 glass shadow-md transition-all duration-300 w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group flex-shrink-0">
            <div className="w-10 h-10 rounded-xl bg-primary text-cream flex items-center justify-center transition-all duration-300 group-hover:rotate-6">
              <Leaf className="w-6 h-6" />
            </div>
            <span className="text-xl font-extrabold tracking-wider font-serif dark:text-cream text-secondary-dark">
              CASTOR<span className="text-accent">GLOW</span>
            </span>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link
              to="/"
              className={`text-sm font-medium tracking-wide transition-colors ${
                location.pathname === "/"
                  ? "text-primary dark:text-accent font-semibold"
                  : "text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-accent"
              }`}
            >
              {t("home")}
            </Link>
            <Link
              to="/products"
              className={`text-sm font-medium tracking-wide transition-colors ${
                location.pathname.startsWith("/products")
                  ? "text-primary dark:text-accent font-semibold"
                  : "text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-accent"
              }`}
            >
              {t("products")}
            </Link>
            <Link
              to="/blog"
              className={`text-sm font-medium tracking-wide transition-colors ${
                location.pathname === "/blog"
                  ? "text-primary dark:text-accent font-semibold"
                  : "text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-accent"
              }`}
            >
              {t("blog")}
            </Link>
            <Link
              to="/register-partner"
              className={`text-sm font-medium tracking-wide transition-colors ${
                location.pathname === "/register-partner"
                  ? "text-primary dark:text-accent font-semibold"
                  : "text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-accent"
              }`}
            >
              {t("partner")}
            </Link>
            <Link
              to="/contact"
              className={`text-sm font-medium tracking-wide transition-colors ${
                location.pathname === "/contact"
                  ? "text-primary dark:text-accent font-semibold"
                  : "text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-accent"
              }`}
            >
              {t("contact")}
            </Link>
          </div>

          {/* Desktop Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex items-center relative max-w-xs w-full mx-4"
          >
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-cream-light dark:bg-dark-card border border-cream-dark dark:border-dark-border text-sm pl-4 pr-10 py-2 rounded-full focus:outline-none focus:border-primary dark:focus:border-accent text-gray-700 dark:text-cream font-sans"
            />
            <button
              type="submit"
              className="absolute right-3 text-gray-400 hover:text-primary dark:hover:text-accent transition-colors"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Icons Action Grid */}
          <div className="hidden md:flex items-center space-x-5">
            {/* Language Switcher */}
            <button
              onClick={toggleLanguage}
              className="px-2.5 py-1 bg-cream-light hover:bg-cream-dark dark:bg-dark-card border border-cream-dark dark:border-dark-border text-[10px] font-bold rounded-full text-secondary-dark dark:text-cream transition-colors cursor-pointer"
            >
              {language === "en" ? "తెలుగు" : "English"}
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-full bg-cream-light dark:bg-dark-card border border-cream-dark dark:border-dark-border text-gray-500 hover:text-primary dark:hover:text-accent transition-colors"
              aria-label="Toggle dark mode"
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Notifications Bell */}
            {user && (
              <div className="relative">
                <button
                  onClick={() => setIsNotifOpen(!isNotifOpen)}
                  className="relative p-2 rounded-full bg-cream-light dark:bg-dark-card border border-cream-dark dark:border-dark-border text-gray-500 hover:text-primary dark:hover:text-accent transition-colors focus:outline-none"
                  aria-label="Notifications"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-bounce">
                      {unreadCount}
                    </span>
                  )}
                </button>

                {isNotifOpen && (
                  <div className="absolute right-0 mt-2.5 w-80 bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border rounded-2xl shadow-xl py-2 z-50 animate-in fade-in duration-150">
                    <div className="px-4 py-2 border-b border-cream-dark dark:border-dark-border flex justify-between items-center">
                      <p className="text-sm font-bold text-secondary-dark dark:text-cream">Notifications</p>
                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          className="text-[10px] text-primary hover:underline font-bold"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-[250px] overflow-y-auto divide-y divide-cream-dark/30 dark:divide-dark-border/25">
                      {notifications.length === 0 ? (
                        <p className="text-xs text-gray-400 text-center py-6">No notifications found.</p>
                      ) : (
                        notifications.map((notif) => (
                          <div
                            key={notif._id}
                            onClick={() => handleMarkRead(notif._id)}
                            className={`p-3 text-xs cursor-pointer hover:bg-cream-light/40 dark:hover:bg-dark-border/30 transition-all ${
                              !notif.isRead ? "bg-cream-light/20 font-semibold" : ""
                            }`}
                          >
                            <p className="font-bold text-secondary-dark dark:text-cream leading-tight">{notif.title}</p>
                            <p className="text-gray-550 dark:text-gray-400 mt-0.5 leading-normal">{notif.message}</p>
                            <p className="text-[9px] text-gray-400 mt-1 font-mono">
                              {new Date(notif.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Wishlist Link */}
            <Link
              to="/wishlist"
              className="relative p-2 rounded-full bg-cream-light dark:bg-dark-card border border-cream-dark dark:border-dark-border text-gray-500 hover:text-primary dark:hover:text-accent transition-colors"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-accent text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart Link */}
            <Link
              to="/cart"
              className="relative p-2 rounded-full bg-cream-light dark:bg-dark-card border border-cream-dark dark:border-dark-border text-gray-500 hover:text-primary dark:hover:text-accent transition-colors"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>

            {/* User Dropdown */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="flex items-center gap-1.5 p-2 rounded-full bg-cream-light dark:bg-dark-card border border-cream-dark dark:border-dark-border text-gray-600 dark:text-cream hover:border-primary dark:hover:border-accent transition-colors focus:outline-none"
                >
                  {user.profilePicture ? (
                    <img
                      src={user.profilePicture.startsWith("http") ? user.profilePicture : `${API.defaults.baseURL.replace("/api", "")}${user.profilePicture}`}
                      alt=""
                      className="w-5 h-5 rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-5 h-5" />
                  )}
                  <span className="text-xs font-semibold max-w-[80px] truncate">
                    {user.name.split(" ")[0]}
                  </span>
                </button>

                {isDropdownOpen && (
                  <div className="absolute right-0 mt-2.5 w-52 bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border rounded-2xl shadow-xl py-2 z-50 animate-in fade-in duration-150">
                    <div className="px-4 py-2 border-b border-cream-dark dark:border-dark-border">
                      <p className="text-xs text-gray-400">Signed in as</p>
                      <p className="text-sm font-semibold truncate dark:text-cream text-secondary-dark">
                        {user.name}
                      </p>
                    </div>

                    {user.role === "admin" && (
                      <Link
                        to="/admin/dashboard"
                        onClick={() => setIsDropdownOpen(false)}
                        className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-600 dark:text-gray-300 hover:bg-cream-dark/30 dark:hover:bg-dark-border hover:text-primary dark:hover:text-accent font-medium"
                      >
                        <Shield className="w-4 h-4" /> Admin Console
                      </Link>
                    )}

                    <Link
                      to="/profile"
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-600 dark:text-gray-300 hover:bg-cream-dark/30 dark:hover:bg-dark-border hover:text-primary dark:hover:text-accent font-medium"
                    >
                      <User className="w-4 h-4" /> My Profile
                    </Link>

                    <Link
                      to="/orders"
                      onClick={() => setIsDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-gray-600 dark:text-gray-300 hover:bg-cream-dark/30 dark:hover:bg-dark-border hover:text-primary dark:hover:text-accent font-medium"
                    >
                      <ShoppingBag className="w-4 h-4" /> Order History
                    </Link>

                    <button
                      onClick={handleLogoutClick}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/10 font-medium text-left border-t border-cream-dark/50 dark:border-dark-border/50"
                    >
                      <LogOut className="w-4 h-4" /> Log Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="px-5 py-2.5 text-sm font-semibold text-cream bg-primary hover:bg-primary-dark dark:bg-accent dark:hover:bg-accent-hover rounded-full shadow-md hover:shadow-lg transition-all"
              >
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-3">
            {/* Mobile Notifications Bell */}
            {user && (
              <div className="relative">
                <button
                  onClick={() => setIsNotifOpen(!isNotifOpen)}
                  className="p-2 rounded-full bg-cream-light dark:bg-dark-card border border-cream-dark dark:border-dark-border text-gray-500 hover:text-primary dark:hover:text-accent transition-colors"
                >
                  <Bell className="w-4.5 h-4.5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-red-500 text-white text-[8px] font-bold rounded-full flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>
                
                {isNotifOpen && (
                  <div className="absolute right-0 mt-2.5 w-72 bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border rounded-2xl shadow-xl py-2 z-50 animate-in fade-in duration-150">
                    <div className="px-4 py-2 border-b border-cream-dark dark:border-dark-border flex justify-between items-center">
                      <p className="text-xs font-bold text-secondary-dark dark:text-cream">Notifications</p>
                      {unreadCount > 0 && (
                        <button
                          onClick={handleMarkAllRead}
                          className="text-[9px] text-primary hover:underline font-bold"
                        >
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="max-h-[200px] overflow-y-auto divide-y divide-cream-dark/30 dark:divide-dark-border/25">
                      {notifications.length === 0 ? (
                        <p className="text-[10px] text-gray-400 text-center py-4">No notifications.</p>
                      ) : (
                        notifications.map((notif) => (
                          <div
                            key={notif._id}
                            onClick={() => {
                              handleMarkRead(notif._id);
                              setIsNotifOpen(false);
                            }}
                            className={`p-2.5 text-[10px] hover:bg-cream-light/40 dark:hover:bg-dark-border/30 transition-all ${
                              !notif.isRead ? "bg-cream-light/20 font-semibold" : ""
                            }`}
                          >
                            <p className="font-bold text-secondary-dark dark:text-cream">{notif.title}</p>
                            <p className="text-gray-500 dark:text-gray-400 leading-tight mt-0.5">{notif.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Dark Mode Toggle for Mobile */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-full bg-cream-light dark:bg-dark-card border border-cream-dark dark:border-dark-border text-gray-500 hover:text-primary dark:hover:text-accent transition-colors"
            >
              {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Mobile Hamburger menu */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-xl text-gray-500 dark:text-cream-dark hover:bg-cream-dark/30 dark:hover:bg-dark-card transition-colors"
              aria-label="Open main menu"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden glass border-t border-cream-dark/60 dark:border-dark-border/60 py-4 px-4 space-y-4 animate-in slide-in-from-top duration-200">
          <form onSubmit={handleSearchSubmit} className="relative w-full">
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-cream-light dark:bg-dark-card border border-cream-dark dark:border-dark-border text-sm pl-4 pr-10 py-2.5 rounded-2xl focus:outline-none focus:border-primary dark:focus:border-accent text-gray-700 dark:text-cream"
            />
            <button
              type="submit"
              className="absolute right-3 top-3 text-gray-400 hover:text-primary"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          <div className="flex flex-col space-y-2">
            {/* Language Switcher for Mobile */}
            <button
              onClick={() => {
                toggleLanguage();
                setIsMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 rounded-xl text-sm font-semibold text-primary dark:text-accent hover:bg-cream-dark/30 dark:hover:bg-dark-card"
            >
              Language: {language === "en" ? "తెలుగు" : "English"}
            </button>

            <Link
              to="/"
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-3 py-2 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-cream-dark/30 dark:hover:bg-dark-card"
            >
              {t("home")}
            </Link>
            <Link
              to="/products"
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-3 py-2 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-cream-dark/30 dark:hover:bg-dark-card"
            >
              {t("products")}
            </Link>
            <Link
              to="/blog"
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-3 py-2 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-cream-dark/30 dark:hover:bg-dark-card"
            >
              {t("blog")}
            </Link>
            <Link
              to="/register-partner"
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-3 py-2 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-cream-dark/30 dark:hover:bg-dark-card"
            >
              {t("partner")}
            </Link>
            <Link
              to="/contact"
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-3 py-2 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-cream-dark/30 dark:hover:bg-dark-card"
            >
              {t("contact")}
            </Link>
            <Link
              to="/faq"
              onClick={() => setIsMobileMenuOpen(false)}
              className="px-3 py-2 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-cream-dark/30 dark:hover:bg-dark-card"
            >
              FAQ
            </Link>
            <Link
              to="/wishlist"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-cream-dark/30 dark:hover:bg-dark-card"
            >
              <span>My Wishlist</span>
              {wishlistCount > 0 && (
                <span className="px-2 py-0.5 bg-accent text-white text-[10px] font-bold rounded-full">
                  {wishlistCount}
                </span>
              )}
            </Link>
            <Link
              to="/cart"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-cream-dark/30 dark:hover:bg-dark-card"
            >
              <span>My Cart</span>
              {totalItems > 0 && (
                <span className="px-2 py-0.5 bg-primary text-white text-[10px] font-bold rounded-full">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>

          <div className="pt-4 border-t border-cream-dark/60 dark:border-dark-border/60">
            {user ? (
              <div className="space-y-2">
                <div className="px-3 py-1">
                  <p className="text-xs text-gray-400">Signed in as</p>
                  <p className="text-sm font-bold dark:text-cream text-secondary-dark">{user.name}</p>
                </div>
                {user.role === "admin" && (
                  <Link
                    to="/admin/dashboard"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-cream-dark/30 dark:hover:bg-dark-card"
                  >
                    <Shield className="w-4 h-4" /> Admin Console
                  </Link>
                )}
                <Link
                  to="/profile"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-cream-dark/30 dark:hover:bg-dark-card"
                >
                  <User className="w-4 h-4" /> My Profile
                </Link>
                <Link
                  to="/orders"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-cream-dark/30 dark:hover:bg-dark-card"
                >
                  <ShoppingBag className="w-4 h-4" /> Order History
                </Link>
                <button
                  onClick={handleLogoutClick}
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950/10 text-left"
                >
                  <LogOut className="w-4.5 h-4.5" /> Log Out
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block text-center w-full py-3 bg-primary hover:bg-primary-dark text-cream text-sm font-bold rounded-2xl shadow-sm"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;