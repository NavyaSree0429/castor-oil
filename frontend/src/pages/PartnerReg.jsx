import { useState, useContext } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { AuthContext } from "../context/authContext";
import API from "../api/axios";
import { toast } from "react-toastify";
import { Sprout, Briefcase, Truck, Check } from "lucide-react";

function PartnerReg() {
  const { user, t, language } = useContext(AuthContext);
  const [activeTab, setActiveTab] = useState("farmer");
  const [loading, setLoading] = useState(false);

  // Form Fields State
  const [formData, setFormData] = useState({
    fullName: "",
    phone: "",
    email: "",
    location: "",
    details: "", // Acreage or Business details
    comments: "",
  });

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.fullName || !formData.phone) {
      toast.error("Name and Phone number are required!");
      return;
    }

    setLoading(true);
    try {
      const subject = activeTab === "farmer" ? "Farmer Partner Registration" : "Dealer / Wholesale Business Inquiry";
      const description = `
        Partner Name: ${formData.fullName}
        Phone: ${formData.phone}
        Email: ${formData.email || "n/a"}
        Location: ${formData.location}
        Acreage/Business Type: ${formData.details}
        Additional Notes: ${formData.comments}
      `.trim();

      // Submit via complaint/ticket system so administrators get the request immediately
      const res = await API.post("/complaints/create", {
        subject,
        description,
      });

      if (res.data.success) {
        toast.success("Application logged successfully! Our team will contact you shortly.");
        setFormData({
          fullName: "",
          phone: "",
          email: "",
          location: "",
          details: "",
          comments: "",
        });
      }
    } catch (err) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to submit registration. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg transition-colors duration-300 font-sans">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        {/* Banner */}
        <div className="bg-primary text-cream rounded-3xl p-8 sm:p-12 shadow-md relative overflow-hidden flex flex-col justify-center mb-12">
          <div className="absolute right-0 top-0 opacity-10 pointer-events-none translate-x-12 translate-y-6">
            <Briefcase className="w-80 h-80" />
          </div>
          <div className="max-w-2xl space-y-4 relative z-10">
            <span className="px-3 py-1 bg-accent text-white text-xs font-bold rounded-full uppercase tracking-wider">
              {language === "en" ? "Partnership Portal" : "భాగస్వామ్య పోర్టల్"}
            </span>
            <h1 className="text-3xl sm:text-4xl font-serif font-extrabold leading-tight">
              {language === "en" ? "Dealer & Farmer Hub" : "డీలర్ & రైతు కేంద్రం"}
            </h1>
            <p className="text-sm text-cream/80 leading-relaxed">
              {language === "en"
                ? "Join CastorGlow as a registered cultivation farmer or wholesale dealer. Get priority organic seed cakes and wholesale tier pricing."
                : "వ్యవసాయ రైతుగా లేదా హోల్‌సేల్ డీలర్‌గా మాతో చేరండి. ప్రాధాన్యత కలిగిన ఎరువులు మరియు హోల్‌సేల్ ధరలను పొందండి."}
            </p>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-12">
          {/* Side Info Cards */}
          <div className="w-full lg:w-1/3 space-y-6">
            <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 rounded-3xl space-y-4">
              <h3 className="font-serif font-bold text-lg text-secondary-dark dark:text-cream flex items-center gap-2">
                <Sprout className="w-5 h-5 text-primary" /> For Growers & Farmers
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Registered farmers receive organic castor seed cake fertilizer at subsidized rates, together with modern sowing guidance for maximum output.
              </p>
              <ul className="text-xs text-gray-650 dark:text-gray-400 space-y-2">
                <li className="flex items-center gap-2 font-semibold">
                  <Check className="w-4 h-4 text-green-500" /> Free GC-MS purity seeds
                </li>
                <li className="flex items-center gap-2 font-semibold">
                  <Check className="w-4 h-4 text-green-500" /> Subsidized seed cake mixes
                </li>
              </ul>
            </div>

            <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 rounded-3xl space-y-4">
              <h3 className="font-serif font-bold text-lg text-secondary-dark dark:text-cream flex items-center gap-2">
                <Truck className="w-5 h-5 text-accent" /> Bulk Wholesalers
              </h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Apply as a retail distributor or merchant. Unlock custom wholesale quotes, tiered shipping charges, and bulk order logistics dispatch tracking.
              </p>
              <ul className="text-xs text-gray-650 dark:text-gray-400 space-y-2">
                <li className="flex items-center gap-2 font-semibold">
                  <Check className="w-4 h-4 text-green-500" /> Custom B2B bulk pricing
                </li>
                <li className="flex items-center gap-2 font-semibold">
                  <Check className="w-4 h-4 text-green-500" /> API tracking & invoicing
                </li>
              </ul>
            </div>
          </div>

          {/* Form Console */}
          <div className="flex-1 bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 sm:p-8 rounded-3xl shadow-sm space-y-6">
            {/* Tabs */}
            <div className="flex border-b border-cream-dark/35">
              <button
                onClick={() => setActiveTab("farmer")}
                className={`flex-1 pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
                  activeTab === "farmer" 
                    ? "border-primary text-primary" 
                    : "border-transparent text-gray-400 hover:text-gray-600"
                }`}
              >
                {language === "en" ? "Farmer Registration" : "రైతు నమోదు"}
              </button>
              <button
                onClick={() => setActiveTab("dealer")}
                className={`flex-1 pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
                  activeTab === "dealer" 
                    ? "border-primary text-primary" 
                    : "border-transparent text-gray-400 hover:text-gray-600"
                }`}
              >
                {language === "en" ? "Wholesale Dealer Registration" : "డీలర్ నమోదు"}
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4 text-xs font-medium">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Navya Sree"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2.5 rounded-lg text-gray-700 dark:text-cream"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Phone Number</label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. 9876543210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2.5 rounded-lg text-gray-700 dark:text-cream"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Email Address (Optional)</label>
                  <input
                    type="email"
                    placeholder="e.g. partner@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2.5 rounded-lg text-gray-700 dark:text-cream"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Village / Business Location</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Hyderabad, Telangana"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2.5 rounded-lg text-gray-700 dark:text-cream"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">
                  {activeTab === "farmer" ? "Total Cultivation Acreage" : "Store/Business details"}
                </label>
                <input
                  type="text"
                  required
                  placeholder={activeTab === "farmer" ? "e.g. 5 Acres of Castor Seed land" : "e.g. Retail Organic Store Chain"}
                  value={formData.details}
                  onChange={(e) => setFormData({ ...formData, details: e.target.value })}
                  className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2.5 rounded-lg text-gray-700 dark:text-cream"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider block">Additional Comments / Special Requests</label>
                <textarea
                  rows={4}
                  placeholder="Tell us about your requirements..."
                  value={formData.comments}
                  onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
                  className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2.5 rounded-lg text-gray-700 dark:text-cream leading-relaxed"
                ></textarea>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-primary hover:bg-primary-dark text-cream font-bold rounded-lg transition-colors cursor-pointer"
              >
                {loading ? "Registering partner..." : "Submit Registration Application"}
              </button>
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default PartnerReg;
