import { useState, useEffect, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/authContext";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SkeletonLoader from "../components/SkeletonLoader";
import { toast } from "react-toastify";
import { Send, MessageSquare, Clipboard, Mail, User as UserIcon, HelpCircle, Clock, ShieldAlert } from "lucide-react";

function Contact() {
  const { user, loading: authLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  // State
  const [products, setProducts] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form State - Authenticated
  const [selectedProduct, setSelectedProduct] = useState("");
  const [complaintMessage, setComplaintMessage] = useState("");
  
  // Form State - Guest Inquiries
  const [guestName, setGuestName] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestSubject, setGuestSubject] = useState("");
  const [guestMessage, setGuestMessage] = useState("");

  const [submitLoading, setSubmitLoading] = useState(false);

  const fetchData = async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [prodRes, compRes] = await Promise.all([
        API.get("/products"),
        API.get("/complaints/my"),
      ]);

      if (prodRes.data.success) {
        setProducts(prodRes.data.products || []);
      }
      if (compRes.data.success) {
        setComplaints(compRes.data.complaints || []);
      }
    } catch (error) {
      console.error("Error fetching support data:", error);
      toast.error("Could not fetch support details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleSubmitTicket = async (e) => {
    e.preventDefault();
    setSubmitLoading(true);

    try {
      let payload = {};
      if (user) {
        if (!selectedProduct) {
          toast.error("Please select a product related to your ticket!");
          setSubmitLoading(false);
          return;
        }
        if (!complaintMessage.trim()) {
          toast.error("Please explain your inquiry or complaint message.");
          setSubmitLoading(false);
          return;
        }
        payload = {
          productId: selectedProduct,
          complaintMessage: complaintMessage.trim(),
        };
      } else {
        if (!guestName.trim() || !guestEmail.trim() || !guestMessage.trim()) {
          toast.error("Please fill in all required contact details.");
          setSubmitLoading(false);
          return;
        }
        payload = {
          name: guestName.trim(),
          email: guestEmail.trim(),
          subject: guestSubject.trim(),
          complaintMessage: guestMessage.trim(),
        };
      }

      const res = await API.post("/complaints", payload);

      if (res.data.success) {
        toast.success("Message submitted successfully!");
        setComplaintMessage("");
        setSelectedProduct("");
        setGuestName("");
        setGuestEmail("");
        setGuestSubject("");
        setGuestMessage("");
        
        if (user) {
          const compRes = await API.get("/complaints/my");
          if (compRes.data.success) {
            setComplaints(compRes.data.complaints || []);
          }
        }
      }
    } catch (error) {
      console.error("Ticket submission error:", error);
      toast.error(error.response?.data?.message || "Failed to log query.");
    } finally {
      setSubmitLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const base = "px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ";
    if (status === "Resolved") return base + "bg-green-50 text-green-700 dark:bg-green-950/20 dark:text-green-400 border border-green-200 dark:border-green-900/30";
    if (status === "Rejected") return base + "bg-red-50 text-red-700 dark:bg-red-950/20 dark:text-red-400 border border-red-200 dark:border-red-900/30";
    if (status === "In Progress") return base + "bg-blue-50 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400 border border-blue-200 dark:border-blue-900/30";
    return base + "bg-amber-50 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400 border border-amber-200 dark:border-amber-900/30";
  };

  return (
    <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg transition-colors duration-300">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-10">
          <h1 className="text-3xl font-serif font-extrabold text-secondary-dark dark:text-cream">
            Contact Support Desk
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 font-sans">
            File extraction inquiries, shipping questions, or log product feedback. Our laboratory specialists respond within 24 hours.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Lodge Ticket Form */}
          <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 rounded-3xl shadow-sm space-y-6">
            <div className="flex items-center gap-2 pb-3 border-b border-cream-dark/35 dark:border-dark-border/30">
              <MessageSquare className="w-5 h-5 text-accent" />
              <h2 className="text-lg font-serif font-bold text-secondary-dark dark:text-cream">
                Send a Message
              </h2>
            </div>

            {user ? (
              <form onSubmit={handleSubmitTicket} className="space-y-4 font-sans">
                <div className="space-y-1">
                  <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block">
                    Product Reference
                  </label>
                  <select
                    required
                    value={selectedProduct}
                    onChange={(e) => setSelectedProduct(e.target.value)}
                    className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border py-2.5 px-3 text-sm rounded-xl text-gray-700 dark:text-cream focus:outline-none"
                  >
                    <option value="">Select the related product...</option>
                    {products.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block">
                    Explain the Issue
                  </label>
                  <textarea
                    rows={6}
                    required
                    placeholder="Describe delivery damage, skin feedback, or cancellation questions..."
                    value={complaintMessage}
                    onChange={(e) => setComplaintMessage(e.target.value)}
                    className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border text-sm p-3 rounded-2xl focus:outline-none text-gray-700 dark:text-cream placeholder-gray-400 leading-relaxed font-sans"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={submitLoading}
                  className="w-full py-2.5 bg-primary hover:bg-primary-dark text-cream text-sm font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-colors mt-2"
                >
                  <Send className="w-4 h-4" /> Open Support Ticket
                </button>
              </form>
            ) : (
              // Guest contact form
              <form onSubmit={handleSubmitTicket} className="space-y-4 font-sans">
                <div className="space-y-1">
                  <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block">
                    Your Name
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      placeholder="John Doe"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border text-sm pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-primary text-gray-700 dark:text-cream font-sans"
                    />
                    <UserIcon className="w-4.5 h-4.5 absolute left-3.5 top-3.5 text-gray-400" />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block">
                    Email Address
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      placeholder="john@example.com"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border text-sm pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-primary text-gray-700 dark:text-cream font-sans"
                    />
                    <Mail className="w-4.5 h-4.5 absolute left-3.5 top-3.5 text-gray-400" />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block">
                    Subject
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="General Inquiry, wholesale query..."
                      value={guestSubject}
                      onChange={(e) => setGuestSubject(e.target.value)}
                      className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border text-sm pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-primary text-gray-700 dark:text-cream font-sans"
                    />
                    <HelpCircle className="w-4.5 h-4.5 absolute left-3.5 top-3.5 text-gray-400" />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs text-gray-400 font-bold uppercase tracking-wider block">
                    Your Message
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Type your question or wholesale castor inquiry here..."
                    value={guestMessage}
                    onChange={(e) => setGuestMessage(e.target.value)}
                    className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border text-sm p-3 rounded-2xl focus:outline-none text-gray-700 dark:text-cream placeholder-gray-400 leading-relaxed font-sans"
                  ></textarea>
                </div>

                <button
                  type="submit"
                  disabled={submitLoading}
                  className="w-full py-2.5 bg-primary hover:bg-primary-dark text-cream text-sm font-bold rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-colors mt-2"
                >
                  <Send className="w-4 h-4" /> Send Message
                </button>
              </form>
            )}
          </div>

          {/* Ticket History */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 rounded-3xl shadow-sm space-y-6">
              <div className="flex items-center gap-2 pb-3 border-b border-cream-dark/35 dark:border-dark-border/30">
                <Clipboard className="w-5 h-5 text-accent" />
                <h2 className="text-lg font-serif font-bold text-secondary-dark dark:text-cream">
                  My Active Support Tickets
                </h2>
              </div>

              {!user ? (
                <div className="bg-cream-light/40 dark:bg-dark-bg border border-dashed border-cream-dark p-8 rounded-2xl text-center font-sans space-y-2">
                  <ShieldAlert className="w-8 h-8 text-primary mx-auto" />
                  <p className="text-sm font-bold text-secondary-dark dark:text-cream">Guest Mode</p>
                  <p className="text-xs text-gray-400 max-w-sm mx-auto">
                    Sign in to track real-time laboratory response history for registered customer tickets.
                  </p>
                </div>
              ) : loading ? (
                <SkeletonLoader type="list" count={2} />
              ) : complaints.length === 0 ? (
                <p className="text-sm text-gray-400 text-center py-8">
                  No active support tickets opened yet.
                </p>
              ) : (
                <div className="space-y-4">
                  {complaints.map((comp) => (
                    <div
                      key={comp._id}
                      className="border border-cream-dark/60 dark:border-dark-border/60 p-5 rounded-2xl space-y-3 font-sans bg-cream-light/20"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="space-y-0.5">
                          <p className="text-xs text-gray-400 font-mono font-bold">Ticket: #{comp._id}</p>
                          <p className="text-sm font-bold text-secondary-dark dark:text-cream">
                            {comp.product?.name || comp.subject || "General Inquiry"}
                          </p>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className="text-[10px] text-gray-400 font-mono flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {new Date(comp.createdAt).toLocaleDateString()}
                          </span>
                          <span className={getStatusBadge(comp.status)}>{comp.status}</span>
                        </div>
                      </div>
                      <p className="text-sm text-gray-650 dark:text-gray-300 leading-relaxed pt-2 border-t border-cream-dark/35 dark:border-dark-border/20">
                        {comp.complaintMessage}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default Contact;