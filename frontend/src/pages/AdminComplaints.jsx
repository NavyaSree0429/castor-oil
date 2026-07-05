import { useState, useEffect, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/authContext";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { toast } from "react-toastify";
import { Shield, Eye, Calendar, User, MessageSquare, Clock, Check, X, ArrowLeft, ChevronRight, FileText } from "lucide-react";

function AdminComplaints() {
  const { user, loading: authLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  // Data State
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const res = await API.get("/complaints/all");
      if (res.data.success) {
        setComplaints(res.data.complaints || []);
      }
    } catch (error) {
      console.error("Error loading admin complaints:", error);
      toast.error("Failed to load user complaints.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (!user || user.role !== "admin") {
        toast.error("Admin console access denied.");
        navigate("/");
        return;
      }
      fetchComplaints();
    }
  }, [user, authLoading]);

  const handleUpdateStatus = async (complaintId, newStatus) => {
    try {
      const res = await API.put(`/complaints/${complaintId}`, {
        status: newStatus,
      });

      if (res.data.success) {
        toast.success(`Ticket marked as ${newStatus}!`);
        setComplaints((prev) =>
          prev.map((c) => (c._id === complaintId ? { ...c, status: newStatus } : c))
        );
        if (selectedComplaint && selectedComplaint._id === complaintId) {
          setSelectedComplaint((prev) => ({ ...prev, status: newStatus }));
        }
      }
    } catch (error) {
      console.error("Ticket status update failure:", error);
      toast.error("Could not update ticket status.");
    }
  };

  const getStatusBadge = (status) => {
    const base = "px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ";
    if (status === "Resolved") return base + "bg-green-100 text-green-700 dark:bg-green-955/20 dark:text-green-400 border border-green-200 dark:border-green-900/30";
    if (status === "Rejected") return base + "bg-red-100 text-red-700 dark:bg-red-955/20 dark:text-red-400 border border-red-200 dark:border-red-900/30";
    if (status === "In Progress") return base + "bg-blue-100 text-blue-700 dark:bg-blue-955/20 dark:text-blue-400 border border-blue-200 dark:border-blue-900/30";
    return base + "bg-amber-100 text-amber-700 dark:bg-amber-955/20 dark:text-amber-400 border border-amber-200 dark:border-amber-900/30"; // Pending
  };

  const filteredComplaints = complaints.filter((c) => {
    if (statusFilter === "all") return true;
    return c.status === statusFilter;
  });

  if (authLoading || loading) {
    return (
      <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <p className="text-gray-400">Loading complaints and tickets console...</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg transition-colors duration-300">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        {/* Header */}
        <div className="flex items-center gap-2 mb-8">
          <Link
            to="/admin/dashboard"
            className="p-1.5 rounded-full hover:bg-cream-dark/30 dark:hover:bg-dark-border text-gray-400"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-3xl font-serif font-extrabold text-secondary-dark dark:text-cream">
              Logged Support Tickets
            </h1>
            <p className="text-xs text-gray-455">
              Manage client inquiries, complaints, and product feedback queries.
            </p>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {["all", "Pending", "In Progress", "Resolved", "Rejected"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                statusFilter === status
                  ? "bg-primary text-cream shadow-sm"
                  : "bg-white dark:bg-dark-card border border-cream-dark/50 dark:border-dark-border text-gray-500 dark:text-cream-dark hover:bg-cream-light/35"
              }`}
            >
              {status === "all" ? "All Tickets" : status}
            </button>
          ))}
        </div>

        {/* Main Work Area */}
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          {/* Complaints Table */}
          <div className="flex-1 w-full bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 rounded-3xl overflow-hidden shadow-sm p-4 sm:p-6">
            {filteredComplaints.length === 0 ? (
              <p className="text-sm text-gray-450 text-center py-8">No tickets found for this filter.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left font-sans">
                  <thead>
                    <tr className="border-b border-cream-dark/35 dark:border-dark-border/30 text-xs font-bold text-gray-450 uppercase tracking-wider">
                      <th className="pb-3">Sender Details</th>
                      <th className="pb-3">Subject / Inquiry</th>
                      <th className="pb-3">Date Logged</th>
                      <th className="pb-3 text-center">Status</th>
                      <th className="pb-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-dark/35 dark:divide-dark-border/30">
                    {filteredComplaints.map((c) => {
                      const senderName = c.user?.name || c.name || "Guest User";
                      const senderEmail = c.user?.email || c.email || "No email";
                      return (
                        <tr key={c._id} className="text-gray-700 dark:text-cream-dark hover:bg-cream-light/30">
                          <td className="py-4">
                            <div className="font-bold text-secondary dark:text-cream">{senderName}</div>
                            <div className="text-[10px] text-gray-400">{senderEmail}</div>
                          </td>
                          <td className="py-4 max-w-xs">
                            <div className="font-semibold text-secondary-dark dark:text-cream line-clamp-1">
                              {c.subject || "No Subject"}
                            </div>
                            <div className="text-xs text-gray-400 line-clamp-1">{c.complaintMessage}</div>
                          </td>
                          <td className="py-4 text-xs">
                            {new Date(c.createdAt).toLocaleDateString(undefined, {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })}
                          </td>
                          <td className="py-4 text-center">{getStatusBadge(c.status)}</td>
                          <td className="py-4 text-right">
                            <button
                              onClick={() => setSelectedComplaint(c)}
                              className="p-1.5 bg-cream hover:bg-cream-dark dark:bg-dark-bg text-secondary-dark dark:text-cream rounded-lg inline-flex items-center gap-1 text-xs font-semibold"
                            >
                              <Eye className="w-3.5 h-3.5" /> Details
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Details Sidebar / Modal (When ticket is selected) */}
          {selectedComplaint && (
            <div className="w-full lg:w-96 bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-6 rounded-3xl shadow-lg space-y-6">
              <div className="flex justify-between items-center pb-2 border-b border-cream-dark/30">
                <div className="flex items-center gap-2">
                  <FileText className="w-4.5 h-4.5 text-primary" />
                  <h2 className="text-md font-serif font-bold text-secondary-dark dark:text-cream">
                    Ticket details
                  </h2>
                </div>
                <button
                  onClick={() => setSelectedComplaint(null)}
                  className="p-1 rounded-full hover:bg-cream dark:hover:bg-dark-bg text-gray-450"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-4 text-xs font-sans">
                {/* Status Indicator */}
                <div className="flex items-center justify-between">
                  <span className="text-gray-450 uppercase tracking-wider font-bold text-[10px]">Current Status</span>
                  {getStatusBadge(selectedComplaint.status)}
                </div>

                {/* Sender card */}
                <div className="bg-cream-light/40 dark:bg-dark-bg p-3.5 rounded-2xl border border-cream-dark/20 dark:border-dark-border/40">
                  <div className="font-bold text-secondary dark:text-cream mb-1 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-gray-400" />
                    {selectedComplaint.user?.name || selectedComplaint.name || "Guest Client"}
                  </div>
                  <div className="text-gray-400 font-medium mb-1">
                    {selectedComplaint.user?.email || selectedComplaint.email || "No email registered"}
                  </div>
                  <div className="text-[10px] text-gray-400 flex items-center gap-1 mt-2 border-t border-cream-dark/15 dark:border-dark-border/20 pt-1.5">
                    <Clock className="w-3 h-3" /> Logged on{" "}
                    {new Date(selectedComplaint.createdAt).toLocaleString()}
                  </div>
                </div>

                {/* Product Reference */}
                {selectedComplaint.product && (
                  <div>
                    <span className="text-gray-450 uppercase tracking-wider font-bold text-[10px] block mb-1">
                      Related Store Product
                    </span>
                    <Link
                      to={`/products/${selectedComplaint.product._id}`}
                      className="text-primary dark:text-accent font-bold hover:underline"
                    >
                      {selectedComplaint.product.name}
                    </Link>
                  </div>
                )}

                {/* Subject & message text */}
                <div>
                  <span className="text-gray-455 uppercase tracking-wider font-bold text-[10px] block mb-1">Subject</span>
                  <div className="font-bold text-secondary-dark dark:text-cream leading-snug">
                    {selectedComplaint.subject || "No Subject provided"}
                  </div>
                </div>

                <div>
                  <span className="text-gray-455 uppercase tracking-wider font-bold text-[10px] block mb-1">Message Description</span>
                  <div className="bg-cream-light/30 dark:bg-dark-bg/60 p-3 rounded-2xl text-gray-600 dark:text-cream-dark whitespace-pre-wrap leading-relaxed">
                    {selectedComplaint.complaintMessage}
                  </div>
                </div>

                {/* Action status modification */}
                <div className="border-t border-cream-dark/30 pt-4 space-y-2">
                  <span className="text-gray-455 uppercase tracking-wider font-bold text-[10px] block mb-1.5">
                    Update Resolution Status
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleUpdateStatus(selectedComplaint._id, "In Progress")}
                      className="py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-xl text-xs transition-colors dark:bg-blue-955/20 dark:text-blue-400"
                    >
                      Mark in Progress
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(selectedComplaint._id, "Resolved")}
                      className="py-2 bg-green-50 hover:bg-green-100 text-green-700 font-bold rounded-xl text-xs transition-colors dark:bg-green-955/20 dark:text-green-400"
                    >
                      Mark Resolved
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(selectedComplaint._id, "Rejected")}
                      className="py-2 bg-red-50 hover:bg-red-100 text-red-700 font-bold rounded-xl text-xs transition-colors col-span-2 dark:bg-red-955/20 dark:text-red-400"
                    >
                      Reject Ticket
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default AdminComplaints;
