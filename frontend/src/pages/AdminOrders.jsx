import { useState, useEffect, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/authContext";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { toast } from "react-toastify";
import { Shield, Eye, Calendar, User, DollarSign, X, Check, ArrowLeft } from "lucide-react";

function AdminOrders() {
  const { user, loading: authLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  // Data State
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Tracking Metadata State
  const [trackingNumber, setTrackingNumber] = useState("");
  const [carrierName, setCarrierName] = useState("");
  const [refundStatus, setRefundStatus] = useState("None");
  const [paymentStatus, setPaymentStatus] = useState("Pending");

  useEffect(() => {
    if (selectedOrder) {
      setTrackingNumber(selectedOrder.trackingNumber || "");
      setCarrierName(selectedOrder.carrierName || "CastorGlow Express");
      setRefundStatus(selectedOrder.refundStatus || "None");
      setPaymentStatus(selectedOrder.paymentStatus || "Pending");
    }
  }, [selectedOrder]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await API.get("/orders/admin/all");
      if (res.data.success) {
        setOrders(res.data.orders || []);
      }
    } catch (error) {
      console.error("Error loading admin orders:", error);
      toast.error("Failed to load store orders.");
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
      fetchOrders();
    }
  }, [user, authLoading]);

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const res = await API.put(`/orders/admin/status/${orderId}`, {
        status: newStatus,
      });

      if (res.data.success) {
        toast.success("Order status updated successfully!");
        setOrders((prev) =>
          prev.map((o) => (o._id === orderId ? { ...o, orderStatus: newStatus } : o))
        );
        if (selectedOrder && selectedOrder._id === orderId) {
          setSelectedOrder((prev) => ({ ...prev, orderStatus: newStatus }));
        }
      }
    } catch (error) {
      console.error("Order status update failure:", error);
      toast.error("Could not update order status.");
    }
  };

  const handleUpdateMetadata = async () => {
    if (!selectedOrder) return;
    try {
      const res = await API.put(`/orders/admin/status/${selectedOrder._id}`, {
        status: selectedOrder.orderStatus,
        trackingNumber,
        carrierName,
        refundStatus,
        paymentStatus,
      });

      if (res.data.success) {
        toast.success("Order logistics & tracking updated!");
        setOrders((prev) =>
          prev.map((o) => (o._id === selectedOrder._id ? { 
            ...o, 
            trackingNumber, 
            carrierName, 
            refundStatus, 
            paymentStatus 
          } : o))
        );
        setSelectedOrder((prev) => ({ 
          ...prev, 
          trackingNumber, 
          carrierName, 
          refundStatus, 
          paymentStatus 
        }));
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to update shipping metadata.");
    }
  };

  const getStatusBadge = (status) => {
    const base = "px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ";
    if (status === "Delivered") return base + "bg-green-100 text-green-700 dark:bg-green-950/20 dark:text-green-400";
    if (status === "Cancelled") return base + "bg-red-100 text-red-700 dark:bg-red-950/20 dark:text-red-400";
    if (status === "Shipped") return base + "bg-blue-100 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400";
    return base + "bg-amber-100 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400"; // Pending / Processing
  };

  if (authLoading || loading) {
    return (
      <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg">
        <Navbar />
        <div className="flex-grow flex items-center justify-center">
          <p className="text-gray-400">Loading order tracker console...</p>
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
              Order Dispatch Log
            </h1>
            <p className="text-xs text-gray-400">Review checkouts, delivery status and shipping parameters</p>
          </div>
        </div>

        {/* List of Orders */}
        <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 rounded-3xl p-6 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-cream-dark dark:border-dark-border text-gray-450 uppercase font-bold tracking-wider">
                  <th className="py-4 px-4">Order ID</th>
                  <th className="py-4 px-4">Customer</th>
                  <th className="py-4 px-4">Placed On</th>
                  <th className="py-4 px-4">Amount</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-light dark:divide-dark-border/40 font-sans font-medium text-secondary-dark dark:text-cream">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-gray-400">
                      No order log entries recorded.
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order._id} className="hover:bg-cream-light/35 dark:hover:bg-dark-border/10 transition-colors">
                      <td className="py-4 px-4 font-mono font-bold">#{order._id.slice(-8).toUpperCase()}</td>
                      <td className="py-4 px-4">
                        <div>
                          <p className="font-bold">{order.user?.name || "Deleted User"}</p>
                          <p className="text-[10px] text-gray-450">{order.user?.email || "n/a"}</p>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-450">{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td className="py-4 px-4 font-bold text-primary dark:text-accent">${order.totalAmount?.toFixed(2)}</td>
                      <td className="py-4 px-4">
                        <span className={getStatusBadge(order.orderStatus)}>{order.orderStatus}</span>
                      </td>
                      <td className="py-4 px-4 text-right">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="px-3.5 py-1.5 bg-cream hover:bg-cream-dark dark:bg-dark-bg border border-cream-dark dark:border-dark-border text-secondary dark:text-cream font-bold rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" /> Details
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Invoice Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-secondary-dark/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl space-y-6 animate-in zoom-in-95 duration-200">
            {/* Close */}
            <button
              onClick={() => setSelectedOrder(null)}
              className="absolute top-4 right-4 p-1 rounded-full hover:bg-cream-dark/30 text-gray-450 hover:text-gray-600 dark:hover:text-cream transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className={getStatusBadge(selectedOrder.orderStatus)}>
                {selectedOrder.orderStatus}
              </span>
              <h3 className="font-serif font-extrabold text-xl text-secondary-dark dark:text-cream pt-2">
                Order details
              </h3>
              <p className="text-xs text-gray-400">Ref: #{selectedOrder._id}</p>
            </div>

            {/* Customer Details block */}
            <div className="bg-cream-light dark:bg-dark-bg p-4 border border-cream-dark/40 dark:border-dark-border/40 rounded-2xl space-y-2 text-xs text-gray-500 font-sans">
              <p className="font-bold text-secondary-dark dark:text-cream text-sm flex items-center gap-1.5 pb-1.5 border-b border-cream-dark/40">
                <User className="w-4 h-4 text-accent" /> Customer Info
              </p>
              <p>Name: <strong className="text-secondary-dark dark:text-cream">{selectedOrder.user?.name || "Deleted User"}</strong></p>
              <p>Email: <strong className="text-secondary-dark dark:text-cream">{selectedOrder.user?.email || "n/a"}</strong></p>
            </div>

            <div className="border-t border-b border-cream-dark/35 dark:border-dark-border/30 py-4 max-h-[180px] overflow-y-auto space-y-3">
              {selectedOrder.products?.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center text-sm font-sans">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg overflow-hidden border bg-cream-light flex-shrink-0">
                      <img
                        src={item.product?.images?.[0] || "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?q=80&w=100&auto=format&fit=crop"}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-bold text-secondary-dark dark:text-cream line-clamp-1 max-w-[180px]">
                        {item.product?.name || "Organic Castor Extract"}
                      </p>
                      <p className="text-[10px] text-gray-400">Quantity: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-semibold text-secondary-dark dark:text-cream">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2.5 text-xs text-gray-500 dark:text-gray-400 font-sans">
              <div className="flex justify-between">
                <span>Placed on</span>
                <span className="font-bold text-secondary-dark dark:text-cream">
                  {new Date(selectedOrder.createdAt).toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Payment method</span>
                <span className="font-bold text-secondary-dark dark:text-cream uppercase">
                  {selectedOrder.paymentMethod}
                </span>
              </div>
              <div className="flex justify-between border-t border-cream-dark/35 pt-3 text-sm">
                <span className="font-bold text-secondary-dark dark:text-cream">Total Amount</span>
                <span className="font-serif font-extrabold text-lg text-primary dark:text-accent">
                  ${selectedOrder.totalAmount?.toFixed(2)}
                </span>
              </div>
            </div>

            {/* Extended logistics/tracking editor */}
            <div className="border-t border-cream-dark/20 pt-4 space-y-3 text-xs">
              <h4 className="font-serif font-bold text-sm text-secondary-dark dark:text-cream">Logistics & Refund Status</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-bold uppercase block">Carrier</label>
                  <input
                    type="text"
                    value={carrierName}
                    onChange={(e) => setCarrierName(e.target.value)}
                    className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2 rounded-lg"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-bold uppercase block">Tracking Number</label>
                  <input
                    type="text"
                    value={trackingNumber}
                    onChange={(e) => setTrackingNumber(e.target.value)}
                    className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-bold uppercase block">Payment Status</label>
                  <select
                    value={paymentStatus}
                    onChange={(e) => setPaymentStatus(e.target.value)}
                    className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2 rounded-lg"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Paid">Paid</option>
                    <option value="Failed">Failed</option>
                    <option value="Refunded">Refunded</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-gray-400 font-bold uppercase block">Refund Status</label>
                  <select
                    value={refundStatus}
                    onChange={(e) => setRefundStatus(e.target.value)}
                    className="w-full bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border p-2 rounded-lg"
                  >
                    <option value="None">None</option>
                    <option value="Requested">Requested</option>
                    <option value="Refunded">Refunded</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-between items-center bg-cream-light/35 dark:bg-dark-bg p-2.5 rounded-lg border border-cream-dark/10">
                <span className="text-gray-400">Est. Delivery Target:</span>
                <span className="font-bold text-secondary dark:text-cream">
                  {selectedOrder.estimatedDeliveryDate ? new Date(selectedOrder.estimatedDeliveryDate).toLocaleDateString() : "n/a"}
                </span>
              </div>

              <button
                type="button"
                onClick={handleUpdateMetadata}
                className="w-full py-2 bg-accent hover:bg-accent-dark text-white font-bold rounded-lg transition-colors cursor-pointer"
              >
                Save Details & Update Tracking
              </button>
            </div>

            {/* Download Invoice PDF */}
            <div className="pt-2 border-t border-cream-dark/20">
              <button
                type="button"
                onClick={() => {
                  toast.info("Downloading Invoice PDF...");
                  API.get(`/orders/invoice/${selectedOrder._id}`, { responseType: "blob" })
                    .then((response) => {
                      const url = window.URL.createObjectURL(new Blob([response.data]));
                      const link = document.createElement("a");
                      link.href = url;
                      link.setAttribute("download", `invoice-${selectedOrder._id.slice(-8)}.pdf`);
                      document.body.appendChild(link);
                      link.click();
                      document.body.removeChild(link);
                    })
                    .catch((err) => toast.error("Could not fetch invoice PDF."));
                }}
                className="w-full py-2 bg-cream hover:bg-cream-dark dark:bg-dark-bg border border-cream-dark dark:border-dark-border text-xs font-bold rounded-lg text-secondary dark:text-cream flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                Download Invoice Receipt (PDF)
              </button>
            </div>

            <div className="flex gap-2 pt-2 border-t border-cream-dark/25">
              <select
                value={selectedOrder.orderStatus}
                onChange={(e) => handleUpdateStatus(selectedOrder._id, e.target.value)}
                className="flex-1 bg-cream-light dark:bg-dark-bg border border-cream-dark dark:border-dark-border text-xs py-2.5 px-3 rounded-xl font-semibold text-gray-700 dark:text-cream focus:outline-none"
              >
                <option value="Pending">Pending</option>
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
              <button
                onClick={() => setSelectedOrder(null)}
                className="px-5 py-2.5 bg-primary text-cream text-xs font-bold rounded-xl"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default AdminOrders;