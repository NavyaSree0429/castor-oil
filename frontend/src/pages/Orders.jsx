import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/authContext";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import SkeletonLoader from "../components/SkeletonLoader";
import { toast } from "react-toastify";
import { ShoppingBag, Eye, Calendar, Download, AlertCircle, X, Check, HelpCircle } from "lucide-react";

function Orders() {
  const { user, loading: authLoading } = useContext(AuthContext);
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const fetchOrders = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await API.get("/orders/my-orders");
      if (res.data.success) {
        setOrders(res.data.orders || []);
      }
    } catch (error) {
      console.error("Error loading orders:", error);
      toast.error("Could not fetch order history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/login");
      return;
    }
    fetchOrders();
  }, [user, authLoading, navigate]);

  const handleCancelOrder = async (orderId) => {
    const confirmCancel = window.confirm("Are you sure you want to cancel this order? This will restore inventory stock.");
    if (!confirmCancel) return;

    try {
      const res = await API.put(`/orders/cancel/${orderId}`);
      if (res.data.success) {
        toast.success("Order cancelled successfully.");
        setOrders((prev) =>
          prev.map((o) => (o._id === orderId ? { ...o, orderStatus: "Cancelled" } : o))
        );
        if (selectedOrder && selectedOrder._id === orderId) {
          setSelectedOrder((prev) => ({ ...prev, orderStatus: "Cancelled" }));
        }
      }
    } catch (error) {
      console.error("Order cancellation error:", error);
      toast.error(error.response?.data?.message || "Failed to cancel order.");
    }
  };

  const handleReturnRequest = async (orderId) => {
    const confirmReturn = window.confirm("Are you sure you want to request a return for this order?");
    if (!confirmReturn) return;

    try {
      const res = await API.put(`/orders/return/${orderId}`);
      if (res.data.success) {
        toast.success("Return request submitted successfully.");
        setOrders((prev) =>
          prev.map((o) => (o._id === orderId ? { ...o, orderStatus: "Return Requested" } : o))
        );
        if (selectedOrder && selectedOrder._id === orderId) {
          setSelectedOrder((prev) => ({ ...prev, orderStatus: "Return Requested" }));
        }
      }
    } catch (error) {
      console.error("Return request error:", error);
      toast.error(error.response?.data?.message || "Failed to initiate return request.");
    }
  };

  const handleDownloadInvoice = async (orderId) => {
    try {
      toast.info("Preparing PDF download...");
      const res = await API.get(`/orders/${orderId}/invoice`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `invoice-${orderId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success("Invoice PDF downloaded successfully!");
    } catch (err) {
      console.error("Download invoice error:", err);
      toast.error("Failed to download invoice PDF.");
    }
  };

  const getStatusBadgeClass = (status) => {
    const base = "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ";
    if (status === "Delivered") return base + "bg-green-100 text-green-700 dark:bg-green-950/20 dark:text-green-400";
    if (status === "Cancelled" || status === "Returned") return base + "bg-red-100 text-red-700 dark:bg-red-950/20 dark:text-red-400";
    if (status === "Shipped" || status === "Return Requested") return base + "bg-blue-100 text-blue-700 dark:bg-blue-950/20 dark:text-blue-400";
    return base + "bg-amber-100 text-amber-700 dark:bg-amber-950/20 dark:text-amber-400";
  };

  const renderTrackingTimeline = (status) => {
    const stages = ["Pending", "Processing", "Shipped", "Delivered"];
    const currentIdx = stages.indexOf(status);

    if (currentIdx === -1) {
      // Non-linear status updates (Cancelled, Returned, etc)
      return (
        <div className="bg-red-50 dark:bg-red-950/15 border border-red-200 dark:border-red-900/30 p-4 rounded-2xl text-center text-xs font-bold uppercase tracking-wider text-red-600 font-sans">
          Order Status: {status}
        </div>
      );
    }

    return (
      <div className="py-4 border-b border-cream-dark/30 dark:border-dark-border/20 pb-6 font-sans">
        <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-5">
          Transit Timeline
        </p>
        <div className="flex items-center justify-between relative px-2">
          {stages.map((stage, idx) => {
            const isCompleted = idx <= currentIdx;
            const isCurrent = idx === currentIdx;
            return (
              <div key={stage} className="flex flex-col items-center flex-1 relative z-10">
                <div
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border-2 transition-all ${
                    isCompleted
                      ? "bg-primary border-primary text-cream shadow-sm"
                      : "bg-white dark:bg-dark-card border-cream-dark dark:border-dark-border text-gray-400"
                  }`}
                >
                  {isCompleted ? "✓" : idx + 1}
                </div>
                <span
                  className={`text-[9px] font-bold uppercase tracking-wider mt-2.5 ${
                    isCurrent
                      ? "text-primary dark:text-accent font-extrabold"
                      : "text-gray-400"
                  }`}
                >
                  {stage}
                </span>
              </div>
            );
          })}
          <div className="absolute left-8 right-8 top-3 h-0.5 bg-cream-dark dark:bg-dark-border -z-0"></div>
          <div
            className="absolute left-8 top-3 h-0.5 bg-primary -z-0 transition-all duration-300"
            style={{ width: `${(currentIdx / (stages.length - 1)) * 82}%` }}
          ></div>
        </div>
      </div>
    );
  };

  if (authLoading || (loading && orders.length === 0)) {
    return (
      <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg">
        <Navbar />
        <div className="flex-grow max-w-7xl mx-auto w-full px-4 py-16">
          <SkeletonLoader type="table" count={3} />
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-cream dark:bg-dark-bg transition-colors duration-300">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-3xl font-serif font-extrabold text-secondary-dark dark:text-cream mb-8">
          Order Invoices
        </h1>

        {orders.length === 0 ? (
          <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 p-12 rounded-3xl text-center space-y-6">
            <div className="w-16 h-16 bg-cream rounded-full flex items-center justify-center mx-auto text-gray-400 dark:bg-dark-bg">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <div className="space-y-1">
              <p className="text-lg font-bold text-secondary-dark dark:text-cream">
                No orders placed yet
              </p>
              <p className="text-sm text-gray-400">
                You haven't completed any extractions. Once you buy an oil, the invoice will appear here.
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-white dark:bg-dark-card border border-cream-dark/65 dark:border-dark-border/60 rounded-3xl shadow-sm overflow-hidden p-4 sm:p-6 space-y-4">
            {/* Desktop Table Header */}
            <div className="hidden md:grid grid-cols-12 gap-4 pb-4 border-b border-cream-dark/35 dark:border-dark-border/30 text-xs font-bold uppercase tracking-wider text-gray-400">
              <div className="col-span-3">Order Reference</div>
              <div className="col-span-2">Date</div>
              <div className="col-span-2 text-center">Payment</div>
              <div className="col-span-2 text-center">Status</div>
              <div className="col-span-1 text-right">Amount</div>
              <div className="col-span-2 text-right">Actions</div>
            </div>

            <div className="divide-y divide-cream-dark/35 dark:divide-dark-border/30">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="grid grid-cols-1 md:grid-cols-12 gap-4 py-5 items-center text-sm font-sans"
                >
                  <div className="col-span-3 font-semibold text-secondary-dark dark:text-cream break-all font-mono text-xs">
                    <span className="md:hidden text-xs text-gray-400 block mb-0.5 font-bold uppercase font-sans">Ref</span>
                    #{order._id}
                  </div>

                  <div className="col-span-2 text-gray-500 dark:text-gray-400 flex md:block items-center justify-between">
                    <span className="md:hidden text-xs text-gray-400 font-bold uppercase">Date:</span>
                    <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                  </div>

                  <div className="col-span-2 text-center flex md:block items-center justify-between">
                    <span className="md:hidden text-xs text-gray-400 font-bold uppercase">Payment:</span>
                    <span className="px-2 py-0.5 bg-green-50 dark:bg-green-950/20 text-green-600 border border-green-200 dark:border-green-900/30 rounded-lg text-xs font-semibold">
                      {order.paymentStatus} ({order.paymentMethod})
                    </span>
                  </div>

                  <div className="col-span-2 text-center flex md:block items-center justify-between">
                    <span className="md:hidden text-xs text-gray-400 font-bold uppercase">Status:</span>
                    <span className={getStatusBadgeClass(order.orderStatus)}>
                      {order.orderStatus}
                    </span>
                  </div>

                  <div className="col-span-1 text-right flex md:block items-center justify-between font-bold text-secondary dark:text-accent font-sans">
                    <span className="md:hidden text-xs text-gray-400 font-bold uppercase">Total:</span>
                    <span>${order.totalAmount?.toFixed(2)}</span>
                  </div>

                  <div className="col-span-2 flex items-center justify-end gap-2.5">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="p-2 bg-cream hover:bg-cream-dark dark:bg-dark-bg text-secondary-dark dark:text-cream rounded-lg"
                      title="View Details"
                    >
                      <Eye className="w-4.5 h-4.5" />
                    </button>
                    <button
                      onClick={() => handleDownloadInvoice(order._id)}
                      className="p-2 bg-cream hover:bg-cream-dark dark:bg-dark-bg text-secondary-dark dark:text-cream rounded-lg"
                      title="Download Invoice"
                    >
                      <Download className="w-4.5 h-4.5" />
                    </button>
                    {order.orderStatus !== "Cancelled" && order.orderStatus !== "Delivered" && order.orderStatus !== "Shipped" && (
                      <button
                        onClick={() => handleCancelOrder(order._id)}
                        className="px-2 py-1 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg text-xs font-bold"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Details Invoice Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-secondary-dark/60 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative bg-white dark:bg-dark-card border border-cream-dark dark:border-dark-border rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-6 animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setSelectedOrder(null)}
              className="absolute top-4 right-4 p-1 rounded-full hover:bg-cream-dark/30 text-gray-450 hover:text-gray-600 dark:hover:text-cream transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-1">
              <span className={getStatusBadgeClass(selectedOrder.orderStatus)}>
                {selectedOrder.orderStatus}
              </span>
              <h3 className="font-serif font-extrabold text-xl text-secondary-dark dark:text-cream pt-2">
                Order details
              </h3>
              <p className="text-xs text-gray-400 font-mono">Ref: #{selectedOrder._id}</p>
            </div>

            {/* Live Tracking Timeline */}
            {renderTrackingTimeline(selectedOrder.orderStatus)}

            <div className="border-t border-b border-cream-dark/35 dark:border-dark-border/30 py-4 max-h-[200px] overflow-y-auto space-y-3">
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

            <div className="space-y-2 text-xs text-gray-500 dark:text-gray-400 font-sans">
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
              <div className="flex justify-between">
                <span>Payment status</span>
                <span className="font-bold text-green-600 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900/30 px-2 py-0.5 rounded-lg">
                  {selectedOrder.paymentStatus}
                </span>
              </div>
              {selectedOrder.couponCode && (
                <div className="flex justify-between text-red-500 font-bold">
                  <span>Discount Applied ({selectedOrder.couponCode})</span>
                  <span>-${selectedOrder.discountAmount?.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-cream-dark/35 dark:border-dark-border/25 pt-3 text-sm">
                <span className="font-bold text-secondary-dark dark:text-cream">Total Amount</span>
                <span className="font-serif font-extrabold text-lg text-primary dark:text-accent">
                  ${selectedOrder.totalAmount?.toFixed(2)}
                </span>
              </div>
            </div>

            <div className="flex gap-3 pt-2 font-sans">
              {/* Invoice Download Action inside modal */}
              <button
                onClick={() => handleDownloadInvoice(selectedOrder._id)}
                className="flex-1 py-2 bg-cream hover:bg-cream-dark dark:bg-dark-bg text-secondary-dark dark:text-cream border border-cream-dark dark:border-dark-border text-xs font-bold rounded-xl flex items-center justify-center gap-1.5"
              >
                <Download className="w-4 h-4" /> Download PDF Invoice
              </button>

              {/* Cancel Button */}
              {selectedOrder.orderStatus !== "Cancelled" && selectedOrder.orderStatus !== "Delivered" && selectedOrder.orderStatus !== "Shipped" && selectedOrder.orderStatus !== "Return Requested" && selectedOrder.orderStatus !== "Returned" && (
                <button
                  onClick={() => handleCancelOrder(selectedOrder._id)}
                  className="flex-1 py-2 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold rounded-xl"
                >
                  Cancel Order
                </button>
              )}

              {/* Return Button */}
              {selectedOrder.orderStatus === "Delivered" && (
                <button
                  onClick={() => handleReturnRequest(selectedOrder._id)}
                  className="flex-grow py-2 bg-amber-50 hover:bg-amber-100 text-amber-600 border border-amber-200 text-xs font-bold rounded-xl"
                >
                  Request Return
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default Orders;