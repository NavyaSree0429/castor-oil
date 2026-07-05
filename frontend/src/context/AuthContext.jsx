import { useState, useEffect } from "react";
import { AuthContext } from "./authContext";
import API from "../api/axios";

const translations = {
  en: {
    home: "Home",
    products: "Products",
    blog: "Agriculture Blog",
    contact: "Contact Support",
    partner: "Farmer & Dealer Portal",
    adminConsole: "Admin Console",
    dashboard: "Dashboard",
    orders: "Orders",
    cart: "Cart",
    wishlist: "Wishlist",
    profile: "Profile",
    logout: "Log Out",
    login: "Log In",
    register: "Register",
    welcome: "Welcome to CastorGlow",
    tagline: "Premium Organic Cold-Pressed Extracts",
    shopNow: "Shop Now",
    lowStock: "Low Stock Alert",
    loggedTickets: "Logged Support Tickets",
    activeProducts: "Active Store Products",
    totalRevenue: "Total Revenue",
    ordersVolume: "Orders Volume",
    featuredProducts: "Featured Extracts",
    viewAll: "View All",
    addToCart: "Add To Cart",
    buyNow: "Buy Now",
    relatedProducts: "Frequently Bought Together",
    labReport: "Lab Test Report",
    precautions: "Safety Precautions",
    instructions: "Usage Instructions",
    purity: "Purity Level",
    extraction: "Extraction",
    shelfLife: "Shelf Life",
    batch: "Batch Number",
    mfgDate: "Mfg. Date",
    expDate: "Expiry Date",
  },
  te: {
    home: "హోమ్",
    products: "ఉత్పత్తులు",
    blog: "వ్యవసాయ బ్లాగ్",
    contact: "సహాయ కేంద్రం",
    partner: "రైతు & డీలర్ పోర్టల్",
    adminConsole: "అడ్మిన్ కన్సోల్",
    dashboard: "డాష్‌బోర్డ్",
    orders: "ఆర్డర్‌లు",
    cart: "కార్ట్",
    wishlist: "విష్‌లిస్ట్",
    profile: "ప్రొఫైల్",
    logout: "లాగ్ అవుట్",
    login: "లాగిన్",
    register: "నమోదు",
    welcome: "కాస్టర్ గ్లో కి స్వాగతం",
    tagline: "ప్రీమియం ఆర్గానిక్ కోల్డ్-ప్రెస్డ్ సారం",
    shopNow: "ఇప్పుడే కొనండి",
    lowStock: "తక్కువ స్టాక్ అలర్ట్",
    loggedTickets: "నమోదైన మద్దతు టిక్కెట్లు",
    activeProducts: "యాక్టివ్ స్టోర్ ఉత్పత్తులు",
    totalRevenue: "మొత్తం రాబడి",
    ordersVolume: "ఆర్డర్‌ల పరిమాణం",
    featuredProducts: "ప్రత్యేక ఉత్పత్తులు",
    viewAll: "అన్నీ చూడండి",
    addToCart: "కార్ట్‌కు జోడించు",
    buyNow: "ఇప్పుడే కొనండి",
    relatedProducts: "తరచుగా కలిసి కొనుగోలు చేసేవి",
    labReport: "ల్యాబ్ పరీక్ష నివేదిక",
    precautions: "భద్రతా జాగ్రత్తలు",
    instructions: "ఉపయోగం కోసం సూచనలు",
    purity: "శుద్ధత స్థాయి",
    extraction: "సంగ్రహణ విధానం",
    shelfLife: "నిల్వ కాలం",
    batch: "బ్యాచ్ సంఖ్య",
    mfgDate: "తయారీ తేదీ",
    expDate: "గడువు తేదీ",
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState(localStorage.getItem("lang") || "en");

  const toggleLanguage = () => {
    const newLang = language === "en" ? "te" : "en";
    setLanguage(newLang);
    localStorage.setItem("lang", newLang);
  };

  const t = (key) => {
    return translations[language]?.[key] || key;
  };

  const fetchProfile = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const res = await API.get("/auth/profile", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data.success) {
        setUser(res.data.user);
      } else {
        localStorage.removeItem("token");
        setUser(null);
      }
    } catch (error) {
      console.error("Error loading user profile:", error);
      localStorage.removeItem("token");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const login = (token, userData) => {
    localStorage.setItem("token", token);
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        loading,
        login,
        logout,
        language,
        toggleLanguage,
        t,
        refreshProfile: fetchProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
